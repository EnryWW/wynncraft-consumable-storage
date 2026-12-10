/*
 * Giữ ngôn ngữ đang chọn, nhớ vào localStorage, cập nhật <html lang>; lần đầu theo ngôn ngữ của máy.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext, LANG_KEY, translate, type Lang, type TFn } from './i18nContext'

function initialLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY)
  if (saved === 'vi' || saved === 'en') return saved
  return navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem(LANG_KEY, l)
    setLangState(l)
  }, [])

  const t = useCallback<TFn>((key, params) => translate(lang, key, params), [lang])
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
