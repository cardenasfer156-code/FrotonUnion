import clsx from 'clsx'

export function MarcoTelefono({ children, className }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <div
        className={clsx(
          'min-h-screen bg-slate-100 flex flex-col max-w-lg mx-auto',
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

export function MarcoTablet({ children, className }) {
  return (
    <div className={clsx('h-screen bg-slate-50 flex overflow-hidden', className)}>
      {children}
    </div>
  )
}
