/*
 * Tính tổng materials (có Speed, tách riêng theo cấp sao), ingredients và charges cho danh sách Craft; tạo bản chữ để copy.
 * Sắp xếp consu trong Craft: theo loại Scroll → Potion → Food (mặc định), ngược lại, thứ tự thêm vào, hoặc tên A → Z;
 * consu cùng loại giữ nguyên thứ tự thêm vào.
 */
import { CONFIG, materialsOf } from '../config'
import type { TFn } from '../i18n/i18nContext'
import type { Consu, ConsuType, CraftRow } from '../types'
import { matPerCraft, stackText } from './format'

export const CRAFT_SORTS = ['type', 'typeRev', 'added', 'name'] as const
export type CraftSort = (typeof CRAFT_SORTS)[number]
const TYPE_ORDER: ConsuType[] = ['scroll', 'potion', 'food']

export function sortConsu<T>(list: T[], sort: CraftSort, get: (x: T) => Consu): T[] {
  if (sort === 'added') return list
  const rank = (c: Consu) => TYPE_ORDER.indexOf(c.type)
  const cmp = (a: Consu, b: Consu) =>
    sort === 'name' ? a.name.localeCompare(b.name) : sort === 'type' ? rank(a) - rank(b) : rank(b) - rank(a)
  return [...list].sort((a, b) => cmp(get(a), get(b)))
}

export interface Totals {
  rows: { consu: Consu; count: number }[]
  mats: { name: string; tier: number; qty: number }[]
  ings: { name: string; qty: number }[]
  charges: number
}

export function craftTotals(craft: CraftRow[], consumables: Consu[], speed: boolean): Totals {
  const rows = craft
    .map((r) => ({ consu: consumables.find((c) => c.id === r.id), count: r.count }))
    .filter((r): r is { consu: Consu; count: number } => !!r.consu)

  const mats = new Map<string, { name: string; tier: number; qty: number }>()
  const ings = new Map<string, { name: string; qty: number }>()
  let charges = 0
  for (const { consu, count } of rows) {
    charges += (consu.charges ?? 0) * count
    for (const m of materialsOf(consu.type, consu.matTiers)) {
      const key = `${m.name}|${m.tier}`
      const cur = mats.get(key) ?? { name: m.name, tier: m.tier, qty: 0 }
      cur.qty += matPerCraft(m.qty, speed) * count
      mats.set(key, cur)
    }
    for (const i of consu.ingredients) {
      const cur = ings.get(i.name) ?? { name: i.name, qty: 0 }
      cur.qty += i.qty * count
      ings.set(i.name, cur)
    }
  }
  const sortedMats = [...mats.values()].sort((a, b) => a.name.localeCompare(b.name) || a.tier - b.tier)
  return { rows, mats: sortedMats, ings: [...ings.values()], charges }
}

export function craftText(totals: Totals, speed: boolean, t: TFn): string {
  const raw = (n: number) => (n >= CONFIG.stackSize ? ` (${n})` : '')
  return [
    '🛠 Craft' + (speed ? ' (⚡ Speed)' : ''),
    ...totals.rows.map(({ consu, count }) => `- ${consu.name} ×${count} → ${(consu.charges ?? 0) * count} charges`),
    '',
    'Materials:',
    ...totals.mats.map((m) => `- ${stackText(m.qty)} ${m.name} [${'★'.repeat(m.tier)}${'☆'.repeat(CONFIG.maxTier - m.tier)}]${raw(m.qty)}`),
    '',
    'Ingredients:',
    ...totals.ings.map((i) => `- ${stackText(i.qty)} ${i.name}${raw(i.qty)}`),
    '',
    t('craft.textTotal', { n: totals.charges }),
  ].join('\n')
}
