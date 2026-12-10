/*
 * Hộp thoại thêm consu từ link Crafter của WynnBuilder: dán 1 hoặc nhiều link (cách nhau bằng dấu ; hoặc xuống dòng),
 * đọc ra danh sách để đặt tên, chọn category (tự chọn Prof khi Gathering đạt ngưỡng), rồi lưu tất cả một lần.
 * Consu trùng hiệu ứng với consu đã có trong cùng category (hoặc với link phía trên cùng category) bị khoá, không thêm;
 * đổi category thì kiểm tra lại ngay. Giống hiệu ứng nhưng ở category khác thì vẫn thêm, kèm dòng báo đã có ở category nào.
 * Chỉ có 1 link, đọc được và không trùng thì mở thẳng form chi tiết như khi thêm bằng ảnh.
 */
import { useState } from 'react'
import { autoProfKind, categoryOf, CATEGORIES, guessProfKind, TYPES, UNCATEGORIZED } from '../config'
import { useI18n, type Msg } from '../i18n/i18nContext'
import { findDuplicate, otherCategories } from '../lib/duplicate'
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
  | { input: string; draft: LinkDraft; name: string; category: CategoryId | ''; checked: boolean }
type Status = { dup?: Consu; dupOf?: number; others: string; include: boolean } | null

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
      const autoCategory = (d: LinkDraft): CategoryId | '' => (autoProfKind(d.effects) ? 'prof' : (defaultCategory ?? ''))
      const first = results[0]
      if (results.length === 1 && 'draft' in first && !findDuplicate({ ...first.draft, category: autoCategory(first.draft) || null }, existing)) {
        return onOpenOne(first.draft)
      }
      setRows(
        results.map((r) =>
          'draft' in r ? { input: r.input, draft: r.draft, name: r.draft.name, category: autoCategory(r.draft), checked: true } : r,
        ),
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

  const statuses: Status[] = []
  for (const [i, r] of (rows ?? []).entries()) {
    if (!('draft' in r)) {
      statuses.push(null)
      continue
    }
    const me = { ...r.draft, category: r.category || null }
    const dup = findDuplicate(me, existing)
    const earlier = (rows ?? []).map((x, k) => (k < i && 'draft' in x && statuses[k]?.include ? { ...x.draft, category: x.category || null, k } : null))
    const twin = dup ? undefined : findDuplicate(me, earlier.filter((x) => !!x))?.k
    statuses.push({ dup, dupOf: twin, others: otherCategories(me, existing), include: r.checked && !dup && twin === undefined })
  }
  const picked = (rows ?? []).filter((r, i): r is Extract<Row, { draft: LinkDraft }> => 'draft' in r && !!statuses[i]?.include)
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
            {rows.map((r, i) => {
              if (!('draft' in r)) {
                return (
                  <li key={i} className="link-row err">
                    <span>❌</span>
                    <div className="link-main">
                      <code>{r.input.length > 60 ? r.input.slice(0, 57) + '…' : r.input}</code>
                      <div>{t(r.error.key, r.error.params)}</div>
                    </div>
                  </li>
                )
              }
              const st = statuses[i]!
              return (
                <li key={i} className={`link-row t-${r.draft.type} ${st.include ? '' : 'off'}`}>
                  <input
                    type="checkbox"
                    checked={st.include}
                    disabled={!!st.dup || st.dupOf !== undefined}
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
                    {st.dup && (
                      <div className="link-dup">⚠️ {t('link.dup', { name: st.dup.name, cat: categoryOf(st.dup.category).name })}</div>
                    )}
                    {st.dupOf !== undefined && (
                      <div className="link-dup">
                        ⚠️ {t('link.dupBatch', { name: (rows[st.dupOf] as { name?: string }).name ?? '', cat: categoryOf(r.category || null).name })}
                      </div>
                    )}
                    {!st.dup && st.others && <div className="link-also">ℹ️ {t('link.also', { cats: st.others })}</div>}
                  </div>
                </li>
              )
            })}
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
