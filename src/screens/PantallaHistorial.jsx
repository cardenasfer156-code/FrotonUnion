import { TrendingUp, TrendingDown } from 'lucide-react'
import clsx from 'clsx'
import { MarcoTelefono } from '../components/layout/Frames'
import NavegacionInferior from '../components/layout/BottomNav'
import Avatar from '../components/ui/Avatar'
import { usarTienda } from '../store/AppStore'

export default function PantallaHistorial() {
  const { estado } = usarTienda()
  const hist = estado.historialJugador
  const ganados = hist.filter(h => h.ganado).length
  const perdidos = hist.length - ganados
  const porcentaje = hist.length === 0 ? 0 : Math.round((ganados / hist.length) * 100)

  return (
    <MarcoTelefono>
      <div className="px-5 pt-5 pb-4 space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Historial</h1>
          <p className="text-xs text-slate-600 mt-0.5">Tus últimos partidos jugados</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <CajaEstadistica etiqueta="Jugados" valor={hist.length} color="text-slate-900" fondo="bg-slate-50" />
          <CajaEstadistica etiqueta="Ganados" valor={ganados} color="text-accent-600" fondo="bg-accent-50" />
          <CajaEstadistica etiqueta="% victoria" valor={`${porcentaje}%`} color="text-brand-600" fondo="bg-brand-100" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-slate-600">Rendimiento reciente</p>
            <p className="text-xs font-bold text-accent-600">{ganados}V - {perdidos}D</p>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
            <div className="bg-gradient-accent" style={{ width: `${porcentaje}%` }} />
            <div className="bg-danger-500" style={{ width: `${100 - porcentaje}%` }} />
          </div>
        </div>

        {hist.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-8 text-center">
            <TrendingUp size={28} className="text-slate-300 mx-auto" />
            <p className="text-sm text-slate-500 mt-3">Aún no jugaste ningún partido.</p>
            <p className="text-xs text-slate-400 mt-1">Tu historial aparecerá aquí después de tu primera jornada.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {hist.map(h => (
              <div key={h.id} className="bg-white rounded-2xl border border-slate-200 shadow-soft p-3 flex items-center gap-3">
                <div className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                  h.ganado ? 'bg-accent-50' : 'bg-danger-50'
                )}>
                  {h.ganado
                    ? <TrendingUp size={16} className="text-accent-600" strokeWidth={2.4} />
                    : <TrendingDown size={16} className="text-danger-600" strokeWidth={2.4} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Avatar iniciales={h.rivalIni} fondo={h.rivalColor} tamano="xs" />
                    <p className="text-xs font-semibold text-slate-900 truncate">vs {h.rival}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{h.sets}</p>
                </div>
                <div className="text-right">
                  <p className={clsx('text-base font-extrabold', h.ganado ? 'text-accent-600' : 'text-danger-600')}>
                    {h.marcador}
                  </p>
                  <p className="text-[10px] text-slate-400">{h.fecha}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <NavegacionInferior />
    </MarcoTelefono>
  )
}

function CajaEstadistica({ etiqueta, valor, color, fondo }) {
  return (
    <div className={clsx('rounded-xl p-3 text-center', fondo)}>
      <p className={clsx('text-xl font-extrabold', color)}>{valor}</p>
      <p className="text-[10px] text-slate-600 font-medium mt-0.5">{etiqueta}</p>
    </div>
  )
}
