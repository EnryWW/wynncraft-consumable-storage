/*
 * Thêm consu bằng ảnh: nút Dán ảnh (đọc clipboard), Ctrl+V, kéo thả, chọn file → đọc ảnh, báo tiến độ,
 * từ chối ảnh không hợp lệ, trả kết quả để mở form kiểm tra.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '../components/toastContext'
import { useI18n } from '../i18n/i18nContext'
import { readImage, type OcrResult } from '../lib/ocr'

export function useImageInput(knownNames: string[], onResult: (r: OcrResult, image: string) => void) {
  const toast = useToast()
  const { t } = useI18n()
  const busy = useRef(false)
  const [dragging, setDragging] = useState(false)

  const latest = useRef({ knownNames, onResult })
  useEffect(() => {
    latest.current = { knownNames, onResult }
  })

  const addFromImage = useCallback(
    async (file: Blob | null | undefined) => {
      if (!file || !file.type.startsWith('image/')) return toast(t('img.notImage'))
      if (busy.current) return toast(t('img.busy'))
      busy.current = true
      toast(t('img.preparing'), { stay: true })
      try {
        const result = await readImage(
          file,
          (m) => {
            if (m.status === 'recognizing text') toast(t('img.reading', { p: Math.round(m.progress * 100) }), { stay: true })
            else if (m.status.startsWith('loading')) toast(t('img.loading'), { stay: true })
          },
          latest.current.knownNames,
        )
        if (!result.check.ok) return toast('❌ ' + t(result.check.error.key, result.check.error.params), { ms: 4500 })
        toast(result.check.warnings.length ? t('img.doneWarn') : t('img.done'))
        latest.current.onResult(result, URL.createObjectURL(file))
      } catch (e) {
        console.error(e)
        toast(t('img.fail', { msg: (e as Error).message }), { ms: 4500 })
      } finally {
        busy.current = false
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
      if (file) {
        e.preventDefault()
        addFromImage(file)
      }
    }
    const onDragOver = (e: DragEvent) => {
      e.preventDefault()
      setDragging(true)
    }
    const onDragLeave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragging(false)
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      setDragging(false)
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
  }, [addFromImage])

  return { addFromImage, pasteFromClipboard, dragging }
}
