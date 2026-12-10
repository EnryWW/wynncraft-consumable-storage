/*
 * Đọc ảnh chụp trang Crafter của WynnBuilder bằng Tesseract.js (thư viện chỉ tải khi dùng lần đầu).
 * Tách ảnh theo cột panel, tách 2 cột khung ingredient trong Recipe Stats, đọc chữ từng phần rồi lấy ra loại, level,
 * ingredients (gộp tên trùng), hiệu ứng (bỏ ký tự rác của icon, ghép dòng bị xuống dòng), charges, duration, hash.
 * Cấp sao của 2 material đọc từ 2 nguồn độc lập rồi đối chiếu: mã hash (giải mã như link WynnBuilder, chỉ tin khi
 * loại, ingredients, hiệu ứng, duration và level tính ra khớp với chữ đọc được) và màu sao trong dòng Crafting Materials.
 * Hash đọc nhầm ký tự giống nhau (g/9, l/1/I, O/0, S/5…, tối đa 2 chỗ) được tự sửa khi bản sửa khớp hết với ảnh.
 * Vị trí 6 ô ingredient chỉ lấy từ hash đã khớp với ảnh (chữ trong ảnh đọc theo cột nên không tin được vị trí).
 * Báo tiến độ chung cho cả quá trình (tải bộ đọc → đọc từng cột → đọc tên ingredient → phân tích) để hiện 1 thanh tiến trình.
 * Cuối cùng kiểm tra ảnh có đúng trang Crafter không; lỗi và cảnh báo trả về dạng mã để giao diện dịch.
 */
import type { Worker } from 'tesseract.js'
import { CONFIG, MATERIALS, TYPES, TYPE_KEYS } from '../config'
import type { Msg } from '../i18n/i18nContext'
import type { ConsuType, Effect, Ingredient } from '../types'
import { readStarTiers, type Pixels } from './starTiers'
import { readLinks } from './wynnbuilder'

export interface Draft {
  name: string
  type: ConsuType | ''
  level: string
  matTiers: number[]
  ingredients: Ingredient[]
  slots: string[]
  effects: Effect[]
  charges: number
  duration: string
  hash: string
  note: string
}
export type Check = { ok: true; warnings: Msg[] } | { ok: false; error: Msg }
export interface OcrResult {
  draft: Draft
  text: string
  check: Check
  notes: Msg[]
}
export interface OcrProgress {
  stage: 'start' | 'load' | 'read' | 'boxes' | 'parse'
  step: number
  total: number
  value: number
}
type TessLog = { status: string; progress: number }

interface ParseInfo {
  materialType?: ConsuType
  materialsSeen: boolean
  ingSource: 'boxes' | 'fields'
  chargesRead: boolean
}
type Range = [number, number]

const SCALE = 2
const BOX_MARK = /[[(]?\s*\d{2,3}\s*%\s*[\])]/g

let worker: Worker | null = null
let onLog: ((m: TessLog) => void) | undefined

async function getWorker(): Promise<Worker> {
  if (!worker) {
    const { createWorker } = await import('tesseract.js')
    worker = await createWorker('eng', 1, { logger: (m: TessLog) => onLog?.(m) })
  }
  return worker
}

export async function readImage(
  file: Blob,
  progress?: (m: OcrProgress) => void,
  knownNames: string[] = [],
): Promise<OcrResult> {
  const report = (p: OcrProgress) => progress?.(p)
  report({ stage: 'start', step: 0, total: 0, value: 0 })
  onLog = (m) => report({ stage: 'load', step: 0, total: 0, value: 0.1 * m.progress })
  const img = await createImageBitmap(file)
  if (img.width * img.height > CONFIG.maxImagePixels) throw new Error('img.tooManyPixels')
  const w = await getWorker()
  const pix = pixels(img)

  const pass = async (stage: 'read' | 'boxes', i: number, total: number, [from, to]: Range, cols: Range, y0 = 0) => {
    const at = (p: number) => report({ stage, step: i + 1, total, value: from + ((to - from) * (i + p)) / total })
    at(0)
    onLog = (m) => m.status === 'recognizing text' && at(m.progress)
    return recognize(w, img, cols, y0)
  }

  const cols = findColumns(pix)
  const texts: string[] = []
  for (const [i, col] of cols.entries()) texts.push(await pass('read', i, cols.length, [0.1, 0.75], col))

  const boxJobs = cols.flatMap((col, i) => {
    if ((texts[i].match(BOX_MARK) ?? []).length < 2) return []
    const boxes = findBoxColumns(pix, col)
    return (boxes?.runs ?? []).map((run) => ({ run, y0: boxes!.y0 }))
  })
  const boxTexts: string[] = []
  for (const [i, job] of boxJobs.entries()) boxTexts.push(await pass('boxes', i, boxJobs.length, [0.75, 0.97], job.run, job.y0))

  onLog = undefined
  report({ stage: 'parse', step: 0, total: 0, value: 1 })
  const text = texts.join('\n\n')
  const { draft, info } = parse(text, boxTexts, knownNames)
  const check = validate(text, draft, info)
  const tiers = await readTiers(draft, pix)
  draft.matTiers = tiers.value
  if (check.ok) check.warnings.push(...tiers.warnings)
  return { text, draft, check, notes: tiers.notes }
}

const tierText = (t: number[]) => t.map((n) => `${n}✫`).join(' · ')
const same = (a: number[], b: number[]) => a.join() === b.join()
const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '')

const LOOKALIKE: Record<string, string> = {
  g: '9q', 9: 'gq', q: 'g9', l: '1I', 1: 'lI', I: 'l1', O: '0o', 0: 'Oo', o: '0O',
  S: '5s', s: '5S', 5: 'Ss', B: '8', 8: 'B', Z: '2z', z: '2Z', 2: 'Zz', b: '6', 6: 'bG', G: '6',
}

function lookalikes(body: string): string[] {
  const swap = (s: string, i: number, c: string) => s.slice(0, i) + c + s.slice(i + 1)
  const spots = [...body].flatMap((c, i) => [...(LOOKALIKE[c] ?? '')].map((alt) => [i, alt] as const))
  const out = new Set<string>()
  for (const [i, a] of spots) {
    out.add(swap(body, i, a))
    for (const [j, b] of spots) if (j > i) out.add(swap(swap(body, i, a), j, b))
  }
  out.delete(body)
  return [...out]
}

function agrees(d: Draft, draft: Draft): boolean {
  const ingsOk =
    d.ingredients.length === draft.ingredients.length &&
    d.ingredients.every((i) =>
      draft.ingredients.some((o) => {
        const [a, b] = [norm(i.name), norm(o.name)]
        return o.qty === i.qty && b.length >= 4 && (a === b || a.startsWith(b) || b.startsWith(a))
      }),
    )
  return ingsOk && (!draft.type || d.type === draft.type)
}

function matches(d: Draft, draft: Draft): boolean {
  const pairs = (e: Effect[]) => e.map((x) => `${x.min}:${x.max}`).sort().join()
  return (
    agrees(d, draft) &&
    !!draft.duration &&
    d.duration === draft.duration &&
    (!draft.effects.length || pairs(d.effects) === pairs(draft.effects)) &&
    (!draft.level || d.level === draft.level)
  )
}

async function checkHash(draft: Draft, stars: number[] | null) {
  if (!draft.hash) return null
  const body = draft.hash.replace(/^CR-/i, '')
  const list = [body, ...lookalikes(body)]
  const drafts = (await readLinks(list.join(';')).catch(() => [])).map((r) => ('draft' in r ? r.draft : null))
  const good = drafts.flatMap((d, i) => (d && matches(d, draft) ? [{ d, i }] : []))
  const best = good.find((g) => g.i === 0) ?? good.find((g) => stars && same(g.d.matTiers, stars)) ?? good[0]
  if (best) return { tiers: best.d.matTiers, slots: best.d.slots, verified: true, fixed: best.i ? 'CR-' + list[best.i] : null }
  return drafts[0] && agrees(drafts[0], draft) ? { tiers: drafts[0].matTiers, slots: [], verified: false, fixed: null } : null
}

async function readTiers(draft: Draft, pix: Pixels): Promise<{ value: number[]; warnings: Msg[]; notes: Msg[] }> {
  const stars = readStarTiers(pix)
  const hash = await checkHash(draft, stars)
  const fixedNote: Msg[] = []
  if (hash?.fixed) {
    fixedNote.push({ key: 'ocrn.hashFixed', params: { from: draft.hash, to: hash.fixed } })
    draft.hash = hash.fixed
  }
  if (hash?.verified) draft.slots = hash.slots
  const done = (value: number[], note: Msg['key'] | null, warning?: Msg) => ({
    value,
    warnings: warning ? [warning] : [],
    notes: [...fixedNote, ...(note ? [{ key: note, params: { tiers: tierText(value) } }] : [])],
  })
  const conflict = (used: 'hash' | 'stars'): Msg => ({
    key: used === 'hash' ? 'ocrw.tierConflictHash' : 'ocrw.tierConflictStars',
    params: { hash: tierText(hash!.tiers), stars: tierText(stars!) },
  })
  if (hash && stars) {
    if (same(hash.tiers, stars)) return done(stars, 'ocrn.tierBoth')
    return hash.verified ? done(hash.tiers, null, conflict('hash')) : done(stars, null, conflict('stars'))
  }
  if (hash?.verified) return done(hash.tiers, 'ocrn.tierHash')
  if (stars) return done(stars, 'ocrn.tierStars')
  if (hash) return done(hash.tiers, null, { key: 'ocrw.tierUnsure', params: { tiers: tierText(hash.tiers) } })
  return done([1, 1], null, { key: 'ocrw.noTier' })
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

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const toNum = (s: string) => Number(s.replace(/,/g, ''))

export function parse(raw: string, boxTexts: string[] = [], knownNames: string[] = []) {
  const text = raw.replace(/[—–−~]/g, '-')
  const flat = text.replace(/\s+/g, ' ')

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
    matTiers: [1, 1],
    ingredients,
    slots: [],
    effects: parseEffects(text),
    charges: charges ? toNum(charges) : 3,
    duration: dur ? `${dur[1]}-${dur[2]}` : '',
    hash,
    note: '',
  }
  return { draft, info }
}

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

function parseEffects(text: string): Effect[] {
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
    const start = m[3].search(/[A-Z][A-Za-z]/)
    if (start < 0) continue
    let stat = m[3].slice(start).replace(/\s+/g, ' ').replace(/\s*%$/, ' %').trim()
    if (/^(lv|type|hash|tier|ing)\b|level|charges|duration|^health$/i.test(stat)) continue
    const unit = m[2] || m[5]
    if (unit && !stat.endsWith(unit)) stat += ` ${unit}`
    if (!effects.some((e) => e.stat === stat)) effects.push({ stat, min: toNum(m[1]), max: toNum(m[4]) })
  }
  return effects
}

function knownName(name: string, knownNames: string[]): string {
  const n = name.toLowerCase()
  return (
    knownNames.find((k) => k.toLowerCase() === n) ??
    knownNames.find((k) => k.length > n.length && (k.toLowerCase().endsWith(' ' + n) || k.toLowerCase().startsWith(n))) ??
    name
  )
}

function cleanName(s: string): string {
  return s
    .replace(/^[^A-Za-z]+/, '')
    .replace(/[^A-Za-z')]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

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
  if (signals < 2) return { ok: false, error: { key: 'ocr.notCrafter' } }
  if (!draft.ingredients.length && !draft.effects.length) return { ok: false, error: { key: 'ocr.emptyRecipe' } }

  const label = (t: ConsuType) => TYPES[t].label
  const warnings: Msg[] = []
  if (!draft.type) warnings.push({ key: 'ocrw.noType' })
  if (info.materialType && draft.type && info.materialType !== draft.type) {
    warnings.push({ key: 'ocrw.typeMismatch', params: { mat: label(info.materialType), type: label(draft.type) } })
  } else if (info.materialsSeen && !info.materialType) {
    warnings.push({ key: 'ocrw.matUnknown' })
  }
  const n = draft.ingredients.reduce((s, i) => s + i.qty, 0)
  if (!n) warnings.push({ key: 'ocrw.noIng' })
  else if (n > 6) warnings.push({ key: 'ocrw.tooManyIng', params: { n } })
  if (n && info.ingSource === 'fields') warnings.push({ key: 'ocrw.fromFields' })
  if (!draft.effects.length) warnings.push({ key: 'ocrw.noEffects' })
  if (!info.chargesRead) warnings.push({ key: 'ocrw.noCharges' })
  if (!draft.duration) warnings.push({ key: 'ocrw.noDuration' })
  if (!draft.hash) warnings.push({ key: 'ocrw.noHash' })
  return { ok: true, warnings }
}
