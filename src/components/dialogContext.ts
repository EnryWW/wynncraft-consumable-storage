/*
 * Hook useDialog(): mở hộp thoại của web thay cho confirm() / prompt() của trình duyệt.
 *   await confirm({ title, message, danger }) → true / false   (noCancel: true → chỉ có nút OK, dùng như thông báo)
 *   await prompt({ title, defaultValue }) → chữ đã nhập, hoặc null nếu huỷ
 *   await prompt({ title, defaultValue, readOnly: true, multiline: true }) → hiện đoạn chữ để copy tay
 */
import { createContext, useContext } from 'react'

export interface ConfirmOptions {
  title: string
  message?: string
  icon?: string
  okText?: string
  cancelText?: string
  danger?: boolean
  noCancel?: boolean
}

export interface PromptOptions extends ConfirmOptions {
  defaultValue?: string
  placeholder?: string
  readOnly?: boolean
  multiline?: boolean
}

export interface DialogApi {
  confirm: (opts: ConfirmOptions) => Promise<boolean>
  prompt: (opts: PromptOptions) => Promise<string | null>
}

export const DialogContext = createContext<DialogApi>({
  confirm: async () => false,
  prompt: async () => null,
})

export const useDialog = () => useContext(DialogContext)
