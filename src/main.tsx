/*
 * Điểm khởi động: gắn web vào trang, bọc App bằng các Provider ngôn ngữ, thông báo và hộp thoại.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { DialogProvider } from './components/DialogProvider.tsx'
import { ToastProvider } from './components/Toast.tsx'
import { I18nProvider } from './i18n/I18nProvider.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <ToastProvider>
        <DialogProvider>
          <App />
        </DialogProvider>
      </ToastProvider>
    </I18nProvider>
  </StrictMode>,
)
