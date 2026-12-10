/*
 * Hộp thoại "Công thức" mở từ nút 📖 trên thẻ consu ở trang chính, hoặc khi bấm vào 1 consu đã chọn trong Craft: tên, loại, level, duration, charges,
 * Crafting Materials (kèm cấp sao) và bảng 6 ô ingredient đúng vị trí như trang Crafter của WynnBuilder (3 hàng × 2 cột, ô trống ghi —),
 * hiệu ứng, hash (bấm để copy) và link mở công thức trên WynnBuilder.
 * Consu chưa biết vị trí thì hiện danh sách ingredients kèm ghi chú cách bổ sung vị trí. Không hiện category.
 */
import { materialsOf, TYPES } from '../config'
import { useI18n } from '../i18n/i18nContext'
import { fmtDuration } from '../lib/format'
import type { Consu } from '../types'
import { EffectList, ItemRow, Stars } from './Bits'
import { MatIcon, TypeIcon } from './GameIcon'
import { Modal } from './Modal'

interface Props {
  consu: Consu
  onCopyHash: (hash: string) => void
  onClose: () => void
}

export function RecipeDialog({ consu: c, onCopyHash, onClose }: Props) {
  const { t } = useI18n()
  const link = c.hash ? `https://wynnbuilder.github.io/crafter/#${c.hash.replace(/^CR-/i, '')}` : ''
  return (
    <Modal open onClose={onClose} className="recipe-dialog">
      <header className="ctip-head recipe-head">
        <TypeIcon type={c.type} className="opt-icon" />
        <div>
          <b>{c.name}</b>
          <small>
            {TYPES[c.type].label} · Lv {c.level || '?'} · ⏱ {fmtDuration(c.duration)} · 🔋 {c.charges ?? '?'}
          </small>
        </div>
        <button type="button" className="icon-btn close" title={t('craft.close')} onClick={onClose}>✕</button>
      </header>

      <h4 className="recipe-label">{t('recipe.materials')}</h4>
      <ul className="recipe-mats">
        {materialsOf(c.type, c.matTiers).map((m) => (
          <li key={m.name}>
            <MatIcon name={m.name} /> {m.qty}x {m.name} <Stars tier={m.tier} />
          </li>
        ))}
      </ul>

      {c.slots.length === 6 ? (
        <ol className="slot-view">
          {c.slots.map((name, i) => (
            <li key={i} className={name ? '' : 'empty-slot'}>
              <small>Ing {i + 1}</small>
              <b>{name || '—'}</b>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <ul className="item-list">
            {c.ingredients.map((i) => (
              <ItemRow key={i.name} name={i.name} qty={i.qty} />
            ))}
          </ul>
          <p className="muted recipe-note">{t('recipe.noSlots')}</p>
        </>
      )}

      {c.effects.length > 0 && (
        <>
          <h4 className="recipe-label">{t('recipe.effects')}</h4>
          <EffectList effects={c.effects} />
        </>
      )}

      {c.hash && (
        <footer className="recipe-foot">
          <button type="button" className="hash" title={t('card.copyHash')} onClick={() => onCopyHash(c.hash)}>
            📋 {c.hash}
          </button>
          <a className="btn small" href={link} target="_blank" rel="noopener noreferrer">
            {t('recipe.open')}
          </a>
        </footer>
      )}
    </Modal>
  )
}
