// Các hàm định dạng / tiện ích nhỏ
import { CONFIG } from '../config'

// "810-816" (giây) → "13:30–13:36";  "60-60" → "1:00"
export function fmtDuration(d: string | undefined): string {
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const nums = String(d ?? '')
    .split('-')
    .map((s) => parseInt(s))
    .filter((n) => !isNaN(n))
  if (!nums.length) return '?'
  const [a, b = a] = nums
  return a === b ? mmss(a) : `${mmss(a)}–${mmss(b)}`
}

// 84 → { stacks: 1, rest: 20 }
export function toStacks(n: number) {
  return { stacks: Math.floor(n / CONFIG.stackSize), rest: n % CONFIG.stackSize }
}
// 84 → "1stx20", 128 → "2stx", 49 → "49"
export function stackText(n: number): string {
  const { stacks, rest } = toStacks(n)
  return stacks ? `${stacks}stx${rest || ''}` : String(n)
}

// Số material cho 1 lần craft (đã tính Speed)
export const matPerCraft = (qty: number, speed: boolean) =>
  speed ? CONFIG.round(qty * CONFIG.speedFactor) : qty

// "Fire Damage %" → { name: "Fire Damage", unit: "%" }
export function splitStat(stat = '') {
  const m = stat.match(/^(.*?)\s*(%|\/\d+s)$/)
  return m ? { name: m[1], unit: m[2] } : { name: stat, unit: '' }
}

// "Def/Agi Ấn tượng" → "def-agi-an-tuong"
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

// Tạo id không trùng với danh sách id đã có
export function uniqueId(name: string, taken: Iterable<string>): string {
  const ids = new Set(taken)
  let id = slug(name)
  for (let n = 2; ids.has(id); n++) id = `${slug(name)}-${n}`
  return id
}

// Tải 1 file về máy
export function downloadFile(filename: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
