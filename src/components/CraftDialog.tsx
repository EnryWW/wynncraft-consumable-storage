/*
 * Hộp thoại Craft: cột trái tìm và chọn consu (ô chọn category nằm cùng hàng với ô tìm, mỗi lần mở lại về Tất cả;
 * danh sách consu cao ít nhất 58% màn hình và dài ra theo cột phải khi danh sách đã chọn / bảng tổng dài hơn, phần dư tự cuộn bên trong;
 * ô tìm dùng chung cách tìm với trang chính, Esc trong ô tìm đang có chữ thì chỉ xoá chữ);
 * nút ← ẩn cột trái khi đã chọn xong (cột phải chiếm hết chỗ), nút → hiện lại; web nhớ lựa chọn cho lần sau;
 * cột phải là danh sách đã chọn với nút −/+ và ô số (rê chuột / Tab tới 1 consu để xem hiệu ứng và công thức, không hiện category;
 * bấm vào consu, trừ các nút và ô số, để mở hộp thoại Công thức có bảng 6 ô ingredient đúng vị trí) (xoá trống để gõ số mới, rời ô thì trả lại số đang dùng), số charges nhận được
 * (consu chưa có charges hiện "?"),
 * tổng materials (có nút Speed) và ingredients tính theo stack 64, copy danh sách, xoá hết.
 * Nút ↩ Lần craft trước nạp lại danh sách đã lưu khi Copy / Xoá hết (đang có consu thì hỏi trước khi thay).
 * Ô Sắp xếp (mặc định Scroll → Potion → Food) áp dụng cho cả 2 cột và bản copy, web nhớ lựa chọn cho lần sau.
 */
import { useMemo, useState } from 'react'
import { categoryOf, CONFIG, materialsOf, PROF_KIND_OPTIONS, TYPES } from '../config'
import { CRAFT_SORTS, craftText, craftTotals, type CraftSort } from '../lib/craft'
import { inCatPick, matchQuery, sortConsu, type CatPick } from '../lib/filter'
import { fmtDuration, matPerCraft } from '../lib/format'
import { useStored } from '../hooks/useStored'
import { useI18n } from '../i18n/i18nContext'
import type { Consu, CraftRow, LastCraft } from '../types'
import { StackQty, Stars } from './Bits'
import { CategorySelect } from './CategorySelect'
import { ConsuTip } from './ConsuTip'
import { HoverTip } from './HoverTip'
import { MatIcon, TypeIcon } from './GameIcon'
import { RecipeDialog } from './RecipeDialog'
import { Modal } from './Modal'
import { useDialog } from './dialogContext'
import { useToast } from './toastContext'

interface Props {
  open: boolean
  onClose: () => void
  consumables: Consu[]
  craft: CraftRow[]
  speed: boolean
  onSpeed: (on: boolean) => void
  onAdd: (id: string) => void
  onSet: (id: string, count: number) => void
  onRemove: (id: string) => void
  onClear: () => void
  last: LastCraft | null
  onSnapshot: () => void
  onRestore: () => void
  onCopyLink: (hash: string) => void
}

export function CraftDialog(props: Props) {
  const { open, onClose, consumables, craft, speed, onSpeed, onAdd, onSet, onRemove, onClear, last, onSnapshot, onRestore, onCopyLink } =
    props
  const toast = useToast()
  const dialog = useDialog()
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [recipe, setRecipe] = useState<Consu | null>(null)
  const [showPicker, setShowPicker] = useStored<boolean>(CONFIG.craftPickerKey, (v) => v !== false)
  const [cat, setCat] = useState<CatPick>('all')
  const [sort, setSort] = useStored<CraftSort>(CONFIG.craftSortKey, (v) => CRAFT_SORTS.find((k) => k === v) ?? 'type')
  const totals = useMemo(() => {
    const all = craftTotals(craft, consumables, speed)
    return { ...all, rows: sortConsu(all.rows, sort, (r) => r.consu) }
  }, [craft, consumables, speed, sort])
  const close = () => {
    setCat('all')
    onClose()
  }
  const options = sortConsu(
    consumables.filter((c) => inCatPick(c, cat) && matchQuery(c, query)),
    sort,
    (c) => c,
  )

  const copy = async () => {
    if (!totals.rows.length) return toast(t('craft.listEmpty'))
    const text = craftText(totals, speed, t)
    try {
      await navigator.clipboard.writeText(text)
      toast(t('craft.copied'))
    } catch {
      await dialog.prompt({
        title: t('craft.copyPrompt'),
        message: t('dialog.copyManual'),
        defaultValue: text,
        readOnly: true,
        multiline: true,
        icon: '📋',
      })
    }
    onSnapshot()
  }

  const lastRows = (last?.craft ?? []).flatMap((r) => {
    const c = consumables.find((x) => x.id === r.id)
    return c ? [{ name: c.name, count: r.count }] : []
  })
  const lastInfo = last && {
    when: shortTime(last.at),
    list: lastRows.map((r) => `${r.name} ×${r.count}`).join(', '),
  }
  const sameAsNow = !!last && JSON.stringify(last.craft) === JSON.stringify(craft)
  const canRestore = lastRows.length > 0 && !sameAsNow
  const restoreTitle = !lastRows.length ? t('craft.noLast') : sameAsNow ? t('craft.lastSame') : t('craft.lastTitle', lastInfo!)
  const restore = async () => {
    if (!last || !canRestore) return
    if (craft.length) {
      const ok = await dialog.confirm({
        title: t('craft.restoreTitle'),
        message: t('craft.restoreMsg', lastInfo!),
        okText: t('craft.restoreOk'),
        icon: '↩',
      })
      if (!ok) return
    }
    onRestore()
    const skipped = last.craft.length - lastRows.length
    toast(skipped ? t('craft.restoredSkip', { n: skipped }) : t('craft.restored'))
  }

  return (
    <Modal open={open} onClose={close} className="craft-dialog">
      <header className="craft-head">
        <h2>Craft</h2>
        <label className="craft-sort" title={t('craft.sortTitle')}>
          <span aria-hidden="true">↕</span>
          <select value={sort} aria-label={t('craft.sortTitle')} onChange={(e) => setSort(e.target.value as CraftSort)}>
            {CRAFT_SORTS.map((k) => (
              <option key={k} value={k}>
                {t(`sort.${k}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="toggle" title={t('craft.speedTitle')}>
          <input type="checkbox" checked={speed} onChange={(e) => onSpeed(e.target.checked)} />
          <span>Speed</span>
        </label>
        <button className="icon-btn close" title={t('craft.close')} onClick={close}>
          ✕
        </button>
      </header>

      <div className={`craft-body ${showPicker ? '' : 'solo'}`}>
        {showPicker && (
          <section className="picker">
            <h3 className="col-head">
              {t('craft.addTitle')}
              <button
                type="button"
                className="icon-btn collapse-btn"
                title={t('craft.hidePicker')}
                aria-label={t('craft.hidePicker')}
                onClick={() => setShowPicker(false)}
              >
                ←
              </button>
            </h3>
            <div className="craft-find">
              <input
                type="search"
                className="craft-search"
                placeholder={t('craft.searchPh')}
                title={t('craft.searchTitle')}
                value={query}
                autoFocus
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && options[0]) {
                    e.preventDefault()
                    onAdd(options[0].id)
                  }
                  if (e.key === 'Escape' && query) {
                    e.preventDefault()
                    setQuery('')
                  }
                }}
              />
              <CategorySelect value={cat} onChange={setCat} items={consumables} />
            </div>
            <div className="options-box">
              <ul className="options">
                {options.length ? (
                  options.map((c) => {
                    const chosen = craft.find((r) => r.id === c.id)
                    return (
                      <li key={c.id} className={`opt t-${c.type}`} title={t('craft.optTitle')} onClick={() => onAdd(c.id)}>
                        <TypeIcon type={c.type} className="opt-icon" />
                        <div className="opt-main">
                          <div className="opt-name" title={c.name}>
                            {c.name}{' '}
                            <small>
                              {categoryOf(c.category).icon} {TYPES[c.type].label}
                              {c.profKind && ` · ${PROF_KIND_OPTIONS.find((k) => k.id === c.profKind)?.name}`} · Lv {c.level || '?'}
                            </small>
                          </div>
                          <div className="opt-line">🧩 {c.ingredients.map((i) => `${i.qty}x ${i.name}`).join(' · ') || '—'}</div>
                          <div className="opt-line muted">
                            📦{' '}
                            {materialsOf(c.type, c.matTiers).map((m, i) => (
                              <span key={m.name}>
                                {i > 0 && ' · '}
                                <MatIcon name={m.name} /> {matPerCraft(m.qty, speed)}x {m.name} <Stars tier={m.tier} />
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="opt-side">
                          <span title={t('craft.time')}>⏱ {fmtDuration(c.duration)}</span>
                          <span title={t('craft.chargesEach')}>🔋 {c.charges ?? '?'}</span>
                        </div>
                        <span className="opt-add">{chosen ? `×${chosen.count}` : '＋'}</span>
                      </li>
                    )
                  })
                ) : (
                  <li className="empty small">{t('craft.noResult')}</li>
                )}
              </ul>
            </div>
          </section>
        )}

        <section className="craft-right">
          <h3 className="col-head">
            {!showPicker && (
              <button
                type="button"
                className="icon-btn collapse-btn"
                title={t('craft.showPicker')}
                aria-label={t('craft.showPicker')}
                onClick={() => setShowPicker(true)}
              >
                →
              </button>
            )}
            <span>
              {t('craft.chosen')} {totals.rows.length > 0 && <small className="muted">{t('craft.kinds', { n: totals.rows.length })}</small>}
            </span>
          </h3>
          {totals.rows.length === 0 && (
            <div className="empty small">
              <p>{t('craft.empty')}</p>
              {canRestore && (
                <button type="button" className="btn small" onClick={restore}>
                  {t('craft.restore')} <small className="muted">· {lastInfo!.when}</small>
                </button>
              )}
            </div>
          )}
          <ul className="sel-list">
            {totals.rows.map(({ consu: c, count }) => {
              const per = c.charges ?? '?'
              return (
                <HoverTip
                  key={c.id}
                  className={`sel t-${c.type}`}
                  width={340}
                  place="left"
                  tipClass="ctip"
                  tip={<ConsuTip consu={c} speed={speed} />}
                  onActivate={() => setRecipe(c)}
                >
                  <TypeIcon type={c.type} className="opt-icon" />
                  <div className="sel-main">
                    <b>{c.name}</b>
                    <small>
                      ⏱ {fmtDuration(c.duration)} · 🔋 {per}/consu
                    </small>
                  </div>
                  <div className="stepper" title={t('craft.countTitle')}>
                    <button disabled={count <= 1} onClick={() => onSet(c.id, count - 1)}>
                      −
                    </button>
                    <CountInput count={count} onSet={(n) => onSet(c.id, n)} />
                    <button onClick={() => onSet(c.id, count + 1)}>＋</button>
                  </div>
                  <div className="yield" title={t('craft.yieldTitle', { count, per })}>
                    <span className="yield-big">{c.charges == null ? '?' : c.charges * count}</span>
                    <span className="yield-unit">charges</span>
                    <small>
                      {count} {TYPES[c.type].label.toLowerCase()} × {per}
                    </small>
                  </div>
                  <button className="icon-btn" title={t('craft.remove')} onClick={() => onRemove(c.id)}>
                    ✕
                  </button>
                </HoverTip>
              )
            })}
          </ul>

          {totals.rows.length > 0 && (
            <div className="totals">
              <div className="tot-col">
                <h4>📦 Materials {speed && <span className="speed-tag">Speed ½</span>}</h4>
                <ul>
                  {totals.mats.map((m) => (
                    <TotalLine key={`${m.name}${m.tier}`} name={m.name} qty={m.qty} tier={m.tier} />
                  ))}
                </ul>
              </div>
              <div className="tot-col">
                <h4>🧩 Ingredients</h4>
                <ul>
                  {totals.ings.length ? (
                    totals.ings.map((i) => <TotalLine key={i.name} name={i.name} qty={i.qty} />)
                  ) : (
                    <li className="muted">—</li>
                  )}
                </ul>
              </div>
              <div className="tot-sum">
                <span className="yield-big">{totals.charges}</span> charges
              </div>
            </div>
          )}
        </section>
      </div>

      <footer className="craft-foot">
        <button className="btn restore-btn" disabled={!canRestore} title={restoreTitle} onClick={restore}>
          {t('craft.restore')}
        </button>
        <button
          className="btn danger"
          onClick={async () => {
            if (!totals.rows.length) return
            const ok = await dialog.confirm({
              title: t('craft.confirmClear'),
              message: t('craft.confirmClearMsg'),
              okText: t('dialog.clear'),
              danger: true,
            })
            if (ok) onClear()
          }}
        >
          {t('craft.clear')}
        </button>
        <button className="btn primary" onClick={copy}>
          {t('craft.copy')}
        </button>
      </footer>
      {recipe && (
        <RecipeDialog
          consu={consumables.find((x) => x.id === recipe.id) ?? recipe}
          onCopyLink={onCopyLink}
          onClose={() => setRecipe(null)}
        />
      )}
    </Modal>
  )
}

function shortTime(at: number): string {
  const d = new Date(at)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function TotalLine({ name, qty, tier }: { name: string; qty: number; tier?: number }) {
  return (
    <li>
      <span className="t-name">
        <MatIcon name={name} /> {name} {tier !== undefined && <Stars tier={tier} />}
      </span>
      <span className="t-qty">
        <StackQty n={qty} />
      </span>
      {qty >= CONFIG.stackSize && <small className="t-raw">{qty}</small>}
    </li>
  )
}

function CountInput({ count, onSet }: { count: number; onSet: (n: number) => void }) {
  const [text, setText] = useState(String(count))
  const [shown, setShown] = useState(count)
  if (shown !== count) {
    setShown(count)
    setText(String(count))
  }
  return (
    <input
      type="number"
      min={1}
      step={1}
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        const n = Math.floor(Number(e.target.value))
        if (e.target.value.trim() && n >= 1) onSet(n)
      }}
      onBlur={() => setText(String(count))}
    />
  )
}
