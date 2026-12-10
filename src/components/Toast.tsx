// Thông báo nhỏ ở đáy màn hình
//   toast("Đã lưu")                    → hiện 1.8 giây
//   toast("Lỗi…", { ms: 4500 })        → hiện lâu hơn
//   toast("Đang đọc…", { stay: true }) → hiện đến lần gọi sau
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastFn } from './toastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('')
  const [show, setShow] = useState(false)
  const timer = useRef<number>(0)

  const toast = useCallback<ToastFn>((m, { ms = 1800, stay = false } = {}) => {
    setMsg(m)
    setShow(true)
    clearTimeout(timer.current)
    if (!stay) timer.current = window.setTimeout(() => setShow(false), ms)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={`toast ${show ? 'show' : ''}`} role="status">
        {msg}
      </div>
    </ToastContext.Provider>
  )
}
