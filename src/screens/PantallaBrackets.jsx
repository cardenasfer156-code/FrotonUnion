import { useState, useMemo } from 'react'
import { ChevronRight, HelpCircle, Search, Check, Trophy, Zap, Play } from 'lucide-react'
import { MarcoTablet } from '../components/layout/Frames'
import BarraLateralAdmin from '../components/layout/AdminSidebar'
import Avatar from '../components/ui/Avatar'
import Boton from '../components/ui/Button'
import { Insignia } from '../components/ui/index'
import { Modal } from '../components/ui/Modal'
import { usarTienda } from '../store/AppStore'

export default function PantallaBrackets() {
  const { estado, despachar } = usarTienda()
  const [presentes, setPresentes] = useState(() => {
    return new Set(
      estado.socios
        .filter(s => s.estado === 'Activo')
        .sort((a, b) => (b.puntos || 0) - (a.puntos || 0))
        .slice(0, 8)
        .map(s => s.id)
    )
  })
  const [busqueda, setBusqueda] = useState('')
  const [modalConfirmar, setModalConfirmar] = useState(false)
  const [modalGenerado, setModalGenerado] = useState(false)
  const [generando, setGenerando] = useState(false)

  const activos = useMemo(
    () => estado.socios
      .filter(s => s.estado === 'Activo')
      .filter(s => !busqueda || s.nombre.toLowerCase().includes(busqueda.toLowerCase())),
    [estado.socios, busqueda]
  )

  const seleccionados = estado.socios
    .filter(s => presentes.has(s.id))
    .sort((a, b) => (b.puntos || 0) - (a.puntos || 0))

  const bracketActivo = estado.brackets.find(b => b.estado === 'En curso')

  const alternar = (id) => {
    const nuevo = new Set(presentes)
    if (nuevo.has(id)) nuevo.delete(id)
    else nuevo.add(id)
    setPresentes(nuevo)
  }

  const cantidadValida = [4, 8, 16].includes(seleccionados.length)

  const confirmarGeneracion = async () => {
    setGenerando(true)
    await despachar({ tipo: 'CREAR_BRACKET', jugadoresIds: seleccionados.map(s => s.id) })
    setGenerando(false)
    setModalConfirmar(false)
    setModalGenerado(true)
  }

  const pareja = (i) => ({ arriba: seleccionados[i * 2], abajo: seleccionados[i * 2 + 1] })
  const cantidadParejas = Math.floor(seleccionados.length / 2)

  return (
    <MarcoTablet>
      <BarraLateralAdmin />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4 lg:py-6 space-y-4 pl-16 lg:pl-8">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">Brackets</span>
            <ChevronRight size={12} className="text-slate-300" />
            <span className="text-slate-600 font-medium">Campeonato relámpago</span>
          </div>

          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lifted">
                <Zap size={20} className="text-white" strokeWidth={2.4} />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900">Campeonato relámpago</h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Marca los socios presentes y genera automáticamente los partidos.
                </p>
              </div>
            </div>
            <Boton variante="secundario" tamano="md" icono={HelpCircle}>¿Cómo funciona?</Boton>
          </div>

          {bracketActivo && (
            <div className="bg-accent-50 border border-accent-200 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent-600 flex items-center justify-center shrink-0">
                <Trophy size={14} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-accent-800">Bracket activo</p>
                <p className="text-xs text-accent-700">
                  Ronda actual: {bracketActivo.rondaActual} · Los partidos aparecen en el panel principal
                </p>
              </div>
              <Boton
                variante="acento"
                tamano="sm"
                icono={Play}
                onClick={() => despachar({ tipo: 'NAVEGAR', pantalla: 'admin' })}
              >
                Ir al panel
              </Boton>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-soft p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">Socios presentes</h2>
                <Insignia tono={cantidadValida ? 'acento' : 'neutro'}>
                  {seleccionados.length} / 8
                </Insignia>
              </div>

              <div className="flex items-center gap-2 h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 mb-3">
                <Search size={14} className="text-slate-400" />
                <input
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  placeholder="Buscar socio…"
                  className="flex-1 bg-transparent outline-none text-xs placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] text-slate-400 font-medium">Selecciona quiénes están</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPresentes(new Set(estado.socios.filter(s => s.estado === 'Activo').slice(0, 8).map(s => s.id)))}
                    className="text-[11px] font-semibold text-brand-600"
                  >
                    Top 8
                  </button>
                  <button
                    onClick={() => setPresentes(new Set())}
                    className="text-[11px] font-semibold text-slate-500"
                  >
                    Limpiar
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 max-h-[520px] overflow-y-auto">
                {activos.map(s => {
                  const marcado = presentes.has(s.id)
                  return (
                    <button
                      key={s.id}
                      onClick={() => alternar(s.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
                        marcado ? 'bg-accent-50 border-accent-600' : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center border-2 shrink-0 ${
                        marcado ? 'bg-accent-600 border-accent-600' : 'border-slate-300 bg-white'
                      }`}>
                        {marcado && <Check size={14} className="text-white" strokeWidth={3} />}
                      </div>
                      <Avatar iniciales={s.ini} fondo={s.colorAvatar} tamano="xs" />
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{s.nombre}</p>
                        <p className="text-[10px] text-slate-400">{s.puntos} pts · {s.categoria}</p>
                      </div>
                      {s.ranking > 0 && <span className="text-xs font-extrabold text-brand-600">#{s.ranking}</span>}
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4 lg:p-5 overflow-x-auto">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Vista previa del bracket</h2>
                  <Insignia tono="acentoSuave" punto>ACTUALIZADO</Insignia>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">Formato: eliminación directa</p>
              </div>
              <hr className="border-slate-200 mb-6" />

              {seleccionados.length < 4 ? (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center mb-3">
                    <Trophy size={28} className="text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">Selecciona al menos 4 socios</p>
                  <p className="text-xs text-slate-500 mt-1">Se recomienda 8 para un bracket completo</p>
                </div>
              ) : (
                <div className="grid grid-cols-[1fr_1fr_auto] gap-8 items-center min-w-[560px]">
                  <div>
                    <p className="text-[10px] font-extrabold text-slate-400 tracking-wider text-center mb-3">
                      {cantidadParejas === 4 ? 'CUARTOS' : cantidadParejas === 2 ? 'SEMIS' : 'PARTIDOS'}
                    </p>
                    <div className="space-y-3">
                      {Array.from({ length: cantidadParejas }).map((_, i) => {
                        const { arriba, abajo } = pareja(i)
                        return <CajaPartido key={i} arriba={arriba} abajo={abajo} />
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold text-slate-400 tracking-wider text-center mb-3">SEMIFINALES</p>
                    <div className="space-y-24 pt-6">
                      {cantidadParejas === 4 && (
                        <>
                          <CajaPartido arriba={{ ini: '?', nombre: 'Ganador P1' }} abajo={{ ini: '?', nombre: 'Ganador P2' }} porDefinir />
                          <CajaPartido arriba={{ ini: '?', nombre: 'Ganador P3' }} abajo={{ ini: '?', nombre: 'Ganador P4' }} porDefinir />
                        </>
                      )}
                      {cantidadParejas === 2 && (
                        <div className="pt-8">
                          <CajaPartido arriba={{ ini: '?', nombre: 'Ganador P1' }} abajo={{ ini: '?', nombre: 'Ganador P2' }} porDefinir />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-400 tracking-wider text-center mb-3">FINAL</p>
                      <CajaPartido arriba={{ ini: '?', nombre: 'Finalista A' }} abajo={{ ini: '?', nombre: 'Finalista B' }} porDefinir />
                    </div>
                    <div className="w-12 h-12 rounded-full bg-gradient-podio flex items-center justify-center shadow-lifted">
                      <Trophy size={22} className="text-amber-900" />
                    </div>
                  </div>
                </div>
              )}

              <hr className="border-slate-200 mt-6 mb-4" />
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Vista previa autogenerada</p>
                  <p className="text-[11px] text-slate-400">
                    {cantidadValida
                      ? `Al confirmar se crearán ${cantidadParejas} partidos automáticamente`
                      : 'Se requieren 4 u 8 jugadores para generar el bracket'}
                  </p>
                </div>
                <Boton
                  variante="primario"
                  tamano="lg"
                  icono={Zap}
                  onClick={() => setModalConfirmar(true)}
                  disabled={!cantidadValida || generando}
                >
                  Confirmar y generar partidos
                </Boton>
              </div>
            </section>
          </div>
        </div>
      </div>

      <Modal open={modalConfirmar} onClose={() => setModalConfirmar(false)} title="Confirmar bracket" size="sm">
        <p className="text-sm text-slate-700">
          Se crearán <span className="font-bold">{cantidadParejas} partidos</span> automáticamente en la jornada actual.
          Podrás iniciarlos desde el panel principal.
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Los emparejamientos se generan según el ranking de los jugadores.
        </p>
        <div className="flex gap-3 justify-end mt-5">
          <button onClick={() => setModalConfirmar(false)} className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Cancelar
          </button>
          <button
            onClick={confirmarGeneracion}
            disabled={generando}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-brand text-white disabled:opacity-50"
          >
            {generando ? 'Generando…' : 'Sí, generar'}
          </button>
        </div>
      </Modal>

      <Modal open={modalGenerado} onClose={() => { setModalGenerado(false); despachar({ tipo: 'NAVEGAR', pantalla: 'admin' }) }} title="Bracket generado" size="sm">
        <div className="text-center py-4">
          <div className="w-16 h-16 rounded-full bg-gradient-accent flex items-center justify-center mx-auto shadow-lifted">
            <Check size={32} className="text-white" strokeWidth={3} />
          </div>
          <p className="text-lg font-extrabold text-slate-900 mt-4">¡Listo!</p>
          <p className="text-sm text-slate-600 mt-1">
            Se generaron {cantidadParejas} partidos con {seleccionados.length} jugadores.
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Encontrarás los partidos en el panel principal, listos para iniciarse.
          </p>
          <button
            onClick={() => { setModalGenerado(false); despachar({ tipo: 'NAVEGAR', pantalla: 'admin' }) }}
            className="mt-5 w-full py-3 rounded-xl bg-gradient-brand text-white font-bold text-sm"
          >
            Ver partidos en el panel
          </button>
        </div>
      </Modal>
    </MarcoTablet>
  )
}

function CajaPartido({ arriba, abajo, porDefinir }) {
  return (
    <div className={`rounded-xl border p-2.5 space-y-2 ${porDefinir ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center gap-2">
        <Avatar iniciales={arriba?.ini || '?'} fondo={arriba?.colorAvatar || 'bg-slate-300'} tamano="xs" />
        <p className="text-[11px] font-semibold text-slate-800 truncate">{arriba?.nombre || 'Sin asignar'}</p>
      </div>
      <hr className="border-slate-200" />
      <div className="flex items-center gap-2">
        <Avatar iniciales={abajo?.ini || '—'} fondo={abajo?.colorAvatar || 'bg-slate-200'} tamano="xs" />
        <p className="text-[11px] font-semibold text-slate-800 truncate">{abajo?.nombre || 'Bye'}</p>
      </div>
    </div>
  )
}
