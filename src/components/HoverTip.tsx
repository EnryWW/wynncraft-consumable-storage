/*
 * 1 dòng (li) có khung thông tin hiện khi rê chuột, Tab tới, hoặc chạm (chạm lại để đóng). Esc, cuộn trang, đổi cỡ cửa sổ thì đóng.
 * Khung vẽ ra ngoài dòng (portal) để không bị cắt; đang ở trong hộp thoại thì vẽ vào chính hộp thoại để không bị hộp thoại che.
 * place="below": đặt dưới dòng, hết chỗ thì lật lên trên; place="left": đặt bên trái dòng, không đủ chỗ thì về dưới / trên.
 * interactive: rê chuột từ dòng sang khung vẫn giữ khung mở (để bấm link trong khung); không interactive thì khung không nhận chuột.
 * onActivate: bấm vào dòng (hoặc Enter khi đang Tab tới) thì đóng khung và chạy onActivate thay vì bật / tắt khung.
 * Bấm vào nút / ô nhập trong dòng không mở / đóng khung. Cả trang chỉ mở 1 khung một lúc: mở khung mới thì khung cũ tự đóng.
 */
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  className?: string
  tipClass?: string
  width: number
  place?: 'below' | 'left'
  interactive?: boolean
  onActivate?: () => void
  tip: ReactNode
  children: ReactNode
}

const GAP = 8
let hideActive: (() => void) | null = null

export function HoverTip({ className = '', tipClass = '', width, place = 'below', interactive = false, onActivate, tip, children }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const openedAt = useRef(0)
  const [hide] = useState(() => () => setAnchor(null))

  useEffect(() => {
    if (!anchor) return
    const close = () => setAnchor(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [anchor])
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      if (hideActive === hide) hideActive = null
    },
    [hide],
  )

  useLayoutEffect(() => {
    const el = tipRef.current
    if (!anchor || !el) return
    const r = anchor.getBoundingClientRect()
    const h = el.offsetHeight
    const clampTop = (top: number) => Math.max(GAP, Math.min(top, innerHeight - h - GAP))
    if (place === 'left' && r.left - width - GAP >= GAP) {
      el.style.left = `${r.left - width - GAP}px`
      el.style.top = `${clampTop(r.top)}px`
      return
    }
    const below = r.bottom + GAP + h <= innerHeight - GAP || innerHeight - r.bottom >= r.top
    el.style.left = `${Math.max(GAP, Math.min(r.left, innerWidth - width - GAP))}px`
    el.style.top = `${below ? clampTop(r.bottom + 6) : clampTop(r.top - 6 - h)}px`
  })

  const open = (el: HTMLElement) => {
    clearTimeout(timer.current)
    if (hideActive !== hide) hideActive?.()
    hideActive = hide
    if (!anchor) openedAt.current = Date.now()
    setAnchor(el)
  }
  const close = () => {
    clearTimeout(timer.current)
    setAnchor(null)
  }
  const closeSoon = () => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAnchor(null), interactive ? 150 : 0)
  }
  const self = (e: FocusEvent) => e.target === e.currentTarget

  return (
    <li
      className={`${className} has-tip ${anchor ? 'open' : ''}`}
      tabIndex={0}
      onMouseEnter={(e) => open(e.currentTarget)}
      onMouseLeave={closeSoon}
      onFocus={(e) => self(e) && open(e.currentTarget)}
      onBlur={(e) => self(e) && closeSoon()}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, input, select, a')) return
        if (onActivate) {
          close()
          onActivate()
        } else if (anchor && Date.now() - openedAt.current > 400) close()
        else open(e.currentTarget)
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.key === 'Enter' && onActivate) {
          e.preventDefault()
          close()
          onActivate()
        }
        if (e.key === 'Escape' && anchor) {
          e.preventDefault()
          close()
        }
      }}
    >
      {children}
      {anchor &&
        createPortal(
          <div
            ref={tipRef}
            className={`hover-tip ${tipClass} ${interactive ? '' : 'passive'}`}
            role="tooltip"
            style={{ width }}
            onMouseEnter={() => interactive && clearTimeout(timer.current)}
            onMouseLeave={closeSoon}
            onClick={(e) => e.stopPropagation()}
          >
            {tip}
          </div>,
          anchor.closest('dialog') ?? document.body,
        )}
    </li>
  )
}
