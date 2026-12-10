/*
 * Thông số dễ chỉnh: khoá lưu dữ liệu, Speed (tỉ lệ giảm, cách làm tròn), cỡ 1 stack, giới hạn an toàn (cỡ ảnh, file nhập, số link),
 * các loại consu và thứ tự loại (khi sắp xếp theo loại: Scroll → Potion → Food; trong Prof Consumables: Food → Scroll → Potion), materials cho 1 lần craft theo loại (số lượng cố định, cấp sao 1-3 chọn theo từng consu), các category và Uncategorized (tên tiếng Anh, không dịch),
 * 2 mục của Prof Consumables (Gathering Speed / Gathering XP, consu đạt cả 2 thì nằm ở cả 2 mục),
 * ngưỡng tự xếp vào Prof (so với số nhỏ nhất của hiệu ứng) và cách đoán mục từ hiệu ứng,
 * icon và màu nguyên tố.
 */
import type { CategoryId, ConsuType, Effect, Material, ProfKind, ProfSection } from './types'

export const CONFIG = {
  storageKey: 'wynn-consu-v2',
  craftSortKey: 'wynn-consu-craft-sort',
  craftPickerKey: 'wynn-consu-craft-picker',
  sortKey: 'wynn-consu-sort',
  speedFactor: 0.5,
  round: Math.floor,
  stackSize: 64,
  maxTier: 3,
  maxImageMB: 25,
  maxImagePixels: 40_000_000,
  maxImportMB: 5,
  maxLinks: 300,
}

export const TYPES: Record<ConsuType, { label: string; icon: string }> = {
  food: { label: 'Food', icon: '🍖' },
  potion: { label: 'Potion', icon: '🧪' },
  scroll: { label: 'Scroll', icon: '📜' },
}
export const TYPE_KEYS = Object.keys(TYPES) as ConsuType[]

export const CATEGORIES: { id: CategoryId; name: string; icon: string }[] = [
  { id: 'raid', name: 'Raid Consumables', icon: '💀' },
  { id: 'prof', name: 'Prof Consumables', icon: '⛏️' },
  { id: 'annihilation', name: 'Annihilation Consumables', icon: '🔥' },
]
export const UNCATEGORIZED = { name: 'Uncategorized', icon: '📂' }
export const categoryOf = (id: CategoryId | null) => CATEGORIES.find((c) => c.id === id) ?? UNCATEGORIZED
export type CatKey = CategoryId | 'none'
export const CAT_KEYS: CatKey[] = [...CATEGORIES.map((c) => c.id), 'none']
export const catKeyOf = (c: { category: CategoryId | null }): CatKey => c.category ?? 'none'

export const PROF_KINDS: { id: ProfSection; name: string; icon: string }[] = [
  { id: 'speed', name: 'Gathering Speed', icon: '⏩' },
  { id: 'xp', name: 'Gathering XP', icon: '📈' },
]
export const PROF_KIND_OPTIONS: { id: ProfKind; name: string; icon: string }[] = [
  ...PROF_KINDS,
  { id: 'both', name: 'Gathering Speed + XP', icon: '⏩📈' },
]
const PROF_MIN: Record<ProfSection, number> = { speed: 14, xp: 12 }
export const SORT_TYPE_ORDER: ConsuType[] = ['scroll', 'potion', 'food']
export const PROF_TYPE_ORDER: ConsuType[] = ['food', 'scroll', 'potion']

const PROF_STAT: Record<ProfSection, RegExp> = { xp: /gathering xp|gxp|gathering experience/i, speed: /gathering speed|gspd/i }

export const inProfSection = (kind: ProfKind | null, section: ProfSection) => kind === 'both' || (kind ?? 'speed') === section

function profMin(effects: Effect[], section: ProfSection): number | null {
  const e = effects.find((x) => PROF_STAT[section].test(x.stat))
  return e ? Math.min(e.min, e.max) : null
}

export function autoProfKind(effects: Effect[]): ProfKind | null {
  const [speed, xp] = (['speed', 'xp'] as const).map((k) => (profMin(effects, k) ?? -Infinity) >= PROF_MIN[k])
  return speed && xp ? 'both' : xp ? 'xp' : speed ? 'speed' : null
}

export function guessProfKind(effects: Effect[]): ProfKind | null {
  return autoProfKind(effects) ?? (profMin(effects, 'xp') !== null ? 'xp' : profMin(effects, 'speed') !== null ? 'speed' : null)
}

export const clampTier = (v: unknown) => Math.min(CONFIG.maxTier, Math.max(1, Math.round(Number(v)) || 1))
export const materialsOf = (type: ConsuType, tiers: number[] = []): Material[] =>
  MATERIALS[type].map((m, i) => ({ ...m, tier: clampTier(tiers[i]) }))

export const MATERIALS: Record<ConsuType, Material[]> = {
  food: [
    { name: 'Mahseer Meat', qty: 14, tier: 1 },
    { name: 'Heather Grains', qty: 7, tier: 1 },
  ],
  potion: [
    { name: 'Mahseer Oil', qty: 7, tier: 1 },
    { name: 'Heather Grains', qty: 14, tier: 1 },
  ],
  scroll: [
    { name: 'Mahseer Oil', qty: 7, tier: 1 },
    { name: 'Redwood Paper', qty: 7, tier: 1 },
  ],
}

export const ELEMENTS: Record<string, { icon: string; color: string }> = {
  Fire: { icon: '✹', color: 'var(--el-fire)' },
  Water: { icon: '❉', color: 'var(--el-water)' },
  Air: { icon: '❋', color: 'var(--el-air)' },
  Thunder: { icon: '✦', color: 'var(--el-thunder)' },
  Earth: { icon: '✤', color: 'var(--el-earth)' },
}
