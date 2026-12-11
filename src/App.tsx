/*
 * Trang chính: thanh trên (logo, tìm kiếm, Craft, nút + Thêm gộp mọi cách thêm: dán ảnh, file ảnh, link WynnBuilder, nhập tay,
 * consu có sẵn trong cơ sở dữ liệu; ngôn ngữ, nền sáng/tối), thanh profile, danh sách thẻ consu xếp nhóm theo category
 * (Prof Consumables chia tiếp theo loại → Gathering Speed / Gathering XP; consu mới từ ảnh / link tự vào Prof khi Gathering đạt ngưỡng),
 * footer xuất / sao lưu / nhập JSON.
 * Bộ lọc: hàng category và hàng loại consu đều chọn được nhiều nút cùng lúc (bấm lại để bỏ, "Tất cả" bỏ hết; chọn đủ mọi nút = Tất cả),
 * nút Lọc & sắp xếp bên phải hàng loại (lọc theo hiệu ứng, cách sắp xếp được nhớ cho lần sau);
 * số trên mỗi nút đếm theo các bộ lọc khác và ô tìm đang dùng. Không có consu nào khớp thì có nút xoá bộ lọc.
 * Nút 📖 trên thẻ mở hộp Công thức (bảng 6 ô ingredient đúng vị trí, dùng chung với Craft).
 * Mở form thêm/sửa, hộp thoại Craft và cơ sở dữ liệu; consu trùng 100% với consu đã có thì báo và không lưu;
 * giống hiệu ứng nhưng khác category, cấp material, ingredients… thì vẫn lưu, kèm thông báo khác ở mục nào.
 * Mọi câu hỏi xác nhận dùng hộp thoại của web.
 */
import { useMemo, useRef, useState } from 'react'
import { ItemRow } from './components/Bits'
import { ConsuCard } from './components/ConsuCard'
import { CraftDialog } from './components/CraftDialog'
import { EditorDialog, type ConsuInput, type OcrInfo } from './components/EditorDialog'
import { FilterMenu } from './components/FilterMenu'
import { TypeIcon } from './components/GameIcon'
import { AddMenu } from './components/AddMenu'
import { ImageGuide } from './components/ImageGuide'
import { ImageProgress } from './components/ImageProgress'
import { LibraryDialog } from './components/LibraryDialog'
import { LinkDialog } from './components/LinkDialog'
import { RecipeDialog } from './components/RecipeDialog'
import { ProfSections } from './components/ProfSections'
import { useDialog } from './components/dialogContext'
import { useToast } from './components/toastContext'
import { autoProfKind, CAT_KEYS, catKeyOf, categoryOf, CONFIG, MATERIALS, TYPES, TYPE_KEYS, UNCATEGORIZED, type CatKey } from './config'
import { useAppData } from './hooks/useAppData'
import { useTheme } from './hooks/useTheme'
import { isMsgKey, useI18n } from './i18n/i18nContext'
import { useImageInput } from './hooks/useImageInput'
import { useStored } from './hooks/useStored'
import { differences, findDuplicate, findSimilar } from './lib/duplicate'
import { effectStats, matchEffects, matchQuery, sortConsu, SORTS, type EffectMode, type Sort } from './lib/filter'
import { downloadFile, slug } from './lib/format'
import { crafterLink } from './lib/wynnbuilder'
import { parseImport, profileLabel } from './lib/storage'
import type { Consu, ConsuType } from './types'

type Editor = { key: number; initial: Partial<Consu> | null; ocr?: OcrInfo } | null

const readOrder = (v: unknown): { sort: Sort; stat: string } => {
  const o = (v && typeof v === 'object' ? v : {}) as { sort?: unknown; stat?: unknown }
  return { sort: SORTS.find((k) => k === o.sort) ?? 'added', stat: typeof o.stat === 'string' ? o.stat : '' }
}
const togglePick = <T,>(list: T[], value: T, all: readonly T[]): T[] => {
  const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
  return next.length === all.length ? [] : next
}

export default function App() {
  const app = useAppData()
  const { profile } = app
  const toast = useToast()
  const dialog = useDialog()
  const { t, lang, setLang } = useI18n()
  const { theme, toggle: toggleTheme } = useTheme()

  const [query, setQuery] = useState('')
  const [cats, setCats] = useState<CatKey[]>([])
  const [types, setTypes] = useState<ConsuType[]>([])
  const [effects, setEffects] = useState<string[]>([])
  const [effectMode, setEffectMode] = useState<EffectMode>('all')
  const [order, setOrder] = useStored(CONFIG.sortKey, readOrder)
  const [library, setLibrary] = useState(false)
  const [recipeId, setRecipeId] = useState<string | null>(null)
  const recipe = profile.consumables.find((c) => c.id === recipeId)
  const [speed, setSpeed] = useState(false)
  const [craftOpen, setCraftOpen] = useState(false)
  const [editor, setEditor] = useState<Editor>(null)
  const [links, setLinks] = useState<{ key: number; text: string } | null>(null)
  const [guide, setGuide] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const newCategory = cats.length === 1 && cats[0] !== 'none' ? cats[0] : null
  const openEditor = (initial: Partial<Consu> | null, ocr?: OcrInfo) => setEditor({ key: Date.now(), initial, ocr })

  const knownNames = useMemo(() => profile.consumables.flatMap((c) => c.ingredients.map((i) => i.name)), [profile])
  const image = useImageInput(
    knownNames,
    async ({ draft, text, check, notes }, img) => {
      if (editor || links || craftOpen || library || recipe) {
        const ok = await dialog.confirm({
          title: t('img.replaceTitle'),
          message: t('img.replaceMsg'),
          okText: t('img.replaceOk'),
          icon: '🖼️',
        })
        if (!ok) return
        setLinks(null)
        setCraftOpen(false)
        setLibrary(false)
        setRecipeId(null)
      }
      const { type, ...rest } = draft
      openEditor(
        { ...rest, category: autoProfKind(rest.effects) ? 'prof' : newCategory, ...(type ? { type } : {}) },
        { image: img, text, warnings: check.ok ? check.warnings : [], notes },
      )
    },
    (text) => setLinks({ key: Date.now(), text }),
    () => !!editor || !!links || craftOpen || library || !!recipe,
  )

  const inCats = (c: Consu) => !cats.length || cats.includes(catKeyOf(c))
  const inTypes = (c: Consu) => !types.length || types.includes(c.type)
  const found = profile.consumables.filter((c) => matchQuery(c, query) && matchEffects(c, effects, effectMode))
  const shown = sortConsu(
    found.filter((c) => inCats(c) && inTypes(c)),
    order.sort,
    (c) => c,
    order.stat,
  )
  const catCount = (key?: CatKey) => found.filter((c) => inTypes(c) && (!key || catKeyOf(c) === key)).length
  const typeCount = (key?: ConsuType) => found.filter((c) => inCats(c) && (!key || c.type === key)).length
  const allGroups = CAT_KEYS.map((key) => ({ key, ...(key === 'none' ? UNCATEGORIZED : categoryOf(key)) }))
  const groups = allGroups
    .filter((g) => !cats.length || cats.includes(g.key))
    .map((g) => ({ ...g, items: shown.filter((c) => catKeyOf(c) === g.key) }))
    .filter((g) => g.items.length)
  const filtered = !!(query.trim() || cats.length || types.length || effects.length)
  const clearFilters = () => {
    setQuery('')
    setCats([])
    setTypes([])
    setEffects([])
  }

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
          onRecipe={() => setRecipeId(c.id)}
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
          onCopyLink={() => copyLink(c.hash)}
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
    const dup = findDuplicate(c, profile.consumables)
    if (dup && !(old && !differences(old, dup).length)) {
      await dialog.confirm({
        title: t('dup.title'),
        message: t('dup.msg', { name: dup.name, type: TYPES[dup.type].label, cat: categoryOf(dup.category).name }),
        icon: '⚠️',
        noCancel: true,
      })
      return
    }
    const near = old ? undefined : findSimilar(c, profile.consumables)
    app.saveConsu(c)
    setEditor(null)
    if (near) {
      const diffs = near.diffs.map((d) => t(`diff.${d}`)).join(', ')
      toast(t('toast.savedAlso', { name: c.name, other: near.consu.name, diffs }), { ms: 4500 })
    } else toast(t('toast.saved', { name: c.name }))
  }

  const copyLink = async (hash: string) => {
    const link = crafterLink(hash)
    try {
      await navigator.clipboard.writeText(link)
      toast(t('toast.linkCopied'))
    } catch {
      await dialog.prompt({ title: t('prompt.copyLink'), message: t('dialog.copyManual'), defaultValue: link, readOnly: true, icon: '📋' })
    }
  }

  const newProfile = async () => {
    const name = await dialog.prompt({
      title: t('profile.promptNew'),
      placeholder: t('profile.namePh'),
      okText: t('dialog.create'),
      icon: '👤',
    })
    if (!name) return
    if (app.profileExists(name)) return toast(t('profile.exists', { name }), { ms: 3500 })
    app.createProfile(name)
    toast(t('profile.created', { name }))
  }
  const label = (name: string) => profileLabel(name, t('profile.defaultName'))
  const renameProfile = async () => {
    const name = await dialog.prompt({
      title: t('profile.promptRename'),
      defaultValue: label(profile.name),
      placeholder: t('profile.namePh'),
      okText: t('dialog.save'),
    })
    if (!name || name === label(profile.name)) return
    if (app.profileExists(name, profile.id)) return toast(t('profile.exists', { name }), { ms: 3500 })
    app.renameProfile(name)
  }
  const deleteProfile = async () => {
    const ok = await dialog.confirm({
      title: t('profile.confirmDelete', { name: label(profile.name) }),
      message: t('profile.confirmDeleteMsg', { n: profile.consumables.length }),
      okText: t('dialog.delete'),
      danger: true,
    })
    if (ok) {
      app.deleteProfile(t('profile.defaultName'))
      toast(t('profile.deleted', { name: label(profile.name) }))
    }
  }

  const exportProfile = () => {
    const json = { name: label(profile.name), consumables: profile.consumables }
    downloadFile(`${slug(label(profile.name))}.json`, JSON.stringify(json, null, 2) + '\n')
    toast(t('toast.exportedProfile', { name: label(profile.name) }))
  }
  const exportAll = () => {
    const json = { version: 2, profiles: app.data.profiles }
    downloadFile(`wynn-consu-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(json, null, 2) + '\n')
    toast(t('toast.backup'))
  }
  const importFile = async (file: File | undefined) => {
    if (!file) return
    if (file.size > CONFIG.maxImportMB * 1e6)
      return toast(t('toast.importFail', { msg: t('importErr.tooBig', { mb: CONFIG.maxImportMB }) }), { ms: 4500 })
    try {
      const msgs = app.applyImport(parseImport(await file.text()))
      toast(msgs.map((m) => t(m.key, m.params)).join(' · '), { ms: 3500 })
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
          <input
            type="search"
            className="search"
            placeholder={t('search.placeholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn accent craft-btn" onClick={() => setCraftOpen(true)}>
            {t('craft.button')} {profile.craft.length > 0 && <span className="count">{profile.craft.length}</span>}
          </button>
          <AddMenu
            onPaste={image.pasteFromClipboard}
            onFile={() => fileInput.current?.click()}
            onLink={() => setLinks({ key: Date.now(), text: '' })}
            onManual={() => openEditor({ category: newCategory })}
            onLibrary={() => setLibrary(true)}
            onGuide={() => setGuide(true)}
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              image.addFromImage(e.target.files?.[0])
              e.target.value = ''
            }}
          />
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
                {label(p.name)}
              </option>
            ))}
          </select>
        </label>
        <button className="btn small" onClick={newProfile}>
          {t('profile.new')}
        </button>
        <button className="icon-btn" title={t('profile.rename')} onClick={renameProfile}>
          ✏️
        </button>
        <button className="icon-btn" title={t('profile.delete')} onClick={deleteProfile}>
          🗑️
        </button>
      </section>

      <nav className="cats" aria-label={t('cat.filterTitle')}>
        <button className={`cat-chip ${cats.length ? '' : 'active'}`} aria-pressed={!cats.length} onClick={() => setCats([])}>
          {t('cat.all')} <small>{catCount()}</small>
        </button>
        {allGroups.map((g) => (
          <button
            key={g.key}
            className={`cat-chip c-${g.key} ${cats.includes(g.key) ? 'active' : ''}`}
            aria-pressed={cats.includes(g.key)}
            title={t('filter.multiTitle')}
            onClick={() => setCats(togglePick(cats, g.key, CAT_KEYS))}
          >
            <span className="cat-icon">{g.icon}</span> {g.name} <small>{catCount(g.key)}</small>
          </button>
        ))}
      </nav>

      <nav className="tabs">
        <button className={`tab ${types.length ? '' : 'active'}`} aria-pressed={!types.length} onClick={() => setTypes([])}>
          {t('tab.all')} <small>{typeCount()}</small>
        </button>
        {TYPE_KEYS.map((k) => (
          <button
            key={k}
            className={`tab ${types.includes(k) ? 'active' : ''}`}
            aria-pressed={types.includes(k)}
            title={t('filter.multiTitle')}
            onClick={() => setTypes(togglePick(types, k, TYPE_KEYS))}
          >
            <TypeIcon type={k} /> {TYPES[k].label} <small>{typeCount(k)}</small>
          </button>
        ))}
        <FilterMenu
          stats={effectStats(profile.consumables)}
          effects={effects}
          onEffects={setEffects}
          mode={effectMode}
          onMode={setEffectMode}
          sort={order.sort}
          stat={order.stat}
          onSort={(sort, stat) => setOrder({ sort, stat })}
        />
      </nav>

      <main>
        <details className="presets">
          <summary>{t('materials.summary')}</summary>
          <div className="preset-row">
            {TYPE_KEYS.map((t) => (
              <div className="preset" key={t}>
                <strong>
                  <TypeIcon type={t} /> {TYPES[t].label}
                </strong>
                <ul className="item-list">
                  {MATERIALS[t].map((m) => (
                    <ItemRow key={m.name} name={m.name} qty={m.qty} />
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
          <div className="empty">
            <p>{profile.consumables.length ? t('empty.noMatch') : t('empty.profile')}</p>
            {profile.consumables.length > 0 && filtered && (
              <button className="btn" onClick={clearFilters}>
                {t('filter.clearAll')}
              </button>
            )}
            {!profile.consumables.length && (
              <button className="btn primary" onClick={() => setLibrary(true)}>
                📚 {t('lib.openEmpty')}
              </button>
            )}
          </div>
        )}
      </main>

      <footer className="bottombar">
        <button className="btn" onClick={exportProfile}>
          {t('footer.exportProfile')}
        </button>
        <button className="btn" onClick={exportAll}>
          {t('footer.backup')}
        </button>
        <label className="btn">
          {t('footer.import')}
          <input
            type="file"
            accept=".json,.js"
            hidden
            onChange={(e) => {
              importFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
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

      {library && (
        <LibraryDialog
          existing={profile.consumables}
          onAdd={(list) => {
            const r = app.addConsumables(list)
            setLibrary(false)
            toast(t('lib.added', { n: r.added, name: label(profile.name) }), { ms: 3500 })
          }}
          onClose={() => setLibrary(false)}
        />
      )}

      {recipe && <RecipeDialog consu={recipe} onCopyLink={copyLink} onClose={() => setRecipeId(null)} />}

      <ImageGuide open={guide} onClose={() => setGuide(false)} onPaste={image.pasteFromClipboard} />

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
        onClear={() => app.craftClear(speed)}
        last={profile.lastCraft ?? null}
        onSnapshot={() => app.craftSnapshot(speed)}
        onCopyLink={copyLink}
        onRestore={() => {
          if (profile.lastCraft) setSpeed(profile.lastCraft.speed)
          app.craftRestore(speed)
        }}
      />

      <ImageProgress progress={image.progress} />
      <div className={`drop-hint ${image.dragging ? 'show' : ''}`}>{t('drop.hint')}</div>
    </>
  )
}
