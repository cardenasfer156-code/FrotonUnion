import clsx from 'clsx'

export function Tarjeta({ children, className, elevada = true, conPadding = true, ...props }) {
  return (
    <div
      className={clsx(
        'bg-white rounded-2xl border border-slate-200',
        elevada && 'shadow-soft',
        conPadding && 'p-5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function Etiqueta({ children, activo, onClick, icono: Icono, className }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap',
        activo
          ? 'bg-brand-600 text-white'
          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50',
        className
      )}
    >
      {Icono && <Icono size={12} strokeWidth={2.2} />}
      {children}
    </button>
  )
}

const tonos = {
  marca:      'bg-brand-600 text-white',
  acento:     'bg-accent-600 text-white',
  peligro:    'bg-danger-600 text-white',
  alerta:     'bg-warn-500 text-white',
  neutro:     'bg-slate-200 text-slate-700',
  marcaSuave: 'bg-brand-100 text-brand-600',
  acentoSuave:'bg-accent-50 text-accent-700',
  alertaSuave:'bg-warn-50 text-warn-text',
  peligroSuave:'bg-danger-50 text-danger-600',
}

export function Insignia({ children, tono = 'marca', punto, className, tamano = 'md' }) {
  const claseTam = tamano === 'sm' ? 'h-5 px-2 text-[10px]' : 'h-6 px-2.5 text-[11px]'
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wide',
        tonos[tono], claseTam, className
      )}
    >
      {punto && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-live" />}
      {children}
    </span>
  )
}

export function Campo({ etiqueta, icono: Icono, iconoDerecha: IconoDerecha, valor, error, valido, ayuda, className, ...props }) {
  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {etiqueta && <label className="text-xs font-semibold text-slate-600">{etiqueta}</label>}
      <div
        className={clsx(
          'flex items-center gap-2 h-12 px-4 rounded-xl border bg-white transition-all',
          error
            ? 'border-danger-500 ring-2 ring-danger-50'
            : valido
              ? 'border-slate-300'
              : 'border-slate-300 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100'
        )}
      >
        {Icono && <Icono size={18} className="text-slate-400 shrink-0" strokeWidth={1.8} />}
        <input
          className="flex-1 bg-transparent outline-none text-sm text-slate-900 placeholder:text-slate-400"
          value={valor}
          {...props}
        />
        {valido && (IconoDerecha
          ? <IconoDerecha size={16} className="text-accent-600" />
          : <span className="text-accent-600 text-lg leading-none">✓</span>
        )}
      </div>
      {ayuda && <p className="text-[11px] text-slate-500">{ayuda}</p>}
      {error && <p className="text-[11px] text-danger-600">{error}</p>}
    </div>
  )
}
