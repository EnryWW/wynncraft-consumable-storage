// Thẻ hiển thị 1 consu
import { MATERIALS, TYPES } from '../config'
import { fmtDuration, matPerCraft, splitStat } from '../lib/format'
import type { Consu, Effect } from '../types'
import { Breakable, ItemRow, Stars, StatLabel } from './Bits'

interface Props {
  consu: Consu
  speed: boolean
  onCraft: () => void
  onEdit: () => void
  onDelete: () => void
  onCopyHash: () => void
}

export function ConsuCard({ consu: c, speed, onCraft, onEdit, onDelete, onCopyHash }: Props) {
  const t = TYPES[c.type]
  return (
    <article className={`card t-${c.type}`}>
      <header className="card-head">
        <div className="card-top">
          <span className="badge">{t.label}</span>
          <span className="lv">Lv {c.level || '?'}</span>
          <div className="card-actions">
            <button className="icon-btn" title="Thêm 1 vào Craft" onClick={onCraft}>🛠</button>
            <button className="icon-btn" title="Sửa" onClick={onEdit}>✏️</button>
            <button className="icon-btn" title="Xoá" onClick={onDelete}>🗑️</button>
          </div>
        </div>
        <div className="card-name">
          <div className="card-icon">{t.icon}</div>
          <h3 title={c.name}>
            <Breakable text={c.name} />
          </h3>
        </div>
      </header>

      {c.effects.length > 0 && (
        <ul className="effects">
          {c.effects.map((e, i) => (
            <EffectRow key={i} effect={e} />
          ))}
        </ul>
      )}

      <div className="recipe">
        <section>
          <h4>Materials {speed && <span className="speed-tag">⚡ ½</span>}</h4>
          <ul className="item-list">
            {MATERIALS[c.type].map((m) => (
              <ItemRow key={m.name} name={m.name} qty={matPerCraft(m.qty, speed)} extra={<Stars tier={m.tier} />} />
            ))}
          </ul>
        </section>
        <section>
          <h4>Ingredients</h4>
          <ul className="item-list">
            {c.ingredients.length ? (
              c.ingredients.map((i) => <ItemRow key={i.name} name={i.name} qty={i.qty} />)
            ) : (
              <li className="muted">—</li>
            )}
          </ul>
        </section>
      </div>

      {c.note && <p className="note">{c.note}</p>}

      <footer className="card-foot">
        <span title="Số lần dùng của 1 consu">🔋 {c.charges ?? '?'} charges</span>
        <span title={`${c.duration} giây`}>⏱ {fmtDuration(c.duration)}</span>
        {c.hash && (
          <button className="hash" title="Bấm để copy hash" onClick={onCopyHash}>
            📋 {c.hash}
          </button>
        )}
      </footer>
    </article>
  )
}

// Giống WynnBuilder: không ghi dấu "+", số âm có "-" (màu xanh/đỏ phân biệt)
function EffectRow({ effect: e }: { effect: Effect }) {
  const { name, unit } = splitStat(e.stat)
  const cls = (v: number) => (v < 0 ? 'neg' : 'pos')
  return (
    <li>
      <b className={cls(e.min)}>
        {e.min}
        {unit}
      </b>
      <span>
        <StatLabel name={name} />
      </span>
      <b className={cls(e.max)}>
        {e.max}
        {unit}
      </b>
    </li>
  )
}
