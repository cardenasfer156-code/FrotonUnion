import { Home, Calendar, Users, Trophy, LogOut, Menu, X } from 'lucide-react'
import clsx from 'clsx'
import { useState } from 'react'
import Avatar from '../ui/Avatar'
import { usarTienda } from '../../store/AppStore'

const opcionesMenu = [
  { id: 'admin',    etiqueta: 'Jornada',   icono: Calendar },
  { id: 'socios',   etiqueta: 'Socios',    icono: Users },
  { id: 'brackets', etiqueta: 'Brackets',  icono: Trophy },
]

export default function BarraLateralAdmin() {
  const { estado, despachar } = usarTienda()
  const [abierto, setAbierto] = useState(false)
  const usr = estado.usuarioActual
  if (!usr) return null

  const esActiva = (id) => estado.pantallaActual === id

  const cambiarPantalla = (id) => {
    despachar({ tipo: 'NAVEGAR', pantalla: id })
    setAbierto(false)
  }

  return (
    <>
      <button
        onClick={() => setAbierto(true)}
        className="lg:hidden fixed top-4 left-4 z-30 w-11 h-11 rounded-xl bg-brand-600 text-white shadow-lifted flex items-center justify-center"
      >
        <Menu size={20} />
      </button>

      {abierto && (
        <div
          onClick={() => setAbierto(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm"
        />
      )}

      <aside
        className={clsx(
          'w-60 bg-gradient-brand text-white flex flex-col shrink-0 z-50 transition-transform',
          'lg:relative lg:translate-x-0',
          'fixed inset-y-0 left-0',
          abierto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="px-5 pt-6 pb-4 flex items-center gap-3 border-b border-slate-700/40">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
            <Trophy size={14} className="text-brand-600" strokeWidth={2.4} />
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold">Club Unión</div>
            <div className="text-[10px] text-brand-200 tracking-wider">PANEL FISCAL</div>
          </div>
          <button
            onClick={() => setAbierto(false)}
            className="lg:hidden w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {opcionesMenu.map(item => {
            const Icono = item.icono
            const activa = esActiva(item.id)
            return (
              <button
                key={item.id}
                onClick={() => cambiarPantalla(item.id)}
                className={clsx(
                  'relative w-full flex items-center gap-3 h-10 px-3 rounded-lg text-sm transition-colors',
                  activa
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-brand-200 hover:bg-white/5 hover:text-white'
                )}
              >
                {activa && <span className="absolute left-0 top-0 h-full w-[3px] bg-white rounded-r" />}
                <Icono size={18} strokeWidth={activa ? 2 : 1.7} />
                <span className="flex-1 text-left">{item.etiqueta}</span>
              </button>
            )
          })}
        </nav>

        <div className="p-3">
          <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
            <Avatar iniciales={usr.ini} fondo={usr.colorAvatar} texto={usr.textoAvatar} tamano="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate">{usr.nombre}</div>
              <div className="text-[10px] text-brand-200 truncate">{usr.tituloRol}</div>
            </div>
            <button
              onClick={() => despachar({ tipo: 'SALIR' })}
              title="Cerrar sesión"
              className="text-brand-200 hover:text-white p-1"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
