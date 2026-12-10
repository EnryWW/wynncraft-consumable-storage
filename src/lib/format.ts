/*
 * Hàm định dạng nhỏ: giây → phút:giây (durationRange() trả [nhỏ, lớn] để sắp xếp), đọc duration gõ tay (giây "810-816" hoặc phút:giây "13:30-13:36" → "810-816"),
 * số lượng theo stack (84 → 1stx20), materials khi bật Speed, tách đơn vị khỏi tên stat (shortStat() bỏ đuôi /3s, /5s để hiện gọn), tạo id không trùng, tải file về máy.
 */
import { CONFIG } from '../config'

const seconds = (part: string) => {
  const m = part.trim().match(/^(\d+)(?::([0-5]\d))?$/)
  return m ? (m[2] === undefined ? Number(m[1]) : Number(m[1]) * 60 + Number(m[2])) : NaN
}

export function parseDuration(text: string): string | null {
  const parts = text.split(/[-–]/).map(seconds)
  if (parts.length > 2 || parts.some(isNaN)) return null
  return [...new Set(parts.sort((a, b) => a - b))].join('-')
}

export function durationRange(d: string | undefined): [number, number] | null {
  const nums = String(d ?? '').split(/[-–]/).map(seconds).filter((n) => !isNaN(n))
  return nums.length ? [nums[0], nums[1] ?? nums[0]] : null
}

export function fmtDuration(d: string | undefined): string {
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const range = durationRange(d)
  if (!range) return '?'
  const [a, b] = range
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

export const shortStat = (stat: string) => stat.replace(/\s*\/\d+s$/, '')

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
