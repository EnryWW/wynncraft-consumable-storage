// Hộp thoại 🛠 Craft
//  - Cột trái: tìm + chọn consu (bấm để thêm 1 lần craft, Enter thêm món đầu tiên)
//  - Cột phải: consu đã chọn (−/+), số charges nhận được, tổng nguyên liệu theo stack 64
import { useMemo, useState } from 'react'
import { CONFIG, MATERIALS, TYPES } from '../config'
import { craftText, craftTotals } from '../lib/craft'
import { fmtDuration, matPerCraft } from '../lib/format'
import type { Consu, CraftRow } from '../types'
import { StackQty, Stars } from './Bits'
import { Modal } from './Modal'
import { useToast } from './toastContext'

interface Props {
  open: boolean
  onClose: () => void
  consumables: Consu[]
  craft: CraftRow[]
  speed: boolean
  onSpeed: (on: boolean) => void
  onAdd: (id: string) => void
  onSet: (id: string, count: number) => void
  onRemove: (id: string) => void
  onClear: () => void
}

export function CraftDialog(props: Props) {
  const { open, onClose, consumables, craft, speed, onSpeed, onAdd, onSet, onRemove, onClear } = props
  const toast = useToast()
  const [query, setQuery] = useState('')

  const totals = useMemo(() => craftTotals(craft, consumables, speed), [craft, consumables, speed])
  const options = consumables.filter((c) =>
    !query || [c.name, c.type, ...c.ingredients.map((i) => i.name)].join(' ').toLowerCase().includes(query.toLowerCase()),
  )

  const copy = async () => {
    if (!totals.rows.length) return toast('Danh sách đang trống')
    const text = craftText(totals, speed)
    try {
      await navigator.clipboard.writeText(text)
      toast('Đã copy danh sách craft')
    } catch {
      prompt('Copy danh sách:', text)
    }
  }

  return (
    <Modal open={open} onClose={onClose} className="craft-dialog">
      <header className="craft-head">
        <h2>🛠 Craft</h2>
        <label className="toggle" title="Speed: materials giảm một nửa">
          <input type="checkbox" checked={speed} onChange={(e) => onSpeed(e.target.checked)} />
          <span>⚡ Speed</span>
        </label>
        <button className="icon-btn close" title="Đóng" onClick={onClose}>✕</button>
      </header>

      <div className="craft-body">
        {/* Cột trái: chọn consu */}
        <section className="picker">
          <h3>Thêm consu</h3>
          <input
            type="search"
            className="craft-search"
            placeholder="🔍 Tìm consu… (Enter để thêm)"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && options[0]) {
                e.preventDefault()
                onAdd(options[0].id)
              }
            }}
          />
          <ul className="options">
            {options.length ? (
              options.map((c) => {
                const chosen = craft.find((r) => r.id === c.id)
                return (
                  <li key={c.id} className={`opt t-${c.type}`} title="Bấm để thêm 1 lần craft" onClick={() => onAdd(c.id)}>
                    <span className="opt-icon">{TYPES[c.type].icon}</span>
                    <div className="opt-main">
                      <div className="opt-name">
                        {c.name} <small>{TYPES[c.type].label} · Lv {c.level || '?'}</small>
                      </div>
                      <div className="opt-line">🧩 {c.ingredients.map((i) => `${i.qty}x ${i.name}`).join(' · ') || '—'}</div>
                      <div className="opt-line muted">
                        📦 {MATERIALS[c.type].map((m) => `${matPerCraft(m.qty, speed)}x ${m.name}`).join(' · ')}
                      </div>
                    </div>
                    <div className="opt-side">
                      <span title="Thời gian">⏱ {fmtDuration(c.duration)}</span>
                      <span title="Charges mỗi consu">🔋 {c.charges ?? '?'}</span>
                    </div>
                    <span className="opt-add">{chosen ? `×${chosen.count}` : '＋'}</span>
                  </li>
                )
              })
            ) : (
              <li className="empty small">Không tìm thấy consu nào.</li>
            )}
          </ul>
        </section>

        {/* Cột phải: đã chọn + tổng */}
        <section className="craft-right">
          <h3>
            Đã chọn {totals.rows.length > 0 && <small className="muted">({totals.rows.length} loại)</small>}
          </h3>
          {totals.rows.length === 0 && <p className="empty small">Chưa chọn consu nào, hãy bấm vào danh sách bên trái.</p>}
          <ul className="sel-list">
            {totals.rows.map(({ consu: c, count }) => {
              const per = c.charges ?? 0
              return (
                <li key={c.id} className={`sel t-${c.type}`}>
                  <span className="opt-icon">{TYPES[c.type].icon}</span>
                  <div className="sel-main">
                    <b>{c.name}</b>
                    <small>⏱ {fmtDuration(c.duration)} · 🔋 {per}/consu</small>
                  </div>
                  <div className="stepper" title="Số lần craft">
                    <button disabled={count <= 1} onClick={() => onSet(c.id, count - 1)}>−</button>
                    <input type="number" min={1} value={count} onChange={(e) => onSet(c.id, Number(e.target.value))} />
                    <button onClick={() => onSet(c.id, count + 1)}>＋</button>
                  </div>
                  <div className="yield" title={`${count} consu × ${per} charges`}>
                    <span className="yield-big">{per * count}</span>
                    <span className="yield-unit">charges</span>
                    <small>
                      {count} {TYPES[c.type].label.toLowerCase()} × {per}
                    </small>
                  </div>
                  <button className="icon-btn" title="Bỏ khỏi danh sách" onClick={() => onRemove(c.id)}>✕</button>
                </li>
              )
            })}
          </ul>

          {totals.rows.length > 0 && (
            <div className="totals">
              <div className="tot-col">
                <h4>📦 Materials {speed && <span className="speed-tag">⚡ ½</span>}</h4>
                <ul>
                  {totals.mats.map((m) => (
                    <TotalLine key={`${m.name}${m.tier}`} name={m.name} qty={m.qty} tier={m.tier} />
                  ))}
                </ul>
              </div>
              <div className="tot-col">
                <h4>🧩 Ingredients</h4>
                <ul>
                  {totals.ings.length ? (
                    totals.ings.map((i) => <TotalLine key={i.name} name={i.name} qty={i.qty} />)
                  ) : (
                    <li className="muted">—</li>
                  )}
                </ul>
              </div>
              <div className="tot-sum">
                Tổng nhận được: <span className="yield-big">{totals.charges}</span> charges
              </div>
            </div>
          )}
        </section>
      </div>

      <footer className="craft-foot">
        <button
          className="btn danger"
          onClick={() => totals.rows.length && confirm('Xoá hết danh sách craft?') && onClear()}
        >
          🗑 Xoá hết
        </button>
        <button className="btn primary" onClick={copy}>📋 Copy danh sách</button>
      </footer>
    </Modal>
  )
}

function TotalLine({ name, qty, tier }: { name: string; qty: number; tier?: number }) {
  return (
    <li>
      <span className="t-name">
        {name} {tier !== undefined && <Stars tier={tier} />}
      </span>
      <span className="t-qty">
        <StackQty n={qty} />
      </span>
      {qty >= CONFIG.stackSize && <small className="t-raw">{qty}</small>}
    </li>
  )
}
