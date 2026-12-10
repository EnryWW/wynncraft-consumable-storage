/*
 * Tải dữ liệu ingredient + recipe mới nhất của WynnBuilder rồi giữ lại phần dùng cho consumable (Food / Potion / Scroll),
 * ghi gọn vào src/data/crafter.json. Chạy: npm run update-crafter  (hoặc truyền thư mục chứa 2 file json đã tải sẵn).
 */
import { readFile, writeFile } from 'node:fs/promises'

const BASE = 'https://raw.githubusercontent.com/wynnbuilder/wynnbuilder.github.io/master/data/baseline/compressed/'
const FILES = ['ingreds_compress.json', 'recipes_compress.json']
const SKILLS = ['COOKING', 'ALCHEMISM', 'SCRIBING']
const TYPES = ['FOOD', 'POTION', 'SCROLL']
const OUT = new URL('../src/data/crafter.json', import.meta.url)

async function load(file) {
  const dir = process.argv[2]
  if (dir) return JSON.parse(await readFile(`${dir}/${file}`, 'utf8'))
  const res = await fetch(BASE + file)
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`)
  return res.json()
}

const [ings, { recipes }] = await Promise.all(FILES.map(load))

const ingredients = ings
  .filter((i) => i.skills.some((s) => SKILLS.includes(s)))
  .map((i) => {
    const out = { id: i.id, name: i.displayName ?? i.name }
    const ids = Object.entries(i.ids ?? {}).filter(([, v]) => v.minimum || v.maximum)
    if (ids.length) out.ids = Object.fromEntries(ids.map(([k, v]) => [k, [v.minimum, v.maximum]]))
    if (i.consumableIDs?.dura) out.dura = i.consumableIDs.dura
    if (i.consumableIDs?.charges) out.charges = i.consumableIDs.charges
    const pos = Object.entries(i.posMods ?? {}).filter(([, v]) => v)
    if (pos.length) out.pos = Object.fromEntries(pos)
    return out
  })
  .sort((a, b) => a.id - b.id)

const consuRecipes = recipes
  .filter((r) => TYPES.includes(r.type))
  .map((r) => ({
    id: r.id,
    type: r.type.toLowerCase(),
    lvl: [r.lvl.minimum, r.lvl.maximum],
    dura: [r.duration.minimum, r.duration.maximum],
    basic: [r.basicDuration.minimum, r.basicDuration.maximum],
    mats: r.materials.map((m) => m.amount),
  }))
  .sort((a, b) => a.id - b.id)

const json = JSON.stringify({ updated: new Date().toISOString().slice(0, 10), recipes: consuRecipes, ingredients })
await writeFile(OUT, json.replace(/\},\{"id"/g, '},\n{"id"') + '\n')
console.log(`✓ ${ingredients.length} ingredients, ${consuRecipes.length} recipes → src/data/crafter.json`)
