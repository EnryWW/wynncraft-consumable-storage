/*
 * Hàm dịch translate() (điền {x}, chọn dạng số ít), kiểu Msg cho thông báo chưa dịch, hook useI18n().
 */
import { createContext, useContext } from 'react'
import { en } from './en'
import { vi } from './vi'

export type Lang = 'vi' | 'en'
export type MsgKey = keyof typeof vi
export type Params = Record<string, string | number>
export type TFn = (key: MsgKey, params?: Params) => string
export interface Msg {
  key: MsgKey
  params?: Params
}

export const DICTS: Record<Lang, Record<MsgKey, string>> = { vi, en }
export const LANG_KEY = 'wynn-consu-lang'

export const isMsgKey = (k: string): k is MsgKey => Object.hasOwn(vi, k)

export function translate(lang: Lang, key: MsgKey, params: Params = {}): string {
  const one = `${key}_one`
  if (Number(params.n) === 1 && isMsgKey(one)) key = one
  return DICTS[lang][key].replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m))
}

export const I18nContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: TFn }>({
  lang: 'vi',
  setLang: () => {},
  t: (key, params) => translate('vi', key, params),
})

export const useI18n = () => useContext(I18nContext)
