/*
 * Hộp hướng dẫn "Ảnh như thế nào là phù hợp?": ảnh mẫu trang Crafter của WynnBuilder có số đánh dấu từng phần web đọc,
 * danh sách giải thích theo số, các mẹo nên / tránh, và nút dán ảnh ngay.
 */
import { useI18n } from '../i18n/i18nContext'
import { PasteIcon } from './Icons'
import { Modal } from './Modal'

const MARKS = [
  { n: 1, x: 22.4, y: 7 },
  { n: 2, x: 67, y: 23.5 },
  { n: 3, x: 59.8, y: 48.8 },
  { n: 4, x: 75.6, y: 59 },
  { n: 5, x: 75.6, y: 76 },
  { n: 6, x: 96.4, y: 87 },
] as const

interface Props {
  open: boolean
  onClose: () => void
  onPaste: () => void
}

export function ImageGuide({ open, onClose, onPaste }: Props) {
  const { t } = useI18n()
  return (
    <Modal open={open} onClose={onClose} className="guide-dialog">
      <h2>{t('guide.title')}</h2>
      <p className="muted">{t('guide.intro')}</p>
      <figure className="guide-shot">
        <img src={`${import.meta.env.BASE_URL}ocr-example.png`} alt={t('guide.alt')} />
        {MARKS.map((m) => (
          <span key={m.n} className="guide-mark" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
            {m.n}
          </span>
        ))}
      </figure>
      <ol className="guide-parts">
        {MARKS.map((m) => (
          <li key={m.n}>
            <span className="guide-mark small">{m.n}</span> {t(`guide.part${m.n}`)}
          </li>
        ))}
      </ol>
      <ul className="guide-tips">
        <li>✅ {t('guide.do1')}</li>
        <li>✅ {t('guide.do2')}</li>
        <li>✅ {t('guide.do3')}</li>
        <li>❌ {t('guide.dont1')}</li>
        <li>❌ {t('guide.dont2')}</li>
        <li>💡 {t('guide.tipLink')}</li>
      </ul>
      <menu>
        <button type="button" className="btn" onClick={onClose}>{t('dialog.close')}</button>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            onClose()
            onPaste()
          }}
        >
          <PasteIcon /> {t('image.pasteLabel')}
        </button>
      </menu>
    </Modal>
  )
}
