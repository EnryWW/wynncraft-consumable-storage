// Thông số dễ chỉnh của web
import type { ConsuType, Material } from './types'

export const CONFIG = {
  storageKey: 'wynn-consu-v2', // khoá lưu dữ liệu trong localStorage
  speedFactor: 0.5, // Speed: materials còn 1/2
  round: Math.floor, // làm tròn xuống khi giảm (7 → 3)
  stackSize: 64, // 1 stack (stx) = 64 món
  maxTier: 3,
}

export const TYPES: Record<ConsuType, { label: string; icon: string }> = {
  food: { label: 'Food', icon: '🍖' },
  potion: { label: 'Potion', icon: '🧪' },
  scroll: { label: 'Scroll', icon: '📜' },
}
export const TYPE_KEYS = Object.keys(TYPES) as ConsuType[]

// Materials CỐ ĐỊNH theo loại (cho 1 lần craft)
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

// Tô màu + icon nguyên tố giống WynnBuilder
export const ELEMENTS: Record<string, { icon: string; color: string }> = {
  Fire: { icon: '✹', color: '#ff5555' },
  Water: { icon: '❉', color: '#55ffff' },
  Air: { icon: '❋', color: '#ffffff' },
  Thunder: { icon: '✦', color: '#ffff55' },
  Earth: { icon: '✤', color: '#00aa00' },
}
