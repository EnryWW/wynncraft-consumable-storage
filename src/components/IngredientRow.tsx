/*
 * 1 dòng ingredient trên thẻ consu. Nếu ingredient có trong dữ liệu nơi drop thì rê chuột (hoặc chạm / Tab)
 * sẽ hiện khung thông tin: nơi drop, toạ độ, link Wiki. Khung vẽ ra ngoài thẻ (portal) để không bị cắt,
 * tự lật lên trên khi gần đáy màn hình, và vẫn mở khi rê chuột từ dòng sang khung để bấm link.
 * Trên điện thoại: chạm để mở, chạm lại để đóng. Esc cũng đóng khung.
 */
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/i18nContext'
import { findIngredient, splitCode } from '../lib/ingredients'

const TIP_WIDTH = 320

export function IngredientRow({ name, qty }: { name: string; qty: number }) {
  const { t } = useI18n()
  const info = findIngredient(name)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const timer = useRef(0)
  const openedAt = useRef(0)

  useEffect(() => {
    if (!rect) return
    const close = () => setRect(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [rect])

  const open = (el: HTMLElement) => {
    clearTimeout(timer.current)
    if (!rect) openedAt.current = Date.now()
    setRect(el.getBoundingClientRect())
  }
  const toggle = (el: HTMLElement) => {
    if (rect && Date.now() - openedAt.current > 400) setRect(null)
    else open(el)
  }
  const closeSoon = () => {
    timer.current = window.setTimeout(() => setRect(null), 150)
  }

  if (!info) {
    return (
      <li>
        <span className="i-name" title={name}>{name}</span>
        <b className="qty">×{qty}</b>
      </li>
    )
  }

  const below = rect ? rect.bottom + 180 < window.innerHeight : true
  const left = rect ? Math.max(8, Math.min(rect.left, window.innerWidth - TIP_WIDTH - 8)) : 0

  return (
    <li
      className={`has-info ${rect ? 'open' : ''}`}
      tabIndex={0}
      onMouseEnter={(e) => open(e.currentTarget)}
      onMouseLeave={closeSoon}
      onFocus={(e) => open(e.currentTarget)}
      onBlur={closeSoon}
      onClick={(e) => toggle(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && rect) {
          e.preventDefault()
          setRect(null)
        }
      }}
    >
      <span className="i-name">
        {name} <span className="info-dot" aria-hidden>ⓘ</span>
      </span>
      <b className="qty">×{qty}</b>
      {rect &&
        createPortal(
          <div
            className={`ing-tip ${below ? 'below' : 'above'}`}
            role="tooltip"
            style={{ left, width: TIP_WIDTH, top: below ? rect.bottom + 6 : rect.top - 6 }}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={closeSoon}
            onClick={(e) => e.stopPropagation()}
          >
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
          </div>,
          document.body,
        )}
    </li>
  )
}
