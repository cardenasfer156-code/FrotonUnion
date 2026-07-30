import { useState, useMemo, useEffect } from 'react'
import {
  Search, Filter, ChevronDown, ChevronRight, ChevronLeft, List, Calendar, MapPin, Trophy,
} from 'lucide-react'
import clsx from 'clsx'
import { MarcoTelefono } from '../components/layout/Frames'
import NavegacionInferior from '../components/layout/BottomNav'
import Avatar from '../components/ui/Avatar'
import { Etiqueta, Insignia } from '../components/ui/index'
import { usarTienda } from '../store/AppStore'

const tonoEstado = {
  Finalizado:    'acento',
  'En curso':    'alerta',
  'Por iniciar': 'marca',
}

const POR_PAGINA = 4

export default function PantallaFixture() {
  const { estado } = usarTienda()
  const [filtroCategoria, setFiltroCategoria] = useState('todas')
  const [pestaña, setPestaña] = useState('proximos')
  const [pagina, setPagina] = useState(1)
  const [buscadorAbierto, setBuscadorAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')

  const usr = estado.usuarioActual
  const idSocio = estado.socios.find(s => s.usuario === usr?.usuario)?.id

  const partidosFiltrados = useMemo(() => {
    return estado.partidos.filter(p => {
      if (pestaña === 'proximos' && p.estado === 'Finalizado') return false
      if (pestaña === 'finalizados' && p.estado !== 'Finalizado') return false
      if (filtroCategoria !== 'todas' && p.categoria !== filtroCategoria) return false
      if (busqueda) {
        const q = busqueda.toLowerCase()
        const a = estado.socios.find(s => s.id === p.jugadorA_id)
        const b = estado.socios.find(s => s.id === p.jugadorB_id)
        return a?.nombre.toLowerCase().includes(q) || b?.nombre.toLowerCase().includes(q)
      }
      return true
    })
  }, [estado.partidos, estado.socios, pestaña, filtroCategoria, busqueda])

  const totalPaginas = Math.max(1, Math.ceil(partidosFiltrados.length / POR_PAGINA))

  useEffect(() => { if (pagina > totalPaginas) setPagina(1) }, [totalPaginas, pagina])
  useEffect(() => { setPagina(1) }, [pestaña, filtroCategoria, busqueda])

  const inicio = (pagina - 1) * POR_PAGINA
  const partidosVisibles = partidosFiltrados.slice(inicio, inicio + POR_PAGINA)

  const partidosPorJugar = estado.partidos.filter(p => p.estado !== 'Finalizado').length
  const partidosFinalizados = estado.partidos.filter(p => p.estado === 'Finalizado').length

  return (
    <MarcoTelefono>
      <div className="px-5 pt-5 pb-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Fixture</h1>
            <p className="text-xs text-slate-600 mt-0.5">Torneo interno Club Unión 2026</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setBuscadorAbierto(!buscadorAbierto)}
              className={clsx(
                'w-9 h-9 rounded-xl border flex items-center justify-center transition-colors',
                buscadorAbierto ? 'bg-brand-600 border-brand-600' : 'bg-white border-slate-200'
              )}
            >
              <Search size={16} className={buscadorAbierto ? 'text-white' : 'text-slate-700'} />
            </button>
            <button className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center">
              <Filter size={14} className="text-slate-700" />
            </button>
          </div>
        </div>

        {buscadorAbierto && (
          <div className="flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200">
            <Search size={14} className="text-slate-400" />
            <input
              autoFocus
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar jugador…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
            />
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 p-1 grid grid-cols-2 gap-1">
          <button
            onClick={() => setPestaña('proximos')}
            className={clsx(
              'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-colors',
              pestaña === 'proximos' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-600 font-medium'
            )}
          >
            Por jugar
            <span className={clsx(
              'text-[9px] font-bold px-1.5 rounded-full min-w-[16px]',
              pestaña === 'proximos' ? 'bg-white/25' : 'bg-slate-200'
            )}>{partidosPorJugar}</span>
          </button>
          <button
            onClick={() => setPestaña('finalizados')}
            className={clsx(
              'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-colors',
              pestaña === 'finalizados' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-600 font-medium'
            )}
          >
            Finalizados
            <span className={clsx(
              'text-[9px] font-bold px-1.5 rounded-full min-w-[16px]',
              pestaña === 'finalizados' ? 'bg-white/25' : 'bg-slate-200'
            )}>{partidosFinalizados}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <Etiqueta activo={filtroCategoria === 'todas'}    onClick={() => setFiltroCategoria('todas')}>Todos</Etiqueta>
          <Etiqueta activo={filtroCategoria === 'Cat. A'}   onClick={() => setFiltroCategoria('Cat. A')}>Cat. A</Etiqueta>
          <Etiqueta activo={filtroCategoria === 'Cat. B'}   onClick={() => setFiltroCategoria('Cat. B')}>Cat. B</Etiqueta>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="bg-slate-50 px-4 py-3 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-slate-900">Jornada 12</p>
                <Insignia tono="alerta" tamano="sm">HOY</Insignia>
              </div>
              <p className="text-[10px] text-slate-500">Sábado 25 de julio</p>
            </div>
            <p className="text-[11px] font-semibold text-slate-500">{partidosFiltrados.length} partidos</p>
          </div>

          <div className="p-3 space-y-2">
            {partidosVisibles.length === 0 ? (
              <div className="py-10 text-center">
                <div className="w-14 h-14 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-2">
                  <Calendar size={24} className="text-slate-400" />
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  {busqueda ? `Sin coincidencias` : pestaña === 'proximos' ? 'No hay partidos por jugar' : 'No hay partidos finalizados'}
                </p>
              </div>
            ) : (
              partidosVisibles.map(p => {
                const a = estado.socios.find(s => s.id === p.jugadorA_id)
                const b = estado.socios.find(s => s.id === p.jugadorB_id)
                const soyYo = p.jugadorA_id === idSocio || p.jugadorB_id === idSocio
                return (
                  <FilaPartidoJugador
                    key={p.id}
                    partido={p}
                    jugadorA={a}
                    jugadorB={b}
                    soyYo={soyYo}
                  />
                )
              })
            )}
          </div>

          {totalPaginas > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
              <p className="text-[10px] text-slate-500 font-medium">
                <span className="font-bold text-slate-900">{pagina}</span> de <span className="font-bold text-slate-900">{totalPaginas}</span>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPagina(pagina - 1)}
                  disabled={pagina === 1}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>
                <p className="text-xs font-semibold text-slate-700 px-3">
                  Página {pagina}
                </p>
                <button
                  onClick={() => setPagina(pagina + 1)}
                  disabled={pagina === totalPaginas}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        <button className="w-full bg-white rounded-2xl border border-slate-200 shadow-soft p-3 flex items-center gap-2 hover:border-brand-300 transition-colors">
          <ChevronRight size={16} className="text-slate-500" />
          <div className="flex-1 text-left">
            <p className="text-sm font-bold text-slate-900">Ver Jornada 13</p>
            <p className="text-[10px] text-slate-400">Sábado 01 de agosto · Próximamente</p>
          </div>
          <p className="text-[11px] font-semibold text-slate-500">4 partidos</p>
        </button>
      </div>

      <NavegacionInferior />
    </MarcoTelefono>
  )
}

function FilaPartidoJugador({ partido: p, jugadorA: a, jugadorB: b, soyYo }) {
  return (
    <div
      className={clsx(
        'rounded-xl border p-3 flex items-center gap-3',
        soyYo ? 'bg-warn-50 border-warn-400' : 'bg-white border-slate-200 hover:border-slate-300 transition-colors'
      )}
    >
      <div className="text-center shrink-0">
        <p className={clsx('text-sm font-extrabold', soyYo ? 'text-warn-text' : 'text-brand-600')}>{p.hora}</p>
        <div className="flex items-center gap-0.5 mt-0.5 justify-center">
          <MapPin size={8} className="text-slate-400" />
          <p className="text-[9px] text-slate-400 font-medium">{p.cancha}</p>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <Avatar iniciales={a?.ini} fondo={a?.colorAvatar} tamano="xs" />
          <p className="text-xs font-semibold text-slate-900 truncate">{a?.nombre}</p>
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <Avatar iniciales={b?.ini} fondo={b?.colorAvatar} tamano="xs" />
          <p className="text-xs font-semibold text-slate-500 truncate">vs {b?.nombre}</p>
        </div>
        {p.ronda && (
          <div className="flex items-center gap-1 mt-1">
            <Trophy size={10} className="text-violet-500" />
            <p className="text-[9px] font-bold text-violet-600 uppercase">{p.ronda}</p>
          </div>
        )}
      </div>
      {soyYo ? (
        <div className="text-center shrink-0">
          <div className="w-9 h-6 rounded-full bg-warn-text flex items-center justify-center">
            <p className="text-[10px] font-extrabold text-white">TÚ</p>
          </div>
          <p className="text-[9px] font-semibold text-warn-text mt-1">{p.estado}</p>
        </div>
      ) : p.estado !== 'Por iniciar' ? (
        <div className="text-center shrink-0">
          <p className="text-sm font-extrabold text-slate-900">{p.setsA}-{p.setsB}</p>
          <Insignia tono={tonoEstado[p.estado]} tamano="sm">{p.estado}</Insignia>
        </div>
      ) : (
        <Insignia tono="neutro" tamano="sm">{p.estado}</Insignia>
      )}
    </div>
  )
}
