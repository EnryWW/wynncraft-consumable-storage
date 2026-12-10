/*
 * Hộp thoại Craft: cột trái tìm và chọn consu; cột phải là danh sách đã chọn với nút −/+ và số charges nhận được,
 * tổng materials (có nút Speed) và ingredients tính theo stack 64, copy danh sách, xoá hết.
 */
import { useMemo, useState } from 'react'
import { categoryOf, CONFIG, MATERIALS, PROF_KIND_OPTIONS, TYPES } from '../config'
import { craftText, craftTotals } from '../lib/craft'
import { fmtDuration, matPerCraft } from '../lib/format'
import { useI18n } from '../i18n/i18nContext'
import type { Consu, CraftRow } from '../types'
import { StackQty, Stars } from './Bits'
import { Modal } from './Modal'
import { useDialog } from './dialogContext'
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
  const dialog = useDialog()
  const { t } = useI18n()
  const [query, setQuery] = useState('')

  const totals = useMemo(() => craftTotals(craft, consumables, speed), [craft, consumables, speed])
  const options = consumables.filter((c) =>
    !query || [c.name, c.type, ...c.ingredients.map((i) => i.name)].join(' ').toLowerCase().includes(query.toLowerCase()),
  )

  const copy = async () => {
    if (!totals.rows.length) return toast(t('craft.listEmpty'))
    const text = craftText(totals, speed, t)
    try {
      await navigator.clipboard.writeText(text)
      toast(t('craft.copied'))
    } catch {
      await dialog.prompt({ title: t('craft.copyPrompt'), message: t('dialog.copyManual'), defaultValue: text, readOnly: true, multiline: true, icon: '📋' })
    }
  }

  return (
    <Modal open={open} onClose={onClose} className="craft-dialog">
      <header className="craft-head">
        <h2>🛠 Craft</h2>
        <label className="toggle" title={t('craft.speedTitle')}>
          <input type="checkbox" checked={speed} onChange={(e) => onSpeed(e.target.checked)} />
          <span>⚡ Speed</span>
        </label>
        <button className="icon-btn close" title={t('craft.close')} onClick={onClose}>✕</button>
      </header>

      <div className="craft-body">
        <section className="picker">
          <h3>{t('craft.addTitle')}</h3>
          <input
            type="search"
            className="craft-search"
            placeholder={t('craft.searchPh')}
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
                  <li key={c.id} className={`opt t-${c.type}`} title={t('craft.optTitle')} onClick={() => onAdd(c.id)}>
                    <span className="opt-icon">{TYPES[c.type].icon}</span>
                    <div className="opt-main">
                      <div className="opt-name">
                        {c.name}{' '}
                        <small>
                          {categoryOf(c.category).icon} {TYPES[c.type].label}
                          {c.profKind && ` · ${PROF_KIND_OPTIONS.find((k) => k.id === c.profKind)?.name}`} · Lv {c.level || '?'}
                        </small>
                      </div>
                      <div className="opt-line">🧩 {c.ingredients.map((i) => `${i.qty}x ${i.name}`).join(' · ') || '—'}</div>
                      <div className="opt-line muted">
                        📦 {MATERIALS[c.type].map((m) => `${matPerCraft(m.qty, speed)}x ${m.name}`).join(' · ')}
                      </div>
                    </div>
                    <div className="opt-side">
                      <span title={t('craft.time')}>⏱ {fmtDuration(c.duration)}</span>
                      <span title={t('craft.chargesEach')}>🔋 {c.charges ?? '?'}</span>
                    </div>
                    <span className="opt-add">{chosen ? `×${chosen.count}` : '＋'}</span>
                  </li>
                )
              })
            ) : (
              <li className="empty small">{t('craft.noResult')}</li>
            )}
          </ul>
        </section>

        <section className="craft-right">
          <h3>
            {t('craft.chosen')} {totals.rows.length > 0 && <small className="muted">{t('craft.kinds', { n: totals.rows.length })}</small>}
          </h3>
          {totals.rows.length === 0 && <p className="empty small">{t('craft.empty')}</p>}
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
                  <div className="stepper" title={t('craft.countTitle')}>
                    <button disabled={count <= 1} onClick={() => onSet(c.id, count - 1)}>−</button>
                    <input type="number" min={1} value={count} onChange={(e) => onSet(c.id, Number(e.target.value))} />
                    <button onClick={() => onSet(c.id, count + 1)}>＋</button>
                  </div>
                  <div className="yield" title={t('craft.yieldTitle', { count, per })}>
                    <span className="yield-big">{per * count}</span>
                    <span className="yield-unit">charges</span>
                    <small>
                      {count} {TYPES[c.type].label.toLowerCase()} × {per}
                    </small>
                  </div>
                  <button className="icon-btn" title={t('craft.remove')} onClick={() => onRemove(c.id)}>✕</button>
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
                <span className="yield-big">{totals.charges}</span> charges
              </div>
            </div>
          )}
        </section>
      </div>

      <footer className="craft-foot">
        <button
          className="btn danger"
          onClick={async () => {
            if (!totals.rows.length) return
            const ok = await dialog.confirm({
              title: t('craft.confirmClear'),
              message: t('craft.confirmClearMsg'),
              okText: t('dialog.clear'),
              danger: true,
            })
            if (ok) onClear()
          }}
        >
          {t('craft.clear')}
        </button>
        <button className="btn primary" onClick={copy}>{t('craft.copy')}</button>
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
