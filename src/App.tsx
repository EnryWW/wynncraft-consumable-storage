// Trang chính: thanh trên, thanh profile, tab lọc, danh sách thẻ, footer
import { useMemo, useState } from 'react'
import { ItemRow, Stars } from './components/Bits'
import { ConsuCard } from './components/ConsuCard'
import { CraftDialog } from './components/CraftDialog'
import { EditorDialog, type ConsuInput, type OcrInfo } from './components/EditorDialog'
import { useToast } from './components/toastContext'
import { MATERIALS, TYPES, TYPE_KEYS } from './config'
import { useAppData } from './hooks/useAppData'
import { useImageInput } from './hooks/useImageInput'
import { downloadFile, matPerCraft, slug } from './lib/format'
import { parseImport } from './lib/storage'
import type { Consu, ConsuType } from './types'

type Editor = { key: number; initial: Partial<Consu> | null; ocr?: OcrInfo } | null

export default function App() {
  const app = useAppData()
  const { profile } = app
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<ConsuType | 'all'>('all')
  const [speed, setSpeed] = useState(false)
  const [craftOpen, setCraftOpen] = useState(false)
  const [editor, setEditor] = useState<Editor>(null)

  const openEditor = (initial: Partial<Consu> | null, ocr?: OcrInfo) => setEditor({ key: Date.now(), initial, ocr })

  // Tên ingredient đã lưu → giúp OCR sửa tên bị cắt chữ
  const knownNames = useMemo(() => profile.consumables.flatMap((c) => c.ingredients.map((i) => i.name)), [profile])
  const image = useImageInput(knownNames, ({ draft, text, check }, img) => {
    const { type, ...rest } = draft
    openEditor({ ...rest, ...(type ? { type } : {}) }, { image: img, text, warnings: check.ok ? check.warnings : [] })
  })

  const shown = profile.consumables.filter((c) => {
    if (tab !== 'all' && c.type !== tab) return false
    if (!query) return true
    const text = [c.name, c.type, c.level, c.note, ...c.ingredients.map((i) => i.name), ...c.effects.map((e) => e.stat)]
    return text.join(' ').toLowerCase().includes(query.toLowerCase())
  })

  /* ---------- Thao tác ---------- */
  const save = (c: ConsuInput) => {
    app.saveConsu(c)
    setEditor(null)
    toast(`Đã lưu "${c.name}"`)
  }

  const copyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash)
      toast('Đã copy hash')
    } catch {
      prompt('Copy hash:', hash)
    }
  }

  const newProfile = () => {
    const name = prompt('Tên profile mới:', '')?.trim()
    if (name) {
      app.createProfile(name)
      toast(`Đã tạo profile "${name}"`)
    }
  }
  const renameProfile = () => {
    const name = prompt('Đổi tên profile:', profile.name)?.trim()
    if (name && name !== profile.name) app.renameProfile(name)
  }
  const deleteProfile = () => {
    if (confirm(`Xoá profile "${profile.name}" và ${profile.consumables.length} consu trong đó?\nNên ⬇ Xuất profile trước nếu cần giữ.`)) {
      app.deleteProfile()
      toast(`Đã xoá profile "${profile.name}"`)
    }
  }

  const exportProfile = () => {
    const json = { name: profile.name, consumables: profile.consumables }
    downloadFile(`${slug(profile.name)}.json`, JSON.stringify(json, null, 2) + '\n')
    toast(`Đã xuất profile "${profile.name}"`)
  }
  const exportAll = () => {
    const json = { version: 2, profiles: app.data.profiles }
    downloadFile(`wynn-consu-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(json, null, 2) + '\n')
    toast('Đã sao lưu tất cả profile')
  }
  const importFile = async (file: File | undefined) => {
    if (!file) return
    try {
      toast(app.applyImport(parseImport(await file.text())), { ms: 3000 })
    } catch (e) {
      toast('❌ File không hợp lệ: ' + (e as Error).message, { ms: 4500 })
    }
  }

  return (
    <>
      {/* Thanh trên */}
      <header className="topbar">
        <h1>
          <span className="logo">⚗️</span> Wynn Consu
        </h1>
        <div className="controls">
          <input type="search" className="search" placeholder="Tìm tên, ingredient, stat…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <label className="toggle" title="Speed: materials giảm một nửa, ingredients giữ nguyên">
            <input type="checkbox" checked={speed} onChange={(e) => setSpeed(e.target.checked)} />
            <span>⚡ Speed</span>
          </label>
          <button className="btn craft-btn" onClick={() => setCraftOpen(true)}>
            🛠 Craft {profile.craft.length > 0 && <span className="count">{profile.craft.length}</span>}
          </button>
          <div className="btn-group" title="Thêm consu bằng ảnh chụp WynnBuilder">
            <button className="btn" onClick={image.pasteFromClipboard}>📋 Dán ảnh</button>
            <label className="btn" title="Chọn file ảnh">
              📁
              <input type="file" accept="image/*" hidden onChange={(e) => { image.addFromImage(e.target.files?.[0]); e.target.value = '' }} />
            </label>
          </div>
          <button className="btn primary" onClick={() => openEditor(null)}>+ Thêm</button>
        </div>
      </header>

      {/* Thanh profile */}
      <section className="profile-bar">
        <label className="profile-pick" title="Chọn profile">
          👤
          <select value={profile.id} onChange={(e) => app.selectProfile(e.target.value)}>
            {app.data.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.consumables.length})
              </option>
            ))}
          </select>
        </label>
        <button className="btn small" onClick={newProfile}>＋ Profile mới</button>
        <button className="icon-btn" title="Đổi tên profile" onClick={renameProfile}>✏️</button>
        <button className="icon-btn" title="Xoá profile" onClick={deleteProfile}>🗑️</button>
      </section>

      {/* Tab lọc theo loại */}
      <nav className="tabs">
        {(['all', ...TYPE_KEYS] as const).map((k) => {
          const n = k === 'all' ? profile.consumables.length : profile.consumables.filter((c) => c.type === k).length
          return (
            <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
              {k === 'all' ? '✨ Tất cả' : `${TYPES[k].icon} ${TYPES[k].label}`} <small>{n}</small>
            </button>
          )
        })}
      </nav>

      <main>
        <details className="presets">
          <summary>📦 Materials theo loại (cố định)</summary>
          <div className="preset-row">
            {TYPE_KEYS.map((t) => (
              <div className="preset" key={t}>
                <strong>
                  {TYPES[t].icon} {TYPES[t].label}
                </strong>
                <ul className="item-list">
                  {MATERIALS[t].map((m) => (
                    <ItemRow key={m.name} name={m.name} qty={matPerCraft(m.qty, speed)} extra={<Stars tier={m.tier} />} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>

        <section className="grid">
          {shown.map((c) => (
            <ConsuCard
              key={c.id}
              consu={c}
              speed={speed}
              onCraft={() => {
                app.craftAdd(c.id)
                toast(`🛠 +1 ${c.name} vào Craft`)
              }}
              onEdit={() => openEditor(c)}
              onDelete={() => confirm(`Xoá "${c.name}"?`) && app.deleteConsu(c.id)}
              onCopyHash={() => copyHash(c.hash)}
            />
          ))}
        </section>
        {!shown.length && (
          <p className="empty">
            {profile.consumables.length ? 'Không có consu nào khớp.' : 'Profile này chưa có consu nào, hãy bấm 📋 Dán ảnh hoặc + Thêm.'}
          </p>
        )}
      </main>

      {/* Footer: sao lưu dữ liệu */}
      <footer className="bottombar">
        <button className="btn" onClick={exportProfile}>⬇ Xuất profile</button>
        <button className="btn" onClick={exportAll}>💾 Sao lưu tất cả</button>
        <label className="btn">
          ⬆ Nhập JSON
          <input type="file" accept=".json,.js" hidden onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </footer>

      {editor && (
        <EditorDialog key={editor.key} open initial={editor.initial} ocr={editor.ocr} onSave={save} onClose={() => setEditor(null)} />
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

      <div className={`drop-hint ${image.dragging ? 'show' : ''}`}>📷 Thả ảnh vào đây</div>
    </>
  )
}
