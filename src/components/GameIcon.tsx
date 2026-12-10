/*
 * Icon trong game cho loại consu (Food, Potion, Scroll) và 4 material (Mahseer Meat, Mahseer Oil, Heather Grains, Redwood Paper),
 * cắt từ ảnh chụp WynnBuilder, nền trong suốt (src/assets/icons). Ảnh nhỏ nên được gói thẳng vào bản build.
 * MatIcon trả về rỗng với tên không phải material (vd ingredient), nên dùng chung được trong mọi danh sách.
 */
import food from '../assets/icons/food.png'
import heatherGrains from '../assets/icons/heather-grains.png'
import mahseerMeat from '../assets/icons/mahseer-meat.png'
import mahseerOil from '../assets/icons/mahseer-oil.png'
import potion from '../assets/icons/potion.png'
import redwoodPaper from '../assets/icons/redwood-paper.png'
import scroll from '../assets/icons/scroll.png'
import type { ConsuType } from '../types'

const TYPE_ICONS: Record<ConsuType, string> = { food, potion, scroll }
const MAT_ICONS: Record<string, string> = {
  'Mahseer Meat': mahseerMeat,
  'Mahseer Oil': mahseerOil,
  'Heather Grains': heatherGrains,
  'Redwood Paper': redwoodPaper,
}

export function TypeIcon({ type, className = '' }: { type: ConsuType; className?: string }) {
  return <img className={`game-icon ${className}`} src={TYPE_ICONS[type]} alt="" aria-hidden="true" draggable={false} />
}

export function MatIcon({ name }: { name: string }) {
  const src = MAT_ICONS[name]
  return src ? <img className="game-icon mat-icon" src={src} alt="" aria-hidden="true" draggable={false} /> : null
}
