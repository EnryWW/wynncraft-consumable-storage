/*
 * Trang chính: thanh trên (logo, tìm kiếm, Craft, thêm bằng ảnh, thêm từ link WynnBuilder, thêm tay, ngôn ngữ, nền sáng/tối),
 * thanh profile, nút lọc theo category (kể cả Uncategorized) và theo loại, danh sách thẻ consu xếp nhóm theo category
 * (Prof Consumables chia tiếp theo loại → Gathering Speed / Gathering XP; consu mới từ ảnh / link tự vào Prof khi Gathering đạt ngưỡng),
 * footer xuất / sao lưu / nhập JSON.
 * Mở form thêm/sửa và hộp thoại Craft; consu mới (hoặc consu chuyển category) trùng hiệu ứng với consu cùng category
 * thì báo đã có ở category nào và không lưu; giống hiệu ứng ở category khác thì vẫn lưu, kèm thông báo.
 * Mọi câu hỏi xác nhận dùng hộp thoại của web.
 */
import { useMemo, useState } from 'react'
import { ItemRow, Stars } from './components/Bits'
import { ConsuCard } from './components/ConsuCard'
import { CraftDialog } from './components/CraftDialog'
import { EditorDialog, type ConsuInput, type OcrInfo } from './components/EditorDialog'
import { ImageProgress } from './components/ImageProgress'
import { LinkDialog } from './components/LinkDialog'
import { ProfSections } from './components/ProfSections'
import { useDialog } from './components/dialogContext'
import { useToast } from './components/toastContext'
import { autoProfKind, categoryOf, CATEGORIES, MATERIALS, TYPES, TYPE_KEYS, UNCATEGORIZED } from './config'
import { useAppData } from './hooks/useAppData'
import { useTheme } from './hooks/useTheme'
import { isMsgKey, useI18n } from './i18n/i18nContext'
import { useImageInput } from './hooks/useImageInput'
import { findDuplicate, otherCategories } from './lib/duplicate'
import { downloadFile, slug } from './lib/format'
import { parseImport } from './lib/storage'
import type { CategoryId, Consu, ConsuType } from './types'

type Editor = { key: number; initial: Partial<Consu> | null; ocr?: OcrInfo } | null

export default function App() {
  const app = useAppData()
  const { profile } = app
  const toast = useToast()
  const dialog = useDialog()
  const { t, lang, setLang } = useI18n()
  const { theme, toggle: toggleTheme } = useTheme()

  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<ConsuType | 'all'>('all')
  const [cat, setCat] = useState<CategoryId | 'none' | 'all'>('all')
  const [speed, setSpeed] = useState(false)
  const [craftOpen, setCraftOpen] = useState(false)
  const [editor, setEditor] = useState<Editor>(null)
  const [links, setLinks] = useState<{ key: number; text: string } | null>(null)

  const newCategory = cat === 'all' || cat === 'none' ? null : cat
  const openEditor = (initial: Partial<Consu> | null, ocr?: OcrInfo) => setEditor({ key: Date.now(), initial, ocr })

  const knownNames = useMemo(() => profile.consumables.flatMap((c) => c.ingredients.map((i) => i.name)), [profile])
  const image = useImageInput(knownNames, ({ draft, text, check }, img) => {
    const { type, ...rest } = draft
    openEditor({ ...rest, category: autoProfKind(rest.effects) ? 'prof' : newCategory, ...(type ? { type } : {}) }, { image: img, text, warnings: check.ok ? check.warnings : [] })
  }, (text) => setLinks({ key: Date.now(), text }))

  const shown = profile.consumables.filter((c) => {
    if (tab !== 'all' && c.type !== tab) return false
    if (!query) return true
    const catName = CATEGORIES.find((x) => x.id === c.category)?.name ?? ''
    const text = [c.name, c.type, catName, c.level, c.note, ...c.ingredients.map((i) => i.name), ...c.effects.map((e) => e.stat)]
    return text.join(' ').toLowerCase().includes(query.toLowerCase())
  })

  const inCat = (c: Consu, key: CategoryId | 'none') => (key === 'none' ? !c.category : c.category === key)
  const allGroups = [
    ...CATEGORIES.map((x) => ({ key: x.id as CategoryId | 'none', icon: x.icon, name: x.name })),
    { key: 'none' as const, icon: UNCATEGORIZED.icon, name: UNCATEGORIZED.name },
  ]
  const groups = allGroups
    .filter((g) => cat === 'all' || cat === g.key)
    .map((g) => ({ ...g, items: shown.filter((c) => inCat(c, g.key)) }))
    .filter((g) => g.items.length)

  const renderGrid = (items: Consu[]) => (
    <div className="grid">
      {items.map((c) => (
        <ConsuCard
          key={c.id}
          consu={c}
          onCraft={() => {
            app.craftAdd(c.id)
            toast(t('toast.craftAdded', { name: c.name }))
          }}
          onEdit={() => openEditor(c)}
          onDelete={async () => {
            const ok = await dialog.confirm({
              title: t('confirm.deleteConsu', { name: c.name }),
              message: t('confirm.deleteConsuMsg'),
              okText: t('dialog.delete'),
              danger: true,
            })
            if (ok) app.deleteConsu(c.id)
          }}
          onCopyHash={() => copyHash(c.hash)}
        />
      ))}
    </div>
  )

  const saveLinks = (list: ConsuInput[]) => {
    list.forEach(app.saveConsu)
    setLinks(null)
    toast(t('toast.linksSaved', { n: list.length }))
  }

  const save = async (c: ConsuInput) => {
    const old = profile.consumables.find((x) => x.id === c.id)
    const check = !old || old.category !== c.category
    const dup = check ? findDuplicate(c, profile.consumables) : undefined
    if (dup) {
      await dialog.confirm({
        title: t('dup.title'),
        message: t('dup.msg', { name: dup.name, type: TYPES[dup.type].label, cat: categoryOf(dup.category).name }),
        icon: '⚠️',
        noCancel: true,
      })
      return
    }
    const others = check ? otherCategories(c, profile.consumables) : ''
    app.saveConsu(c)
    setEditor(null)
    if (others) toast(t('toast.savedAlso', { name: c.name, cats: others }), { ms: 4000 })
    else toast(t('toast.saved', { name: c.name }))
  }

  const copyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash)
      toast(t('toast.hashCopied'))
    } catch {
      await dialog.prompt({ title: t('prompt.copyHash'), message: t('dialog.copyManual'), defaultValue: hash, readOnly: true, icon: '📋' })
    }
  }

  const newProfile = async () => {
    const name = await dialog.prompt({
      title: t('profile.promptNew'),
      placeholder: t('profile.namePh'),
      okText: t('dialog.create'),
      icon: '👤',
    })
    if (name) {
      app.createProfile(name)
      toast(t('profile.created', { name }))
    }
  }
  const renameProfile = async () => {
    const name = await dialog.prompt({
      title: t('profile.promptRename'),
      defaultValue: profile.name,
      placeholder: t('profile.namePh'),
      okText: t('dialog.save'),
    })
    if (name && name !== profile.name) app.renameProfile(name)
  }
  const deleteProfile = async () => {
    const ok = await dialog.confirm({
      title: t('profile.confirmDelete', { name: profile.name }),
      message: t('profile.confirmDeleteMsg', { n: profile.consumables.length }),
      okText: t('dialog.delete'),
      danger: true,
    })
    if (ok) {
      app.deleteProfile(t('profile.defaultName'))
      toast(t('profile.deleted', { name: profile.name }))
    }
  }

  const exportProfile = () => {
    const json = { name: profile.name, consumables: profile.consumables }
    downloadFile(`${slug(profile.name)}.json`, JSON.stringify(json, null, 2) + '\n')
    toast(t('toast.exportedProfile', { name: profile.name }))
  }
  const exportAll = () => {
    const json = { version: 2, profiles: app.data.profiles }
    downloadFile(`wynn-consu-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(json, null, 2) + '\n')
    toast(t('toast.backup'))
  }
  const importFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const msg = app.applyImport(parseImport(await file.text()))
      toast(t(msg.key, msg.params), { ms: 3000 })
    } catch (e) {
      const err = (e as Error).message
      toast(t('toast.importFail', { msg: isMsgKey(err) ? t(err) : err }), { ms: 4500 })
    }
  }

  return (
    <>
      <header className="topbar">
        <h1 className="brand" aria-label="Wynn Consumable Storage">
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}wynncraft-logo.png`} alt="Wynncraft" />
          <span className="brand-name">
            <span>Consumable</span>
            <span>Storage</span>
          </span>
        </h1>
        <div className="controls">
          <input type="search" className="search" placeholder={t('search.placeholder')} value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn craft-btn" onClick={() => setCraftOpen(true)}>
            {t('craft.button')} {profile.craft.length > 0 && <span className="count">{profile.craft.length}</span>}
          </button>
          <div className="btn-group" title={t('image.groupTitle')}>
            <button className="btn" onClick={image.pasteFromClipboard}>{t('image.paste')}</button>
            <label className="btn" title={t('image.file')}>
              📁
              <input type="file" accept="image/*" hidden onChange={(e) => { image.addFromImage(e.target.files?.[0]); e.target.value = '' }} />
            </label>
          </div>
          <button className="btn" title={t('link.buttonTitle')} onClick={() => setLinks({ key: Date.now(), text: '' })}>{t('link.button')}</button>
          <button className="btn primary" onClick={() => openEditor({ category: newCategory })}>{t('add')}</button>
        </div>

        <div className="prefs">
          <button className="lang-btn" title={t('lang.title')} onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}>
            <span className={lang === 'vi' ? 'on' : ''}>VI</span>
            <span className={lang === 'en' ? 'on' : ''}>EN</span>
          </button>
          <button
            className="theme-btn"
            title={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}
            aria-label={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      <section className="profile-bar">
        <label className="profile-pick" title={t('profile.pick')}>
          👤
          <select value={profile.id} onChange={(e) => app.selectProfile(e.target.value)}>
            {app.data.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <button className="btn small" onClick={newProfile}>{t('profile.new')}</button>
        <button className="icon-btn" title={t('profile.rename')} onClick={renameProfile}>✏️</button>
        <button className="icon-btn" title={t('profile.delete')} onClick={deleteProfile}>🗑️</button>
      </section>

      <nav className="cats" aria-label={t('cat.filterTitle')}>
        <button className={`cat-chip ${cat === 'all' ? 'active' : ''}`} onClick={() => setCat('all')}>
          {t('cat.all')} <small>{profile.consumables.length}</small>
        </button>
        {allGroups.map((g) => (
          <button key={g.key} className={`cat-chip c-${g.key} ${cat === g.key ? 'active' : ''}`} onClick={() => setCat(g.key)}>
            <span className="cat-icon">{g.icon}</span> {g.name}{' '}
            <small>{profile.consumables.filter((c) => inCat(c, g.key)).length}</small>
          </button>
        ))}
      </nav>

      <nav className="tabs">
        {(['all', ...TYPE_KEYS] as const).map((k) => {
          const n = k === 'all' ? profile.consumables.length : profile.consumables.filter((c) => c.type === k).length
          return (
            <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
              {k === 'all' ? t('tab.all') : `${TYPES[k].icon} ${TYPES[k].label}`} <small>{n}</small>
            </button>
          )
        })}
      </nav>

      <main>
        <details className="presets">
          <summary>{t('materials.summary')}</summary>
          <div className="preset-row">
            {TYPE_KEYS.map((t) => (
              <div className="preset" key={t}>
                <strong>
                  {TYPES[t].icon} {TYPES[t].label}
                </strong>
                <ul className="item-list">
                  {MATERIALS[t].map((m) => (
                    <ItemRow key={m.name} name={m.name} qty={m.qty} extra={<Stars tier={m.tier} />} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>

        {groups.map((g) => (
          <section key={g.key} className={`cat-group c-${g.key}`}>
            <h2 className="cat-head">
              <span className="cat-icon">{g.icon}</span> {g.name} <small>{g.items.length}</small>
            </h2>
            {g.key === 'prof' ? <ProfSections items={g.items} renderGrid={renderGrid} /> : renderGrid(g.items)}
          </section>
        ))}
        {!groups.length && (
          <p className="empty">
            {profile.consumables.length ? t('empty.noMatch') : t('empty.profile')}
          </p>
        )}
      </main>

      <footer className="bottombar">
        <button className="btn" onClick={exportProfile}>{t('footer.exportProfile')}</button>
        <button className="btn" onClick={exportAll}>{t('footer.backup')}</button>
        <label className="btn">
          {t('footer.import')}
          <input type="file" accept=".json,.js" hidden onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        <p className="fan-note">{t('footer.fanMade')}</p>
      </footer>

      {editor && (
        <EditorDialog key={editor.key} open initial={editor.initial} ocr={editor.ocr} onSave={save} onClose={() => setEditor(null)} />
      )}

      {links && (
        <LinkDialog
          key={links.key}
          initialText={links.text}
          existing={profile.consumables}
          defaultCategory={newCategory}
          onSaveAll={saveLinks}
          onOpenOne={(draft) => {
            setLinks(null)
            openEditor({ ...draft, category: autoProfKind(draft.effects) ? 'prof' : newCategory })
          }}
          onClose={() => setLinks(null)}
        />
      )}

      <CraftDialog
        open={craftOpen}
        onClose={() => setCraftOpen(false)}
        consumables={profile.consumables}
        craft={profile.craft}
        speed={speed}
        onSpeed={setSpeed}
        onAdd={app.craftAdd}
        onSet={app.craftSet}
        onRemove={app.craftRemove}
        onClear={app.craftClear}
      />

      <ImageProgress progress={image.progress} />
      <div className={`drop-hint ${image.dragging ? 'show' : ''}`}>{t('drop.hint')}</div>
    </>
  )
}
