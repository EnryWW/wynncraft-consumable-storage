/*
 * Tìm, lọc và sắp xếp consu, dùng chung cho trang chính, Craft và hộp thoại cơ sở dữ liệu.
 * inCatPick(): lọc theo 1 category (ô chọn category trong Craft và cơ sở dữ liệu). matchQuery(): khớp tên, loại, category, level, ghi chú, hash, ingredients và hiệu ứng.
 * Lọc theo hiệu ứng chỉ tính hiệu ứng có lợi (số lớn nhất > 0), chọn nhiều hiệu ứng thì khớp "có tất cả" hoặc "có ít nhất 1";
 * effectStats() đếm số consu có từng hiệu ứng, xếp nhiều → ít (bằng nhau thì theo tên).
 * Sắp xếp: thứ tự thêm vào, tên A → Z, theo loại (2 chiều), duration dài → ngắn, charges nhiều → ít, theo 1 hiệu ứng (cao → thấp);
 * consu bằng nhau giữ nguyên thứ tự thêm vào.
 */
import { catKeyOf, categoryOf, SORT_TYPE_ORDER, type CatKey } from '../config'
import type { Consu } from '../types'
import { durationRange } from './format'

export const SORTS = ['added', 'name', 'type', 'typeRev', 'duration', 'charges', 'effect'] as const
export type Sort = (typeof SORTS)[number]
export type EffectMode = 'all' | 'any'
export type CatPick = CatKey | 'all'

export const inCatPick = (c: Consu, pick: CatPick) => pick === 'all' || catKeyOf(c) === pick

export function matchQuery(c: Consu, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const text = [c.name, c.type, categoryOf(c.category).name, c.level, c.note, c.hash, ...c.ingredients.map((i) => i.name), ...c.effects.map((e) => e.stat)]
  return text.join(' ').toLowerCase().includes(q)
}

const effectValue = (c: Consu, stat: string) => c.effects.find((e) => e.stat === stat && e.max > 0)?.max

export function matchEffects(c: Consu, stats: string[], mode: EffectMode): boolean {
  if (!stats.length) return true
  const has = (s: string) => effectValue(c, s) !== undefined
  return mode === 'all' ? stats.every(has) : stats.some(has)
}

export function effectStats(list: Consu[]): { stat: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const c of list) for (const s of new Set(c.effects.filter((e) => e.max > 0).map((e) => e.stat))) counts.set(s, (counts.get(s) ?? 0) + 1)
  return [...counts].map(([stat, count]) => ({ stat, count })).sort((a, b) => b.count - a.count || a.stat.localeCompare(b.stat))
}

export function sortConsu<T>(list: T[], sort: Sort, get: (x: T) => Consu, stat = ''): T[] {
  if (sort === 'added') return list
  const rank = (c: Consu) => SORT_TYPE_ORDER.indexOf(c.type)
  const key: Record<Exclude<Sort, 'added' | 'name'>, (c: Consu) => number> = {
    type: (c) => rank(c),
    typeRev: (c) => -rank(c),
    duration: (c) => -(durationRange(c.duration)?.[1] ?? -1),
    charges: (c) => -(c.charges ?? -1),
    effect: (c) => -(effectValue(c, stat) ?? -1e12),
  }
  const cmp = (a: Consu, b: Consu) => (sort === 'name' ? a.name.localeCompare(b.name) : key[sort](a) - key[sort](b))
  return [...list].sort((a, b) => cmp(get(a), get(b)))
}
