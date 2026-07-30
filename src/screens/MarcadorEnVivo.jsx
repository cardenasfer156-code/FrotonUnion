import { useEffect, useState } from 'react'
import {
  Clock, Pause, Play as PlayIcon, Undo2, Settings, X,
  Plus, Check, Trophy,
} from 'lucide-react'
import clsx from 'clsx'
import Avatar from '../components/ui/Avatar'
import { Modal } from '../components/ui/Modal'
import { usarTienda } from '../store/AppStore'

export default function MarcadorEnVivo() {
  const { estado, despachar } = usarTienda()
  const partido = estado.partidos.find(p => p.id === estado.partidoSeleccionado)
  const jugadorA = estado.socios.find(s => s.id === partido?.jugadorA_id)
  const jugadorB = estado.socios.find(s => s.id === partido?.jugadorB_id)

  const [transcurrido, setTranscurrido] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [confirmarSalida, setConfirmarSalida] = useState(false)
  const [mostrarFin, setMostrarFin] = useState(false)

  useEffect(() => {
    if (!partido?.inicioTimer || pausado) return
    const tick = () => setTranscurrido(Math.floor((Date.now() - partido.inicioTimer) / 1000))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [partido?.inicioTimer, pausado])

  useEffect(() => {
    if (partido?.estado === 'Finalizado' && !mostrarFin) setMostrarFin(true)
  }, [partido?.estado, mostrarFin])

  if (!partido || !jugadorA || !jugadorB) {
    return <div className="p-8">Cargando marcador…</div>
  }

  const historial = estado.historialPuntos[partido.id] || []
  const hh = String(Math.floor(transcurrido / 3600)).padStart(2, '0')
  const mm = String(Math.floor((transcurrido % 3600) / 60)).padStart(2, '0')
  const ss = String(transcurrido % 60).padStart(2, '0')

  const sumarPunto = (lado) => {
    if (partido.estado === 'Finalizado') return
    despachar({ tipo: 'SUMAR_PUNTO', partidoId: partido.id, lado })
  }

  const deshacerPunto = () => despachar({ tipo: 'DESHACER_PUNTO', partidoId: partido.id })
  const salirAlPanel = () => despachar({ tipo: 'NAVEGAR', pantalla: 'admin' })

  const ganador = partido.ganador === jugadorA.id ? jugadorA : partido.ganador === jugadorB.id ? jugadorB : null

  return (
    <div className="w-full h-screen bg-gradient-dark flex flex-col overflow-hidden select-none">
      <header className="flex items-center justify-between px-4 lg:px-6 py-3 lg:py-4 shrink-0 gap-2 flex-wrap">
        <div className="min-w-0">
          <p className="text-xs lg:text-sm font-medium text-slate-400 truncate">{jugadorA.nombre.split(' ')[1]}</p>
          <p className="text-xs lg:text-sm font-medium text-slate-400 truncate">vs {jugadorB.nombre.split(' ')[1]}</p>
          <p className="text-[10px] text-slate-600 mt-0.5 truncate">Cancha 1 · {partido.categoria} · Mejor de 3 a 21</p>
        </div>

        <div className="flex items-center gap-2 lg:gap-3">
          <button
            onClick={deshacerPunto}
            disabled={historial.length === 0}
            className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-slate-700 disabled:opacity-30"
          >
            <Undo2 size={16} className="text-slate-400" />
          </button>

          <div className="bg-slate-800 rounded-2xl px-3 lg:px-6 py-2 lg:py-3 flex items-center gap-2 lg:gap-3">
            <Clock size={16} className={pausado ? 'text-slate-500' : 'text-warn-400'} />
            <div>
              <p className={clsx(
                'text-lg lg:text-2xl font-extrabold tracking-wider',
                pausado ? 'text-slate-500' : 'text-warn-400'
              )}>
                {hh}:{mm}:{ss}
              </p>
              <p className="text-[9px] font-bold text-slate-500 text-center tracking-widest hidden lg:block">
                {pausado ? 'PAUSADO' : 'TIEMPO'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setPausado(!pausado)}
            className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-slate-700"
          >
            {pausado ? <PlayIcon size={16} className="text-warn-400" /> : <Pause size={16} className="text-warn-400" />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-slate-700 hidden sm:flex">
            <Settings size={16} className="text-slate-400" />
          </button>
          <button
            onClick={() => setConfirmarSalida(true)}
            className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-red-950 flex items-center justify-center hover:bg-red-900"
          >
            <X size={16} className="text-red-300" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex gap-2 lg:gap-3 px-3 lg:px-5 min-h-0">
        <ZonaJugador
          jugador={jugadorA}
          puntos={partido.actualA}
          sets={partido.setsA}
          fondo="bg-gradient-player-l"
          colorTexto="text-brand-200"
          colorNombre="text-brand-600"
          onTocar={() => sumarPunto('A')}
          ultimoPunto={historial.length > 0 && historial[historial.length - 1].lado === 'A' ? Math.floor((Date.now() - historial[historial.length - 1].ts) / 1000) : null}
        />
        <ZonaJugador
          jugador={jugadorB}
          puntos={partido.actualB}
          sets={partido.setsB}
          fondo="bg-gradient-player-r"
          colorTexto="text-violet-200"
          colorNombre="text-violet-600"
          onTocar={() => sumarPunto('B')}
          sirviendo
          ultimoPunto={historial.length > 0 && historial[historial.length - 1].lado === 'B' ? Math.floor((Date.now() - historial[historial.length - 1].ts) / 1000) : null}
        />
      </div>

      <div className="mx-3 lg:mx-5 my-3 lg:my-4 bg-slate-800 rounded-2xl px-4 lg:px-6 py-3 flex items-center justify-between shrink-0 gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-slate-500 tracking-widest mb-2">
            HISTORIAL DEL SET · {historial.length} puntos
          </p>
          <div className="flex items-center gap-1 flex-wrap">
            {historial.slice(-24).map((h, i) => (
              <div
                key={i}
                className={clsx(
                  'w-5 h-5 lg:w-6 lg:h-6 rounded-full flex items-center justify-center text-[9px] lg:text-[10px] font-bold text-white',
                  h.lado === 'A' ? 'bg-brand-600' : 'bg-violet-600'
                )}
              >
                {h.lado}
              </div>
            ))}
            {historial.length === 0 && <p className="text-[11px] text-slate-500">Aún no hay puntos registrados</p>}
          </div>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-500">Sets</p>
          <p className="text-lg font-extrabold text-white">{partido.setsA} - {partido.setsB}</p>
        </div>
      </div>

      <Modal
        open={confirmarSalida}
        onClose={() => setConfirmarSalida(false)}
        title="¿Salir del marcador?"
        subtitle="El partido está en curso. Se guardará su estado actual."
      >
        <div className="flex gap-3 justify-end">
          <button onClick={() => setConfirmarSalida(false)} className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Seguir jugando
          </button>
          <button onClick={salirAlPanel} className="px-4 py-2 rounded-lg text-sm font-semibold bg-danger-600 text-white hover:bg-danger-700">
            Sí, salir
          </button>
        </div>
      </Modal>

      <Modal
        open={mostrarFin}
        onClose={() => { setMostrarFin(false); salirAlPanel() }}
        title="¡Partido finalizado!"
        size="sm"
      >
        <div className="text-center py-4">
          <div className="w-20 h-20 rounded-full bg-gradient-podio flex items-center justify-center mx-auto shadow-lifted">
            <Trophy size={40} className="text-amber-900" />
          </div>
          {ganador && (
            <>
              <p className="text-sm text-slate-500 mt-4">Ganador</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">{ganador.nombre}</p>
              <p className="text-xs text-slate-600 mt-1">Ranking #{ganador.ranking} · {ganador.categoria}</p>
            </>
          )}
          <div className="mt-4 bg-slate-50 rounded-xl p-3">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider">RESULTADO FINAL</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{partido.setsA} - {partido.setsB}</p>
            <p className="text-[11px] text-slate-500">sets ganados</p>
          </div>
          <button
            onClick={() => { setMostrarFin(false); salirAlPanel() }}
            className="mt-5 w-full py-3 rounded-xl bg-gradient-brand text-white font-bold text-sm"
          >
            Volver al panel
          </button>
        </div>
      </Modal>
    </div>
  )
}

function ZonaJugador({ jugador, puntos, sets, fondo, colorTexto, colorNombre, onTocar, sirviendo, ultimoPunto }) {
  return (
    <button
      onClick={onTocar}
      className={clsx(
        fondo,
        'flex-1 rounded-2xl lg:rounded-3xl shadow-floating flex flex-col items-center justify-between py-4 lg:py-6 active:scale-[0.98] transition-transform relative overflow-hidden'
      )}
    >
      <div className="text-center">
        <p className={clsx('text-[9px] lg:text-[10px] font-bold tracking-widest flex items-center gap-1 justify-center', colorTexto)}>
          <Plus size={12} /> TOCA PARA SUMAR
        </p>
        <Avatar iniciales={jugador.ini} fondo="bg-white" texto={colorNombre} tamano="lg" className="mx-auto mt-2 lg:mt-3" />
        <p className="text-base lg:text-xl font-extrabold text-white mt-2 truncate max-w-full px-2">{jugador.nombre}</p>
        <p className={clsx('text-xs mt-1', colorTexto)}>Ranking #{jugador.ranking}</p>
      </div>

      <p className="text-[120px] lg:text-[220px] font-black text-white leading-none">{puntos}</p>

      <div className="text-center">
        <div className="flex items-center justify-center gap-1.5 lg:gap-2">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className={clsx(
                'w-5 h-5 lg:w-6 lg:h-6 rounded-full flex items-center justify-center',
                i < sets ? 'bg-white' : 'bg-white/25'
              )}
            >
              {i < sets && <Check size={12} className={colorNombre} strokeWidth={3} />}
            </div>
          ))}
        </div>
        <p className={clsx('text-xs font-bold tracking-wider mt-2', colorTexto)}>SETS  {sets}</p>
        {sirviendo && (
          <div className="mt-2 lg:mt-3 inline-flex items-center gap-1.5 bg-warn-400 rounded-full px-3 py-1">
            <PlayIcon size={10} className="text-amber-900 fill-amber-900" />
            <p className="text-[11px] font-extrabold text-amber-900">SIRVE</p>
          </div>
        )}
        {ultimoPunto !== null && ultimoPunto < 30 && (
          <p className="text-xs text-white font-semibold mt-2 lg:mt-3">
            ▲ +1 punto hace {ultimoPunto}s
          </p>
        )}
      </div>
    </button>
  )
}
