import { Trophy } from 'lucide-react'
import { usarTienda } from './store/AppStore'
import { Toast } from './components/ui/Modal'

import PantallaIngreso     from './screens/PantallaIngreso'
import PanelAdministrador  from './screens/PanelAdministrador'
import DetallePartido      from './screens/DetallePartido'
import MarcadorEnVivo      from './screens/MarcadorEnVivo'
import PantallaSocios      from './screens/PantallaSocios'
import PantallaBrackets    from './screens/PantallaBrackets'
import CrearPartido        from './screens/CrearPartido'
import PanelJugador        from './screens/PanelJugador'
import PantallaFixture     from './screens/PantallaFixture'
import PantallaRanking     from './screens/PantallaRanking'
import PantallaHistorial   from './screens/PantallaHistorial'
import PantallaCuenta      from './screens/PantallaCuenta'

const pantallasAdmin = new Set(['admin', 'detallePartido', 'marcador', 'socios', 'brackets', 'crearPartido'])
const pantallasJugador = new Set(['jugador', 'fixture', 'ranking', 'historial', 'cuenta'])

const mapaPantallas = {
  login:           PantallaIngreso,
  admin:           PanelAdministrador,
  detallePartido:  DetallePartido,
  marcador:        MarcadorEnVivo,
  socios:          PantallaSocios,
  brackets:        PantallaBrackets,
  crearPartido:    CrearPartido,
  jugador:         PanelJugador,
  fixture:         PantallaFixture,
  ranking:         PantallaRanking,
  historial:       PantallaHistorial,
  cuenta:          PantallaCuenta,
}

function PantallaCarga() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <div className="w-20 h-20 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-lifted mb-4 animate-pulse">
        <Trophy size={36} className="text-white" strokeWidth={2.2} />
      </div>
      <p className="text-sm font-bold text-slate-700">Club Unión</p>
      <p className="text-xs text-slate-500 mt-1">Cargando…</p>
      <div className="mt-6 w-32 h-1 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full bg-brand-600 rounded-full animate-pulse" style={{ width: '60%' }} />
      </div>
    </div>
  )
}

export default function App() {
  const { estado } = usarTienda()

  if (estado.cargando) {
    return <PantallaCarga />
  }

  if (!estado.usuarioActual) {
    return (
      <>
        <PantallaIngreso />
        <Toast />
      </>
    )
  }

  const destino = estado.pantallaActual
  const rol = estado.usuarioActual.rol
  let pantallaPermitida = destino

  if (rol === 'admin' && !pantallasAdmin.has(destino)) pantallaPermitida = 'admin'
  if (rol === 'jugador' && !pantallasJugador.has(destino)) pantallaPermitida = 'jugador'

  const Pantalla = mapaPantallas[pantallaPermitida] ?? (rol === 'admin' ? PanelAdministrador : PanelJugador)

  return (
    <div className="min-h-screen bg-slate-100 relative">
      <Pantalla />
      <Toast />
    </div>
  )
}
