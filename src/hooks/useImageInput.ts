// Thêm consu bằng ảnh: nút Dán ảnh (đọc clipboard), Ctrl+V, kéo thả, chọn file
import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '../components/toastContext'
import { readImage, type OcrResult } from '../lib/ocr'

export function useImageInput(knownNames: string[], onResult: (r: OcrResult, image: string) => void) {
  const toast = useToast()
  const busy = useRef(false)
  const [dragging, setDragging] = useState(false)

  // Giữ bản mới nhất của tham số để các listener toàn trang không bị cũ
  const latest = useRef({ knownNames, onResult })
  useEffect(() => {
    latest.current = { knownNames, onResult }
  })

  const addFromImage = useCallback(
    async (file: Blob | null | undefined) => {
      if (!file || !file.type.startsWith('image/')) return toast('Hãy chọn một file ảnh')
      if (busy.current) return toast('Đang đọc ảnh khác, chờ chút…')
      busy.current = true
      toast('📷 Đang chuẩn bị đọc ảnh…', { stay: true })
      try {
        const result = await readImage(
          file,
          (m) => {
            if (m.status === 'recognizing text') toast(`📷 Đang đọc ảnh… ${Math.round(m.progress * 100)}%`, { stay: true })
            else if (m.status.startsWith('loading')) toast('📷 Đang tải bộ đọc chữ (lần đầu hơi lâu)…', { stay: true })
          },
          latest.current.knownNames,
        )
        // Bước xác thực: ảnh không hợp lệ thì dừng, không mở form
        if (!result.check.ok) return toast('❌ ' + result.check.error, { ms: 4500 })
        toast(result.check.warnings.length ? 'Đọc xong, có vài chỗ cần kiểm tra' : 'Đọc xong ✅')
        latest.current.onResult(result, URL.createObjectURL(file))
      } catch (e) {
        console.error(e)
        toast('Không đọc được ảnh: ' + (e as Error).message, { ms: 4500 })
      } finally {
        busy.current = false
      }
    },
    [toast],
  )

  // Nút "📋 Dán ảnh": đọc ảnh đã copy (trình duyệt hỏi quyền lần đầu)
  const pasteFromClipboard = useCallback(async () => {
    if (!navigator.clipboard?.read) return toast('Trình duyệt không hỗ trợ, hãy bấm Ctrl+V trên trang')
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith('image/'))
        if (type) return addFromImage(await item.getType(type))
      }
      toast('Clipboard chưa có ảnh, hãy chụp hoặc copy ảnh trước')
    } catch (e) {
      console.error(e)
      toast('Không đọc được clipboard, hãy cho phép quyền hoặc bấm Ctrl+V')
    }
  }, [addFromImage, toast])

  // Ctrl+V và kéo thả ảnh vào trang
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
