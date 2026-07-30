import { useState, useMemo, useEffect } from 'react'
import {
  Search, Plus, Eye, Edit3, ChevronRight, ChevronLeft,
  Star,
} from 'lucide-react'
import { MarcoTablet } from '../components/layout/Frames'
import BarraLateralAdmin from '../components/layout/AdminSidebar'
import Avatar from '../components/ui/Avatar'
import Boton from '../components/ui/Button'
import { Etiqueta, Insignia } from '../components/ui/index'
import { Modal } from '../components/ui/Modal'
import { usarTienda } from '../store/AppStore'

const filtrosIniciales = { busqueda: '', categoria: 'todas', estado: 'todos', genero: 'todos' }
const POR_PAGINA = 10

export default function PantallaSocios() {
  const { estado, despachar } = usarTienda()
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const [paginaActual, setPaginaActual] = useState(1)
  const [mostrarNuevo, setMostrarNuevo] = useState(false)
  const [detalleSocio, setDetalleSocio] = useState(null)

  const sociosFiltrados = useMemo(() => {
    return estado.socios.filter(s => {
      if (filtros.busqueda) {
        const q = filtros.busqueda.toLowerCase()
        const coincide =
          s.nombre.toLowerCase().includes(q) ||
          s.usuario.toLowerCase().includes(q) ||
          s.ci.includes(q)
        if (!coincide) return false
      }
      if (filtros.categoria !== 'todas' && s.categoria !== filtros.categoria) return false
      if (filtros.estado !== 'todos' && s.estado !== filtros.estado) return false
      if (filtros.genero !== 'todos' && s.genero !== filtros.genero) return false
      return true
    })
  }, [estado.socios, filtros])

  const totalPaginas = Math.max(1, Math.ceil(sociosFiltrados.length / POR_PAGINA))

  useEffect(() => {
    if (paginaActual > totalPaginas) setPaginaActual(1)
  }, [totalPaginas, paginaActual])

  const inicio = (paginaActual - 1) * POR_PAGINA
  const fin = inicio + POR_PAGINA
  const sociosPagina = sociosFiltrados.slice(inicio, fin)

  const activos = estado.socios.filter(s => s.estado === 'Activo').length
  const inactivos = estado.socios.length - activos

  const cambiarFiltro = (nuevo) => {
    setFiltros(nuevo)
    setPaginaActual(1)
  }

  const irPagina = (n) => {
    if (n < 1 || n > totalPaginas) return
    setPaginaActual(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const paginasVisibles = generarPaginasVisibles(paginaActual, totalPaginas)

  return (
    <MarcoTablet>
      <BarraLateralAdmin />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4 lg:py-6 space-y-5 pl-16 lg:pl-8">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900">Gestión de socios</h1>
              <p className="text-sm text-slate-600 mt-1">
                {activos} activos · {inactivos} inactivos · {estado.socios.length} en total
              </p>
            </div>
            <Boton variante="primario" tamano="lg" icono={Plus} onClick={() => setMostrarNuevo(true)}>
              Nuevo socio
            </Boton>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 h-11 px-4 rounded-xl bg-white border border-slate-200 w-full sm:w-80">
              <Search size={16} className="text-slate-400" />
              <input
                placeholder="Buscar por nombre, usuario o CI…"
                value={filtros.busqueda}
                onChange={e => cambiarFiltro({ ...filtros, busqueda: e.target.value })}
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Etiqueta activo={filtros.categoria === 'todas'}    onClick={() => cambiarFiltro({ ...filtros, categoria: 'todas' })}>Todas</Etiqueta>
              <Etiqueta activo={filtros.categoria === 'Cat. A'}   onClick={() => cambiarFiltro({ ...filtros, categoria: 'Cat. A' })}>Categoría A</Etiqueta>
              <Etiqueta activo={filtros.categoria === 'Cat. B'}   onClick={() => cambiarFiltro({ ...filtros, categoria: 'Cat. B' })}>Categoría B</Etiqueta>
              <Etiqueta activo={filtros.estado === 'Activo'}      onClick={() => cambiarFiltro({ ...filtros, estado: filtros.estado === 'Activo' ? 'todos' : 'Activo' })}>Activos</Etiqueta>
              <Etiqueta activo={filtros.genero === 'F'}           onClick={() => cambiarFiltro({ ...filtros, genero: filtros.genero === 'F' ? 'todos' : 'F' })}>Femenina</Etiqueta>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs text-slate-500">
              Mostrando <span className="font-bold text-slate-900">{sociosFiltrados.length === 0 ? 0 : inicio + 1}</span>
              {' – '}
              <span className="font-bold text-slate-900">{Math.min(fin, sociosFiltrados.length)}</span>
              {' de '}
              <span className="font-bold text-slate-900">{sociosFiltrados.length}</span>
              {' socios'}
            </p>
            {totalPaginas > 1 && (
              <p className="text-xs text-slate-500">
                Página <span className="font-bold text-slate-900">{paginaActual}</span> de <span className="font-bold text-slate-900">{totalPaginas}</span>
              </p>
            )}
          </div>

          <div className="hidden md:grid grid-cols-[3fr_2fr_1.4fr_1.2fr_1.2fr_1.2fr] gap-4 bg-slate-100 rounded-xl px-6 py-3">
            {['SOCIO','USUARIO','CATEGORÍA','RANKING','ESTADO','ACCIONES'].map(h => (
              <p key={h} className="text-[10px] font-bold text-slate-500 tracking-wider">{h}</p>
            ))}
          </div>

          <div className="space-y-2">
            {sociosPagina.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="text-sm text-slate-500">No hay socios que coincidan con los filtros.</p>
                <button onClick={() => cambiarFiltro(filtrosIniciales)} className="mt-3 text-xs font-semibold text-brand-600">
                  Limpiar filtros
                </button>
              </div>
            ) : (
              sociosPagina.map(s => (
                <div
                  key={s.id}
                  className="grid grid-cols-1 md:grid-cols-[3fr_2fr_1.4fr_1.2fr_1.2fr_1.2fr] gap-4 items-center bg-white rounded-2xl border border-slate-200 shadow-soft px-4 md:px-6 py-3 hover:shadow-lifted"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar iniciales={s.ini} fondo={s.colorAvatar} tamano="md" />
                      {s.destacado && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-warn-400 flex items-center justify-center">
                          <Star size={10} className="text-white fill-white" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{s.nombre}</p>
                      <p className="text-[11px] text-slate-400 font-medium">CI: {s.ci}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 font-medium truncate hidden md:block">@{s.usuario}</p>
                  <div className="hidden md:block">
                    <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded-full px-2.5 py-1">
                      {s.categoria} · {s.genero}
                    </span>
                  </div>
                  <div className="hidden md:block">
                    {s.ranking > 0 ? (
                      <>
                        <p className="text-base font-extrabold text-brand-600">#{s.ranking}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{s.puntos} pts</p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-slate-400">Sin ranking</p>
                        <p className="text-[10px] text-slate-400 font-medium">Nuevo socio</p>
                      </>
                    )}
                  </div>
                  <div className="hidden md:block">
                    <Insignia tono={s.estado === 'Activo' ? 'acento' : 'neutro'}>{s.estado}</Insignia>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setDetalleSocio(s)} className="w-8 h-7 rounded border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100">
                      <Eye size={13} className="text-slate-600" />
                    </button>
                    <button
                      onClick={() => despachar({ tipo: 'CAMBIAR_ESTADO_SOCIO', id: s.id })}
                      className="w-8 h-7 rounded border border-slate-200 bg-slate-50 flex items-center justify-center hover:bg-slate-100"
                      title={s.estado === 'Activo' ? 'Desactivar socio' : 'Activar socio'}
                    >
                      <Edit3 size={13} className="text-slate-600" />
                    </button>
                    <ChevronRight size={16} className="text-slate-400 ml-auto hidden md:block" />
                  </div>
                </div>
              ))
            )}
          </div>

          {totalPaginas > 1 && (
            <div className="flex items-center justify-between flex-wrap gap-3 pt-4">
              <p className="text-xs text-slate-500 hidden sm:block">
                Total de {sociosFiltrados.length} socios · {POR_PAGINA} por página
              </p>
              <div className="flex items-center gap-1 mx-auto sm:mx-0">
                <button
                  onClick={() => irPagina(paginaActual - 1)}
                  disabled={paginaActual === 1}
                  className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Página anterior"
                >
                  <ChevronLeft size={16} />
                </button>

                {paginasVisibles.map((n, i) => (
                  n === '…' ? (
                    <span key={`gap-${i}`} className="w-9 h-9 flex items-center justify-center text-slate-400 text-sm">…</span>
                  ) : (
                    <button
                      key={n}
                      onClick={() => irPagina(n)}
                      className={`w-9 h-9 rounded-lg text-sm font-semibold flex items-center justify-center transition-colors ${
                        n === paginaActual
                          ? 'bg-brand-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {n}
                    </button>
                  )
                ))}

                <button
                  onClick={() => irPagina(paginaActual + 1)}
                  disabled={paginaActual === totalPaginas}
                  className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Página siguiente"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ModalNuevoSocio open={mostrarNuevo} onClose={() => setMostrarNuevo(false)} />

      <Modal open={!!detalleSocio} onClose={() => setDetalleSocio(null)} title="Detalle del socio">
        {detalleSocio && (
          <div>
            <div className="flex items-center gap-4 mb-4">
              <Avatar iniciales={detalleSocio.ini} fondo={detalleSocio.colorAvatar} tamano="xl" />
              <div>
                <p className="text-lg font-extrabold text-slate-900">{detalleSocio.nombre}</p>
                <p className="text-sm text-slate-600">@{detalleSocio.usuario}</p>
                <p className="text-xs text-slate-500">CI: {detalleSocio.ci}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <BloqueDato etiqueta="Categoría" valor={detalleSocio.categoria} />
              <BloqueDato etiqueta="Ranking" valor={`#${detalleSocio.ranking}`} />
              <BloqueDato etiqueta="Puntos" valor={detalleSocio.puntos} />
            </div>
            <div className="mt-4">
              <Insignia tono={detalleSocio.estado === 'Activo' ? 'acento' : 'neutro'}>{detalleSocio.estado}</Insignia>
            </div>
          </div>
        )}
      </Modal>
    </MarcoTablet>
  )
}

function generarPaginasVisibles(actual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (actual <= 4) return [1, 2, 3, 4, 5, '…', total]
  if (actual >= total - 3) return [1, '…', total - 4, total - 3, total - 2, total - 1, total]
  return [1, '…', actual - 1, actual, actual + 1, '…', total]
}

function BloqueDato({ etiqueta, valor }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3">
      <p className="text-[10px] text-slate-500 tracking-wider font-bold">{etiqueta.toUpperCase()}</p>
      <p className="text-base font-extrabold text-slate-900 mt-1">{valor}</p>
    </div>
  )
}

function ModalNuevoSocio({ open, onClose }) {
  const { despachar } = usarTienda()
  const [datos, setDatos] = useState({ nombre: '', usuario: '', ci: '', categoria: 'Cat. B', genero: 'M' })
  const [error, setError] = useState('')

  const guardar = () => {
    if (!datos.nombre.trim() || !datos.usuario.trim() || !datos.ci.trim()) {
      setError('Todos los campos son obligatorios')
      return
    }
    if (datos.ci.trim().length < 6) {
      setError('El CI debe tener al menos 6 dígitos (será la contraseña del socio)')
      return
    }
    const ini = datos.nombre.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    const nuevoSocio = {
      ...datos,
      ini,
      ranking: 0,
      puntos: 0,
      estado: 'Activo',
      colorAvatar: 'bg-slate-500',
    }
    despachar({ tipo: 'AGREGAR_SOCIO', socio: nuevoSocio })
    setDatos({ nombre: '', usuario: '', ci: '', categoria: 'Cat. B', genero: 'M' })
    setError('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo socio" subtitle="Los datos generarán automáticamente sus credenciales" size="lg">
      <div className="space-y-4">
        <CampoTexto etiqueta="Nombre completo" valor={datos.nombre} onChange={v => setDatos({ ...datos, nombre: v })} placeholder="Ej. Juan Pérez" />
        <div className="grid grid-cols-2 gap-3">
          <CampoTexto etiqueta="Usuario" valor={datos.usuario} onChange={v => setDatos({ ...datos, usuario: v })} placeholder="juan.perez" />
          <CampoTexto etiqueta="Carnet de identidad" valor={datos.ci} onChange={v => setDatos({ ...datos, ci: v })} placeholder="1234567" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Selector etiqueta="Categoría" valor={datos.categoria} onChange={v => setDatos({ ...datos, categoria: v })} opciones={['Cat. A', 'Cat. B']} />
          <Selector etiqueta="Género" valor={datos.genero} onChange={v => setDatos({ ...datos, genero: v })} opciones={['M', 'F']} />
        </div>
        {error && <p className="text-xs text-danger-600 font-semibold">{error}</p>}
        <div className="flex gap-3 justify-end pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancelar</button>
          <button onClick={guardar} className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-brand text-white">Crear socio</button>
        </div>
      </div>
    </Modal>
  )
}

function CampoTexto({ etiqueta, valor, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-600 block mb-1.5">{etiqueta}</label>
      <input
        value={valor}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 px-4 rounded-xl border border-slate-300 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 text-sm"
      />
    </div>
  )
}

function Selector({ etiqueta, valor, onChange, opciones }) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-600 block mb-1.5">{etiqueta}</label>
      <div className="grid grid-cols-2 gap-2">
        {opciones.map(op => (
          <button
            key={op}
            onClick={() => onChange(op)}
            className={`h-11 rounded-xl text-sm font-semibold border ${
              valor === op
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {op}
          </button>
        ))}
      </div>
    </div>
  )
}
