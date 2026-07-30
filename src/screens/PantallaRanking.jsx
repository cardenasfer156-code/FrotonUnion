import { useState } from 'react'
import {
  Info, Filter, TrendingUp, TrendingDown, Minus, Trophy,
} from 'lucide-react'
import clsx from 'clsx'
import { MarcoTelefono } from '../components/layout/Frames'
import NavegacionInferior from '../components/layout/BottomNav'
import Avatar from '../components/ui/Avatar'
import { Etiqueta, Insignia } from '../components/ui/index'
import { usarTienda } from '../store/AppStore'

const configTendencia = {
  sube:  { Icono: TrendingUp,   color: 'text-accent-600', fondo: 'bg-accent-50', formato: (d) => `+${d}` },
  baja:  { Icono: TrendingDown, color: 'text-danger-600', fondo: 'bg-danger-50', formato: (d) => `-${d}` },
  igual: { Icono: Minus,        color: 'text-slate-400',  fondo: 'bg-slate-100', formato: () => '=' },
}

const tendencias = {
  1: { tendencia: 'igual', delta: 0 },
  2: { tendencia: 'sube',  delta: 2 },
  3: { tendencia: 'sube',  delta: 1 },
  4: { tendencia: 'sube',  delta: 3 },
  5: { tendencia: 'sube',  delta: 1 },
  6: { tendencia: 'baja',  delta: 1 },
  7: { tendencia: 'igual', delta: 0 },
  8: { tendencia: 'baja',  delta: 2 },
  9: { tendencia: 'sube',  delta: 3 },
  10:{ tendencia: 'igual', delta: 0 },
  11:{ tendencia: 'sube',  delta: 1 },
  12:{ tendencia: 'baja',  delta: 1 },
}

export default function PantallaRanking() {
  const { estado } = usarTienda()
  const [tab, setTab] = useState('M')
  const [filtroCategoria, setFiltroCategoria] = useState('todas')

  const usr = estado.usuarioActual
  const idSocio = estado.socios.find(s => s.usuario === usr?.usuario)?.id

  let ordenados = estado.socios
    .filter(s => s.genero === tab)
    .filter(s => filtroCategoria === 'todas' ? true : s.categoria === filtroCategoria)
    .sort((a, b) => b.puntos - a.puntos)

  const podio = ordenados.slice(0, 3)
  const resto = ordenados.slice(3)

  return (
    <MarcoTelefono>
      <div className="px-5 pt-5 pb-4 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">Ranking</h1>
              <div className="bg-gradient-danger rounded-full px-2.5 h-6 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-live" />
                <p className="text-[10px] font-extrabold text-white tracking-wider">LIVE</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-1">Torneo interno · Actualizado al minuto</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center">
              <Info size={14} className="text-slate-700" />
            </button>
            <button className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center">
              <Filter size={14} className="text-slate-700" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-1 grid grid-cols-3 gap-1">
          {[
            { id: 'M', etiqueta: 'Masculina' },
            { id: 'F', etiqueta: 'Femenina' },
            { id: 'D', etiqueta: 'Dobles' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-2 text-xs rounded-lg transition-colors ${
                tab === t.id ? 'bg-brand-600 text-white font-semibold' : 'text-slate-600 font-medium'
              }`}
            >
              {t.etiqueta}
            </button>
          ))}
        </div>

        {tab === 'D' ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <Trophy size={32} className="text-slate-300 mx-auto" />
            <p className="text-sm text-slate-500 mt-3">Ranking de dobles</p>
            <p className="text-xs text-slate-400 mt-1">Aún no hay parejas registradas para esta temporada</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Etiqueta activo={filtroCategoria === 'todas'}   onClick={() => setFiltroCategoria('todas')}>Todas</Etiqueta>
              <Etiqueta activo={filtroCategoria === 'Cat. A'}  onClick={() => setFiltroCategoria('Cat. A')}>Cat. A</Etiqueta>
              <Etiqueta activo={filtroCategoria === 'Cat. B'}  onClick={() => setFiltroCategoria('Cat. B')}>Cat. B</Etiqueta>
            </div>

            {podio.length < 3 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <p className="text-sm text-slate-500">Aún no hay suficientes jugadores en esta categoría.</p>
              </div>
            ) : (
              <div className="relative bg-amber-50 border border-warn-400/30 rounded-2xl p-4">
                <Trophy size={20} className="text-warn-400 mx-auto" />
                <div className="grid grid-cols-3 items-end gap-3 mt-3">
                  <div className="text-center">
                    <Avatar iniciales={podio[1].ini} fondo={podio[1].colorAvatar} tamano="lg" className="mx-auto" />
                    <p className="text-[11px] font-bold text-slate-800 mt-2 truncate">{podio[1].nombre}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-200 text-slate-600">2°</span>
                    <p className="text-[10px] text-slate-500 mt-1">{podio[1].puntos} pts</p>
                  </div>
                  <div className="text-center -mt-4">
                    <div className="w-4 h-4 rounded-full bg-warn-400 mx-auto flex items-center justify-center">
                      <Trophy size={10} className="text-amber-900" />
                    </div>
                    <Avatar
                      iniciales={podio[0].ini}
                      fondo={podio[0].colorAvatar}
                      texto="text-amber-900"
                      tamano="xl"
                      anillo="ring-warn-400"
                      className="mx-auto mt-2"
                    />
                    <p className="text-xs font-extrabold text-slate-900 mt-2 truncate">{podio[0].nombre}</p>
                    <span className="inline-block mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold bg-warn-400 text-white">1°</span>
                    <p className="text-[10px] text-slate-500 mt-1">{podio[0].puntos} pts</p>
                  </div>
                  <div className="text-center">
                    <Avatar iniciales={podio[2].ini} fondo={podio[2].colorAvatar} tamano="lg" className="mx-auto" />
                    <p className="text-[11px] font-bold text-slate-800 mt-2 truncate">{podio[2].nombre}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-900">3°</span>
                    <p className="text-[10px] text-slate-500 mt-1">{podio[2].puntos} pts</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-3 items-end h-3">
                  <div className="h-2.5 bg-slate-300 rounded-t"></div>
                  <div className="h-3 bg-warn-400 rounded-t"></div>
                  <div className="h-2 bg-amber-500 rounded-t"></div>
                </div>
              </div>
            )}

            {resto.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-slate-900">Posiciones 4 en adelante</p>
                  <p className="text-[10px] text-slate-400">Actualizado hace unos segundos</p>
                </div>

                <div className="space-y-2">
                  {resto.map((r, idx) => {
                    const t = tendencias[r.id] || { tendencia: 'igual', delta: 0 }
                    const conf = configTendencia[t.tendencia]
                    const IconoTend = conf.Icono
                    const pos = idx + 4
                    const soyYo = r.id === idSocio
                    return (
                      <div
                        key={r.id}
                        className={clsx(
                          'flex items-center gap-3 rounded-xl border shadow-soft px-3 py-2.5',
                          soyYo ? 'bg-warn-50 border-warn-400' : 'bg-white border-slate-200'
                        )}
                      >
                        <p className={`w-8 text-center text-sm font-extrabold ${soyYo ? 'text-warn-text' : 'text-brand-600'}`}>
                          #{pos}
                        </p>
                        <Avatar iniciales={r.ini} fondo={r.colorAvatar} tamano="sm" />
                        <div className="flex-1 flex items-center gap-2 min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{r.nombre}</p>
                          {soyYo && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-warn-text text-white">TÚ</span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-extrabold text-slate-900">{r.puntos}</p>
                          <p className="text-[9px] text-slate-400 font-medium">pts</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-7 h-7 rounded-full ${conf.fondo} flex items-center justify-center`}>
                            <IconoTend size={13} className={conf.color} strokeWidth={2.4} />
                          </div>
                          <p className={`text-[9px] font-extrabold ${conf.color} mt-0.5`}>{conf.formato(t.delta)}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <NavegacionInferior />
    </MarcoTelefono>
  )
}
