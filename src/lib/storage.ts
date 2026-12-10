// Lưu / đọc dữ liệu trong localStorage của trình duyệt + nhập file JSON
import { CONFIG, TYPE_KEYS } from '../config'
import seed from '../data/seed.json'
import type { AppData, Consu, ConsuType, CraftRow, Profile } from '../types'
import { uniqueId } from './format'

/* ---------- Chuẩn hoá dữ liệu (file nhập vào có thể thiếu / sai kiểu) ---------- */
type Raw = Record<string, unknown>
const str = (v: unknown) => (v == null ? '' : String(v))
const num = (v: unknown, def = 0) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : def)
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? (v as Raw[]) : [])

export function normalizeConsu(r: Raw): Consu {
  const type = (TYPE_KEYS as string[]).includes(str(r.type)) ? (str(r.type) as ConsuType) : 'potion'
  return {
    id: str(r.id),
    name: str(r.name) || 'Chưa đặt tên',
    type,
    level: str(r.level),
    ingredients: arr(r.ingredients)
      .map((i) => ({ name: str(i.name), qty: num(i.qty, 1) }))
      .filter((i) => i.name),
    effects: arr(r.effects)
      .map((e) => {
        // Bản cũ có trường "unit" riêng → gộp vào tên stat
        let stat = str(e.stat)
        const unit = str(e.unit)
        if (unit && !stat.endsWith(unit)) stat += ` ${unit}`
        return { stat, min: num(e.min), max: num(e.max) }
      })
      .filter((e) => e.stat),
    charges: r.charges == null || r.charges === '' ? null : num(r.charges),
    duration: str(r.duration),
    hash: str(r.hash),
    note: str(r.note),
  }
}

// Gán id cho consu chưa có / bị trùng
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

export function newProfile(name: string, consumables: Consu[] = [], taken: string[] = []): Profile {
  return { id: uniqueId(name, taken), name, consumables: withIds(consumables), craft: [] }
}

/* ---------- Đọc / ghi ---------- */
function seedData(): AppData {
  const p = newProfile(seed.name, seed.consumables.map((c) => normalizeConsu(c as Raw)))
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
      }))
      if (profiles.length) {
        const currentId = profiles.some((p) => p.id === d.currentId) ? str(d.currentId) : profiles[0].id
        return { version: 2, currentId, profiles }
      }
    }
  } catch {
    /* dữ liệu hỏng → dùng dữ liệu mẫu */
  }
  return migrateV1() ?? seedData()
}

export function saveData(data: AppData) {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(data))
  } catch (e) {
    alert('Không lưu được vào trình duyệt: ' + (e as Error).message)
  }
}

/* Bản HTML cũ (trước React) lưu: "wynn-consumables-v1" = { items, deleted } (+ "-craft")
 * → gộp với Def/Agi mặc định thành profile "Mặc định", 1 lần. */
function migrateV1(): AppData | null {
  const OLD = 'wynn-consumables-v1'
  const raw = localStorage.getItem(OLD)
  if (!raw) return null
  try {
    const old = JSON.parse(raw) as { items?: Record<string, Raw>; deleted?: string[] }
    const base = seed.consumables.map((c) => normalizeConsu(c as Raw)).filter((c) => !old.deleted?.includes(c.id))
    const items = Object.values(old.items ?? {}).map(normalizeConsu)
    const merged = [...base.filter((b) => !items.some((i) => i.id === b.id)), ...items]
    const p = newProfile(seed.name, merged)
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

/* ---------- Nhập file JSON ----------
 * Nhận 3 dạng:
 *   - bản sao lưu toàn bộ: { "version": 2, "profiles": [...] }
 *   - 1 profile:           { "name": "...", "consumables": [...] }   (cả data.js bản cũ)
 *   - danh sách consu:     [ {...}, {...} ]
 */
export type Imported = { kind: 'backup'; profiles: Profile[] } | { kind: 'consumables'; name: string; consumables: Consu[] }

export function parseImport(text: string): Imported {
  const start = Math.min(...['{', '['].map((c) => text.indexOf(c)).filter((i) => i >= 0))
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'))
  if (!Number.isFinite(start) || end < start) throw new Error('File không có dữ liệu JSON')
  const json = JSON.parse(text.slice(start, end + 1)) as unknown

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
  throw new Error('Không nhận ra định dạng file (cần có "consumables" hoặc "profiles")')
}

// Gộp consu nhập vào danh sách sẵn có: trùng id → ghi đè, mới → thêm
export function mergeConsumables(current: Consu[], incoming: Consu[]): Consu[] {
  const out = [...current]
  for (const c of incoming) {
    const i = c.id ? out.findIndex((x) => x.id === c.id) : -1
    if (i >= 0) out[i] = c
    else out.push(...withIds([c], out.map((x) => x.id)))
  }
  return out
}
