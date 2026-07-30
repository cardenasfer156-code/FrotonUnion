import {
  Bell, Clock, MapPin, ArrowRight, Trophy, Calendar, List, TrendingUp, LogOut,
} from 'lucide-react'
import { MarcoTelefono } from '../components/layout/Frames'
import NavegacionInferior from '../components/layout/BottomNav'
import Avatar from '../components/ui/Avatar'
import { Insignia } from '../components/ui/index'
import { usarTienda } from '../store/AppStore'

export default function PanelJugador() {
  const { estado, despachar } = usarTienda()
  const usr = estado.usuarioActual
  if (!usr) return null

  const idSocio = estado.socios.find(s => s.usuario === usr.usuario)?.id
  const proximo = estado.partidos.find(p =>
    (p.jugadorA_id === idSocio || p.jugadorB_id === idSocio) && p.estado === 'Por iniciar'
  )
  const rival = proximo
    ? estado.socios.find(s => s.id === (proximo.jugadorA_id === idSocio ? proximo.jugadorB_id : proximo.jugadorA_id))
    : null

  const historial = estado.historialJugador
  const tieneRanking = usr.ranking > 0

  const accesos = [
    {
      etiqueta: 'Ranking', valor: tieneRanking ? `#${usr.ranking}` : '—',
      sub: tieneRanking ? `${usr.puntos} pts` : 'Sin ranking aún',
      Icono: Trophy, color: 'text-warn-500', fondo: 'bg-warn-50',
      tendencia: tieneRanking, destino: 'ranking',
    },
    { etiqueta: 'Fixture',   valor: '12',              sub: 'jornadas',  Icono: Calendar, color: 'text-brand-600',  fondo: 'bg-brand-100',  destino: 'fixture' },
    { etiqueta: 'Historial', valor: historial.length,  sub: 'partidos',  Icono: List,     color: 'text-violet-600', fondo: 'bg-violet-100', destino: 'historial' },
  ]

  return (
    <MarcoTelefono>
      <div className="px-5 pt-5 pb-4 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Hola, {usr.nombre.split(' ')[0]}</h1>
            <p className="text-sm text-slate-600">Sábado, 25 de julio</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center">
              <Bell size={16} className="text-slate-700" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-danger-600" />
            </button>
            <button
              onClick={() => despachar({ tipo: 'SALIR' })}
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center"
              title="Cerrar sesión"
            >
              <LogOut size={16} className="text-slate-700" />
            </button>
            <Avatar iniciales={usr.ini} fondo={usr.colorAvatar} texto={usr.textoAvatar} tamano="sm" />
          </div>
        </div>

        {proximo && rival ? (
          <div className="relative bg-gradient-brand rounded-3xl shadow-lifted p-5 overflow-hidden">
            <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-white/5" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Clock size={12} className="text-warn-400" />
                <p className="text-[10px] font-bold text-brand-200 tracking-widest">TU PRÓXIMO PARTIDO</p>
              </div>
              <Insignia tono="alerta">EN 45 MIN</Insignia>
            </div>

            <div className="relative mt-4">
              <div className="flex items-baseline gap-2">
                <p className="text-5xl font-black text-white">{proximo.hora}</p>
                <div className="flex items-center gap-1 mb-1">
                  <MapPin size={12} className="text-brand-200" />
                  <p className="text-sm font-semibold text-brand-200">
                    {proximo.cancha === 'C1' ? 'Cancha 1' : 'Cancha 2'}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">hoy, {proximo.categoria}</p>
            </div>

            <hr className="relative border-t border-dashed border-slate-500 my-4" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Avatar iniciales={usr.ini} fondo="bg-white" texto="text-brand-600" tamano="sm" />
                <div>
                  <p className="text-xs font-bold text-white">{usr.nombre.split(' ')[0]}</p>
                  <p className="text-[10px] text-slate-400">{usr.ranking > 0 ? `Ranking #${usr.ranking}` : 'Sin ranking'}</p>
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <span className="text-[10px] font-extrabold text-white">VS</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-xs font-bold text-white">{rival.nombre.split(' ')[0]}</p>
                  <p className="text-[10px] text-slate-400">{rival.ranking > 0 ? `Ranking #${rival.ranking}` : 'Sin ranking'}</p>
                </div>
                <Avatar iniciales={rival.ini} fondo="bg-white" texto="text-violet-600" tamano="sm" />
              </div>
            </div>

            <button className="relative w-full mt-4 py-3 rounded-xl bg-white/15 flex items-center justify-center gap-2 hover:bg-white/25 transition-colors">
              <span className="text-xs font-semibold text-white">Ver detalles del partido</span>
              <ArrowRight size={12} className="text-white" />
            </button>
          </div>
        ) : (
          <div className="bg-slate-100 border border-slate-200 rounded-2xl p-6 text-center">
            <p className="text-sm text-slate-600">No tienes partidos programados por ahora.</p>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-slate-900">Accesos rápidos</h2>
            <button className="text-xs font-semibold text-brand-600">Ver todo →</button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {accesos.map(a => {
              const Icono = a.Icono
              return (
                <button
                  key={a.etiqueta}
                  onClick={() => despachar({ tipo: 'NAVEGAR', pantalla: a.destino })}
                  className="bg-white rounded-2xl border border-slate-200 shadow-soft p-3 text-left relative hover:shadow-lifted transition-shadow"
                >
                  <div className={`w-8 h-8 rounded-lg ${a.fondo} flex items-center justify-center`}>
                    <Icono size={16} className={a.color} strokeWidth={2} />
                  </div>
                  {a.tendencia && (
                    <div className="absolute top-3 right-3">
                      <TrendingUp size={12} className="text-accent-600" />
                    </div>
                  )}
                  <p className="text-[11px] font-semibold text-slate-600 mt-3">{a.etiqueta}</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{a.valor}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{a.sub}</p>
                </button>
              )
            })}
          </div>
        </div>

        {historial.length > 0 ? (
          <div className="relative bg-gradient-accent rounded-2xl shadow-lifted p-4 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
              <Trophy size={28} className="text-white/70" strokeWidth={2} />
            </div>
            <div className="relative">
              <p className="text-sm font-bold text-white">¡Estás en racha! 🔥</p>
              <p className="text-xs text-accent-50 mt-0.5">
                Ganaste {historial.filter(h => h.ganado).length} de tus últimos {historial.length} partidos
              </p>
              <div className="mt-3 w-64 h-1.5 bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full"
                  style={{ width: `${Math.round((historial.filter(h => h.ganado).length / historial.length) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="relative bg-gradient-accent rounded-2xl shadow-lifted p-4 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
              <Trophy size={28} className="text-white/70" strokeWidth={2} />
            </div>
            <div className="relative">
              <p className="text-sm font-bold text-white">¡Bienvenido al club! 👋</p>
              <p className="text-xs text-accent-50 mt-0.5">Todavía no jugaste partidos. ¡Tu primera jornada está por venir!</p>
            </div>
          </div>
        )}
      </div>

      <NavegacionInferior />
    </MarcoTelefono>
  )
}
