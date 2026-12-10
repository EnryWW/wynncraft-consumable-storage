/*
 * Thêm consu bằng ảnh: nút Dán ảnh (đọc clipboard), Ctrl+V, kéo thả, chọn file → đọc ảnh, báo tiến độ (cho thanh tiến trình),
 * từ chối ảnh không hợp lệ, trả kết quả để mở form kiểm tra. Ctrl+V chữ có link Crafter của WynnBuilder thì chuyển sang onLinks.
 * Khi đang mở form / Craft / hộp thoại link (blocked() trả true) thì Ctrl+V và kéo thả không làm gì, chỉ nhắc đóng hộp thoại trước.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '../components/toastContext'
import { CONFIG } from '../config'
import { isMsgKey, useI18n } from '../i18n/i18nContext'
import { readImage, type OcrProgress, type OcrResult } from '../lib/ocr'

export type ImageProgress = OcrProgress & { image: string }

export function useImageInput(
  knownNames: string[],
  onResult: (r: OcrResult, image: string) => void,
  onLinks: (text: string) => void,
  blocked: () => boolean,
) {
  const toast = useToast()
  const { t } = useI18n()
  const busy = useRef(false)
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState<ImageProgress | null>(null)

  const latest = useRef({ knownNames, onResult, onLinks, blocked })
  useEffect(() => {
    latest.current = { knownNames, onResult, onLinks, blocked }
  })

  const addFromImage = useCallback(
    async (file: Blob | null | undefined) => {
      if (!file || !file.type.startsWith('image/')) return toast(t('img.notImage'))
      if (file.size > CONFIG.maxImageMB * 1e6) return toast(t('img.tooBig', { mb: CONFIG.maxImageMB }), { ms: 4500 })
      if (busy.current) return toast(t('img.busy'))
      busy.current = true
      const image = URL.createObjectURL(file)
      let used = false
      try {
        const result = await readImage(
          file,
          (p) => setProgress((old) => ({ ...p, image, value: Math.max(p.value, old?.value ?? 0) })),
          latest.current.knownNames,
        )
        setProgress(null)
        if (!result.check.ok) return toast('❌ ' + t(result.check.error.key, result.check.error.params), { ms: 4500 })
        toast(result.check.warnings.length ? t('img.doneWarn') : t('img.done'))
        used = true
        latest.current.onResult(result, image)
      } catch (e) {
        console.error(e)
        setProgress(null)
        const msg = (e as Error).message
        toast(t('img.fail', { msg: isMsgKey(msg) ? t(msg, { mp: CONFIG.maxImagePixels / 1e6 }) : msg }), { ms: 4500 })
      } finally {
        busy.current = false
        if (!used) URL.revokeObjectURL(image)
      }
    },
    [toast, t],
  )

  const pasteFromClipboard = useCallback(async () => {
    if (!navigator.clipboard?.read) return toast(t('img.noClipboardApi'))
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith('image/'))
        if (type) return addFromImage(await item.getType(type))
      }
      toast(t('img.clipboardEmpty'))
    } catch (e) {
      console.error(e)
      toast(t('img.clipboardDenied'))
    }
  }, [addFromImage, toast, t])

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      const text = e.clipboardData?.getData('text') ?? ''
      const isLink = /wynnbuilder\.github\.io\/crafter|CR-[0-9A-Za-z+-]{16}/.test(text)
      if ((file || isLink) && latest.current.blocked()) {
        e.preventDefault()
        toast(t('img.closeFirst'))
      } else if (file) {
        e.preventDefault()
        addFromImage(file)
      } else if (isLink) {
        e.preventDefault()
        latest.current.onLinks(text)
      }
    }
    const onDragOver = (e: DragEvent) => {
      e.preventDefault()
      setDragging(!latest.current.blocked())
    }
    const onDragLeave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragging(false)
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      setDragging(false)
      if (latest.current.blocked()) return toast(t('img.closeFirst'))
      addFromImage(e.dataTransfer?.files[0])
    }
    document.addEventListener('paste', onPaste)
    document.addEventListener('dragover', onDragOver)
    document.addEventListener('dragleave', onDragLeave)
    document.addEventListener('drop', onDrop)
    return () => {
      document.removeEventListener('paste', onPaste)
      document.removeEventListener('dragover', onDragOver)
      document.removeEventListener('dragleave', onDragLeave)
      document.removeEventListener('drop', onDrop)
    }
  }, [addFromImage, toast, t])

  return { addFromImage, pasteFromClipboard, dragging, progress }
}
