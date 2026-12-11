/*
 * Nút "Lọc & sắp xếp" ở bên phải hàng loại consu. Khung mở ra gồm:
 * - Sắp xếp: thứ tự thêm vào, tên, loại (2 chiều), duration, charges, hoặc theo 1 hiệu ứng (chọn hiệu ứng ở ô bên cạnh).
 * - Lọc theo hiệu ứng: ô tìm để lọc nhanh danh sách hiệu ứng (hiệu ứng đang chọn luôn hiện để bỏ chọn được; Esc xoá chữ),
 *   chọn được nhiều hiệu ứng (chỉ tính hiệu ứng có lợi, số > 0), khớp "có tất cả" hoặc "có ít nhất 1";
 *   hiệu ứng xếp theo số consu có hiệu ứng đó, nhiều → ít, số ghi cạnh tên; tên hiệu ứng hiện gọn, bỏ đuôi /3s, /5s (vd Life Steal, Mana Regen), chữ Elemental màu cầu vồng.
 * Nút "Đặt lại" bỏ chọn hiệu ứng và trả cách sắp xếp về thứ tự thêm vào. Số trên nút là số hiệu ứng đang chọn.
 */
import { useState } from 'react'
import { useI18n } from '../i18n/i18nContext'
import { SORTS, type EffectMode, type Sort } from '../lib/filter'
import { shortStat } from '../lib/format'
import { StatLabel } from './Bits'
import { FilterIcon } from './Icons'
import { Popover } from './Popover'

interface Props {
  stats: { stat: string; count: number }[]
  effects: string[]
  onEffects: (list: string[]) => void
  mode: EffectMode
  onMode: (mode: EffectMode) => void
  sort: Sort
  stat: string
  onSort: (sort: Sort, stat: string) => void
}

export function FilterMenu({ stats, effects, onEffects, mode, onMode, sort, stat, onSort }: Props) {
  const { t } = useI18n()
  const sortStat = stats.some((s) => s.stat === stat) ? stat : (stats[0]?.stat ?? '')
  const changed = effects.length > 0 || sort !== 'added'
  const toggle = (s: string) => onEffects(effects.includes(s) ? effects.filter((x) => x !== s) : [...effects, s])

  return (
    <Popover
      button={
        <>
          <FilterIcon /> {t('filter.button')}
          {effects.length > 0 && <span className="count">{effects.length}</span>}
        </>
      }
      buttonClass={`tab filter-btn ${changed ? 'active' : ''}`}
      buttonTitle={t('filter.title')}
      panelClass="filter-pop"
      label={t('filter.button')}
      role="dialog"
    >
      {(close) => (
        <>
          <p className="add-pop-head">{t('filter.sort')}</p>
          <div className="filter-row">
            <select value={sort} aria-label={t('filter.sort')} onChange={(e) => onSort(e.target.value as Sort, sortStat)}>
              {SORTS.map((k) => (
                <option key={k} value={k} disabled={k === 'effect' && !stats.length}>
                  {t(`sort.${k}`)}
                </option>
              ))}
            </select>
            {sort === 'effect' && (
              <select value={sortStat} aria-label={t('filter.sortStat')} onChange={(e) => onSort('effect', e.target.value)}>
                {stats.map((s) => (
                  <option key={s.stat} value={s.stat}>
                    {shortStat(s.stat)}
                  </option>
                ))}
              </select>
            )}
          </div>

          <p className="add-pop-head filter-head">
            {t('filter.effects')}
            <select value={mode} aria-label={t('filter.mode')} onChange={(e) => onMode(e.target.value as EffectMode)}>
              <option value="all">{t('filter.modeAll')}</option>
              <option value="any">{t('filter.modeAny')}</option>
            </select>
          </p>
          <EffectChips stats={stats} effects={effects} onToggle={toggle} />
          <p className="muted filter-hint">{t('filter.hint')}</p>

          <div className="filter-foot">
            <button
              type="button"
              className="btn small"
              disabled={!changed}
              onClick={() => {
                onEffects([])
                onSort('added', sortStat)
              }}
            >
              {t('filter.reset')}
            </button>
            <button type="button" className="btn small primary" onClick={close}>
              {t('filter.done')}
            </button>
          </div>
        </>
      )}
    </Popover>
  )
}

function EffectChips({ stats, effects, onToggle }: { stats: Props['stats']; effects: string[]; onToggle: (stat: string) => void }) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const all = [...stats, ...effects.filter((e) => !stats.some((s) => s.stat === e)).map((e) => ({ stat: e, count: 0 }))]
  const shown = all.filter((s) => !q || effects.includes(s.stat) || shortStat(s.stat).toLowerCase().includes(q))

  return (
    <>
      {all.length > 0 && (
        <input
          type="search"
          className="effect-search"
          placeholder={t('filter.searchPh')}
          aria-label={t('filter.searchPh')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Escape' || !query) return
            e.preventDefault()
            e.stopPropagation()
            setQuery('')
          }}
        />
      )}
      <div className="effect-chips">
        {shown.length ? (
          shown.map((s) => (
            <button
              key={s.stat}
              type="button"
              className={`effect-chip ${effects.includes(s.stat) ? 'active' : ''}`}
              aria-pressed={effects.includes(s.stat)}
              onClick={() => onToggle(s.stat)}
            >
              <StatLabel name={shortStat(s.stat)} rainbow /> <small>{s.count}</small>
            </button>
          ))
        ) : (
          <p className="muted">{all.length ? t('filter.noMatch') : t('filter.noEffects')}</p>
        )}
      </div>
    </>
  )
}
