/*
 * Nút "+ Thêm" gộp mọi cách thêm consu: bấm mở menu gồm Dán ảnh, Chọn file ảnh, Từ link WynnBuilder, Nhập tay,
 * mỗi mục có 1 dòng hướng dẫn ngắn, cuối menu là link "Ảnh như thế nào là phù hợp?" và mẹo Ctrl + V.
 * Menu vẽ ở lớp riêng (portal) ngay dưới nút; trên điện thoại thành khung trượt lên từ đáy màn hình.
 * Đóng khi chọn xong, bấm ra ngoài, Esc hoặc đổi cỡ cửa sổ; dùng được bằng bàn phím (mũi tên lên / xuống).
 */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/i18nContext'
import { ChevronIcon, FolderIcon, HelpIcon, LinkIcon, PasteIcon, PenIcon } from './Icons'

interface Props {
  onPaste: () => void
  onFile: () => void
  onLink: () => void
  onManual: () => void
  onGuide: () => void
}

export function AddMenu({ onPaste, onFile, onLink, onManual, onGuide }: Props) {
  const { t } = useI18n()
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const open = !!anchor
  const box = useRef<HTMLDivElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const close = () => setAnchor(null)

  useEffect(() => {
    if (!open) return
    pop.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const inside = (t: EventTarget | null) => box.current?.contains(t as Node) || pop.current?.contains(t as Node)
    const down = (e: PointerEvent) => !inside(e.target) && setAnchor(null)
    const key = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setAnchor(null)
    const resize = () => setAnchor(null)
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('keydown', key)
      window.removeEventListener('resize', resize)
    }
  }, [open])

  const pick = (run: () => void) => () => {
    close()
    run()
  }
  const move = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const items = [...(pop.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLElement)
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
  }

  const items: {
    key: 'paste' | 'file' | 'link' | 'manual'
    icon: ReactNode
    run: () => void
    kbd?: string
    badge?: string
  }[] = [
    { key: 'paste', icon: <PasteIcon />, run: onPaste, kbd: 'Ctrl V' },
    { key: 'file', icon: <FolderIcon />, run: onFile },
    {
      key: 'link',
      icon: <LinkIcon />,
      run: onLink,
      badge: t('addm.linkBadge'),
    },
    { key: 'manual', icon: <PenIcon />, run: onManual },
  ]

  return (
    <div className="add-menu" ref={box}>
      <button
        className="btn primary add-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => setAnchor(open ? null : e.currentTarget.getBoundingClientRect())}
      >
        {t('add')} <ChevronIcon />
      </button>
      {anchor &&
        createPortal(
          <div
            ref={pop}
            className="add-pop"
            role="menu"
            aria-label={t('addm.title')}
            onKeyDown={move}
            style={
              {
                '--top': `${anchor.bottom + 8}px`,
                '--right': `${Math.max(8, window.innerWidth - anchor.right)}px`,
              } as CSSProperties
            }
          >
            <p className="add-pop-head">{t('addm.title')}</p>
            {items.map((it) => (
              <button key={it.key} type="button" role="menuitem" className="add-item" onClick={pick(it.run)}>
                <span className="add-ico">{it.icon}</span>
                <span className="add-text">
                  <b>
                    {t(`addm.${it.key}`)}
                    {it.badge && <em>{it.badge}</em>}
                  </b>
                  <small>{t(`addm.${it.key}Hint`)}</small>
                </span>
                {it.kbd && <kbd>{it.kbd}</kbd>}
              </button>
            ))}
            <div className="add-pop-foot">
              <button type="button" role="menuitem" className="add-guide" onClick={pick(onGuide)}>
                <HelpIcon /> {t('image.guide')}
              </button>
              <small className="muted">{t('addm.tip')}</small>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
