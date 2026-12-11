/*
 * Đọc link Crafter của WynnBuilder (https://wynnbuilder.github.io/crafter/#4aKaKa…, CR-4aKaKa… hoặc chỉ phần hash):
 * giải mã ID 6 ingredient, recipe và tier 2 material (cả kiểu hash mới lẫn kiểu cũ bắt đầu bằng "1"),
 * rồi tính hiệu ứng (có hiệu lực theo vị trí ingredient), charges, duration giống trang Crafter.
 * Dữ liệu nằm ở src/data/crafter.json (cập nhật bằng npm run update-crafter) và chỉ tải khi dùng lần đầu.
 * crafterLink() làm ngược lại: từ hash (CR-…) ra link Crafter để copy / mở.
 * Link Crafter có mã hỏng / thiếu ký tự được báo riêng với chữ không phải link Crafter.
 * Kết quả có slots: tên ingredient ở 6 ô theo đúng vị trí trên trang Crafter ('' là ô trống).
 */
import type { Msg } from '../i18n/i18nContext'
import type { ConsuType, Effect, Ingredient } from '../types'
import type { Draft } from './ocr'

interface IngData {
  id: number
  name: string
  ids?: Record<string, number[]>
  dura?: number
  charges?: number
  pos?: Partial<Record<PosKey, number>>
}
interface RecipeData {
  id: number
  type: string
  lvl: number[]
  dura: number[]
  basic: number[]
  mats: number[]
}
type PosKey = 'left' | 'right' | 'above' | 'under' | 'touching' | 'notTouching'
type Decoded = { ings: number[]; recipe: number; tiers: number[] }

export const crafterLink = (hash: string) => `https://wynnbuilder.github.io/crafter/#${hash.trim().replace(/^CR-/i, '')}`

export type LinkDraft = Draft & { type: ConsuType }
export type LinkResult = { input: string; draft: LinkDraft } | { input: string; error: Msg }

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-'
const NO_INGREDIENT = 4000
const TIER_MULT = [0, 1, 1.25, 1.4]

const STAT_NAMES: Record<string, string> = {
  str: 'Strength', dex: 'Dexterity', int: 'Intelligence', def: 'Defense', agi: 'Agility',
  hpBonus: 'Health Bonus', hprRaw: 'Raw Health Regen', hprPct: 'Health Regen %', healPct: 'Heal Effectiveness %',
  sdRaw: 'Spell Damage Raw', sdPct: 'Spell Damage %', mdRaw: 'Melee Damage Raw', mdPct: 'Melee Damage %',
  wMdRaw: 'Water Melee Damage Raw', eMdPct: 'Earth Melee Damage %', wMdPct: 'Water Melee Damage %',
  fDamRaw: 'Fire Damage Raw', damPct: 'Damage %', rDamPct: 'Elemental Damage %',
  eDamPct: 'Earth Damage %', tDamPct: 'Thunder Damage %', wDamPct: 'Water Damage %', fDamPct: 'Fire Damage %', aDamPct: 'Air Damage %',
  mr: 'Mana Regen /5s', ms: 'Mana Steal /3s', ls: 'Life Steal /3s', poison: 'Poison /3s',
  ref: 'Reflection %', thorns: 'Thorns %', expd: 'Exploding %', spd: 'Walk Speed Bonus %', atkTier: 'Attack Speed Bonus',
  eDefPct: 'Earth Defense %', tDefPct: 'Thunder Defense %', wDefPct: 'Water Defense %', fDefPct: 'Fire Defense %',
  aDefPct: 'Air Defense %', rDefPct: 'Elemental Defense %',
  sprint: 'Sprint Bonus %', sprintReg: 'Sprint Regen Bonus %', jh: 'Jump Height', xpb: 'Combat XP Bonus %',
  lb: 'Loot Bonus %', lq: 'Loot Quality %', eSteal: 'Stealing %', gXp: 'Gathering XP Bonus %',
  gSpd: 'Gathering Speed Bonus %', kb: 'Knockback %', maxMana: 'Max Mana',
}
const SHORT: Record<string, string> = {
  str: 'Str', dex: 'Dex', int: 'Int', def: 'Def', agi: 'Agi', gXp: 'GXP', gSpd: 'GSpd',
  hpBonus: 'HP', hprRaw: 'HPR', sdPct: 'SD', sdRaw: 'SD Raw', mdPct: 'MD', mdRaw: 'MD Raw',
  spd: 'WS', mr: 'MR', ms: 'MS', ls: 'LS', xpb: 'XP', lb: 'LB', lq: 'LQ',
}
const STAT_ORDER = Object.keys(STAT_NAMES)

let data: { ings: Map<number, IngData>; recipes: Map<number, RecipeData> } | null = null

async function loadData() {
  if (!data) {
    const json = (await import('../data/crafter.json')).default as { recipes: RecipeData[]; ingredients: IngData[] }
    data = {
      ings: new Map(json.ingredients.map((i) => [i.id, i])),
      recipes: new Map(json.recipes.map((r) => [r.id, r])),
    }
  }
  return data
}

export function splitLinks(text: string): string[] {
  return text.split(/[;\s,]+/).filter((s) => /[\d#/]/.test(s))
}

function hashOf(input: string): string | null {
  const hash = (input.includes('#') ? input.slice(input.lastIndexOf('#') + 1) : input).replace(/^CR-/i, '')
  return /^[0-9A-Za-z+-]{16,}$/.test(hash) ? hash : null
}

function decode(hash: string): Decoded | null {
  const val = [...hash].map((c) => DIGITS.indexOf(c))
  if (val[0] & 1) {
    if (hash[0] !== '1' || hash.length !== 17) return null
    const int = (s: number, n: number) => val.slice(s, s + n).reduce((v, d) => (v << 6) + d, 0)
    const tier = int(15, 1)
    return {
      ings: [0, 1, 2, 3, 4, 5].map((i) => int(1 + 2 * i, 2)),
      recipe: int(13, 2),
      tiers: [tier % 3 === 0 ? 3 : tier % 3, Math.floor((tier - 0.5) / 3) + 1],
    }
  }
  const bits = val.flatMap((d) => [0, 1, 2, 3, 4, 5].map((k) => (d >> k) & 1))
  let at = 1
  const read = (n: number) => {
    let v = 0
    for (let k = 0; k < n; k++) v |= bits[at++] << k
    return v
  }
  if (bits.length < 98) return null
  read(7)
  const ings = [0, 1, 2, 3, 4, 5].map(() => read(12))
  const recipe = read(12)
  return { ings, recipe, tiers: [read(3) + 1, read(3) + 1] }
}

function effectiveness(slots: (IngData | null)[]): number[] {
  const eff = [100, 100, 100, 100, 100, 100]
  slots.forEach((ing, n) => {
    const [i, j] = [Math.floor(n / 2), n % 2]
    for (const [key, value] of Object.entries(ing?.pos ?? {})) {
      eff.forEach((_, m) => {
        const [k, l] = [Math.floor(m / 2), m % 2]
        const di = Math.abs(k - i)
        const dj = Math.abs(l - j)
        const touching = di + dj === 1
        const hit =
          (key === 'above' && l === j && k < i) ||
          (key === 'under' && l === j && k > i) ||
          (key === 'left' && j === 1 && k === i && l === 0) ||
          (key === 'right' && j === 0 && k === i && l === 1) ||
          (key === 'touching' && touching) ||
          (key === 'notTouching' && m !== n && !touching)
        if (hit) eff[m] += value!
      })
    }
  })
  return eff
}

function craft(hash: string, d: Decoded, db: NonNullable<typeof data>): LinkDraft | Msg {
  const recipe = db.recipes.get(d.recipe)
  if (!recipe) return { key: 'link.notConsu' }
  const slots: (IngData | null)[] = []
  for (const id of d.ings) {
    if (id === NO_INGREDIENT) slots.push(null)
    else if (db.ings.has(id)) slots.push(db.ings.get(id)!)
    else return { key: 'link.unknownIng', params: { id } }
  }
  const used = slots.filter((s): s is IngData => !!s)
  const allNone = !used.length

  const [a0, a1] = recipe.mats
  const matMult = (TIER_MULT[d.tiers[0]] * a0 + TIER_MULT[d.tiers[1]] * a1) / (a0 + a1)
  const baseDur = allNone ? recipe.basic : recipe.dura
  const extraDur = used.reduce((s, i) => s + (i.dura ?? 0), 0)
  const duration = baseDur.map((x) => Math.round(x * matMult) + extraDur).map((x) => (allNone ? x : Math.max(1, x)))
  const baseCharges = allNone ? 3 : recipe.lvl[0] < 30 ? 1 : recipe.lvl[0] < 70 ? 2 : 3
  const charges = Math.max(1, baseCharges + used.reduce((s, i) => s + (i.charges ?? 0), 0))

  const eff = effectiveness(slots)
  const sums = new Map<string, number[]>()
  slots.forEach((ing, n) => {
    const mult = Number((eff[n] / 100).toFixed(2))
    for (const [key, [lo, hi]] of Object.entries(ing?.ids ?? {})) {
      const [min, max] = [Math.floor(lo * mult), Math.floor(hi * mult)].sort((x, y) => x - y)
      const prev = sums.get(key) ?? [0, 0]
      sums.set(key, [prev[0] + min, prev[1] + max])
    }
  })
  const keys = [...sums.keys()].filter((k) => sums.get(k)!.some(Boolean)).sort((x, y) => STAT_ORDER.indexOf(x) - STAT_ORDER.indexOf(y))
  const effects: Effect[] = keys.map((k) => ({ stat: STAT_NAMES[k] ?? k, min: sums.get(k)![0], max: sums.get(k)![1] }))

  const counts = new Map<string, number>()
  for (const i of used) counts.set(i.name, (counts.get(i.name) ?? 0) + 1)
  const ingredients: Ingredient[] = [...counts].map(([name, qty]) => ({ name, qty }))
  const positive = keys.filter((k) => sums.get(k)![1] > 0 && SHORT[k])
  const type = recipe.type as ConsuType

  return {
    name: positive.slice(0, 3).map((k) => SHORT[k]).join('/') || `${type[0].toUpperCase()}${type.slice(1)} ${recipe.lvl.join('-')}`,
    type,
    level: recipe.lvl.join('-'),
    matTiers: d.tiers,
    ingredients,
    slots: slots.map((s) => s?.name ?? ''),
    effects,
    charges,
    duration: duration.join('-'),
    hash: 'CR-' + hash,
    note: '',
  }
}

export async function readLinks(text: string): Promise<LinkResult[]> {
  const db = await loadData()
  return splitLinks(text).map((input) => {
    const hash = hashOf(input)
    const decoded = hash ? decode(hash) : null
    if (!hash || !decoded) return { input, error: { key: /crafter|CR-/i.test(input) ? 'link.brokenHash' : 'link.badHash' } }
    const out = craft(hash, decoded, db)
    return 'key' in out ? { input, error: out } : { input, draft: out }
  })
}
