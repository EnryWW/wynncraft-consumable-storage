/*
 * Hộp thoại thêm consu từ link Crafter của WynnBuilder: dán 1 hoặc nhiều link (cách nhau bằng dấu ; hoặc xuống dòng),
 * đọc ra danh sách để đặt tên, chọn category (tự chọn Prof khi Gathering đạt ngưỡng), rồi lưu tất cả một lần.
 * Consu trùng hiệu ứng với consu đã có (hoặc với link phía trên) bị khoá, không thêm.
 * Chỉ có 1 link, đọc được và không trùng thì mở thẳng form chi tiết như khi thêm bằng ảnh.
 */
import { useState } from 'react'
import { autoProfKind, CATEGORIES, guessProfKind, TYPES, UNCATEGORIZED } from '../config'
import { useI18n, type Msg } from '../i18n/i18nContext'
import { findDuplicate } from '../lib/duplicate'
import { fmtDuration } from '../lib/format'
import { readLinks, type LinkDraft } from '../lib/wynnbuilder'
import type { CategoryId, Consu } from '../types'
import type { ConsuInput } from './EditorDialog'
import { Modal } from './Modal'

interface Props {
  initialText: string
  existing: Consu[]
  defaultCategory: CategoryId | null
  onSaveAll: (list: ConsuInput[]) => void
  onOpenOne: (draft: LinkDraft) => void
  onClose: () => void
}

type Row =
  | { input: string; error: Msg }
  | { input: string; draft: LinkDraft; name: string; category: CategoryId | ''; checked: boolean; dup?: string; dupOf?: number }

export function LinkDialog({ initialText, existing, defaultCategory, onSaveAll, onOpenOne, onClose }: Props) {
  const { t } = useI18n()
  const [text, setText] = useState(initialText)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const read = async () => {
    setMessage('')
    setLoading(true)
    try {
      const results = await readLinks(text)
      if (!results.length) return setMessage(t('link.empty'))
      const first = results[0]
      if (results.length === 1 && 'draft' in first && !findDuplicate(first.draft, existing)) return onOpenOne(first.draft)
      setRows(
        results.map((r, i) => {
          if (!('draft' in r)) return r
          const draft = r.draft
          const dup = findDuplicate(draft, existing)?.name
          const earlier = results.slice(0, i).map((x) => ('draft' in x ? x.draft : null))
          const twin = dup ? -1 : earlier.findIndex((x) => x && findDuplicate(draft, [x]))
          const dupOf = twin >= 0 ? twin : undefined
          const category = autoProfKind(draft.effects) ? 'prof' : (defaultCategory ?? '')
          return { input: r.input, draft, name: draft.name, category, checked: !dup && dupOf === undefined, dup, dupOf }
        }),
      )
    } catch (e) {
      console.error(e)
      setMessage(t('link.loadFail', { msg: (e as Error).message }))
    } finally {
      setLoading(false)
    }
  }

  const update = (i: number, patch: Partial<Extract<Row, { draft: LinkDraft }>>) =>
    setRows((list) => list!.map((r, k) => (k === i && 'draft' in r ? { ...r, ...patch } : r)))

  const picked = (rows ?? []).filter((r): r is Extract<Row, { draft: LinkDraft }> => 'draft' in r && r.checked)
  const saveAll = () =>
    onSaveAll(
      picked.map(({ draft, name, category }) => ({
        ...draft,
        name: name.trim() || draft.name,
        category: category || null,
        profKind: category === 'prof' ? (guessProfKind(draft.effects) ?? 'speed') : null,
      })),
    )

  return (
    <Modal open onClose={onClose} className="link-dialog">
      <h2>{t('link.title')}</h2>
      {!rows ? (
        <>
          <label>
            {t('link.label')}
            <textarea
              rows={4}
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://wynnbuilder.github.io/crafter/#4aKaKaKawaKaKig00; https://wynnbuilder.github.io/crafter/#…"
            />
          </label>
          <p className="muted link-hint">{t('link.hint')}</p>
          {message && <p className="link-msg">⚠️ {message}</p>}
          <menu>
            <button type="button" className="btn" onClick={onClose}>{t('editor.cancel')}</button>
            <button type="button" className="btn primary" disabled={loading || !text.trim()} onClick={read}>
              {loading ? t('link.reading') : t('link.read')}
            </button>
          </menu>
        </>
      ) : (
        <>
          <p className="muted link-hint">{t('link.reviewHint')}</p>
          <ul className="link-list">
            {rows.map((r, i) =>
              'draft' in r ? (
                <li key={i} className={`link-row t-${r.draft.type} ${r.checked ? '' : 'off'}`}>
                  <input
                    type="checkbox"
                    checked={r.checked}
                    disabled={!!r.dup || r.dupOf !== undefined}
                    onChange={(e) => update(i, { checked: e.target.checked })}
                    title={t('link.include')}
                  />
                  <div className="link-main">
                    <div className="link-top">
                      <span className="badge">{TYPES[r.draft.type].icon} {TYPES[r.draft.type].label}</span>
                      <span className="lv">Lv {r.draft.level}</span>
                      <input className="link-name" value={r.name} onChange={(e) => update(i, { name: e.target.value })} aria-label={t('field.name')} />
                      <select value={r.category} onChange={(e) => update(i, { category: e.target.value as CategoryId | '' })} aria-label={t('field.category')}>
                        {CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                        ))}
                        <option value="">{UNCATEGORIZED.icon} {UNCATEGORIZED.name}</option>
                      </select>
                    </div>
                    <div className="link-line">{r.draft.ingredients.map((g) => `${g.qty}× ${g.name}`).join(' · ') || t('link.noIng')}</div>
                    <div className="link-line effs">
                      {r.draft.effects.map((e) => (
                        <span key={e.stat}>{e.stat} <b className={e.max < 0 ? 'neg' : ''}>{e.min === e.max ? e.min : `${e.min}…${e.max}`}</b></span>
                      ))}
                      <span>🔋 {r.draft.charges}</span>
                      <span>⏱ {fmtDuration(r.draft.duration)}</span>
                    </div>
                    {r.dup && <div className="link-dup">⚠️ {t('link.dup', { name: r.dup })}</div>}
                    {r.dupOf !== undefined && (
                      <div className="link-dup">⚠️ {t('link.dupBatch', { name: (rows[r.dupOf] as { name?: string }).name ?? '' })}</div>
                    )}
                  </div>
                </li>
              ) : (
                <li key={i} className="link-row err">
                  <span>❌</span>
                  <div className="link-main">
                    <code>{r.input.length > 60 ? r.input.slice(0, 57) + '…' : r.input}</code>
                    <div>{t(r.error.key, r.error.params)}</div>
                  </div>
                </li>
              ),
            )}
          </ul>
          <menu>
            <button type="button" className="btn" onClick={() => setRows(null)}>{t('link.back')}</button>
            <button type="button" className="btn primary" disabled={!picked.length} onClick={saveAll}>
              {t('link.saveAll', { n: picked.length })}
            </button>
          </menu>
        </>
      )}
    </Modal>
  )
}
