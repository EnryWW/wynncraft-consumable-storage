/*
 * Hộp thoại "Consu có sẵn trong cơ sở dữ liệu": đọc danh sách consu soạn sẵn của web (src/data/library.json, chỉ tải khi mở lần đầu),
 * xếp theo category rồi theo loại; tìm kiếm và chọn category giống Craft. Tick chọn nhiều consu rồi bấm Thêm để chép vào profile đang mở.
 * Consu giống 100% consu đã có trong profile hiện "Đã có" và không chọn được.
 * Cơ sở dữ liệu chỉ để đọc: consu thêm vào chỉ lưu trong trình duyệt của người dùng, sửa / xoá sau đó không ảnh hưởng tới cơ sở dữ liệu.
 */
import { useEffect, useState } from 'react'
import { CAT_KEYS, catKeyOf, categoryOf, materialsOf, PROF_KIND_OPTIONS, SORT_TYPE_ORDER, TYPES } from '../config'
import { useI18n } from '../i18n/i18nContext'
import { isSame } from '../lib/duplicate'
import { inCatPick, matchQuery, type CatPick } from '../lib/filter'
import { fmtDuration, splitStat } from '../lib/format'
import { readImport } from '../lib/storage'
import type { Consu, Effect } from '../types'
import { Stars } from './Bits'
import { MatIcon, TypeIcon } from './GameIcon'
import { CategorySelect } from './CategorySelect'
import { Modal } from './Modal'

interface Props {
  existing: Consu[]
  onAdd: (list: Consu[]) => void
  onClose: () => void
}

const effectText = (e: Effect) => {
  const { name, unit } = splitStat(e.stat)
  return `${name} ${e.min === e.max ? e.min : `${e.min}–${e.max}`}${unit === '%' ? '%' : unit ? ` ${unit}` : ''}`
}
const rank = (c: Consu) => CAT_KEYS.indexOf(catKeyOf(c)) * 10 + SORT_TYPE_ORDER.indexOf(c.type)

async function loadLibrary(): Promise<Consu[]> {
  const { default: raw } = await import('../data/library.json')
  const imp = readImport(raw)
  const list = imp.kind === 'backup' ? imp.profiles.flatMap((p) => p.consumables) : imp.consumables
  return list.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map((x) => x.c)
}

export function LibraryDialog({ existing, onAdd, onClose }: Props) {
  const { t } = useI18n()
  const [lib, setLib] = useState<Consu[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<CatPick>('all')
  const [picked, setPicked] = useState<number[]>([])

  useEffect(() => {
    loadLibrary()
      .then(setLib)
      .catch((e: Error) => setError(e.message))
  }, [])

  const rows = (lib ?? []).map((c, i) => ({ c, i, owned: existing.some((x) => isSame(x, c)) }))
  const visible = rows.filter((r) => inCatPick(r.c, cat) && matchQuery(r.c, query))
  const free = visible.filter((r) => !r.owned).map((r) => r.i)
  const allPicked = free.length > 0 && free.every((i) => picked.includes(i))
  const toggle = (i: number) => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])
  const pickAll = () => setPicked(allPicked ? picked.filter((i) => !free.includes(i)) : [...new Set([...picked, ...free])])
  const chosen = rows.filter((r) => picked.includes(r.i) && !r.owned).map((r) => r.c)

  return (
    <Modal open onClose={onClose} className="craft-dialog library-dialog">
      <header className="craft-head">
        <h2>📚 {t('lib.title')}</h2>
        <button type="button" className="icon-btn close" title={t('craft.close')} onClick={onClose}>✕</button>
      </header>
      <p className="muted lib-note">{t('lib.note')}</p>
      <div className="craft-find">
        <input
          type="search"
          className="craft-search"
          placeholder={t('craft.searchPh')}
          value={query}
          autoFocus
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              e.preventDefault()
              setQuery('')
            }
          }}
        />
        <CategorySelect value={cat} onChange={setCat} items={lib ?? []} />
      </div>

      <ul className="options lib-list">
        {error ? (
          <li className="empty small">❌ {t('lib.loadFail', { msg: error })}</li>
        ) : !lib ? (
          <li className="empty small">{t('lib.loading')}</li>
        ) : visible.length ? (
          visible.map(({ c, i, owned }) => (
            <li key={i}>
              <label className={`opt t-${c.type} ${owned ? 'owned' : ''}`}>
                <TypeIcon type={c.type} className="opt-icon" />
                <span className="opt-main">
                  <span className="opt-name" title={c.name}>
                    {c.name}{' '}
                    <small>
                      {categoryOf(c.category).icon} {categoryOf(c.category).name.replace(/ Consumables$/, '')} · {TYPES[c.type].label}
                      {c.profKind && ` · ${PROF_KIND_OPTIONS.find((k) => k.id === c.profKind)?.name}`}
                    </small>
                  </span>
                  <span className="opt-line">✨ {c.effects.map(effectText).join(' · ')}</span>
                  <span className="opt-line muted">
                    🧩 {c.ingredients.map((x) => `${x.qty}x ${x.name}`).join(' · ')}
                  </span>
                  <span className="opt-line muted">
                    📦{' '}
                    {materialsOf(c.type, c.matTiers).map((m, k) => (
                      <span key={m.name}>
                        {k > 0 && ' · '}
                        <MatIcon name={m.name} /> {m.qty}x {m.name} <Stars tier={m.tier} />
                      </span>
                    ))}
                  </span>
                </span>
                <span className="opt-side">
                  <span>⏱ {fmtDuration(c.duration)}</span>
                  <span>🔋 {c.charges ?? '?'}</span>
                </span>
                {owned ? (
                  <span className="lib-owned">{t('lib.owned')}</span>
                ) : (
                  <input type="checkbox" checked={picked.includes(i)} onChange={() => toggle(i)} aria-label={c.name} />
                )}
              </label>
            </li>
          ))
        ) : (
          <li className="empty small">{t('craft.noResult')}</li>
        )}
      </ul>

      <footer className="craft-foot lib-foot">
        <button type="button" className="btn" disabled={!free.length} onClick={pickAll}>
          {allPicked ? t('lib.unpickShown') : t('lib.pickShown', { n: free.length })}
        </button>
        <button type="button" className="btn" onClick={onClose}>
          {t('editor.cancel')}
        </button>
        <button type="button" className="btn primary" disabled={!chosen.length} onClick={() => onAdd(chosen)}>
          {t('lib.add', { n: chosen.length })}
        </button>
      </footer>
    </Modal>
  )
}
