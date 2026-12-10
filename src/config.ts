/*
 * Thông số dễ chỉnh: khoá lưu dữ liệu, Speed (tỉ lệ giảm, cách làm tròn), cỡ 1 stack,
 * các loại consu, materials cố định cho 1 lần craft theo loại, các category và Uncategorized (tên tiếng Anh, không dịch),
 * 2 mục của Prof Consumables (Gathering Speed / Gathering XP) kèm cách tự đoán mục từ hiệu ứng,
 * icon và màu nguyên tố.
 */
import type { CategoryId, ConsuType, Effect, Material, ProfKind } from './types'

export const CONFIG = {
  storageKey: 'wynn-consu-v2',
  speedFactor: 0.5,
  round: Math.floor,
  stackSize: 64,
  maxTier: 3,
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

export const PROF_KINDS: { id: ProfKind; name: string; icon: string }[] = [
  { id: 'speed', name: 'Gathering Speed', icon: '⏩' },
  { id: 'xp', name: 'Gathering XP', icon: '📈' },
]
export const PROF_TYPE_ORDER: ConsuType[] = ['food', 'scroll', 'potion']

export function guessProfKind(effects: Effect[]): ProfKind | null {
  const stats = effects.map((e) => e.stat.toLowerCase()).join('|')
  if (/gathering xp|gxp|gathering experience/.test(stats)) return 'xp'
  if (/gathering speed|gspd/.test(stats)) return 'speed'
  return null
}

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
