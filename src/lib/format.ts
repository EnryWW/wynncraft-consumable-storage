/*
 * Hàm định dạng nhỏ: giây → phút:giây, đọc duration gõ tay (giây "810-816" hoặc phút:giây "13:30-13:36" → "810-816"),
 * số lượng theo stack (84 → 1stx20), materials khi bật Speed, tách đơn vị khỏi tên stat, tạo id không trùng, tải file về máy.
 * matchQuery(): ô tìm ở trang chính và trong Craft dùng chung, khớp tên, loại, category, level, ghi chú, hash, ingredients và hiệu ứng.
 */
import { categoryOf, CONFIG } from '../config'
import type { Consu } from '../types'

const seconds = (part: string) => {
  const m = part.trim().match(/^(\d+)(?::([0-5]\d))?$/)
  return m ? (m[2] === undefined ? Number(m[1]) : Number(m[1]) * 60 + Number(m[2])) : NaN
}

export function parseDuration(text: string): string | null {
  const parts = text.split(/[-–]/).map(seconds)
  if (parts.length > 2 || parts.some(isNaN)) return null
  return [...new Set(parts.sort((a, b) => a - b))].join('-')
}

export function fmtDuration(d: string | undefined): string {
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const nums = String(d ?? '').split(/[-–]/).map(seconds).filter((n) => !isNaN(n))
  if (!nums.length) return '?'
  const [a, b = a] = nums
  return a === b ? mmss(a) : `${mmss(a)}–${mmss(b)}`
}

export function toStacks(n: number) {
  return { stacks: Math.floor(n / CONFIG.stackSize), rest: n % CONFIG.stackSize }
}
export function stackText(n: number): string {
  const { stacks, rest } = toStacks(n)
  return stacks ? `${stacks}stx${rest || ''}` : String(n)
}

export const matPerCraft = (qty: number, speed: boolean) =>
  speed ? CONFIG.round(qty * CONFIG.speedFactor) : qty

export function splitStat(stat = '') {
  const m = stat.match(/^(.*?)\s*(%|\/\d+s)$/)
  return m ? { name: m[1], unit: m[2] } : { name: stat, unit: '' }
}

export function slug(s: string): string {
  return (
    String(s)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'item'
  )
}

export function uniqueId(name: string, taken: Iterable<string>): string {
  const ids = new Set(taken)
  let id = slug(name)
  for (let n = 2; ids.has(id); n++) id = `${slug(name)}-${n}`
  return id
}

export function downloadFile(filename: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function matchQuery(c: Consu, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const text = [c.name, c.type, categoryOf(c.category).name, c.level, c.note, c.hash, ...c.ingredients.map((i) => i.name), ...c.effects.map((e) => e.stat)]
  return text.join(' ').toLowerCase().includes(q)
}
