import {
  ArrowLeft, ChevronRight, Check, Star, MapPin, List, Flag,
  Calendar, Edit3, Play, Info,
} from 'lucide-react'
import { MarcoTablet } from '../components/layout/Frames'
import Avatar from '../components/ui/Avatar'
import Boton from '../components/ui/Button'
import { Insignia } from '../components/ui/index'
import { usarTienda } from '../store/AppStore'

export default function DetallePartido() {
  const { estado, despachar } = usarTienda()
  const partido = estado.partidos.find(p => p.id === estado.partidoSeleccionado)
  const jugadorA = estado.socios.find(s => s.id === partido?.jugadorA_id)
  const jugadorB = estado.socios.find(s => s.id === partido?.jugadorB_id)

  if (!partido || !jugadorA || !jugadorB) {
    return (
      <MarcoTablet>
        <div className="p-8">Partido no encontrado.</div>
      </MarcoTablet>
    )
  }

  const pasos = [
    { n: 1, etiqueta: 'Datos',      completado: true },
    { n: 2, etiqueta: 'Confirmar',  activo: true },
    { n: 3, etiqueta: 'Marcador',   completado: false },
  ]

  const datosPartido = [
    { etiqueta: 'Cancha',     valor: partido.cancha === 'C1' ? 'Cancha 1 (techada)' : 'Cancha 2 (abierta)', icono: MapPin },
    { etiqueta: 'Formato',    valor: 'Al mejor de 3 sets a 21 pts', icono: List },
    { etiqueta: 'Categoría',  valor: `Masculina · Nivel ${partido.categoria.slice(-1)}`, icono: Flag },
    { etiqueta: 'Fecha y hora', valor: `Sábado 25/07/2026 · ${partido.hora}`, icono: Calendar },
  ]

  return (
    <MarcoTablet>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-4 lg:px-6 py-3 border-b border-slate-200 bg-white shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => despachar({ tipo: 'NAVEGAR', pantalla: 'admin' })}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500">Jornada 12</span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="font-semibold text-slate-900">Partido {partido.hora}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Sábado 25 de julio · {partido.cancha === 'C1' ? 'Cancha 1' : 'Cancha 2'}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Boton variante="secundario" tamano="sm" onClick={() => despachar({ tipo: 'NAVEGAR', pantalla: 'admin' })}>Cancelar</Boton>
            <Boton variante="secundario" tamano="sm" className="!bg-danger-50 !text-danger-600 !border-danger-100">Reprogramar</Boton>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4 lg:py-6">
          <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
            <div>
              <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900">Configurar partido</h1>
              <p className="text-sm text-slate-600 mt-1">Verifica los datos antes de iniciar el marcador en vivo.</p>
            </div>
            <div className="hidden lg:flex items-center gap-3">
              {pasos.map((p, i) => (
                <div key={p.n} className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                      p.completado ? 'bg-accent-600 border-accent-600 text-white' :
                      p.activo     ? 'bg-white border-brand-600 text-brand-600' :
                                     'bg-white border-slate-300 text-slate-400'
                    }`}>
                      {p.completado ? <Check size={14} strokeWidth={3} /> : <span className="text-xs font-extrabold">{p.n}</span>}
                    </div>
                    <span className={`text-[10px] font-bold ${
                      p.activo ? 'text-brand-600' : p.completado ? 'text-accent-600' : 'text-slate-400'
                    }`}>{p.etiqueta}</span>
                  </div>
                  {i < pasos.length - 1 && (
                    <div className={`h-0.5 w-14 ${p.completado ? 'bg-brand-600' : 'border-t-2 border-dashed border-slate-300'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-soft p-4 lg:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">Datos del partido</h2>
                <button className="text-xs font-semibold text-brand-600 flex items-center gap-1">
                  <Edit3 size={12} /> Editar
                </button>
              </div>
              <hr className="border-slate-200 mb-4" />

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 mb-4">
                <div className="bg-brand-50 rounded-xl p-4">
                  <p className="text-[10px] font-bold text-brand-600 tracking-widest mb-2">JUGADOR A</p>
                  <div className="flex items-center gap-3">
                    <Avatar iniciales={jugadorA.ini} fondo={jugadorA.colorAvatar} tamano="lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        {jugadorA.destacado && <Star size={12} className="text-warn-400 fill-warn-400" />}
                        <p className="text-sm font-bold text-slate-900 truncate">{jugadorA.nombre}</p>
                      </div>
                      <p className="text-xs text-slate-600">Ranking #{jugadorA.ranking} · {jugadorA.categoria}</p>
                      <p className="text-[11px] text-slate-500">{jugadorA.puntos} puntos</p>
                    </div>
                  </div>
                </div>
                <div className="hidden sm:flex w-12 h-12 rounded-full bg-brand-600 items-center justify-center text-white font-extrabold text-sm shadow-lifted">VS</div>
                <div className="bg-violet-50 rounded-xl p-4">
                  <p className="text-[10px] font-bold text-violet-600 tracking-widest mb-2">JUGADOR B</p>
                  <div className="flex items-center gap-3">
                    <Avatar iniciales={jugadorB.ini} fondo={jugadorB.colorAvatar} tamano="lg" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{jugadorB.nombre}</p>
                      <p className="text-xs text-slate-600">Ranking #{jugadorB.ranking} · {jugadorB.categoria}</p>
                      <p className="text-[11px] text-slate-500">{jugadorB.puntos} puntos</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-2 mb-6">
                <Info size={14} className="text-info-500 shrink-0" />
                <p className="text-xs text-slate-700">
                  Historial cara a cara: <span className="font-semibold">3 encuentros</span> · {jugadorA.nombre.split(' ')[0]} gana 2 - {jugadorB.nombre.split(' ')[0]} gana 1
                </p>
              </div>

              <h3 className="text-sm font-bold text-slate-900 mb-2">Detalles técnicos</h3>
              <hr className="border-slate-200 mb-3" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {datosPartido.map(d => {
                  const Icono = d.icono
                  return (
                    <div key={d.etiqueta} className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
                      <Icono size={16} className="text-brand-600" />
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold text-slate-400 tracking-wider">{d.etiqueta.toUpperCase()}</p>
                        <p className="text-xs font-semibold text-slate-900 truncate">{d.valor}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4">
                <p className="text-[10px] font-bold text-slate-400 tracking-wider mb-2">FISCAL DESIGNADO</p>
                <div className="flex items-center gap-3">
                  <Avatar iniciales={estado.usuarioActual?.ini} fondo={estado.usuarioActual?.colorAvatar} texto={estado.usuarioActual?.textoAvatar} tamano="md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{estado.usuarioActual?.nombre}</p>
                    <p className="text-[11px] text-slate-600">{estado.usuarioActual?.tituloRol}</p>
                    <Insignia tono="acentoSuave" tamano="sm" className="mt-1">Confirmado</Insignia>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4">
                <p className="text-[10px] font-bold text-slate-400 tracking-wider mb-3">VISTA PREVIA DEL MARCADOR</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gradient-player-l rounded-xl p-4 text-center">
                    <p className="text-[10px] font-bold text-brand-200 tracking-wider truncate">{jugadorA.ini}. {jugadorA.nombre.split(' ').slice(-1)[0].toUpperCase()}</p>
                    <p className="text-5xl font-black text-white my-1">{partido.actualA}</p>
                    <p className="text-[10px] font-bold text-brand-200">SETS {partido.setsA}</p>
                  </div>
                  <div className="bg-gradient-player-r rounded-xl p-4 text-center">
                    <p className="text-[10px] font-bold text-violet-200 tracking-wider truncate">{jugadorB.ini}. {jugadorB.nombre.split(' ').slice(-1)[0].toUpperCase()}</p>
                    <p className="text-5xl font-black text-white my-1">{partido.actualB}</p>
                    <p className="text-[10px] font-bold text-violet-200">SETS {partido.setsB}</p>
                  </div>
                </div>
              </div>

              <div className="bg-warn-50 border border-warn-400 rounded-2xl p-3 flex gap-2">
                <Info size={16} className="text-warn-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-warn-text">Antes de iniciar</p>
                  <p className="text-[11px] text-warn-text/80">Verifica que ambos jugadores estén en cancha.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Boton variante="secundario" tamano="lg" icono={Edit3}>Editar</Boton>
                <Boton
                  variante="acento"
                  tamano="lg"
                  icono={Play}
                  anchoTotal
                  onClick={() => despachar({
                    tipo: partido.estado === 'En curso' ? 'NAVEGAR' : 'INICIAR_PARTIDO',
                    partidoId: partido.id,
                    pantalla: 'marcador',
                  })}
                >
                  {partido.estado === 'En curso' ? 'CONTINUAR' : 'INICIAR PARTIDO'}
                </Boton>
              </div>
            </section>
          </div>
        </div>
      </div>
    </MarcoTablet>
  )
}
