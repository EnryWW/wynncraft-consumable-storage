/*
 * Nội dung khung thông tin của 1 consu khi rê chuột vào consu đã chọn trong Craft:
 * tên, loại, level, duration, charges; toàn bộ hiệu ứng; công thức cho 1 lần craft (materials kèm cấp sao, theo Speed nếu đang bật,
 * và ingredients, nhiều nhất xếp trước); hash; dòng nhắc bấm để xem vị trí ingredient. Không hiện category.
 */
import { materialsOf, TYPES } from '../config'
import { useI18n } from '../i18n/i18nContext'
import { fmtDuration, matPerCraft } from '../lib/format'
import type { Consu } from '../types'
import { EffectList, ItemRow, Stars } from './Bits'
import { TypeIcon } from './GameIcon'

export function ConsuTip({ consu: c, speed }: { consu: Consu; speed: boolean }) {
  const { t } = useI18n()
  return (
    <>
      <div className="ctip-head">
        <TypeIcon type={c.type} className="opt-icon" />
        <div>
          <b>{c.name}</b>
          <small>
            {TYPES[c.type].label} · Lv {c.level || '?'} · ⏱ {fmtDuration(c.duration)} · 🔋 {c.charges ?? '?'}
          </small>
        </div>
      </div>
      {c.effects.length ? <EffectList effects={c.effects} /> : <p className="muted">{t('tip.noEffects')}</p>}
      <p className="ctip-label">
        {t('tip.recipe')} {speed && <span className="speed-tag">Speed ½</span>}
      </p>
      <div className="ctip-recipe">
        <section>
          <h4>{t('card.materials')}</h4>
          <ul className="item-list">
            {materialsOf(c.type, c.matTiers).map((m) => (
              <ItemRow key={m.name} name={m.name} qty={matPerCraft(m.qty, speed)} extra={<Stars tier={m.tier} />} />
            ))}
          </ul>
        </section>
        <section>
          <h4>{t('card.ingredients')}</h4>
          <ul className="item-list">
            {c.ingredients.length ? (
              [...c.ingredients].sort((a, b) => b.qty - a.qty).map((i) => <ItemRow key={i.name} name={i.name} qty={i.qty} />)
            ) : (
              <li className="muted">—</li>
            )}
          </ul>
        </section>
      </div>
      {c.hash && <p className="ctip-hash">📋 {c.hash}</p>}
      <p className="ctip-click">👆 {t('tip.clickRecipe')}</p>
    </>
  )
}
