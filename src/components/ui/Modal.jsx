import { X } from 'lucide-react'
import clsx from 'clsx'
import { useEffect } from 'react'
import { usarTienda } from '../../store/AppStore'

export function Modal({ open, onClose, title, subtitle, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return
    const onEsc = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [open, onClose])

  if (!open) return null
  const claseTamano = size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-2xl' : 'max-w-md'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className={clsx('w-full bg-white rounded-2xl shadow-floating overflow-hidden', claseTamano)}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between p-5 border-b border-slate-200">
            <div>
              {title && <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>}
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X size={16} className="text-slate-600" />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Toast() {
  const { estado } = usarTienda()
  if (!estado.aviso) return null
  const tono =
    estado.aviso.tipo === 'exito' ? 'bg-accent-600' :
    estado.aviso.tipo === 'error' ? 'bg-danger-600' :
    'bg-brand-600'
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] pointer-events-none">
      <div className={clsx('rounded-full px-5 py-3 shadow-floating text-white text-sm font-semibold', tono)}>
        {estado.aviso.mensaje}
      </div>
    </div>
  )
}
