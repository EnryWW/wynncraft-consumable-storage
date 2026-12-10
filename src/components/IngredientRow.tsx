/*
 * 1 dòng ingredient trên thẻ consu. Nếu ingredient có trong dữ liệu nơi drop thì rê chuột (hoặc chạm / Tab)
 * sẽ hiện khung thông tin: nơi drop, toạ độ, link Wiki (khung dùng HoverTip, rê chuột sang khung vẫn mở để bấm link).
 */
import { useI18n } from '../i18n/i18nContext'
import { findIngredient, splitCode } from '../lib/ingredients'
import { HoverTip } from './HoverTip'

export function IngredientRow({ name, qty }: { name: string; qty: number }) {
  const { t } = useI18n()
  const info = findIngredient(name)

  if (!info) {
    return (
      <li>
        <span className="i-name" title={name}>{name}</span>
        <b className="qty">×{qty}</b>
      </li>
    )
  }

  return (
    <HoverTip
      className="has-info"
      tipClass="ing-tip"
      width={320}
      interactive
      tip={
        <>
          <div className="ing-tip-name">{info.name}</div>
          <div className="ing-tip-label">{t('ing.source')}</div>
          <p className="ing-tip-src">
            {splitCode(info.source).map((p, i) => (p.code ? <code key={i}>{p.text}</code> : <span key={i}>{p.text}</span>))}
          </p>
          {info.wiki && (
            <a className="ing-tip-wiki" href={info.wiki} target="_blank" rel="noopener noreferrer">
              {t('ing.wiki')}
            </a>
          )}
        </>
      }
    >
      <span className="i-name">
        {name} <span className="info-dot" aria-hidden>ⓘ</span>
      </span>
      <b className="qty">×{qty}</b>
    </HoverTip>
  )
}
