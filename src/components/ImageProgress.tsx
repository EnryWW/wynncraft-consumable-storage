/*
 * Thanh tiến trình khi đọc ảnh: ảnh nhỏ đang đọc, bước hiện tại (tải bộ đọc, đọc từng phần, đọc tên ingredient, phân tích)
 * và phần trăm chung cho cả quá trình.
 */
import type { ImageProgress as Progress } from '../hooks/useImageInput'
import { useI18n } from '../i18n/i18nContext'

export function ImageProgress({ progress }: { progress: Progress | null }) {
  const { t } = useI18n()
  if (!progress) return null
  const pct = Math.round(progress.value * 100)
  return (
    <div className="img-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <img src={progress.image} alt="" />
      <div className="img-progress-body">
        <div className="img-progress-head">
          <strong>📷 {t('img.title')}</strong>
          <b>{pct}%</b>
        </div>
        <div className="img-progress-bar">
          <i style={{ width: `${pct}%` }} />
        </div>
        <small>{t(`img.stage.${progress.stage}`, { i: progress.step, n: progress.total })}</small>
      </div>
    </div>
  )
}
