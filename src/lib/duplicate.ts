/*
 * Kiểm tra consu trùng: cùng loại (Food / Potion / Scroll), trùng toàn bộ hiệu ứng (tên stat, min, max, không xét thứ tự)
 * và nằm cùng category (Uncategorized cũng tính là 1 category). Consu chưa có hiệu ứng nào thì không tính là trùng.
 * sameEffects() tìm consu giống hiệu ứng ở mọi category, để báo "đã có ở category khác".
 */
import { categoryOf } from '../config'
import type { CategoryId, Consu } from '../types'

type Comparable = Pick<Consu, 'type' | 'effects'> & { id?: string; category?: CategoryId | null }

export function effectKey(c: Comparable): string | null {
  if (!c.effects.length) return null
  const stats = c.effects.map((e) => `${e.stat.toLowerCase().replace(/\s+/g, ' ').trim()}:${e.min}:${e.max}`)
  return `${c.type}|${stats.sort().join('|')}`
}

export function sameEffects<T extends Comparable>(c: Comparable, list: T[]): T[] {
  const key = effectKey(c)
  return key ? list.filter((x) => (!c.id || x.id !== c.id) && effectKey(x) === key) : []
}

export function findDuplicate<T extends Comparable>(c: Comparable, list: T[]): T | undefined {
  return sameEffects(c, list).find((x) => (x.category ?? null) === (c.category ?? null))
}

export function otherCategories(c: Comparable, list: Comparable[]): string {
  const names = sameEffects(c, list)
    .filter((x) => (x.category ?? null) !== (c.category ?? null))
    .map((x) => categoryOf(x.category ?? null).name)
  return [...new Set(names)].join(', ')
}
