// Ngữ cảnh + hook cho thông báo (component nằm ở Toast.tsx)
import { createContext, useContext } from 'react'

export type ToastFn = (msg: string, opts?: { ms?: number; stay?: boolean }) => void
export const ToastContext = createContext<ToastFn>(() => {})
export const useToast = () => useContext(ToastContext)
