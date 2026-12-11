/*
 * Thông báo nhỏ ở đáy màn hình: tự ẩn sau vài giây, hoặc hiện đến lần gọi sau (stay).
 * Thông báo nằm ở lớp trên cùng của trình duyệt (popover) và mỗi lần hiện được đưa lên trên mọi hộp thoại đang mở,
 * nên không bị nền mờ của hộp thoại (Craft, Công thức…) che.
 */
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastFn } from './toastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('')
  const [show, setShow] = useState(false)
  const timer = useRef<number>(0)
  const box = useRef<HTMLDivElement>(null)

  const toast = useCallback<ToastFn>((m, { ms = 1800, stay = false } = {}) => {
    setMsg(m)
    setShow(true)
    const el = box.current
    if (el?.showPopover) {
      if (el.matches(':popover-open')) el.hidePopover()
      el.showPopover()
    }
    clearTimeout(timer.current)
    if (!stay) timer.current = window.setTimeout(() => setShow(false), ms)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div ref={box} popover="manual" className={`toast ${show ? 'show' : ''}`} role="status">
        {msg}
      </div>
    </ToastContext.Provider>
  )
}
