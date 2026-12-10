/*
 * Ngữ cảnh + hook useToast() để hiện thông báo (giao diện nằm ở Toast.tsx).
 */
import { createContext, useContext } from 'react'

export type ToastFn = (msg: string, opts?: { ms?: number; stay?: boolean }) => void
export const ToastContext = createContext<ToastFn>(() => {})
export const useToast = () => useContext(ToastContext)
