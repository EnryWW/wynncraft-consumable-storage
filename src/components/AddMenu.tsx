/*
 * Nút "+ Thêm" gộp mọi cách thêm consu: Dán ảnh, Chọn file ảnh, Từ link WynnBuilder, Nhập tay và Consu có sẵn trong cơ sở dữ liệu của web,
 * mỗi mục có 1 dòng hướng dẫn ngắn, cuối menu là link "Ảnh như thế nào là phù hợp?" và mẹo Ctrl + V. Khung menu dùng Popover.
 */
import type { ReactNode } from 'react'
import { useI18n } from '../i18n/i18nContext'
import { BookIcon, ChevronIcon, FolderIcon, HelpIcon, LinkIcon, PasteIcon, PenIcon } from './Icons'
import { Popover } from './Popover'

interface Props {
  onPaste: () => void
  onFile: () => void
  onLink: () => void
  onManual: () => void
  onLibrary: () => void
  onGuide: () => void
}

export function AddMenu({ onPaste, onFile, onLink, onManual, onLibrary, onGuide }: Props) {
  const { t } = useI18n()
  const items: { key: 'paste' | 'file' | 'link' | 'manual' | 'library'; icon: ReactNode; run: () => void; kbd?: string; badge?: string }[] = [
    { key: 'paste', icon: <PasteIcon />, run: onPaste, kbd: 'Ctrl V' },
    { key: 'file', icon: <FolderIcon />, run: onFile },
    { key: 'link', icon: <LinkIcon />, run: onLink, badge: t('addm.linkBadge') },
    { key: 'manual', icon: <PenIcon />, run: onManual },
    { key: 'library', icon: <BookIcon />, run: onLibrary },
  ]

  return (
    <Popover
      button={
        <>
          {t('add')} <ChevronIcon />
        </>
      }
      buttonClass="btn primary add-btn"
      panelClass="add-pop"
      label={t('addm.title')}
      role="menu"
    >
      {(close) => {
        const pick = (run: () => void) => () => {
          close()
          run()
        }
        return (
          <>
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
          </>
        )
      }}
    </Popover>
  )
}
