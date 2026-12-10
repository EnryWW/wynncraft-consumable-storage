/*
 * Phần chi tiết của Prof Consumables: xếp consu theo loại (Food, Scroll, Potion), trong mỗi loại
 * tách thành 2 mục Gathering Speed và Gathering XP đặt cạnh nhau (màn hình hẹp thì xếp chồng); consu "cả hai" hiện ở cả 2 mục.
 * Loại / mục nào không có consu thì ẩn.
 */
import type { ReactNode } from 'react'
import { inProfSection, PROF_KINDS, PROF_TYPE_ORDER, TYPES } from '../config'
import type { Consu } from '../types'
import { TypeIcon } from './GameIcon'

interface Props {
  items: Consu[]
  renderGrid: (items: Consu[]) => ReactNode
}

export function ProfSections({ items, renderGrid }: Props) {
  return (
    <>
      {PROF_TYPE_ORDER.map((type) => {
        const ofType = items.filter((c) => c.type === type)
        if (!ofType.length) return null
        return (
          <div key={type} className={`prof-type t-${type}`}>
            <h3 className="prof-type-head">
              <TypeIcon type={type} /> {TYPES[type].label} <small>{ofType.length}</small>
            </h3>
            <div className="prof-kinds">
              {PROF_KINDS.map((kind) => {
                const list = ofType.filter((c) => inProfSection(c.profKind, kind.id))
                if (!list.length) return null
                return (
                  <div key={kind.id} className="prof-kind">
                    <h4 className="prof-kind-head">
                      {kind.icon} {kind.name} <small>{list.length}</small>
                    </h4>
                    {renderGrid(list)}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
}
