/*
 * Kiểu dữ liệu dùng chung: Material (tier = số sao 1-3), Ingredient, Effect (stat % ghi "%" cuối tên),
 * Consu (matTiers = cấp sao 1-3 của 2 material theo thứ tự MATERIALS, category = null là Uncategorized, profKind = mục Gathering Speed / XP / cả hai (both) khi thuộc Prof, level dạng "117-119", duration tính bằng giây dạng "810-816", slots = tên ingredient ở 6 ô theo thứ tự WynnBuilder: hàng 1 trái, hàng 1 phải, hàng 2 trái… '' là ô trống, [] là chưa biết vị trí), dòng Craft, lần craft trước (LastCraft, mỗi profile giữ 1 lần), Profile và toàn bộ dữ liệu lưu trong trình duyệt.
 */
export type ConsuType = 'food' | 'potion' | 'scroll'
export type CategoryId = 'raid' | 'prof' | 'annihilation'
export type ProfSection = 'speed' | 'xp'
export type ProfKind = ProfSection | 'both'

export interface Material {
  name: string
  qty: number
  tier: number
}

export interface Ingredient {
  name: string
  qty: number
}

export interface Effect {
  stat: string
  min: number
  max: number
}

export interface Consu {
  id: string
  name: string
  type: ConsuType
  category: CategoryId | null
  profKind: ProfKind | null
  level: string
  matTiers: number[]
  ingredients: Ingredient[]
  slots: string[]
  effects: Effect[]
  charges: number | null
  duration: string
  hash: string
  note: string
}

export interface CraftRow {
  id: string
  count: number
}

export interface LastCraft {
  craft: CraftRow[]
  speed: boolean
  at: number
}

export interface Profile {
  id: string
  name: string
  consumables: Consu[]
  craft: CraftRow[]
  lastCraft?: LastCraft | null
}

export interface AppData {
  version: 2
  currentId: string
  profiles: Profile[]
}
