/*
 * Form thêm / sửa consu, cũng dùng để kiểm tra dữ liệu đọc từ ảnh (hiện ảnh, cảnh báo, ghi chú cấp material, chữ đọc được).
 * Có id là sửa, không có id là thêm mới; materials có số lượng cố định theo loại, bấm sao để chọn cấp 1-3 cho từng material; category chọn từ danh sách có sẵn,
 * chọn Prof Consumables thì có thêm mục Gathering Speed / Gathering XP / cả hai (tự chọn sẵn theo hiệu ứng).
 */
import { useState, type FormEvent } from 'react'
import { CATEGORIES, guessProfKind, materialsOf, PROF_KIND_OPTIONS, TYPES, TYPE_KEYS, UNCATEGORIZED } from '../config'
import { useI18n, type Msg } from '../i18n/i18nContext'
import type { CategoryId, Consu, ConsuType, ProfKind } from '../types'
import { Modal } from './Modal'
import { TierPicker } from './Bits'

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

export function EditorDialog({ open, initial, ocr, onSave, onClose }: Props) {
  const { t } = useI18n()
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
  const [effs, setEffs] = useState<EffRow[]>(
    c.effects?.length ? c.effects.map((e) => ({ stat: e.stat, min: s(e.min), max: s(e.max) })) : [{ stat: '', min: '', max: '' }],
  )

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    onSave({
      id: c.id,
      name: name.trim(),
      type,
      category: category || null,
      profKind: category === 'prof' ? profKind : null,
      level: level.trim(),
      matTiers,
      charges: charges.trim() === '' ? null : n(charges),
      duration: duration.trim(),
      hash: hash.trim(),
      note: note.trim(),
      ingredients: ings.filter((i) => i.name.trim()).map((i) => ({ name: i.name.trim(), qty: n(i.qty, 1) })),
      effects: effs.filter((e) => e.stat.trim()).map((e) => ({ stat: e.stat.trim(), min: n(e.min), max: n(e.max) })),
    })
  }

  const edit = <T,>(list: T[], set: (l: T[]) => void, i: number, patch: Partial<T>) =>
    set(list.map((row, k) => (k === i ? { ...row, ...patch } : row)))

  const title = c.id ? t('editor.titleEdit', { name: c.name ?? '' }) : ocr ? t('editor.titleOcr') : t('editor.titleAdd')

  return (
    <Modal open={open} onClose={onClose}>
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
            {t('field.name')} <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Def/Agi" autoFocus={!!ocr} />
          </label>
          <label>
            {t('field.type')}
            <select value={type} onChange={(e) => setType(e.target.value as ConsuType)}>
              {TYPE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {TYPES[k].icon} {TYPES[k].label}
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
            {t('field.duration')} <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="810-816" />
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
                  <b className="qty">{m.qty}x</b> {m.name}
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
                <input type="number" placeholder={t('editor.qty')} value={row.qty} onChange={(e) => edit(ings, setIngs, i, { qty: e.target.value })} />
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
          <button type="button" className="btn" onClick={onClose}>{t('editor.cancel')}</button>
          <button type="submit" className="btn primary">{t('editor.save')}</button>
        </menu>
      </form>
    </Modal>
  )
}
