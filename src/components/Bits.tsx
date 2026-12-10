/*
 * Mảnh giao diện nhỏ dùng nhiều nơi: sao tier, ô chọn cấp sao (bấm sao thứ n = cấp n), số lượng theo stack, nhãn stat có màu nguyên tố
 * (rainbow: chữ Elemental tô màu cầu vồng, chỉ dùng trong khung Lọc & sắp xếp),
 * danh sách hiệu ứng (min trái, max phải, xanh cộng / đỏ trừ; dùng trên thẻ consu và khung thông tin trong Craft),
 * dòng nguyên liệu (icon material nếu có, tên trái, số lượng phải), tên dài được ngắt dòng sau dấu "/".
 */
import { Fragment, type ReactNode } from 'react'
import { CONFIG, ELEMENTS } from '../config'
import { MatIcon } from './GameIcon'
import { splitStat, toStacks } from '../lib/format'
import type { Effect } from '../types'

export function Stars({ tier = 1 }: { tier?: number }) {
  return (
    <span className="stars">
      [{'✫'.repeat(tier)}
      <i>{'✫'.repeat(Math.max(0, CONFIG.maxTier - tier))}</i>]
    </span>
  )
}

export function TierPicker({ value, onChange, label }: { value: number; onChange: (tier: number) => void; label: string }) {
  return (
    <span className="tier-pick" role="radiogroup" aria-label={label}>
      {Array.from({ length: CONFIG.maxTier }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          className={n <= value ? 'on' : ''}
          title={`${n}✫`}
          onClick={() => onChange(n)}
        >
          ✫
        </button>
      ))}
      <small>{value}✫</small>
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

export function StatLabel({ name, rainbow = false }: { name: string; rainbow?: boolean }) {
  const m = name.match(rainbow ? /\b(Fire|Water|Air|Thunder|Earth|Elemental)\b/ : /\b(Fire|Water|Air|Thunder|Earth)\b/)
  if (!m || m.index === undefined) return <>{name}</>
  const el = ELEMENTS[m[1]]
  return (
    <>
      {name.slice(0, m.index)}
      {el ? (
        <span style={{ color: el.color }}>
          {el.icon} {m[1]}
        </span>
      ) : (
        <span className="rainbow">{m[1]}</span>
      )}
      {name.slice(m.index + m[1].length)}
    </>
  )
}

export function EffectList({ effects }: { effects: Effect[] }) {
  const cls = (v: number) => (v < 0 ? 'neg' : 'pos')
  return (
    <ul className="effects">
      {effects.map((e, i) => {
        const { name, unit } = splitStat(e.stat)
        return (
          <li key={i}>
            <b className={cls(e.min)}>
              {e.min}
              {unit}
            </b>
            <span>
              <StatLabel name={name} />
            </span>
            <b className={cls(e.max)}>
              {e.max}
              {unit}
            </b>
          </li>
        )
      })}
    </ul>
  )
}

export function ItemRow({ name, qty, extra }: { name: string; qty: number; extra?: ReactNode }) {
  return (
    <li>
      <span className="i-name" title={name}>
        <MatIcon name={name} /> {name} {extra}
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
