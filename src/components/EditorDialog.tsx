// Form thêm / sửa consu (cũng dùng để kiểm tra dữ liệu đọc từ ảnh)
import { useState, type FormEvent } from 'react'
import { MATERIALS, TYPES, TYPE_KEYS } from '../config'
import type { Consu, ConsuType } from '../types'
import { Modal } from './Modal'
import { Stars } from './Bits'

export type ConsuInput = Omit<Consu, 'id'> & { id?: string }
export interface OcrInfo {
  image: string
  text: string
  warnings: string[]
}

interface Props {
  open: boolean
  initial: Partial<Consu> | null // có id → đang sửa; không id → thêm mới
  ocr?: OcrInfo
  onSave: (c: ConsuInput) => void
  onClose: () => void
}

// Ô nhập dạng chữ để gõ thoải mái, lưu mới đổi sang số
type IngRow = { qty: string; name: string }
type EffRow = { stat: string; min: string; max: string }
const s = (v: unknown) => (v == null ? '' : String(v))
const n = (v: string, def = 0) => (v.trim() === '' || isNaN(Number(v)) ? def : Number(v))

export function EditorDialog({ open, initial, ocr, onSave, onClose }: Props) {
  const c = initial ?? {}
  const [name, setName] = useState(s(c.name))
  const [type, setType] = useState<ConsuType>(c.type || 'potion')
  const [level, setLevel] = useState(s(c.level ?? '117-119'))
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
      level: level.trim(),
      charges: charges.trim() === '' ? null : n(charges),
      duration: duration.trim(),
      hash: hash.trim(),
      note: note.trim(),
      ingredients: ings.filter((i) => i.name.trim()).map((i) => ({ name: i.name.trim(), qty: n(i.qty, 1) })),
      effects: effs.filter((e) => e.stat.trim()).map((e) => ({ stat: e.stat.trim(), min: n(e.min), max: n(e.max) })),
    })
  }

  // Sửa 1 ô trong danh sách dòng
  const edit = <T,>(list: T[], set: (l: T[]) => void, i: number, patch: Partial<T>) =>
    set(list.map((row, k) => (k === i ? { ...row, ...patch } : row)))

  const title = c.id ? `Sửa: ${c.name}` : ocr ? 'Kiểm tra dữ liệu từ ảnh' : 'Thêm consu'

  return (
    <Modal open={open} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{title}</h2>

        {ocr && (
          <div className="ocr-box">
            <img src={ocr.image} alt="Ảnh vừa đọc" />
            <ul className="ocr-warn">
              {ocr.warnings.length ? (
                ocr.warnings.map((w) => <li key={w}>⚠️ {w}</li>)
              ) : (
                <li className="ok">✅ Ảnh hợp lệ, đã đọc đủ thông tin.</li>
              )}
            </ul>
            <p>
              Dữ liệu được đọc tự động, hãy so lại với ảnh (nhất là <b>tên ingredient</b> và <b>hash</b>) rồi đặt tên.
            </p>
            <details>
              <summary>Chữ đọc được từ ảnh</summary>
              <pre>{ocr.text}</pre>
            </details>
          </div>
        )}

        <div className="form-grid">
          <label>
            Tên <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Def/Agi" autoFocus={!!ocr} />
          </label>
          <label>
            Loại
            <select value={type} onChange={(e) => setType(e.target.value as ConsuType)}>
              {TYPE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {TYPES[k].icon} {TYPES[k].label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Level <input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="117-119" />
          </label>
          <label>
            Charges <input type="number" min={0} value={charges} onChange={(e) => setCharges(e.target.value)} placeholder="3" />
          </label>
          <label>
            Duration (giây) <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="810-816" />
          </label>
          <label>
            Hash <input value={hash} onChange={(e) => setHash(e.target.value)} placeholder="CR-..." />
          </label>
        </div>

        <fieldset>
          <legend>
            Materials <small className="muted">(cố định theo loại)</small>
          </legend>
          <ul className="plain">
            {MATERIALS[type].map((m) => (
              <li key={m.name}>
                <b className="qty">{m.qty}x</b> {m.name} <Stars tier={m.tier} />
              </li>
            ))}
          </ul>
        </fieldset>

        <fieldset>
          <legend>Ingredients</legend>
          <div className="rows">
            {ings.map((row, i) => (
              <div className="row" key={i}>
                <input type="number" placeholder="SL" value={row.qty} onChange={(e) => edit(ings, setIngs, i, { qty: e.target.value })} />
                <input className="grow" placeholder="Rock-Hard Beak" value={row.name} onChange={(e) => edit(ings, setIngs, i, { name: e.target.value })} />
                <button type="button" className="icon-btn" title="Xoá dòng" onClick={() => setIngs(ings.filter((_, k) => k !== i))}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn small" onClick={() => setIngs([...ings, { qty: '', name: '' }])}>
            + Ingredient
          </button>
        </fieldset>

        <fieldset>
          <legend>Hiệu ứng</legend>
          <div className="rows">
            {effs.map((row, i) => (
              <div className="row" key={i}>
                <input className="grow" placeholder="Stat (Defense, Fire Damage %…)" value={row.stat} onChange={(e) => edit(effs, setEffs, i, { stat: e.target.value })} />
                <input type="number" step="any" placeholder="min" value={row.min} onChange={(e) => edit(effs, setEffs, i, { min: e.target.value })} />
                <input type="number" step="any" placeholder="max" value={row.max} onChange={(e) => edit(effs, setEffs, i, { max: e.target.value })} />
                <button type="button" className="icon-btn" title="Xoá dòng" onClick={() => setEffs(effs.filter((_, k) => k !== i))}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn small" onClick={() => setEffs([...effs, { stat: '', min: '', max: '' }])}>
            + Hiệu ứng
          </button>
        </fieldset>

        <label>
          Ghi chú <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>

        <menu>
          <button type="button" className="btn" onClick={onClose}>Huỷ</button>
          <button type="submit" className="btn primary">Lưu</button>
        </menu>
      </form>
    </Modal>
  )
}
