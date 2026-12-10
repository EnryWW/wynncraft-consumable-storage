/*
 * Kiểm tra consu trùng: cùng loại (Food / Potion / Scroll) và trùng toàn bộ hiệu ứng (tên stat, min, max, không xét thứ tự).
 * Consu chưa có hiệu ứng nào thì không tính là trùng.
 */
import type { Consu } from '../types'

type Comparable = Pick<Consu, 'type' | 'effects'> & { id?: string }

export function effectKey(c: Comparable): string | null {
  if (!c.effects.length) return null
  const stats = c.effects.map((e) => `${e.stat.toLowerCase().replace(/\s+/g, ' ').trim()}:${e.min}:${e.max}`)
  return `${c.type}|${stats.sort().join('|')}`
}

export function findDuplicate<T extends Comparable>(c: Comparable, list: T[]): T | undefined {
  const key = effectKey(c)
  return key ? list.find((x) => (!c.id || x.id !== c.id) && effectKey(x) === key) : undefined
}
