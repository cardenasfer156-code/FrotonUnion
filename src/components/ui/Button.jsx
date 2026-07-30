import clsx from 'clsx'

const variantes = {
  primario:   'bg-gradient-brand text-white shadow-lifted hover:shadow-floating',
  acento:     'bg-gradient-accent text-white shadow-lifted hover:shadow-floating',
  peligro:    'bg-gradient-danger text-white shadow-lifted hover:shadow-floating',
  secundario: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
  fantasma:   'text-slate-700 hover:bg-slate-100',
  marcaSuave: 'bg-brand-100 text-brand-600 hover:bg-brand-200',
}

const tamanos = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
  xl: 'h-14 px-8 text-base font-bold tracking-wide',
}

export default function Boton({
  children,
  variante = 'primario',
  tamano = 'md',
  icono: Icono,
  iconoDerecha: IconoDerecha,
  anchoTotal,
  className,
  ...props
}) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
        variantes[variante], tamanos[tamano],
        anchoTotal && 'w-full',
        className
      )}
      {...props}
    >
      {Icono && <Icono size={16} strokeWidth={2.2} />}
      {children}
      {IconoDerecha && <IconoDerecha size={16} strokeWidth={2.2} />}
    </button>
  )
}
