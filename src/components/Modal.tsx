/*
 * Khung hộp thoại dùng thẻ <dialog> của trình duyệt. Esc (kể cả khi đang chọn trong ô select) chỉ gọi onClose,
 * việc đóng thật do component cha quyết định (ví dụ form hỏi trước khi bỏ thay đổi). Ô bên trong có thể chặn Esc bằng preventDefault.
 */
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  className?: string
  children: ReactNode
}

export function Modal({ open, onClose, className, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (open && !dlg.open) dlg.showModal()
    if (!open && dlg.open) dlg.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={className}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return
        e.preventDefault()
        onClose()
      }}
    >
      {open && children}
    </dialog>
  )
}
