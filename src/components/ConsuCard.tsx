/*
 * Thẻ hiển thị 1 consu: loại, level, nút craft / sửa / xoá, tên, hiệu ứng (min – max, màu nguyên tố),
 * materials, ingredients (nhiều nhất xếp trước, rê chuột để xem nơi drop), ghi chú, charges, thời gian và hash bấm để copy.
 */
import { materialsOf, TYPES } from '../config'
import { useI18n } from '../i18n/i18nContext'
import { fmtDuration, splitStat } from '../lib/format'
import type { Consu, Effect } from '../types'
import { Breakable, ItemRow, Stars, StatLabel } from './Bits'
import { IngredientRow } from './IngredientRow'

interface Props {
  consu: Consu
  onCraft: () => void
  onEdit: () => void
  onDelete: () => void
  onCopyHash: () => void
}

export function ConsuCard({ consu: c, onCraft, onEdit, onDelete, onCopyHash }: Props) {
  const { t } = useI18n()
  const type = TYPES[c.type]
  return (
    <article className={`card t-${c.type}`}>
      <header className="card-head">
        <div className="card-top">
          <span className="badge">{type.label}</span>
          <span className="lv">Lv {c.level || '?'}</span>
          <div className="card-actions">
            <button className="icon-btn" title={t('card.addCraft')} onClick={onCraft}>🛠</button>
            <button className="icon-btn" title={t('card.edit')} onClick={onEdit}>✏️</button>
            <button className="icon-btn" title={t('card.delete')} onClick={onDelete}>🗑️</button>
          </div>
        </div>
        <div className="card-name">
          <div className="card-icon">{type.icon}</div>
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
          <h4>
            {t('card.materials')}
          </h4>
          <ul className="item-list">
            {materialsOf(c.type, c.matTiers).map((m) => (
              <ItemRow key={m.name} name={m.name} qty={m.qty} extra={<Stars tier={m.tier} />} />
            ))}
          </ul>
        </section>
        <section>
          <h4>{t('card.ingredients')}</h4>
          <ul className="item-list">
            {c.ingredients.length ? (
              [...c.ingredients].sort((a, b) => b.qty - a.qty).map((i) => <IngredientRow key={i.name} name={i.name} qty={i.qty} />)
            ) : (
              <li className="muted">—</li>
            )}
          </ul>
        </section>
      </div>

      {c.note && <p className="note">{c.note}</p>}

      <footer className="card-foot">
        <span title={t('card.chargesTitle')}>🔋 {t('card.charges', { n: c.charges ?? '?' })}</span>
        <span title={t('card.durationTitle', { d: c.duration })}>⏱ {fmtDuration(c.duration)}</span>
        {c.hash && (
          <button className="hash" title={t('card.copyHash')} onClick={onCopyHash}>
            📋 {c.hash}
          </button>
        )}
      </footer>
    </article>
  )
}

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
