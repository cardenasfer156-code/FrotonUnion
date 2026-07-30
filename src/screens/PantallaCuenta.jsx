import {
  LogOut, ChevronRight, User, Bell, Lock, HelpCircle, FileText,
} from 'lucide-react'
import { MarcoTelefono } from '../components/layout/Frames'
import NavegacionInferior from '../components/layout/BottomNav'
import Avatar from '../components/ui/Avatar'
import { usarTienda } from '../store/AppStore'

const opcionesMenu = [
  { id: 'perfil',   etiqueta: 'Editar perfil',      icono: User },
  { id: 'avisos',   etiqueta: 'Notificaciones',     icono: Bell },
  { id: 'clave',    etiqueta: 'Cambiar contraseña', icono: Lock },
  { id: 'privacidad', etiqueta: 'Privacidad',        icono: FileText },
  { id: 'ayuda',    etiqueta: 'Ayuda y soporte',    icono: HelpCircle },
]

export default function PantallaCuenta() {
  const { estado, despachar } = usarTienda()
  const usr = estado.usuarioActual
  if (!usr) return null

  return (
    <MarcoTelefono>
      <div className="px-5 pt-5 pb-4 space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Mi cuenta</h1>

        <div className="bg-gradient-brand rounded-3xl shadow-lifted p-5 text-white">
          <div className="flex items-center gap-4">
            <Avatar iniciales={usr.ini} fondo="bg-white" texto="text-brand-600" tamano="xl" />
            <div className="flex-1 min-w-0">
              <p className="text-lg font-extrabold truncate">{usr.nombre}</p>
              <p className="text-xs text-brand-200">@{usr.usuario}</p>
              <p className="text-xs text-brand-200 mt-0.5">{usr.tituloRol}</p>
            </div>
          </div>
          {usr.rol === 'jugador' && (
            <div className="grid grid-cols-3 gap-2 mt-4">
              <MiniEstadistica etiqueta="Ranking" valor={usr.ranking > 0 ? `#${usr.ranking}` : '—'} />
              <MiniEstadistica etiqueta="Puntos"  valor={usr.puntos} />
              <MiniEstadistica etiqueta="V-D"     valor={`${usr.victorias}-${usr.derrotas}`} />
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          {opcionesMenu.map(op => {
            const Icono = op.icono
            return (
              <button
                key={op.id}
                className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <Icono size={16} className="text-slate-700" />
                </div>
                <p className="flex-1 text-sm font-semibold text-slate-900 text-left">{op.etiqueta}</p>
                <ChevronRight size={16} className="text-slate-400" />
              </button>
            )
          })}
        </div>

        <button
          onClick={() => despachar({ tipo: 'SALIR' })}
          className="w-full bg-white rounded-2xl border border-danger-200 shadow-soft p-4 flex items-center gap-3 hover:bg-danger-50 transition-colors"
        >
          <div className="w-9 h-9 rounded-lg bg-danger-50 flex items-center justify-center">
            <LogOut size={16} className="text-danger-600" />
          </div>
          <p className="flex-1 text-sm font-bold text-danger-600 text-left">Cerrar sesión</p>
        </button>

        <p className="text-[10px] text-slate-400 text-center pt-4">
          Club Unión v1.0 · © 2026
        </p>
      </div>

      <NavegacionInferior />
    </MarcoTelefono>
  )
}

function MiniEstadistica({ etiqueta, valor }) {
  return (
    <div className="bg-white/10 rounded-lg p-2 text-center">
      <p className="text-sm font-extrabold">{valor}</p>
      <p className="text-[9px] text-brand-200 mt-0.5">{etiqueta}</p>
    </div>
  )
}
