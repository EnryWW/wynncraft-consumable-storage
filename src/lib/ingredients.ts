/*
 * Tra cứu nơi drop của ingredient từ src/data/ingredients.json (tên, nơi drop, link Wiki nếu có).
 * Tìm theo tên không phân biệt hoa thường, dấu ’ và ' coi như nhau.
 * Thêm / sửa ingredient: sửa trực tiếp file JSON đó (toạ độ đặt trong dấu `...` sẽ hiện dạng code).
 */
import list from '../data/ingredients.json'

export interface IngredientInfo {
  name: string
  source: string
  wiki?: string
}

const key = (name: string) => name.toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim()
const byName = new Map((list as IngredientInfo[]).map((i) => [key(i.name), i]))

export const findIngredient = (name: string): IngredientInfo | undefined => byName.get(key(name))

export function splitCode(text: string): { code: boolean; text: string }[] {
  return text.split('`').map((part, i) => ({ code: i % 2 === 1, text: part })).filter((p) => p.text)
}
