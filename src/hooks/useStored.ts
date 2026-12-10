/*
 * Giá trị nhỏ được nhớ trong localStorage (cách sắp xếp ở trang chính và trong Craft).
 * read() kiểm tra giá trị đọc được, sai thì dùng giá trị mặc định; trình duyệt chặn localStorage thì vẫn chạy, chỉ không nhớ.
 */
import { useState } from 'react'

export function useStored<T>(key: string, read: (raw: unknown) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return read(undefined)
      try {
        return read(JSON.parse(raw))
      } catch {
        return read(raw)
      }
    } catch {
      return read(undefined)
    }
  })
  const save = (v: T) => {
    setValue(v)
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      return
    }
  }
  return [value, save] as const
}
