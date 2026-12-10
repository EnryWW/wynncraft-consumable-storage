/*
 * Hộp thoại xác nhận / nhập chữ của web (thay cho confirm, prompt, alert của trình duyệt).
 * Mỗi lần gọi confirm() hoặc prompt() mở 1 hộp thoại; Enter để đồng ý, Esc để huỷ.
 * Thao tác xoá có nút đỏ và icon cảnh báo.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useI18n } from '../i18n/i18nContext'
import { DialogContext, type ConfirmOptions, type DialogApi, type PromptOptions } from './dialogContext'

type Request = { id: number } & (
  | { kind: 'confirm'; opts: ConfirmOptions; resolve: (v: boolean) => void }
  | { kind: 'prompt'; opts: PromptOptions; resolve: (v: string | null) => void }
)

export function DialogProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<Request | null>(null)
  const nextId = useRef(0)

  const confirm = useCallback<DialogApi['confirm']>(
    (opts) => new Promise((resolve) => setReq({ id: ++nextId.current, kind: 'confirm', opts, resolve })),
    [],
  )
  const prompt = useCallback<DialogApi['prompt']>(
    (opts) => new Promise((resolve) => setReq({ id: ++nextId.current, kind: 'prompt', opts, resolve })),
    [],
  )
  const api = useMemo(() => ({ confirm, prompt }), [confirm, prompt])

  return (
    <DialogContext.Provider value={api}>
      {children}
      {req && <DialogBox key={req.id} req={req} onDone={() => setReq(null)} />}
    </DialogContext.Provider>
  )
}

function DialogBox({ req, onDone }: { req: Request; onDone: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const answered = useRef(false)
  const { opts } = req
  const p = req.kind === 'prompt' ? req.opts : null
  const [value, setValue] = useState(p?.defaultValue ?? '')

  useEffect(() => {
    ref.current?.showModal()
    if (p?.readOnly) ref.current?.querySelector<HTMLTextAreaElement | HTMLInputElement>('.cd-input')?.select()
  }, [p?.readOnly])

  const finish = (ok: boolean) => {
    if (answered.current) return
    answered.current = true
    if (req.kind === 'confirm') req.resolve(ok)
    else req.resolve(ok ? value.trim() : null)
    ref.current?.close()
    onDone()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (p && !p.readOnly && !value.trim()) return
    finish(true)
  }

  const icon = opts.icon ?? (opts.danger ? '🗑️' : p ? '✏️' : '❔')
  const inputProps = {
    className: 'cd-input',
    value,
    placeholder: p?.placeholder,
    readOnly: p?.readOnly,
    autoFocus: !p?.readOnly,
    onChange: (e: { target: { value: string } }) => setValue(e.target.value),
  }

  return (
    <dialog ref={ref} className={`confirm-dialog ${opts.danger ? 'danger' : ''}`} onClose={() => finish(false)}>
      <form onSubmit={submit}>
        <div className="cd-icon">{icon}</div>
        <h3>{opts.title}</h3>
        {opts.message && <p className="cd-msg">{opts.message}</p>}
        {p && (p.multiline ? <textarea rows={8} {...inputProps} /> : <input {...inputProps} />)}
        <menu>
          {!p?.readOnly && !opts.noCancel && (
            <button type="button" className="btn" onClick={() => finish(false)}>
              {opts.cancelText ?? t('dialog.cancel')}
            </button>
          )}
          <button type="submit" className={`btn ${opts.danger ? 'danger-fill' : 'primary'}`} autoFocus={!p}>
            {opts.okText ?? (p?.readOnly ? t('dialog.close') : t('dialog.ok'))}
          </button>
        </menu>
      </form>
    </dialog>
  )
}
