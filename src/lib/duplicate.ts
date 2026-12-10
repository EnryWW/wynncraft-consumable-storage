/*
 * Kiểm tra consu trùng. Chỉ tính là trùng khi giống 100%: cùng loại, category (Uncategorized cũng là 1 category),
 * cấp sao material, ingredients, toàn bộ hiệu ứng (tên stat, min, max), duration, charges và level.
 * Tên, ghi chú, hash không xét. Consu chưa có hiệu ứng nào thì không kiểm tra.
 * findSimilar() tìm consu giống hiệu ứng nhưng khác ở mục khác, kèm danh sách mục khác nhau để báo cho người dùng.
 * ingredientsKey() biến danh sách ingredients thành chuỗi để so (không phân biệt hoa thường, thứ tự).
 * isSame() so 2 consu bất kỳ (kể cả chưa có hiệu ứng), dùng khi nhập file để bỏ qua consu đã có.
 */
import { clampTier } from '../config'
import type { CategoryId, Consu } from '../types'

export type Comparable = Pick<Consu, 'type' | 'effects'> &
  Partial<Pick<Consu, 'id' | 'name' | 'matTiers' | 'ingredients' | 'duration' | 'charges' | 'level'>> & { category?: CategoryId | null }
export type DiffField = 'category' | 'tiers' | 'ingredients' | 'duration' | 'charges' | 'level'

const text = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
export const ingredientsKey = (list: { name: string; qty: number }[]) =>
  list
    .map((i) => `${text(i.name)}:${i.qty}`)
    .sort()
    .join('|')

const effectText = (c: Comparable) => `${c.type}|${c.effects.map((e) => `${text(e.stat)}:${e.min}:${e.max}`).sort().join('|')}`
const effectKey = (c: Comparable) => (c.effects.length ? effectText(c) : null)

function fields(c: Comparable): Record<DiffField, string> {
  return {
    category: c.category ?? '',
    tiers: [0, 1].map((i) => clampTier(c.matTiers?.[i])).join(),
    ingredients: ingredientsKey(c.ingredients ?? []),
    duration: (c.duration ?? '').replace(/\s/g, ''),
    charges: String(c.charges ?? ''),
    level: (c.level ?? '').replace(/\s/g, ''),
  }
}

export function differences(a: Comparable, b: Comparable): DiffField[] {
  const [fa, fb] = [fields(a), fields(b)]
  return (Object.keys(fa) as DiffField[]).filter((k) => fa[k] !== fb[k])
}

function sameEffects<T extends Comparable>(c: Comparable, list: T[]): T[] {
  const key = effectKey(c)
  return key ? list.filter((x) => (!c.id || x.id !== c.id) && effectKey(x) === key) : []
}

export function findDuplicate<T extends Comparable>(c: Comparable, list: T[]): T | undefined {
  return sameEffects(c, list).find((x) => !differences(c, x).length)
}

export function findSimilar<T extends Comparable>(c: Comparable, list: T[]): { consu: T; diffs: DiffField[] } | undefined {
  const consu = sameEffects(c, list).find((x) => differences(c, x).length)
  return consu && { consu, diffs: differences(c, consu) }
}

export function isSame(a: Comparable, b: Comparable): boolean {
  return effectText(a) === effectText(b) && !differences(a, b).length
}
