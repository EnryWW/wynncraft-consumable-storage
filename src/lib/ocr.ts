/* ==========================================================
 *  ocr.ts — "Thêm bằng ảnh"
 *  Đọc ảnh chụp trang Crafter của WynnBuilder bằng Tesseract.js
 *  (chạy ngay trong trình duyệt; thư viện chỉ tải khi dùng lần đầu).
 *
 *  readImage(file, onProgress, knownNames) → { draft, text, check }
 *
 *  Các bước:
 *    1. findColumns    – tách ảnh theo các panel (cột) của trang
 *    2. findBoxColumns – trong cột Recipe Stats, tách 2 cột khung ingredient
 *    3. parse          – lấy dữ liệu từ chữ (sửa regex ở đây nếu cần)
 *    4. validate       – kiểm tra ảnh có đúng trang Crafter không
 * ========================================================== */
import type { Worker } from 'tesseract.js'
import { MATERIALS, TYPES, TYPE_KEYS } from '../config'
import type { ConsuType, Effect, Ingredient } from '../types'

export interface Draft {
  name: string
  type: ConsuType | ''
  level: string
  ingredients: Ingredient[]
  effects: Effect[]
  charges: number
  duration: string
  hash: string
  note: string
}
export type Check = { ok: true; warnings: string[] } | { ok: false; error: string }
export interface OcrResult {
  draft: Draft
  text: string
  check: Check
}
export interface OcrProgress {
  status: string
  progress: number
}

interface ParseInfo {
  materialType?: ConsuType
  materialsSeen: boolean
  ingSource: 'boxes' | 'fields'
  chargesRead: boolean
}
type Pixels = { px: Uint8ClampedArray; W: number; H: number }
type Range = [number, number]

const SCALE = 2 // phóng to ảnh trước khi đọc (chữ nhỏ đọc chuẩn hơn)
// Dấu "[100%]" ở cuối mỗi khung ingredient (OCR có thể đọc thành "(100%]", "100%)")
const BOX_MARK = /[[(]?\s*\d{2,3}\s*%\s*[\])]/g

let worker: Worker | null = null
let onProgress: ((m: OcrProgress) => void) | undefined

async function getWorker(): Promise<Worker> {
  if (!worker) {
    const { createWorker } = await import('tesseract.js')
    worker = await createWorker('eng', 1, { logger: (m: OcrProgress) => onProgress?.(m) })
  }
  return worker
}

/* ---------- Đọc ảnh ---------- */
export async function readImage(
  file: Blob,
  progress?: (m: OcrProgress) => void,
  knownNames: string[] = [],
): Promise<OcrResult> {
  onProgress = progress
  const w = await getWorker()
  const img = await createImageBitmap(file)
  const pix = pixels(img)

  const texts: string[] = []
  const boxTexts: string[] = []
  for (const col of findColumns(pix)) {
    const text = await recognize(w, img, col)
    texts.push(text)
    // Cột có ≥ 2 dấu "[100%]" là cột Recipe Stats → đọc riêng từng cột khung
    if ((text.match(BOX_MARK) ?? []).length >= 2) {
      const boxes = findBoxColumns(pix, col)
      for (const run of boxes?.runs ?? []) boxTexts.push(await recognize(w, img, run, boxes!.y0))
    }
  }
  const text = texts.join('\n\n')
  const { draft, info } = parse(text, boxTexts, knownNames)
  return { text, draft, check: validate(text, draft, info) }
}

async function recognize(w: Worker, img: ImageBitmap, cols: Range, y0 = 0): Promise<string> {
  const { data } = await w.recognize(prepare(img, cols, y0))
  return data.text
}

function canvas2d(width: number, height: number) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  return { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true })! }
}

function pixels(img: ImageBitmap): Pixels {
  const { width: W, height: H } = img
  const { ctx } = canvas2d(W, H)
  ctx.drawImage(img, 0, 0)
  return { px: ctx.getImageData(0, 0, W, H).data, W, H }
}

// [true,true,false,true] → các đoạn liên tiếp true: [[0,2],[3,4]]
function runs(flags: boolean[]): Range[] {
  const out: Range[] = []
  let start: number | null = null
  flags.concat(false).forEach((f, i) => {
    if (f && start === null) start = i
    if (!f && start !== null) {
      out.push([start, i])
      start = null
    }
  })
  return out
}

/* 1. Tách cột: khe dọc gần như toàn màu nền trang.
 * Ảnh chụp đầy đủ có 4 cột (Ing lẻ | Ing chẵn | Recipe Stats | kết quả).
 * Không tách được (ảnh cắt nhỏ) → trả về nguyên ảnh. */
function findColumns({ px, W, H }: Pixels): Range[] {
  const at = (x: number, y: number) => (y * W + x) * 4
  const tally = new Map<string, number>()
  const edge: number[] = []
  for (let x = 0; x < W; x++) edge.push(at(x, 0), at(x, H - 1))
  for (let y = 0; y < H; y++) edge.push(at(0, y), at(W - 1, y))
  for (const i of edge) {
    const k = `${px[i]},${px[i + 1]},${px[i + 2]}`
    tally.set(k, (tally.get(k) ?? 0) + 1)
  }
  const bg = [...tally].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number)
  const isBg = (i: number) =>
    Math.abs(px[i] - bg[0]) <= 6 && Math.abs(px[i + 1] - bg[1]) <= 6 && Math.abs(px[i + 2] - bg[2]) <= 6

  const content: boolean[] = []
  for (let x = 0; x < W; x++) {
    let n = 0
    for (let y = 0; y < H; y++) if (isBg(at(x, y))) n++
    content.push(n / H < 0.8)
  }
  const cols = runs(content)
  const ok = cols.length > 1 && cols.every(([a, b]) => b - a >= W * 0.12)
  return ok ? cols : [[0, W]]
}

/* 2. Trong cột Recipe Stats: tìm hàng bắt đầu có khung (viền ngang dài),
 * rồi tách các cột khung — mỗi khung có viền nên là 1 dải "có nét" liền. */
function findBoxColumns({ px, W, H }: Pixels, [x0, x1]: Range): { y0: number; runs: Range[] } | null {
  const ink = (x: number, y: number) => {
    const i = (y * W + x) * 4
    return Math.max(px[i], px[i + 1], px[i + 2]) > 150
  }
  const w = x1 - x0
  let y0 = -1
  for (let y = 0; y < H && y0 < 0; y++) {
    let n = 0
    for (let x = x0; x < x1; x++) if (ink(x, y)) n++
    if (n >= w * 0.35) y0 = y
  }
  if (y0 < 0) return null
  const has: boolean[] = []
  for (let x = x0; x < x1; x++) {
    let found = false
    for (let y = y0; y < H && !found; y++) found = ink(x, y)
    has.push(found)
  }
  const cols = runs(has)
    .filter(([a, b]) => b - a >= w * 0.2)
    .map(([a, b]): Range => [a + x0, b + x0])
  return cols.length ? { y0, runs: cols } : null
}

/* Cắt vùng, phóng to, chữ màu (trắng/xanh/đỏ) → chữ đen trên nền trắng */
function prepare(img: ImageBitmap, [x0, x1]: Range, y0 = 0): HTMLCanvasElement {
  const pad = 20
  const w = x1 - x0
  const h = img.height - y0
  const { canvas, ctx } = canvas2d(w * SCALE + pad * 2, h * SCALE + pad * 2)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, x0, y0, w, h, pad, pad, w * SCALE, h * SCALE)

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const px = data.data
  for (let i = 0; i < px.length; i += 4) {
    const v = 255 - Math.max(px[i], px[i + 1], px[i + 2])
    px[i] = px[i + 1] = px[i + 2] = v
  }
  ctx.putImageData(data, 0, 0)
  return canvas
}

/* ---------- 3. Tách dữ liệu từ chữ ---------- */
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const toNum = (s: string) => Number(s.replace(/,/g, ''))

export function parse(raw: string, boxTexts: string[] = [], knownNames: string[] = []) {
  const text = raw.replace(/[—–−~]/g, '-')
  const flat = text.replace(/\s+/g, ' ')

  // Loại: "Type: Food" / "Crafted food" / suy ra từ materials
  let type = ((text.match(/Type\W*(Food|Potion|Scroll)/i) ?? text.match(/Crafted\s+(food|potion|scroll)/i))?.[1]?.toLowerCase() ??
    '') as ConsuType | ''
  const info: ParseInfo = {
    materialType: TYPE_KEYS.find((t) =>
      MATERIALS[t].every((m) => new RegExp(`\\b${m.qty}\\s*[xX×]\\s*${escRe(m.name)}`, 'i').test(flat)),
    ),
    materialsSeen: /\b\d{1,2}\s*[xX×]\s+[A-Z][a-z]+ [A-Z][a-z]+\s*[[(]/.test(flat),
    ingSource: 'boxes',
    chargesRead: false,
  }
  if (!type && info.materialType) type = info.materialType

  const level = (flat.match(/Level Min\W*(\d+\s*-\s*\d+)/i) ?? flat.match(/Lv\W*(\d+\s*-\s*\d+)/i))?.[1]?.replace(/\s/g, '') ?? ''

  // Ingredients: ưu tiên khung Recipe Stats (tên đầy đủ); không có thì dùng ô Ing 1-6
  let slots = boxSlots(boxTexts)
  if (!slots.length) {
    info.ingSource = 'fields'
    slots = [...text.matchAll(/Ing\s*[1-6lI|]\s*[:;.]?\s*(.+?)(?=\s+Ing\s*[1-6lI|]\s*[:;.]|\n|$)/g)]
      .map((m) => cleanName(m[1]))
      .filter((n) => n && !/^no ingredient/i.test(n))
  }
  const counts = new Map<string, number>()
  for (const slot of slots) {
    const name = knownName(slot, knownNames)
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  const ingredients = [...counts].map(([name, qty]) => ({ name, qty }))

  const charges = flat.match(/Charges\W*(\d+)/i)?.[1]
  info.chargesRead = !!charges
  const dur = flat.match(/Duration\W*(\d+)\s*-\s*(\d+)/i)

  // Hash: trang có 2 chỗ ghi hash (link trên cùng bị xuống dòng + dòng dưới) → lấy bản xuất hiện nhiều nhất
  const joined = text.replace(/(CR-[A-Za-z0-9]+)\s*\n\s*([A-Za-z0-9]{2,8})\s*\n/g, '$1$2\n')
  const hashes = joined.match(/CR-[A-Za-z0-9]{10,}/g) ?? []
  const longest = Math.max(0, ...hashes.map((h) => h.length))
  const full = hashes.filter((h) => h.length >= longest - 1)
  const freq = (h: string) => full.filter((x) => x === h).length
  const hash = [...full].sort((a, b) => freq(b) - freq(a))[0] ?? ''

  const draft: Draft = {
    name: '',
    type,
    level,
    ingredients,
    effects: parseEffects(text),
    charges: charges ? toNum(charges) : 3,
    duration: dur ? `${dur[1]}-${dur[2]}` : '',
    hash,
    note: '',
  }
  return { draft, info }
}

/* Mỗi khung ingredient kết thúc bằng "[100%]" → chữ giữa 2 dấu đó là 1 tên
 * (tên dài xuống dòng như "Oddly Untouched / Marshmallow" vẫn ghép đúng). */
function boxSlots(boxTexts: string[]): string[] {
  const slots: string[] = []
  for (const t of boxTexts) {
    for (const chunk of t.split(BOX_MARK)) {
      const name = cleanName(chunk.replace(/\s+/g, ' '))
      if (/[A-Z][a-z]{2,}/.test(name) && !/no ingredient/i.test(name)) slots.push(name)
    }
  }
  return slots
}

/* Hiệu ứng, mỗi dòng dạng: "10 Strength: 15", "-1008 Raw Health Regen: -756",
 * "20% ✹ Fire Damage %: 25%" (icon bị đọc thành ký tự rác → bỏ đi). */
function parseEffects(text: string): Effect[] {
  // "Thunder Damage 35%" + dòng sau chỉ có "%:" (bị xuống dòng) → ghép lại
  const lines: string[] = []
  for (const l of text.split('\n').map((s) => s.trim()).filter(Boolean)) {
    if (/^[%:\s]+$/.test(l) && lines.length) {
      lines[lines.length - 1] = lines[lines.length - 1].replace(
        /\s+(-?\d[\d,]*(?:%|\/[35]s)?)\s*$/,
        ` ${l.replace(/\s/g, '')} $1`,
      )
    } else lines.push(l)
  }
  const effects: Effect[] = []
  const re = /^(-?\d[\d,]*)(%|\/[35]s)?\s+(.+?)\s*:\s*(-?\d[\d,]*)(%|\/[35]s)?\W*$/
  for (const line of lines) {
    const m = line.match(re)
    if (!m) continue
    const start = m[3].search(/[A-Z][A-Za-z]/) // bỏ ký tự rác (icon) phía trước
    if (start < 0) continue
    let stat = m[3].slice(start).replace(/\s+/g, ' ').replace(/\s*%$/, ' %').trim()
    if (/^(lv|type|hash|tier|ing)\b|level|charges|duration|^health$/i.test(stat)) continue
    const unit = m[2] || m[5]
    if (unit && !stat.endsWith(unit)) stat += ` ${unit}` // "Mana Regen" + "/5s"
    if (!effects.some((e) => e.stat === stat)) effects.push({ stat, min: toNum(m[1]), max: toNum(m[4]) })
  }
  return effects
}

// Ô Ing có thể cắt chữ → nếu khớp phần cuối/đầu của tên đã lưu thì dùng tên đã lưu
function knownName(name: string, knownNames: string[]): string {
  const n = name.toLowerCase()
  return (
    knownNames.find((k) => k.toLowerCase() === n) ??
    knownNames.find((k) => k.length > n.length && (k.toLowerCase().endsWith(' ' + n) || k.toLowerCase().startsWith(n))) ??
    name
  )
}

// Bỏ ký tự rác OCR hay dính ở đầu/cuối tên
function cleanName(s: string): string {
  return s
    .replace(/^[^A-Za-z]+/, '')
    .replace(/[^A-Za-z')]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/* ---------- 4. Xác thực ảnh ---------- */
function validate(text: string, draft: Draft, info: ParseInfo): Check {
  const signals = [
    /Recipe Stats/i,
    /Crafting Materials/i,
    /Charges/i,
    /Duration/i,
    /Crafted\s+(food|potion|scroll)/i,
    /Combat Level/i,
    /\bIng\s*\d/i,
    /CR-[A-Za-z0-9]{6,}/,
    /\d{2,3}\s*%\s*[\])]/,
  ].filter((r) => r.test(text)).length
  if (signals < 2) return { ok: false, error: 'Ảnh không giống trang Crafter của WynnBuilder.' }
  if (!draft.ingredients.length && !draft.effects.length) {
    return { ok: false, error: 'Ảnh là trang Crafter nhưng không có ingredient hay hiệu ứng nào.' }
  }

  const label = (t: ConsuType) => TYPES[t].label
  const warnings: string[] = []
  if (!draft.type) warnings.push('Không đọc được loại consu, hãy chọn tay.')
  if (info.materialType && draft.type && info.materialType !== draft.type) {
    warnings.push(`Materials trong ảnh là của ${label(info.materialType)} nhưng loại đọc được là ${label(draft.type)}.`)
  } else if (info.materialsSeen && !info.materialType) {
    warnings.push('Materials trong ảnh không khớp với materials cố định của web (khác level?).')
  }
  const n = draft.ingredients.reduce((s, i) => s + i.qty, 0)
  if (!n) warnings.push('Không đọc được ingredient nào.')
  else if (n > 6) warnings.push(`Đọc được ${n} ingredient (tối đa 6), hãy kiểm tra lại.`)
  if (n && info.ingSource === 'fields')
    warnings.push('Không thấy khung Recipe Stats, tên ingredient lấy từ ô Ing 1-6 nên có thể bị cắt chữ.')
  if (!draft.effects.length) warnings.push('Không đọc được hiệu ứng nào.')
  if (!info.chargesRead) warnings.push('Không đọc được charges (đang để 3).')
  if (!draft.duration) warnings.push('Không đọc được duration.')
  if (!draft.hash) warnings.push('Không đọc được hash.')
  return { ok: true, warnings }
}
