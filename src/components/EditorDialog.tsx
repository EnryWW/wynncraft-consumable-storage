/*
 * Form thêm / sửa consu, cũng dùng để kiểm tra dữ liệu đọc từ ảnh (hiện ảnh, cảnh báo, ghi chú cấp material, chữ đọc được).
 * Có id là sửa, không có id là thêm mới; materials có số lượng cố định theo loại, bấm sao để chọn cấp 1-3 cho từng material; category chọn từ danh sách có sẵn,
 * chọn Prof Consumables thì có thêm mục Gathering Speed / Gathering XP / cả hai (tự chọn sẵn theo hiệu ứng).
 * Vị trí ingredient: 6 ô xếp 3 hàng × 2 cột giống trang Crafter (Ing 1 trái, Ing 2 phải…), mỗi ô chọn 1 ingredient trong danh sách;
 * chỉ lưu khi tên và số lượng khớp danh sách ingredients, không khớp thì báo ngay và lưu như chưa biết vị trí.
 * Kiểm tra khi lưu: tên không được trống, duration là giây hoặc phút:giây, số lượng ingredient ≥ 1, min / max hiệu ứng tự xếp nhỏ → lớn.
 * Đóng form (Esc, Huỷ) khi đã sửa gì đó thì hỏi trước để không mất dữ liệu đang nhập.
 */
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CATEGORIES, guessProfKind, materialsOf, PROF_KIND_OPTIONS, TYPES, TYPE_KEYS, UNCATEGORIZED } from '../config'
import { useI18n, type Msg } from '../i18n/i18nContext'
import { ingredientsKey } from '../lib/duplicate'
import { parseDuration } from '../lib/format'
import type { CategoryId, Consu, ConsuType, ProfKind } from '../types'
import { Modal } from './Modal'
import { TierPicker } from './Bits'
import { MatIcon } from './GameIcon'
import { useDialog } from './dialogContext'

export type ConsuInput = Omit<Consu, 'id'> & { id?: string }
export interface OcrInfo {
  image: string
  text: string
  warnings: Msg[]
  notes: Msg[]
}

interface Props {
  open: boolean
  initial: Partial<Consu> | null
  ocr?: OcrInfo
  onSave: (c: ConsuInput) => void
  onClose: () => void
}

type IngRow = { qty: string; name: string }
type EffRow = { stat: string; min: string; max: string }
const s = (v: unknown) => (v == null ? '' : String(v))
const n = (v: string, def = 0) => (v.trim() === '' || isNaN(Number(v)) ? def : Number(v))
const EMPTY_SLOTS = ['', '', '', '', '', '']
const countKey = (list: { name: string; qty: number }[]) => ingredientsKey(mergeIngredients(list))
function mergeIngredients(list: { name: string; qty: number }[]) {
  const map = new Map<string, { name: string; qty: number }>()
  for (const i of list) {
    const cur = map.get(i.name.toLowerCase())
    if (cur) cur.qty += i.qty
    else map.set(i.name.toLowerCase(), { ...i })
  }
  return [...map.values()]
}
const clearError = (e: ChangeEvent<HTMLInputElement>) => e.target.setCustomValidity('')

export function EditorDialog({ open, initial, ocr, onSave, onClose }: Props) {
  const { t } = useI18n()
  const dialog = useDialog()
  const nameRef = useRef<HTMLInputElement>(null)
  const durationRef = useRef<HTMLInputElement>(null)
  const c = initial ?? {}
  const [name, setName] = useState(s(c.name))
  const [type, setType] = useState<ConsuType>(c.type || 'potion')
  const [category, setCategory] = useState<CategoryId | ''>(c.category ?? '')
  const [profKind, setProfKind] = useState<ProfKind>(c.profKind ?? guessProfKind(c.effects ?? []) ?? 'speed')
  const [level, setLevel] = useState(s(c.level ?? '117-119'))
  const [matTiers, setMatTiers] = useState<number[]>(materialsOf(c.type || 'potion', c.matTiers).map((m) => m.tier))
  const [charges, setCharges] = useState(s(c.charges ?? 3))
  const [duration, setDuration] = useState(s(c.duration))
  const [hash, setHash] = useState(s(c.hash))
  const [note, setNote] = useState(s(c.note))
  const [ings, setIngs] = useState<IngRow[]>(
    c.ingredients?.length ? c.ingredients.map((i) => ({ qty: s(i.qty), name: i.name })) : [{ qty: '', name: '' }],
  )
  const [slots, setSlots] = useState<string[]>(c.slots?.length === 6 ? c.slots : EMPTY_SLOTS)
  const [effs, setEffs] = useState<EffRow[]>(
    c.effects?.length ? c.effects.map((e) => ({ stat: e.stat, min: s(e.min), max: s(e.max) })) : [{ stat: '', min: '', max: '' }],
  )

  const ingredients = mergeIngredients(ings.filter((i) => i.name.trim()).map((i) => ({ name: i.name.trim(), qty: Math.max(1, Math.round(n(i.qty, 1))) })))
  const slotsUsed = slots.some(Boolean)
  const slotsOk = !slotsUsed || countKey(slots.filter(Boolean).map((name) => ({ name, qty: 1 }))) === countKey(ingredients)
  const slotNames = [...new Set([...ingredients.map((i) => i.name), ...slots.filter(Boolean)])]
  const fillSlots = () => setSlots([...ingredients.flatMap((i) => Array<string>(i.qty).fill(i.name)), ...EMPTY_SLOTS].slice(0, 6))

  const snapshot = JSON.stringify([name, type, category, profKind, level, matTiers, charges, duration, hash, note, ings, slots, effs])
  const [initialSnapshot] = useState(snapshot)
  const requestClose = async () => {
    if (snapshot !== initialSnapshot) {
      const ok = await dialog.confirm({ title: t('editor.discardTitle'), message: t('editor.discardMsg'), okText: t('editor.discard'), danger: true, icon: '⚠️' })
      if (!ok) return
    }
    onClose()
  }

  const reject = (input: HTMLInputElement | null, msg: string) => {
    input?.setCustomValidity(msg)
    input?.reportValidity()
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    if (!name.trim()) return reject(nameRef.current, t('editor.nameRequired'))
    const dur = parseDuration(duration)
    if (duration.trim() && dur === null) return reject(durationRef.current, t('editor.durationInvalid'))
    onSave({
      id: c.id,
      name: name.trim(),
      type,
      category: category || null,
      profKind: category === 'prof' ? profKind : null,
      level: level.trim(),
      matTiers,
      charges: charges.trim() === '' ? null : n(charges),
      duration: dur ?? '',
      hash: hash.trim(),
      note: note.trim(),
      ingredients,
      slots: slotsUsed && slotsOk ? slots : [],
      effects: effs
        .filter((e) => e.stat.trim())
        .map((e) => ({ stat: e.stat.trim(), min: Math.min(n(e.min), n(e.max)), max: Math.max(n(e.min), n(e.max)) })),
    })
  }

  const edit = <T,>(list: T[], set: (l: T[]) => void, i: number, patch: Partial<T>) =>
    set(list.map((row, k) => (k === i ? { ...row, ...patch } : row)))

  const title = c.id ? t('editor.titleEdit', { name: c.name ?? '' }) : ocr ? t('editor.titleOcr') : t('editor.titleAdd')

  return (
    <Modal open={open} onClose={requestClose}>
      <form onSubmit={submit}>
        <h2>{title}</h2>

        {ocr && (
          <div className="ocr-box">
            <img src={ocr.image} alt={t('editor.ocrAlt')} />
            <ul className="ocr-warn">
              {ocr.warnings.length ? (
                ocr.warnings.map((w) => <li key={w.key}>⚠️ {t(w.key, w.params)}</li>)
              ) : (
                <li className="ok">{t('editor.ocrOk')}</li>
              )}
              {ocr.notes.map((w) => (
                <li key={w.key} className="ok">
                  ✅ {t(w.key, w.params)}
                </li>
              ))}
            </ul>
            <p>{t('editor.ocrHint')}</p>
            <details>
              <summary>{t('editor.ocrText')}</summary>
              <pre>{ocr.text}</pre>
            </details>
          </div>
        )}

        <div className="form-grid">
          <label>
            {t('field.name')} <input
              ref={nameRef}
              value={name}
              onChange={(e) => {
                clearError(e)
                setName(e.target.value)
              }}
              placeholder="Def/Agi"
              autoFocus={!!ocr}
            />
          </label>
          <label>
            {t('field.type')}
            <select value={type} onChange={(e) => setType(e.target.value as ConsuType)}>
              {TYPE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {TYPES[k].label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('field.category')}
            <select
              value={category}
              onChange={(e) => {
                const next = e.target.value as CategoryId | ''
                setCategory(next)
                if (next === 'prof') {
                  const effects = effs.map((x) => ({ stat: x.stat, min: n(x.min), max: n(x.max) }))
                  setProfKind(guessProfKind(effects) ?? profKind)
                }
              }}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
              <option value="">
                {UNCATEGORIZED.icon} {UNCATEGORIZED.name}
              </option>
            </select>
          </label>
          {category === 'prof' && (
            <label>
              {t('field.profKind')}
              <select value={profKind} onChange={(e) => setProfKind(e.target.value as ProfKind)}>
                {PROF_KIND_OPTIONS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.icon} {k.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {t('field.level')} <input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="117-119" />
          </label>
          <label>
            {t('field.charges')} <input type="number" min={0} value={charges} onChange={(e) => setCharges(e.target.value)} placeholder="3" />
          </label>
          <label>
            {t('field.duration')} <input
              ref={durationRef}
              value={duration}
              onChange={(e) => {
                clearError(e)
                setDuration(e.target.value)
              }}
              placeholder="810-816"
              title={t('editor.durationInvalid')}
            />
          </label>
          <label>
            {t('field.hash')} <input value={hash} onChange={(e) => setHash(e.target.value)} placeholder="CR-..." />
          </label>
        </div>

        <fieldset>
          <legend>
            {t('editor.materials')} <small className="muted">{t('editor.materialsFixed')}</small>
          </legend>
          <ul className="plain">
            {materialsOf(type, matTiers).map((m, i) => (
              <li key={m.name} className="mat-tier">
                <span>
                  <b className="qty">{m.qty}x</b> <MatIcon name={m.name} /> {m.name}
                </span>
                <TierPicker
                  value={m.tier}
                  label={t('editor.tierOf', { name: m.name })}
                  onChange={(tier) => setMatTiers(matTiers.map((x, k) => (k === i ? tier : x)))}
                />
              </li>
            ))}
          </ul>
        </fieldset>

        <fieldset>
          <legend>{t('editor.ingredients')}</legend>
          <div className="rows">
            {ings.map((row, i) => (
              <div className="row" key={i}>
                <input type="number" min={1} step={1} placeholder={t('editor.qty')} value={row.qty} onChange={(e) => edit(ings, setIngs, i, { qty: e.target.value })} />
                <input className="grow" placeholder="Rock-Hard Beak" value={row.name} onChange={(e) => edit(ings, setIngs, i, { name: e.target.value })} />
                <button type="button" className="icon-btn" title={t('editor.removeRow')} onClick={() => setIngs(ings.filter((_, k) => k !== i))}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn small" onClick={() => setIngs([...ings, { qty: '', name: '' }])}>
            {t('editor.addIng')}
          </button>
        </fieldset>

        <fieldset>
          <legend>
            {t('editor.slots')} <small className="muted">{t('editor.slotsHint')}</small>
          </legend>
          <div className="slot-grid">
            {slots.map((v, i) => (
              <label key={i} className="slot-cell">
                Ing {i + 1}
                <select value={v} onChange={(e) => setSlots(slots.map((x, k) => (k === i ? e.target.value : x)))}>
                  <option value="">—</option>
                  {slotNames.map((nm) => (
                    <option key={nm} value={nm}>
                      {nm}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {!slotsOk && <p className="slot-warn">⚠️ {t('editor.slotsMismatch')}</p>}
          <div className="slot-actions">
            <button type="button" className="btn small" disabled={!ingredients.length} onClick={fillSlots}>
              {t('editor.slotsFill')}
            </button>
            <button type="button" className="btn small" disabled={!slotsUsed} onClick={() => setSlots(EMPTY_SLOTS)}>
              {t('editor.slotsClear')}
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend>{t('editor.effects')}</legend>
          <div className="rows">
            {effs.map((row, i) => (
              <div className="row" key={i}>
                <input className="grow" placeholder={t('editor.statPh')} value={row.stat} onChange={(e) => edit(effs, setEffs, i, { stat: e.target.value })} />
                <input type="number" step="any" placeholder="min" value={row.min} onChange={(e) => edit(effs, setEffs, i, { min: e.target.value })} />
                <input type="number" step="any" placeholder="max" value={row.max} onChange={(e) => edit(effs, setEffs, i, { max: e.target.value })} />
                <button type="button" className="icon-btn" title={t('editor.removeRow')} onClick={() => setEffs(effs.filter((_, k) => k !== i))}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn small" onClick={() => setEffs([...effs, { stat: '', min: '', max: '' }])}>
            {t('editor.addEff')}
          </button>
        </fieldset>

        <label>
          {t('field.note')} <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>

        <menu>
          <button type="button" className="btn" onClick={requestClose}>{t('editor.cancel')}</button>
          <button type="submit" className="btn primary">{t('editor.save')}</button>
        </menu>
      </form>
    </Modal>
  )
}
