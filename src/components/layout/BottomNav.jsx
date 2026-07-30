import { Home, Calendar, Trophy, List, User } from 'lucide-react'
import clsx from 'clsx'
import { usarTienda } from '../../store/AppStore'

const opciones = [
  { id: 'jugador',   etiqueta: 'Inicio',    icono: Home },
  { id: 'fixture',   etiqueta: 'Fixture',   icono: Calendar },
  { id: 'ranking',   etiqueta: 'Ranking',   icono: Trophy },
  { id: 'historial', etiqueta: 'Historial', icono: List },
  { id: 'cuenta',    etiqueta: 'Cuenta',    icono: User },
]

export default function NavegacionInferior() {
  const { estado, despachar } = usarTienda()
  return (
    <nav className="mt-auto sticky bottom-0 bg-white border-t border-slate-200 h-[76px] flex items-center justify-around px-2 shrink-0 z-30">
      {opciones.map(op => {
        const Icono = op.icono
        const activa = estado.pantallaActual === op.id
        return (
          <button
            key={op.id}
            onClick={() => despachar({ tipo: 'NAVEGAR', pantalla: op.id })}
            className="flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-colors"
          >
            <div
              className={clsx(
                'w-12 h-8 flex items-center justify-center rounded-2xl transition-colors',
                activa ? 'bg-brand-100 text-brand-600' : 'text-slate-400'
              )}
            >
              <Icono size={20} strokeWidth={activa ? 2 : 1.7} />
            </div>
            <span
              className={clsx(
                'text-[10px]',
                activa ? 'text-brand-600 font-bold' : 'text-slate-400 font-medium'
              )}
            >
              {op.etiqueta}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
