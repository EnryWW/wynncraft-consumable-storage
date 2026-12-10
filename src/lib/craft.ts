// Tính tổng nguyên liệu cho danh sách craft
import { CONFIG, MATERIALS } from '../config'
import type { Consu, CraftRow } from '../types'
import { matPerCraft, stackText } from './format'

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
    for (const m of MATERIALS[consu.type]) {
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
  return { rows, mats: [...mats.values()], ings: [...ings.values()], charges }
}

// Bản chữ để dán vào Discord / ghi chú
export function craftText(t: Totals, speed: boolean): string {
  const raw = (n: number) => (n >= CONFIG.stackSize ? ` (${n})` : '')
  return [
    '🛠 Craft' + (speed ? ' (⚡ Speed)' : ''),
    ...t.rows.map(({ consu, count }) => `- ${consu.name} ×${count} → ${(consu.charges ?? 0) * count} charges`),
    '',
    'Materials:',
    ...t.mats.map((m) => `- ${stackText(m.qty)} ${m.name} [${m.tier}★]${raw(m.qty)}`),
    '',
    'Ingredients:',
    ...t.ings.map((i) => `- ${stackText(i.qty)} ${i.name}${raw(i.qty)}`),
    '',
    `Tổng: ${t.charges} charges`,
  ].join('\n')
}
