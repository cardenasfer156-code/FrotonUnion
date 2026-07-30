import { useState, useMemo } from 'react'
import {
  ArrowLeft, ChevronRight, ChevronDown, Calendar, Clock, MapPin, Flag,
  Info, Search, Check, X, Star,
} from 'lucide-react'
import { MarcoTablet } from '../components/layout/Frames'
import BarraLateralAdmin from '../components/layout/AdminSidebar'
import Avatar from '../components/ui/Avatar'
import Boton from '../components/ui/Button'
import { usarTienda } from '../store/AppStore'

const canchas = [
  { id: 'C1', etiqueta: 'Cancha 1', sub: 'Techada' },
  { id: 'C2', etiqueta: 'Cancha 2', sub: 'Abierta' },
]

const categorias = [
  'Masculina · Nivel A',
  'Masculina · Nivel B',
  'Femenina · Nivel A',
  'Femenina · Nivel B',
  'Dobles Mixtos',
]

const formatos = [
  { id: '3-21', etiqueta: 'Mejor de 3 sets a 21 puntos', sub: 'Formato estándar del torneo interno' },
  { id: '5-21', etiqueta: 'Mejor de 5 sets a 21 puntos', sub: 'Solo para finales de campeonato' },
]

export default function CrearPartido() {
  const { estado, despachar } = usarTienda()
  const [form, setForm] = useState({
    fecha: '2026-07-25',
    hora: '13:00',
    cancha: 'C1',
    categoria: 'Masculina · Nivel A',
    formato: '3-21',
    notas: '',
    jugadorA_id: null,
    jugadorB_id: null,
  })
  const [busquedaA, setBusquedaA] = useState('')
  const [busquedaB, setBusquedaB] = useState('')

  const socios = estado.socios.filter(s => s.estado === 'Activo')
  const jugadorA = estado.socios.find(s => s.id === form.jugadorA_id)
  const jugadorB = estado.socios.find(s => s.id === form.jugadorB_id)

  const completados = [form.fecha, form.hora, form.cancha, form.categoria, form.formato, form.jugadorA_id, form.jugadorB_id].filter(Boolean).length
  const total = 7
  const puedeCrear = completados === total && form.jugadorA_id !== form.jugadorB_id

  const filtradosA = useMemo(
    () => socios.filter(s => s.id !== form.jugadorB_id && (!busquedaA || s.nombre.toLowerCase().includes(busquedaA.toLowerCase()))).slice(0, 12),
    [socios, busquedaA, form.jugadorB_id]
  )
  const filtradosB = useMemo(
    () => socios.filter(s => s.id !== form.jugadorA_id && (!busquedaB || s.nombre.toLowerCase().includes(busquedaB.toLowerCase()))).slice(0, 12),
    [socios, busquedaB, form.jugadorA_id]
  )

  const guardar = () => {
    if (!puedeCrear) return
    const nuevoPartido = {
      hora: form.hora,
      cancha: form.cancha,
      categoria: form.categoria.includes('Nivel A') ? 'Cat. A' : 'Cat. B',
      jugadorA_id: form.jugadorA_id,
      jugadorB_id: form.jugadorB_id,
    }
    despachar({ tipo: 'AGREGAR_PARTIDO', partido: nuevoPartido })
    despachar({ tipo: 'NAVEGAR', pantalla: 'admin' })
  }

  const cancelar = () => despachar({ tipo: 'NAVEGAR', pantalla: 'admin' })

  return (
    <MarcoTablet>
      <BarraLateralAdmin />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-4 lg:px-8 py-3 border-b border-slate-200 bg-white shrink-0 pl-16 lg:pl-8">
          <div className="flex items-center gap-4">
            <button onClick={cancelar} className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200">
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500">Jornada 12</span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="font-semibold text-slate-900">Nuevo partido</span>
              </div>
              <p className="text-[11px] text-slate-400">Sábado 25 de julio · Crear partido</p>
            </div>
          </div>
          <Boton variante="secundario" tamano="sm" onClick={cancelar}>Cancelar</Boton>
        </header>

        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4 lg:py-6">
          <div className="mb-6">
            <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900">Crear nuevo partido</h1>
            <p className="text-sm text-slate-600 mt-1">
              Completa los datos del partido y selecciona a los jugadores que se enfrentarán.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-soft p-5 lg:p-6 space-y-5 h-fit">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Datos del partido</h2>
                <span className="text-[10px] text-slate-400 font-medium">* campos obligatorios</span>
              </div>
              <hr className="border-slate-200" />

              <div className="grid grid-cols-2 gap-3">
                <Campo etiqueta="Fecha *" icono={Calendar}>
                  <input
                    type="date"
                    value={form.fecha}
                    onChange={e => setForm({ ...form, fecha: e.target.value })}
                    className="flex-1 bg-transparent outline-none text-sm font-medium text-slate-900"
                  />
                </Campo>
                <Campo etiqueta="Hora *" icono={Clock}>
                  <input
                    type="time"
                    value={form.hora}
                    onChange={e => setForm({ ...form, hora: e.target.value })}
                    className="flex-1 bg-transparent outline-none text-sm font-medium text-slate-900"
                  />
                </Campo>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-2">Cancha *</label>
                <div className="grid grid-cols-2 gap-2">
                  {canchas.map(c => {
                    const activa = form.cancha === c.id
                    return (
                      <button
                        key={c.id}
                        onClick={() => setForm({ ...form, cancha: c.id })}
                        className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                          activa ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <MapPin size={14} className={activa ? 'text-white' : 'text-slate-400'} />
                        <div className="text-left flex-1">
                          <p className="text-sm font-bold">{c.etiqueta}</p>
                          <p className={`text-[10px] ${activa ? 'text-brand-200' : 'text-slate-400'}`}>{c.sub}</p>
                        </div>
                        {activa && <Check size={16} strokeWidth={3} />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-2">Categoría *</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    <Flag size={16} className="text-brand-600" />
                  </div>
                  <select
                    value={form.categoria}
                    onChange={e => setForm({ ...form, categoria: e.target.value })}
                    className="w-full pl-11 pr-10 py-3 rounded-lg border border-slate-300 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 text-sm font-medium text-slate-900 appearance-none bg-white"
                  >
                    {categorias.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-2">Formato del partido *</label>
                <div className="space-y-2">
                  {formatos.map(f => {
                    const activo = form.formato === f.id
                    return (
                      <button
                        key={f.id}
                        onClick={() => setForm({ ...form, formato: f.id })}
                        className={`w-full flex items-start gap-3 px-4 py-3 rounded-lg border-2 transition-all text-left ${
                          activo ? 'bg-brand-50 border-brand-600' : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full mt-1 shrink-0 flex items-center justify-center border-2 ${
                          activo ? 'border-brand-600' : 'border-slate-300'
                        }`}>
                          {activo && <div className="w-2 h-2 rounded-full bg-brand-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900">{f.etiqueta}</p>
                          <p className="text-[11px] text-slate-500">{f.sub}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-600">Notas del partido</label>
                  <span className="text-[10px] text-slate-400 font-medium">Opcional</span>
                </div>
                <textarea
                  value={form.notas}
                  onChange={e => setForm({ ...form, notas: e.target.value })}
                  placeholder="Ej. Partido reprogramado del sábado anterior…"
                  rows={2}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 text-sm resize-none placeholder:text-slate-400"
                />
              </div>

              <div className="bg-brand-50 rounded-lg p-3 flex items-start gap-2">
                <Info size={14} className="text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Los jugadores serán notificados</p>
                  <p className="text-[11px] text-slate-600">por la app cuando confirmes la creación del partido.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <SelectorJugador
                tono="marca"
                letra="A"
                seleccionado={jugadorA}
                busqueda={busquedaA}
                setBusqueda={setBusquedaA}
                opciones={filtradosA}
                onSeleccionar={id => setForm({ ...form, jugadorA_id: id })}
                onQuitar={() => setForm({ ...form, jugadorA_id: null })}
              />

              <div className="flex items-center gap-3">
                <hr className="flex-1 border-slate-200" />
                <div className="w-11 h-11 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-soft">
                  <span className="text-sm font-black text-slate-900">VS</span>
                </div>
                <hr className="flex-1 border-slate-200" />
              </div>

              <SelectorJugador
                tono="violeta"
                letra="B"
                seleccionado={jugadorB}
                busqueda={busquedaB}
                setBusqueda={setBusquedaB}
                opciones={filtradosB}
                onSeleccionar={id => setForm({ ...form, jugadorB_id: id })}
                onQuitar={() => setForm({ ...form, jugadorB_id: null })}
              />

              <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4">
                <p className="text-[10px] font-extrabold text-slate-400 tracking-widest mb-3">
                  VISTA PREVIA DEL ENFRENTAMIENTO
                </p>
                {jugadorA && jugadorB ? (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900">
                      {new Date(form.fecha).toLocaleDateString('es-BO', { weekday: 'short', day: '2-digit', month: '2-digit' })} · {form.hora}
                    </p>
                    <p className="text-xs text-slate-600">
                      {canchas.find(c => c.id === form.cancha)?.etiqueta} · {form.categoria}
                    </p>
                    <p className="text-xs text-slate-600">
                      {formatos.find(f => f.id === form.formato)?.etiqueta}
                    </p>
                    <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-start gap-2">
                      <Info size={12} className="text-warn-500 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-slate-700 font-medium">
                        <span className="font-bold">Enfrentamiento:</span> {jugadorA.nombre} vs {jugadorB.nombre}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-3">
                    Selecciona ambos jugadores para ver la vista previa del enfrentamiento.
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>

        <footer className="border-t border-slate-200 bg-white shrink-0 px-4 lg:px-8 py-4 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className={`text-sm font-bold ${puedeCrear ? 'text-accent-600' : 'text-slate-600'}`}>
              Campos completados: {completados} de {total}
            </p>
            <p className="text-xs text-slate-400">
              {puedeCrear ? 'Todo listo para crear el partido.' :
               form.jugadorA_id && form.jugadorA_id === form.jugadorB_id ? 'Los jugadores A y B deben ser distintos.' :
               'Completa todos los campos obligatorios.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Boton variante="secundario" tamano="lg" onClick={cancelar}>Cancelar</Boton>
            <Boton variante="acento" tamano="lg" icono={Check} disabled={!puedeCrear} onClick={guardar}>
              Crear partido
            </Boton>
          </div>
        </footer>
      </div>
    </MarcoTablet>
  )
}

function Campo({ etiqueta, icono: Icono, children }) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-600 block mb-2">{etiqueta}</label>
      <div className="flex items-center gap-2 h-11 px-4 rounded-lg border border-slate-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
        {Icono && <Icono size={16} className="text-brand-600 shrink-0" />}
        {children}
      </div>
    </div>
  )
}

function SelectorJugador({ tono, letra, seleccionado, busqueda, setBusqueda, opciones, onSeleccionar, onQuitar }) {
  const clases = tono === 'marca'
    ? { etiqueta: 'text-brand-600', fondo: 'bg-brand-50', borde: 'border-brand-600' }
    : { etiqueta: 'text-violet-600', fondo: 'bg-violet-50', borde: 'border-violet-600' }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-4">
      <p className={`text-[10px] font-extrabold tracking-widest ${clases.etiqueta} mb-3`}>
        JUGADOR {letra} *
      </p>

      {seleccionado ? (
        <div className={`rounded-lg border-2 ${clases.borde} ${clases.fondo} p-3 flex items-center gap-3`}>
          <div className="relative">
            <Avatar iniciales={seleccionado.ini} fondo={seleccionado.colorAvatar} tamano="md" />
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent-600 flex items-center justify-center border-2 border-white">
              <Check size={10} className="text-white" strokeWidth={3.5} />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold text-slate-900 truncate">{seleccionado.nombre}</p>
              {seleccionado.destacado && <Star size={12} className="text-warn-400 fill-warn-400 shrink-0" />}
            </div>
            <p className="text-xs text-slate-600">
              Ranking #{seleccionado.ranking} · {seleccionado.puntos} pts · {seleccionado.categoria} {seleccionado.genero}
            </p>
          </div>
          <button
            onClick={onQuitar}
            className="text-xs font-bold text-danger-600 hover:text-danger-700 flex items-center gap-1 shrink-0"
          >
            <X size={12} /> Quitar
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 h-10 px-3 rounded-lg bg-slate-50 border border-slate-200">
            <Search size={14} className="text-slate-400" />
            <input
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar socio…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
            />
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
            {opciones.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No hay socios que coincidan con "{busqueda}"
              </p>
            ) : (
              opciones.map(s => (
                <button
                  key={s.id}
                  onClick={() => { onSeleccionar(s.id); setBusqueda('') }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 text-left border border-transparent hover:border-slate-200"
                >
                  <Avatar iniciales={s.ini} fondo={s.colorAvatar} tamano="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{s.nombre}</p>
                    <p className="text-[10px] text-slate-500">{s.categoria} · {s.genero} · {s.puntos} pts</p>
                  </div>
                  <span className="text-xs font-extrabold text-brand-600">#{s.ranking}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
