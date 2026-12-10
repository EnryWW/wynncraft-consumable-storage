/*
 * Ô chọn 1 category kèm số consu mỗi category (Tất cả, Raid, Prof, Annihilation, Uncategorized), tên rút gọn bỏ chữ "Consumables".
 * Dùng trong Craft và hộp thoại cơ sở dữ liệu có sẵn.
 */
import { categoryOf, CAT_KEYS, catKeyOf, UNCATEGORIZED } from '../config'
import { useI18n } from '../i18n/i18nContext'
import type { CatPick } from '../lib/filter'
import type { Consu } from '../types'


export function CategorySelect({ value, onChange, items }: { value: CatPick; onChange: (v: CatPick) => void; items: Consu[] }) {
  const { t } = useI18n()
  const options = [
    { key: 'all' as const, icon: '🗂️', name: t('craft.catAll'), full: t('cat.all'), count: items.length },
    ...CAT_KEYS.map((key) => {
      const g = key === 'none' ? UNCATEGORIZED : categoryOf(key)
      return { key, icon: g.icon, name: g.name.replace(/ Consumables$/, ''), full: g.name, count: items.filter((c) => catKeyOf(c) === key).length }
    }),
  ]
  return (
    <select
      className={`craft-cat c-${value}`}
      value={value}
      title={t('cat.filterTitle')}
      aria-label={t('cat.filterTitle')}
      onChange={(e) => onChange(e.target.value as CatPick)}
    >
      {options.map((g) => (
        <option key={g.key} value={g.key} title={g.full}>
          {g.icon} {g.name} ({g.count})
        </option>
      ))}
    </select>
  )
}
