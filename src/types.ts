// Kiểu dữ liệu dùng chung cho cả web

export type ConsuType = 'food' | 'potion' | 'scroll'

export interface Material {
  name: string
  qty: number
  tier: number // số sao 1-3
}

export interface Ingredient {
  name: string
  qty: number
}

// Stat dạng % ghi "%" ở cuối tên: "Fire Damage %"; "/5s" tương tự: "Mana Regen /5s"
export interface Effect {
  stat: string
  min: number
  max: number
}

export interface Consu {
  id: string
  name: string
  type: ConsuType
  level: string // "117-119"
  ingredients: Ingredient[]
  effects: Effect[]
  charges: number | null
  duration: string // giây, dạng "810-816"
  hash: string
  note: string
}

export interface CraftRow {
  id: string // id consu
  count: number // số lần craft
}

export interface Profile {
  id: string
  name: string
  consumables: Consu[]
  craft: CraftRow[]
}

// Toàn bộ dữ liệu lưu trong trình duyệt
export interface AppData {
  version: 2
  currentId: string
  profiles: Profile[]
}
