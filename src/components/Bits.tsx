// Các mảnh giao diện nhỏ dùng ở nhiều nơi
import { Fragment, type ReactNode } from 'react'
import { CONFIG, ELEMENTS } from '../config'
import { toStacks } from '../lib/format'

// [★☆☆]
export function Stars({ tier = 1 }: { tier?: number }) {
  return (
    <span className="stars">
      [{'✫'.repeat(tier)}
      <i>{'✫'.repeat(Math.max(0, CONFIG.maxTier - tier))}</i>]
    </span>
  )
}

// 84 → [1stx] + 20
export function StackQty({ n }: { n: number }) {
  const { stacks, rest } = toStacks(n)
  if (!stacks) return <b className="qty">{n}</b>
  return (
    <>
      <span className="stx">{stacks}stx</span>
      {rest > 0 && (
        <>
          <span className="plus">+</span>
          <b className="qty">{rest}</b>
        </>
      )}
    </>
  )
}

// "Fire Damage" → "✹ Fire" tô đỏ + " Damage"
export function StatLabel({ name }: { name: string }) {
  const m = name.match(/\b(Fire|Water|Air|Thunder|Earth)\b/)
  if (!m || m.index === undefined) return <>{name}</>
  const el = ELEMENTS[m[1]]
  return (
    <>
      {name.slice(0, m.index)}
      <span style={{ color: el.color }}>
        {el.icon} {m[1]}
      </span>
      {name.slice(m.index + m[1].length)}
    </>
  )
}

// 1 dòng nguyên liệu: tên (+ sao) bên trái, số lượng bên phải
export function ItemRow({ name, qty, extra }: { name: string; qty: number; extra?: ReactNode }) {
  return (
    <li>
      <span className="i-name" title={name}>
        {name} {extra}
      </span>
      <b className="qty">×{qty}</b>
    </li>
  )
}

// Cho phép ngắt dòng sau dấu "/" trong tên dài: "Spell Damage/Raw Health Regen"
export function Breakable({ text }: { text: string }) {
  const parts = text.split('/')
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && (
            <>
              /<wbr />
            </>
          )}
        </Fragment>
      ))}
    </>
  )
}
