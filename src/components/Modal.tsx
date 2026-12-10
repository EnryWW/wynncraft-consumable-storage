/*
 * Khung hộp thoại dùng thẻ <dialog> của trình duyệt (Esc để đóng).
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
    <dialog ref={ref} className={className} onClose={onClose}>
      {open && children}
    </dialog>
  )
}
