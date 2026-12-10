/*
 * Mảnh giao diện nhỏ dùng nhiều nơi: sao tier, số lượng theo stack, nhãn stat có màu nguyên tố,
 * dòng nguyên liệu (tên trái, số lượng phải), tên dài được ngắt dòng sau dấu "/".
 */
import { Fragment, type ReactNode } from 'react'
import { CONFIG, ELEMENTS } from '../config'
import { toStacks } from '../lib/format'

export function Stars({ tier = 1 }: { tier?: number }) {
  return (
    <span className="stars">
      [{'✫'.repeat(tier)}
      <i>{'✫'.repeat(Math.max(0, CONFIG.maxTier - tier))}</i>]
    </span>
  )
}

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
