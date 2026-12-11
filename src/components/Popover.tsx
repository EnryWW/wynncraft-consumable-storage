/*
 * Nút mở khung nổi dùng chung (menu + Thêm, khung Lọc & sắp xếp). Khung vẽ ở lớp riêng (portal) ngay dưới nút, canh phải theo nút;
 * trên điện thoại thành khung trượt lên từ đáy màn hình. Đóng khi bấm ra ngoài, Esc hoặc đổi bề ngang cửa sổ
 * (bàn phím điện thoại bật lên chỉ đổi chiều cao nên không đóng, gõ được vào ô tìm trong khung).
 * Kiểu menu thì dùng được mũi tên lên / xuống để chọn mục.
 */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  button: ReactNode
  buttonClass: string
  buttonTitle?: string
  panelClass: string
  label: string
  role: 'menu' | 'dialog'
  children: (close: () => void) => ReactNode
}

const FOCUSABLE = '[role="menuitem"], button, select, input'

export function Popover({ button, buttonClass, buttonTitle, panelClass, label, role, children }: Props) {
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const open = !!anchor
  const box = useRef<HTMLDivElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const close = () => setAnchor(null)

  useEffect(() => {
    if (!open) return
    pop.current?.querySelector<HTMLElement>(role === 'menu' ? '[role="menuitem"]' : FOCUSABLE)?.focus()
    const inside = (t: EventTarget | null) => box.current?.contains(t as Node) || pop.current?.contains(t as Node)
    const down = (e: PointerEvent) => !inside(e.target) && setAnchor(null)
    const key = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setAnchor(null)
    const width = window.innerWidth
    const resize = () => window.innerWidth !== width && setAnchor(null)
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('keydown', key)
      window.removeEventListener('resize', resize)
    }
  }, [open, role])

  const move = (e: KeyboardEvent) => {
    if (role !== 'menu' || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
    e.preventDefault()
    const items = [...(pop.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLElement)
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
  }

  return (
    <div className="pop-wrap" ref={box}>
      <button
        type="button"
        className={buttonClass}
        title={buttonTitle}
        aria-haspopup={role}
        aria-expanded={open}
        onClick={(e) => setAnchor(open ? null : e.currentTarget.getBoundingClientRect())}
      >
        {button}
      </button>
      {anchor &&
        createPortal(
          <div
            ref={pop}
            className={`pop ${panelClass}`}
            role={role}
            aria-label={label}
            onKeyDown={move}
            style={{ '--top': `${anchor.bottom + 8}px`, '--right': `${Math.max(8, window.innerWidth - anchor.right)}px` } as CSSProperties}
          >
            {children(close)}
          </div>,
          document.body,
        )}
    </div>
  )
}
