import { useState } from 'react'
import { Trophy, User, Lock, Eye, EyeOff, ArrowRight, Info, Loader } from 'lucide-react'
import { MarcoTelefono } from '../components/layout/Frames'
import Boton from '../components/ui/Button'
import { usarTienda } from '../store/AppStore'

export default function PantallaIngreso() {
  const { despachar } = usarTienda()
  const [usuario, setUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mostrarContrasena, setMostrarContrasena] = useState(false)
  const [recordar, setRecordar] = useState(true)
  const [cargando, setCargando] = useState(false)

  const enviarFormulario = (e) => {
    e?.preventDefault()
    if (!usuario || !contrasena) {
      despachar({ tipo: 'MOSTRAR_AVISO', aviso: { tipo: 'error', mensaje: 'Ingresa usuario y contraseña' } })
      return
    }
    setCargando(true)
    setTimeout(() => {
      despachar({ tipo: 'INGRESAR', usuario: usuario.trim().toLowerCase(), contrasena })
      setCargando(false)
    }, 400)
  }

  const llenarDemo = (u, c) => {
    setUsuario(u)
    setContrasena(c)
  }

  return (
    <MarcoTelefono>
      <form onSubmit={enviarFormulario} className="flex-1 flex flex-col px-6 pt-8 pb-6">
        <div className="flex flex-col items-center gap-3 pt-4">
          <div className="w-24 h-24 rounded-full bg-gradient-brand flex items-center justify-center shadow-lifted">
            <Trophy size={40} className="text-white" strokeWidth={2.2} />
          </div>
          <p className="text-sm text-slate-600 font-medium tracking-widest">CLUB UNIÓN</p>
        </div>

        <div className="text-center mt-6 mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Bienvenido</h1>
          <p className="text-sm text-slate-600 mt-1">Ingresa a tu cuenta para continuar</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">Usuario</label>
            <div className="flex items-center gap-2 h-12 px-4 rounded-xl border border-slate-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
              <User size={18} className="text-slate-400 shrink-0" />
              <input
                autoFocus
                value={usuario}
                onChange={e => setUsuario(e.target.value)}
                placeholder="tu.usuario"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">Contraseña</label>
            <div className="flex items-center gap-2 h-12 px-4 rounded-xl border border-slate-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
              <Lock size={18} className="text-slate-400 shrink-0" />
              <input
                type={mostrarContrasena ? 'text' : 'password'}
                value={contrasena}
                onChange={e => setContrasena(e.target.value)}
                placeholder="••••••••"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setMostrarContrasena(!mostrarContrasena)}
                className="text-slate-400 hover:text-slate-600"
              >
                {mostrarContrasena ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={recordar}
                onChange={() => setRecordar(!recordar)}
                className="w-4 h-4 rounded accent-brand-600"
              />
              <span className="text-xs font-medium text-slate-700">Recordarme</span>
            </label>
            <a href="#" className="text-xs font-semibold text-brand-600 hover:underline">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <Boton
            type="submit"
            variante="primario"
            tamano="lg"
            anchoTotal
            iconoDerecha={cargando ? null : ArrowRight}
            disabled={cargando}
          >
            {cargando ? <Loader size={16} className="animate-spin" /> : 'Iniciar sesión'}
          </Boton>

          <div className="pt-4 border-t border-slate-100 flex gap-2">
            <Info size={14} className="text-slate-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-900">¿No tienes cuenta?</p>
              <p className="text-[11px] text-slate-500">Solicita tus credenciales en la mesa del club.</p>
            </div>
          </div>
        </div>

        <div className="mt-4 bg-warn-50 border border-warn-400/40 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-warn-400 flex items-center justify-center">
              <Info size={12} className="text-white" />
            </div>
            <p className="text-xs font-extrabold text-warn-text">USUARIOS DEMO</p>
          </div>
          <button
            type="button"
            onClick={() => llenarDemo('fernando.omonte', '123456')}
            className="w-full flex items-center justify-between bg-white rounded-lg px-3 py-2 hover:bg-warn-50 border border-warn-400/30"
          >
            <div className="text-left">
              <p className="text-xs font-bold text-slate-900">Administrador · Fiscal</p>
              <p className="text-[10px] text-slate-500 font-mono">fernando.omonte / 123456</p>
            </div>
            <span className="text-[10px] font-bold text-brand-600">Usar →</span>
          </button>
          <button
            type="button"
            onClick={() => llenarDemo('bruno.meneses', '123456')}
            className="w-full flex items-center justify-between bg-white rounded-lg px-3 py-2 hover:bg-warn-50 border border-warn-400/30"
          >
            <div className="text-left">
              <p className="text-xs font-bold text-slate-900">Jugador</p>
              <p className="text-[10px] text-slate-500 font-mono">bruno.meneses / 123456</p>
            </div>
            <span className="text-[10px] font-bold text-brand-600">Usar →</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-400 text-center mt-auto pt-6">
          v1.0 · Club Unión Cochabamba © 2026
        </p>
      </form>
    </MarcoTelefono>
  )
}
