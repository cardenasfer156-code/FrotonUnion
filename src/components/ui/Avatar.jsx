import clsx from 'clsx'

const tamanos = {
  xs: 'w-6 h-6 text-[9px]',
  sm: 'w-8 h-8 text-[10px]',
  md: 'w-10 h-10 text-xs',
  lg: 'w-12 h-12 text-sm',
  xl: 'w-14 h-14 text-base',
}

export default function Avatar({ iniciales, fondo = 'bg-brand-600', texto = 'text-white', tamano = 'md', anillo, className }) {
  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-full font-bold shrink-0',
        fondo, texto, tamanos[tamano],
        anillo && `ring-2 ring-offset-2 ${anillo}`,
        className
      )}
    >
      {iniciales}
    </div>
  )
}
