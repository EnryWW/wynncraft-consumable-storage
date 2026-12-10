/*
 * Nền sáng / tối: gắn data-theme lên <html> và nhớ lựa chọn; lần đầu theo cài đặt của máy.
 * (index.html đặt sẵn theme trước khi trang hiện ra để không bị nháy màu.)
 */
import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'wynn-consu-theme'

function initialTheme(): Theme {
  const saved = localStorage.getItem(KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(KEY, theme)
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return { theme, toggle }
}
