/*
 * Thẻ hiển thị 1 consu: icon loại, level, nút + Craft (nổi bật) / xem công thức (bảng 6 ô ingredient đúng vị trí) / sửa / xoá, tên, hiệu ứng (min – max, màu nguyên tố),
 * materials, ingredients (nhiều nhất xếp trước, rê chuột để xem nơi drop), ghi chú, charges, thời gian và hash (bấm để copy link WynnBuilder của công thức).
 */
import { materialsOf, TYPES } from '../config'
import { useI18n } from '../i18n/i18nContext'
import { fmtDuration } from '../lib/format'
import type { Consu } from '../types'
import { Breakable, EffectList, ItemRow, Stars } from './Bits'
import { IngredientRow } from './IngredientRow'
import { TypeIcon } from './GameIcon'

interface Props {
  consu: Consu
  onCraft: () => void
  onRecipe: () => void
  onEdit: () => void
  onDelete: () => void
  onCopyLink: () => void
}

export function ConsuCard({ consu: c, onCraft, onRecipe, onEdit, onDelete, onCopyLink }: Props) {
  const { t } = useI18n()
  const type = TYPES[c.type]
  return (
    <article className={`card t-${c.type}`}>
      <header className="card-head">
        <div className="card-top">
          <span className="badge">{type.label}</span>
          <span className="lv">Lv {c.level || '?'}</span>
          <div className="card-actions">
            <button className="btn accent add-craft" title={t('card.addCraft')} onClick={onCraft}>
              {t('card.addCraftShort')}
            </button>
            <button className="icon-btn" title={t('card.recipe')} onClick={onRecipe}>📖</button>
            <button className="icon-btn" title={t('card.edit')} onClick={onEdit}>✏️</button>
            <button className="icon-btn" title={t('card.delete')} onClick={onDelete}>🗑️</button>
          </div>
        </div>
        <div className="card-name">
          <div className="card-icon">
            <TypeIcon type={c.type} />
          </div>
          <h3 title={c.name}>
            <Breakable text={c.name} />
          </h3>
        </div>
      </header>

      {c.effects.length > 0 && <EffectList effects={c.effects} />}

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
          <button className="hash" title={t('card.copyLink')} onClick={onCopyLink}>
            📋 {c.hash}
          </button>
        )}
      </footer>
    </article>
  )
}
