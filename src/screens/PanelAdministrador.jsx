import { useState, useMemo, useEffect } from 'react'
import {
  Search, Bell, Filter, Plus, Calendar, Users, List, Clock,
  ChevronRight, ChevronLeft, MapPin, Play, Eye, Trophy,
} from 'lucide-react'
import clsx from 'clsx'
import { MarcoTablet } from '../components/layout/Frames'
import BarraLateralAdmin from '../components/layout/AdminSidebar'
import Avatar from '../components/ui/Avatar'
import Boton from '../components/ui/Button'
import { Insignia } from '../components/ui/index'
import { usarTienda } from '../store/AppStore'

const configEstado = {
  'En curso':    { tono: 'alerta', punto: true },
  'Por iniciar': { tono: 'marca',  punto: false },
  'Finalizado':  { tono: 'acento', punto: false },
}

const POR_PAGINA = 4

export default function PanelAdministrador() {
  const { estado, despachar } = usarTienda()
  const [busqueda, setBusqueda] = useState('')
  const [pestaña, setPestaña] = useState('proximos')
  const [pagina, setPagina] = useState(1)

  const buscarSocio = (id) => estado.socios.find(s => s.id === id)

  const partidosBase = useMemo(() => {
    return estado.partidos.filter(p => {
      if (pestaña === 'proximos' && p.estado === 'Finalizado') return false
      if (pestaña === 'finalizados' && p.estado !== 'Finalizado') return false
      if (!busqueda) return true
      const q = busqueda.toLowerCase()
      const a = buscarSocio(p.jugadorA_id)
      const b = buscarSocio(p.jugadorB_id)
      return a?.nombre.toLowerCase().includes(q) || b?.nombre.toLowerCase().includes(q) || p.hora.includes(q)
    })
  }, [estado.partidos, estado.socios, busqueda, pestaña])

  const totalPaginas = Math.max(1, Math.ceil(partidosBase.length / POR_PAGINA))

  useEffect(() => { if (pagina > totalPaginas) setPagina(1) }, [totalPaginas, pagina])
  useEffect(() => { setPagina(1) }, [pestaña, busqueda])

  const inicio = (pagina - 1) * POR_PAGINA
  const fin = inicio + POR_PAGINA
  const partidosVisibles = partidosBase.slice(inicio, fin)

  const totalPartidos = estado.partidos.length
  const partidosPorJugar = estado.partidos.filter(p => p.estado !== 'Finalizado').length
  const partidosFinalizados = estado.partidos.filter(p => p.estado === 'Finalizado').length
  const sociosActivos = estado.socios.filter(s => s.estado === 'Activo').length
  const proximo = estado.partidos.find(p => p.estado === 'Por iniciar')

  const tarjetasResumen = [
    { etiqueta: 'Partidos hoy',   valor: totalPartidos, sub: `${partidosPorJugar} por jugar`, Icono: Calendar, color: 'text-brand-600',  fondo: 'bg-brand-100' },
    { etiqueta: 'Socios activos', valor: sociosActivos, sub: `${estado.socios.length - sociosActivos} inactivos`, Icono: Users, color: 'text-accent-600', fondo: 'bg-accent-50' },
    { etiqueta: 'Jornadas',       valor: 12,            sub: 'faltan 4',  Icono: List,    color: 'text-violet-600', fondo: 'bg-violet-100' },
    { etiqueta: 'Próximo',        valor: proximo?.hora ?? '—', sub: proximo ? 'por iniciar' : 'sin programar', Icono: Clock, color: 'text-warn-500', fondo: 'bg-warn-50' },
  ]

  const paginasVisibles = generarPaginas(pagina, totalPaginas)

  return (
    <MarcoTablet>
      <BarraLateralAdmin />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-4 lg:px-8 py-4 lg:py-5 border-b border-slate-200 bg-white shrink-0 pl-16 lg:pl-8">
          <div className="min-w-0">
            <h1 className="text-lg lg:text-2xl font-extrabold text-slate-900 truncate">
              Buenos días, {estado.usuarioActual?.nombre?.split(' ')[0]}
            </h1>
            <p className="text-xs lg:text-sm text-slate-600 mt-0.5 truncate">
              Sábado, 25 de julio · Jornada 12
            </p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200 w-60">
              <Search size={16} className="text-slate-400" />
              <input
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar partido, jugador…"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
              />
            </div>
            <button className="relative w-10 h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 transition-colors">
              <Bell size={18} className="text-slate-700" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-danger-600" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4 lg:py-6 space-y-5 lg:space-y-6">
          <div className="md:hidden flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200">
            <Search size={16} className="text-slate-400" />
            <input
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar partido, jugador…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {tarjetasResumen.map(t => (
              <div key={t.etiqueta} className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4 hover:shadow-lifted transition-shadow">
                <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center', t.fondo)}>
                  <t.Icono size={18} className={t.color} strokeWidth={2} />
                </div>
                <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 mt-3">{t.valor}</p>
                <p className="text-xs font-semibold text-slate-600 mt-1">{t.etiqueta}</p>
                <p className="text-[10px] text-slate-400">{t.sub}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-soft">
            <div className="px-4 lg:px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-baseline gap-2">
                <h2 className="text-lg font-bold text-slate-900">Partidos del día</h2>
                <span className="text-sm text-slate-400">· {partidosBase.length} de {totalPartidos}</span>
              </div>
              <div className="flex items-center gap-2">
                <Boton variante="secundario" tamano="sm" icono={Filter}>Filtrar</Boton>
                <Boton
                  variante="primario"
                  tamano="md"
                  icono={Plus}
                  onClick={() => despachar({ tipo: 'NAVEGAR', pantalla: 'crearPartido' })}
                >
                  Nuevo partido
                </Boton>
              </div>
            </div>

            <div className="px-4 lg:px-6 pt-3 flex items-center gap-1 border-b border-slate-100">
              <TabPestaña
                activa={pestaña === 'proximos'}
                onClick={() => setPestaña('proximos')}
                etiqueta="Por jugar y en curso"
                conteo={partidosPorJugar}
              />
              <TabPestaña
                activa={pestaña === 'finalizados'}
                onClick={() => setPestaña('finalizados')}
                etiqueta="Finalizados"
                conteo={partidosFinalizados}
              />
            </div>

            <div className="p-4 lg:p-6 space-y-3">
              {partidosVisibles.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-3">
                    <Calendar size={28} className="text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                    {busqueda ? `Sin coincidencias para "${busqueda}"` : pestaña === 'proximos' ? 'No hay partidos programados' : 'Aún no hay partidos finalizados'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {busqueda ? 'Prueba con otro término' : 'Los nuevos partidos aparecerán aquí'}
                  </p>
                </div>
              ) : (
                partidosVisibles.map(p => {
                  const a = buscarSocio(p.jugadorA_id)
                  const b = buscarSocio(p.jugadorB_id)
                  const cfg = configEstado[p.estado]
                  return (
                    <FilaPartido
                      key={p.id}
                      partido={p}
                      jugadorA={a}
                      jugadorB={b}
                      cfg={cfg}
                      onAbrir={() => despachar({ tipo: 'ABRIR_PARTIDO', partidoId: p.id })}
                      onIniciar={(e) => { e.stopPropagation(); despachar({ tipo: 'INICIAR_PARTIDO', partidoId: p.id }) }}
                      onContinuar={(e) => { e.stopPropagation(); despachar({ tipo: 'NAVEGAR', pantalla: 'marcador', partidoId: p.id }) }}
                    />
                  )
                })
              )}
            </div>

            {totalPaginas > 1 && (
              <div className="px-4 lg:px-6 py-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                <p className="text-xs text-slate-500">
                  Mostrando <span className="font-bold text-slate-900">{inicio + 1}</span> – <span className="font-bold text-slate-900">{Math.min(fin, partidosBase.length)}</span> de <span className="font-bold text-slate-900">{partidosBase.length}</span> partidos
                </p>
                <div className="flex items-center gap-1">
                  <BotonPagina onClick={() => setPagina(pagina - 1)} disabled={pagina === 1}>
                    <ChevronLeft size={14} />
                  </BotonPagina>
                  {paginasVisibles.map((n, i) => (
                    n === '…' ? (
                      <span key={`gap-${i}`} className="w-8 text-center text-slate-400 text-sm">…</span>
                    ) : (
                      <button
                        key={n}
                        onClick={() => setPagina(n)}
                        className={clsx(
                          'w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors',
                          n === pagina
                            ? 'bg-brand-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        {n}
                      </button>
                    )
                  ))}
                  <BotonPagina onClick={() => setPagina(pagina + 1)} disabled={pagina === totalPaginas}>
                    <ChevronRight size={14} />
                  </BotonPagina>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </MarcoTablet>
  )
}

function TabPestaña({ activa, onClick, etiqueta, conteo }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex items-center gap-2 px-3 py-2.5 text-sm font-semibold border-b-2 transition-colors',
        activa
          ? 'border-brand-600 text-brand-600'
          : 'border-transparent text-slate-500 hover:text-slate-700'
      )}
    >
      {etiqueta}
      <span className={clsx(
        'text-[10px] font-bold px-1.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center',
        activa ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'
      )}>
        {conteo}
      </span>
    </button>
  )
}

function BotonPagina({ children, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  )
}

function FilaPartido({ partido: p, jugadorA: a, jugadorB: b, cfg, onAbrir, onIniciar, onContinuar }) {
  return (
    <div
      onClick={onAbrir}
      className="bg-white rounded-xl border border-slate-200 p-3 lg:p-4 cursor-pointer hover:border-brand-300 hover:shadow-lifted transition-all"
    >
      <div className="flex items-center gap-3 lg:gap-4 flex-wrap">
        <div className="w-16 lg:w-20 bg-brand-50 rounded-xl py-2 lg:py-3 text-center shrink-0">
          <p className="text-sm lg:text-base font-extrabold text-brand-600">{p.hora}</p>
          <div className="flex items-center justify-center gap-1 mt-0.5">
            <MapPin size={9} className="text-slate-500" />
            <p className="text-[10px] font-semibold text-slate-600">{p.cancha}</p>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Avatar iniciales={a?.ini} fondo={a?.colorAvatar} tamano="xs" />
            <p className="text-xs lg:text-sm font-semibold text-slate-900 truncate">{a?.nombre}</p>
            <span className="text-[10px] lg:text-[11px] text-slate-400 font-medium">
              {a?.ranking > 0 ? `#${a.ranking}` : 'Sin ranking'}
            </span>
          </div>
          <div className="h-px my-1.5 border-t border-dashed border-slate-200" />
          <div className="flex items-center gap-2">
            <Avatar iniciales={b?.ini} fondo={b?.colorAvatar} tamano="xs" />
            <p className="text-xs lg:text-sm font-semibold text-slate-900 truncate">{b?.nombre}</p>
            <span className="text-[10px] lg:text-[11px] text-slate-400 font-medium">
              {b?.ranking > 0 ? `#${b.ranking}` : 'Sin ranking'}
            </span>
          </div>
        </div>

        {p.ronda && (
          <div className="hidden lg:flex items-center gap-1 bg-violet-100 rounded-lg px-2 py-1">
            <Trophy size={11} className="text-violet-600" />
            <p className="text-[10px] font-bold text-violet-600 uppercase tracking-wider">{p.ronda}</p>
          </div>
        )}

        {p.estado !== 'Por iniciar' && (
          <div className="w-16 lg:w-20 bg-slate-50 rounded-lg py-1.5 text-center border border-slate-200">
            <p className="text-base lg:text-lg font-extrabold text-slate-900">{p.setsA}-{p.setsB}</p>
            <p className="text-[9px] text-slate-400">sets</p>
          </div>
        )}

        <Insignia tono={cfg.tono} punto={cfg.punto}>{p.estado}</Insignia>

        {p.estado === 'Por iniciar' ? (
          <Boton variante="acento" tamano="sm" icono={Play} onClick={onIniciar}>Iniciar</Boton>
        ) : p.estado === 'En curso' ? (
          <Boton variante="secundario" tamano="sm" icono={Eye} onClick={onContinuar}>Continuar</Boton>
        ) : (
          <Boton variante="secundario" tamano="sm">Ver</Boton>
        )}
        <ChevronRight size={16} className="text-slate-400 hidden sm:block" />
      </div>
    </div>
  )
}

function generarPaginas(actual, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  if (actual <= 3) return [1, 2, 3, 4, '…', total]
  if (actual >= total - 2) return [1, '…', total - 3, total - 2, total - 1, total]
  return [1, '…', actual - 1, actual, actual + 1, '…', total]
}
