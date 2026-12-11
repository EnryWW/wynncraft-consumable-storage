/*
 * Lưu / đọc dữ liệu trong localStorage và chuẩn hoá dữ liệu (thiếu trường, sai kiểu, trường unit của bản cũ,
 * consu cũ chưa có cấp material thì mặc định 1 sao, vị trí 6 ô ingredient sai dạng thì coi như chưa biết).
 * Profile "Mặc định" tạo khi mở web lần đầu (trình duyệt chưa có dữ liệu) hoặc khi xoá hết profile có sẵn các consu trong cơ sở dữ liệu
 * (src/data/library.json, cùng dạng file Xuất profile); người đang dùng giữ nguyên dữ liệu. Chuyển dữ liệu từ bản HTML cũ sang profile "Mặc định". Đọc file JSON nhập vào (bản sao lưu, 1 profile,
 * danh sách consu, data.js cũ) và gộp consu: consu giống 100% consu đã có thì bỏ qua, còn lại luôn thêm mới (id trùng thì đặt id khác, không ghi đè).
 * Lỗi ném ra là mã thông báo để giao diện dịch.
 * Profile mang tên mặc định ("Mặc định" / "Default") được hiện theo ngôn ngữ đang chọn và coi là cùng 1 profile khi nhập file.
 */
import { CATEGORIES, clampTier, CONFIG, guessProfKind, PROF_KIND_OPTIONS, TYPE_KEYS } from '../config'
import library from '../data/library.json'
import type { AppData, CategoryId, Consu, ConsuType, CraftRow, LastCraft, Profile, ProfKind } from '../types'
import { isSame } from './duplicate'
import { uniqueId } from './format'

type Raw = Record<string, unknown>
const str = (v: unknown) => (v == null ? '' : String(v))
const num = (v: unknown, def = 0) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : def)
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? (v as Raw[]) : [])

const normalizeSlots = (v: unknown) => {
  const slots = Array.isArray(v) && v.length === 6 ? v.map((x) => str(x).trim()) : []
  return slots.some(Boolean) ? slots : []
}

function normalizeConsu(r: Raw): Consu {
  const category = CATEGORIES.some((c) => c.id === r.category) ? (r.category as CategoryId) : null
  const type = (TYPE_KEYS as string[]).includes(str(r.type)) ? (str(r.type) as ConsuType) : 'potion'
  const consu: Consu = {
    id: str(r.id),
    name: str(r.name).trim() || 'Consumable',
    type,
    category,
    profKind: null,
    level: str(r.level),
    matTiers: [0, 1].map((i) => clampTier(Array.isArray(r.matTiers) ? r.matTiers[i] : 1)),
    ingredients: arr(r.ingredients)
      .map((i) => ({ name: str(i.name), qty: num(i.qty, 1) }))
      .filter((i) => i.name),
    effects: arr(r.effects)
      .map((e) => {
        let stat = str(e.stat)
        const unit = str(e.unit)
        if (unit && !stat.endsWith(unit)) stat += ` ${unit}`
        return { stat, min: num(e.min), max: num(e.max) }
      })
      .filter((e) => e.stat),
    charges: r.charges == null || r.charges === '' ? null : num(r.charges),
    duration: str(r.duration),
    hash: str(r.hash),
    slots: normalizeSlots(r.slots),
    note: str(r.note),
  }
  if (category === 'prof') {
    const kind = PROF_KIND_OPTIONS.some((k) => k.id === r.profKind) ? (r.profKind as ProfKind) : null
    consu.profKind = kind ?? guessProfKind(consu.effects) ?? 'speed'
  }
  return consu
}

function withIds(list: Consu[], taken: string[] = []): Consu[] {
  const ids = [...taken]
  return list.map((c) => {
    const id = c.id && !ids.includes(c.id) ? c.id : uniqueId(c.name, ids)
    ids.push(id)
    return { ...c, id }
  })
}

function normalizeCraft(v: unknown): CraftRow[] {
  return arr(v)
    .map((r) => ({ id: str(r.id), count: Math.max(1, Math.floor(num(r.count, 1))) }))
    .filter((r) => r.id)
}

function normalizeLast(v: unknown): LastCraft | null {
  const r = v && typeof v === 'object' ? (v as Raw) : null
  const craft = normalizeCraft(r?.craft)
  return r && craft.length ? { craft, speed: r.speed === true, at: num(r.at) } : null
}

const DEFAULT_NAME = 'Mặc định'
const DEFAULT_PROFILE_NAMES = ['mặc định', 'default']
const isDefaultProfileName = (name: string) => DEFAULT_PROFILE_NAMES.includes(name.trim().toLowerCase())
export const profileLabel = (name: string, defaultName: string) => (isDefaultProfileName(name) ? defaultName : name)
export const profileKey = (name: string) => (isDefaultProfileName(name) ? '\u0000default' : name.trim().toLowerCase())

export function newProfile(name: string, consumables: Consu[] = [], taken: string[] = []): Profile {
  return { id: uniqueId(name, taken), name, consumables: withIds(consumables), craft: [] }
}

export const libraryConsumables = (): Consu[] => arr((library as Raw).consumables).map(normalizeConsu)
export const defaultProfile = (name = DEFAULT_NAME) => newProfile(name, libraryConsumables())

function seedData(): AppData {
  const p = defaultProfile()
  return { version: 2, currentId: p.id, profiles: [p] }
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey)
    if (raw) {
      const d = JSON.parse(raw) as Raw
      const profiles = arr(d.profiles).map((p) => ({
        id: str(p.id),
        name: str(p.name) || 'Profile',
        consumables: withIds(arr(p.consumables).map(normalizeConsu)),
        craft: normalizeCraft(p.craft),
        lastCraft: normalizeLast(p.lastCraft),
      }))
      if (profiles.length) {
        const currentId = profiles.some((p) => p.id === d.currentId) ? str(d.currentId) : profiles[0].id
        return { version: 2, currentId, profiles }
      }
    }
  } catch {
    return migrateV1() ?? seedData()
  }
  return migrateV1() ?? seedData()
}

export function saveData(data: AppData): string | null {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(data))
    return null
  } catch (e) {
    return (e as Error).message
  }
}

function migrateV1(): AppData | null {
  const OLD = 'wynn-consumables-v1'
  const raw = localStorage.getItem(OLD)
  if (!raw) return null
  try {
    const old = JSON.parse(raw) as { items?: Record<string, Raw> }
    const p = newProfile(DEFAULT_NAME, Object.values(old.items ?? {}).map(normalizeConsu))
    p.craft = normalizeCraft(JSON.parse(localStorage.getItem(OLD + '-craft') || '[]'))
    const data: AppData = { version: 2, currentId: p.id, profiles: [p] }
    saveData(data)
    localStorage.removeItem(OLD)
    localStorage.removeItem(OLD + '-craft')
    return data
  } catch {
    return null
  }
}

export type Imported = { kind: 'backup'; profiles: Profile[] } | { kind: 'consumables'; name: string; consumables: Consu[] }

export function parseImport(text: string): Imported {
  const start = Math.min(...['{', '['].map((c) => text.indexOf(c)).filter((i) => i >= 0))
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'))
  if (!Number.isFinite(start) || end < start) throw new Error('importErr.noJson')
  let json: unknown
  try {
    json = JSON.parse(text.slice(start, end + 1))
  } catch {
    throw new Error('importErr.badJson')
  }
  return readImport(json)
}

export function readImport(json: unknown): Imported {
  if (Array.isArray(json)) return { kind: 'consumables', name: '', consumables: json.map((c) => normalizeConsu(c as Raw)) }
  const obj = json as Raw
  if (Array.isArray(obj.profiles)) {
    const taken: string[] = []
    const profiles = arr(obj.profiles).map((p) => {
      const prof = newProfile(str(p.name) || 'Profile', arr(p.consumables).map(normalizeConsu), taken)
      prof.craft = normalizeCraft(p.craft)
      taken.push(prof.id)
      return prof
    })
    return { kind: 'backup', profiles }
  }
  if (Array.isArray(obj.consumables)) {
    return { kind: 'consumables', name: str(obj.name), consumables: arr(obj.consumables).map(normalizeConsu) }
  }
  throw new Error('importErr.format')
}

export function mergeConsumables(current: Consu[], incoming: Consu[]) {
  const list = [...current]
  let skipped = 0
  for (const c of incoming) {
    if (list.some((x) => isSame(x, c))) skipped++
    else list.push(...withIds([c], list.map((x) => x.id)))
  }
  return { list, added: incoming.length - skipped, skipped }
}
