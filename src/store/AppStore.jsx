import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import {
  supabase, supabaseAuth, mapearSocio, mapearPartido, mapearPerfil,
  mapearHistorial, socioAdb, partidoAdb, mapearBracket,
} from '../lib/supabase'

const estadoInicial = {
  usuarioActual: null,
  pantallaActual: 'login',
  partidoSeleccionado: null,
  aviso: null,
  socios: [],
  partidos: [],
  brackets: [],
  historialPuntos: {},
  historialJugador: [],
  cargando: true,
}

const ContextoTienda = createContext(null)

export function ProveedorTienda({ children }) {
  const [estado, setEstado] = useState(estadoInicial)
  const timeoutAviso = useRef(null)

  const mostrarAviso = useCallback((aviso) => {
    setEstado(e => ({ ...e, aviso }))
    if (timeoutAviso.current) clearTimeout(timeoutAviso.current)
    timeoutAviso.current = setTimeout(() => {
      setEstado(e => ({ ...e, aviso: null }))
    }, 3000)
  }, [])

  const cargarSocios = useCallback(async () => {
    const { data, error } = await supabase.from('socios').select('*').order('id')
    if (error) {
      mostrarAviso({ tipo: 'error', mensaje: 'Error al cargar socios' })
      return []
    }
    return data.map(mapearSocio)
  }, [mostrarAviso])

  const cargarPartidos = useCallback(async () => {
    const { data, error } = await supabase.from('partidos').select('*').order('hora')
    if (error) return []
    return data.map(mapearPartido)
  }, [])

  const cargarBrackets = useCallback(async () => {
    const { data, error } = await supabase.from('brackets').select('*').order('creado_en', { ascending: false })
    if (error) return []
    return data.map(mapearBracket)
  }, [])

  const cargarHistorialJugador = useCallback(async (socioId) => {
    if (!socioId) return []
    const { data, error } = await supabase
      .from('historial_partidos')
      .select('*')
      .eq('socio_id', socioId)
      .order('creado_en', { ascending: false })
    if (error) return []
    return data.map(mapearHistorial)
  }, [])

  const cargarHistorialPuntos = useCallback(async (partidoId) => {
    const { data, error } = await supabase
      .from('puntos')
      .select('*')
      .eq('partido_id', partidoId)
      .order('creado_en', { ascending: true })
    if (error) return []
    return data.map(p => ({ lado: p.lado, ts: new Date(p.creado_en).getTime() }))
  }, [])

  const cargarPerfilCompleto = useCallback(async (sesion) => {
    if (!sesion?.user) return null
    const { data: perfil, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', sesion.user.id)
      .single()
    if (error || !perfil) return null
    return mapearPerfil(perfil, sesion.user.email)
  }, [])

  const iniciarSesion = useCallback(async (usuario, contrasena) => {
    const email = usuario.includes('@') ? usuario : `${usuario}@clubunion.bo`
    const { data, error } = await supabase.auth.signInWithPassword({
      email, password: contrasena,
    })
    if (error) {
      mostrarAviso({ tipo: 'error', mensaje: 'Credenciales incorrectas' })
      return
    }
    const perfil = await cargarPerfilCompleto(data.session)
    if (!perfil) {
      mostrarAviso({ tipo: 'error', mensaje: 'No se encontró tu perfil' })
      return
    }
    const destino = perfil.rol === 'admin' ? 'admin' : 'jugador'
    setEstado(e => ({ ...e, usuarioActual: perfil, pantallaActual: destino }))
    mostrarAviso({ tipo: 'exito', mensaje: `Bienvenido, ${perfil.nombre}` })
  }, [cargarPerfilCompleto, mostrarAviso])

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut()
    setEstado(e => ({
      ...e,
      usuarioActual: null,
      pantallaActual: 'login',
      partidoSeleccionado: null,
    }))
  }, [])

  const navegar = useCallback((pantalla, partidoId) => {
    setEstado(e => ({
      ...e,
      pantallaActual: pantalla,
      partidoSeleccionado: partidoId ?? e.partidoSeleccionado,
    }))
  }, [])

  const abrirPartido = useCallback((partidoId) => {
    setEstado(e => ({ ...e, partidoSeleccionado: partidoId, pantallaActual: 'detallePartido' }))
  }, [])

  const iniciarPartido = useCallback(async (partidoId) => {
    const ahora = new Date().toISOString()
    const { data, error } = await supabase
      .from('partidos')
      .update({ estado: 'En curso', inicio_timer: ahora })
      .eq('id', partidoId)
      .select()
      .single()
    if (error) {
      mostrarAviso({ tipo: 'error', mensaje: 'Error al iniciar el partido' })
      return
    }
    const nuevo = mapearPartido(data)
    setEstado(e => ({
      ...e,
      partidos: e.partidos.map(p => p.id === partidoId ? nuevo : p),
      pantallaActual: 'marcador',
      partidoSeleccionado: partidoId,
      historialPuntos: { ...e.historialPuntos, [partidoId]: [] },
    }))
  }, [mostrarAviso])

  const sumarPunto = useCallback(async (partidoId, lado) => {
    const partido = estado.partidos.find(p => p.id === partidoId)
    if (!partido || partido.estado === 'Finalizado') return

    const nuevo = { ...partido }
    if (lado === 'A') nuevo.actualA += 1
    else nuevo.actualB += 1

    if (nuevo.actualA >= 21 && nuevo.actualA - nuevo.actualB >= 2) {
      nuevo.setsA += 1; nuevo.actualA = 0; nuevo.actualB = 0
    } else if (nuevo.actualB >= 21 && nuevo.actualB - nuevo.actualA >= 2) {
      nuevo.setsB += 1; nuevo.actualA = 0; nuevo.actualB = 0
    }

    if (nuevo.setsA === 2) { nuevo.estado = 'Finalizado'; nuevo.ganador = nuevo.jugadorA_id }
    else if (nuevo.setsB === 2) { nuevo.estado = 'Finalizado'; nuevo.ganador = nuevo.jugadorB_id }

    setEstado(e => ({
      ...e,
      partidos: e.partidos.map(p => p.id === partidoId ? nuevo : p),
      historialPuntos: {
        ...e.historialPuntos,
        [partidoId]: [...(e.historialPuntos[partidoId] || []), { lado, ts: Date.now() }],
      },
    }))

    await supabase.from('partidos').update({
      sets_a: nuevo.setsA,
      sets_b: nuevo.setsB,
      actual_a: nuevo.actualA,
      actual_b: nuevo.actualB,
      estado: nuevo.estado,
      ganador_id: nuevo.ganador ?? null,
    }).eq('id', partidoId)

    await supabase.from('puntos').insert({ partido_id: partidoId, lado })
  }, [estado.partidos])

  const deshacerPunto = useCallback(async (partidoId) => {
    const historial = estado.historialPuntos[partidoId] || []
    if (historial.length === 0) return

    const partido = estado.partidos.find(p => p.id === partidoId)
    if (!partido) return

    const ultimo = historial[historial.length - 1]
    const nuevo = { ...partido }
    if (ultimo.lado === 'A' && nuevo.actualA > 0) nuevo.actualA -= 1
    else if (ultimo.lado === 'B' && nuevo.actualB > 0) nuevo.actualB -= 1

    setEstado(e => ({
      ...e,
      partidos: e.partidos.map(p => p.id === partidoId ? nuevo : p),
      historialPuntos: {
        ...e.historialPuntos,
        [partidoId]: historial.slice(0, -1),
      },
    }))

    await supabase.from('partidos').update({
      actual_a: nuevo.actualA,
      actual_b: nuevo.actualB,
    }).eq('id', partidoId)

    const { data: puntosDb } = await supabase
      .from('puntos')
      .select('id')
      .eq('partido_id', partidoId)
      .order('creado_en', { ascending: false })
      .limit(1)

    if (puntosDb && puntosDb.length > 0) {
      await supabase.from('puntos').delete().eq('id', puntosDb[0].id)
    }
  }, [estado.partidos, estado.historialPuntos])

  const agregarSocio = useCallback(async (socio) => {
    const { data, error } = await supabase
      .from('socios')
      .insert(socioAdb(socio))
      .select()
      .single()

    if (error) {
      const mensaje = error.code === '23505'
        ? 'Ya existe un socio con ese usuario o CI'
        : 'Error al agregar socio'
      mostrarAviso({ tipo: 'error', mensaje })
      return
    }
    const nuevoSocio = mapearSocio(data)
    setEstado(e => ({ ...e, socios: [...e.socios, nuevoSocio] }))

    // Crear automáticamente su acceso: usuario = su usuario, contraseña = su CI
    const email = `${nuevoSocio.usuario}@clubunion.bo`
    const { error: errorAuth } = await supabaseAuth.auth.signUp({
      email,
      password: nuevoSocio.ci,
      options: {
        data: {
          nombre: nuevoSocio.nombre,
          usuario: nuevoSocio.usuario,
          rol: 'jugador',
          iniciales: nuevoSocio.ini,
          titulo_rol: `Jugador ${nuevoSocio.categoria}`,
        },
      },
    })
    // Por las dudas, se cierra cualquier sesión que haya quedado en el
    // cliente auxiliar (no afecta la sesión del admin en el cliente principal)
    await supabaseAuth.auth.signOut()

    if (errorAuth) {
      mostrarAviso({
        tipo: 'error',
        mensaje: `${nuevoSocio.nombre} se agregó, pero no se pudo crear su acceso (${errorAuth.message})`,
      })
      return
    }
    mostrarAviso({
      tipo: 'exito',
      mensaje: `${nuevoSocio.nombre} agregado · usuario "${nuevoSocio.usuario}" y su CI como contraseña`,
    })
  }, [mostrarAviso])

  const cambiarEstadoSocio = useCallback(async (id) => {
    const socio = estado.socios.find(s => s.id === id)
    if (!socio) return
    const nuevoEstado = socio.estado === 'Activo' ? 'Inactivo' : 'Activo'

    setEstado(e => ({
      ...e,
      socios: e.socios.map(s => s.id === id ? { ...s, estado: nuevoEstado } : s),
    }))

    await supabase.from('socios').update({ estado: nuevoEstado }).eq('id', id)
  }, [estado.socios])

  const agregarPartido = useCallback(async (partido) => {
    const { data, error } = await supabase
      .from('partidos')
      .insert(partidoAdb(partido))
      .select()
      .single()

    if (error) {
      mostrarAviso({ tipo: 'error', mensaje: 'Error al crear el partido' })
      return
    }
    const nuevoPartido = mapearPartido(data)
    setEstado(e => ({
      ...e,
      partidos: [...e.partidos, nuevoPartido].sort((a, b) => a.hora.localeCompare(b.hora)),
    }))
    mostrarAviso({ tipo: 'exito', mensaje: 'Partido creado exitosamente' })
  }, [mostrarAviso])

  const crearBracket = useCallback(async (jugadoresIds) => {
    if (jugadoresIds.length < 4) {
      mostrarAviso({ tipo: 'error', mensaje: 'Se necesitan al menos 4 jugadores' })
      return
    }

    const { data: bracketData, error: bracketError } = await supabase
      .from('brackets')
      .insert({
        nombre: 'Campeonato relámpago',
        formato: 'eliminacion_directa',
        estado: 'En curso',
        ronda_actual: 'cuartos',
      })
      .select()
      .single()

    if (bracketError) {
      mostrarAviso({ tipo: 'error', mensaje: 'Error al crear el bracket' })
      return
    }

    const bracket = mapearBracket(bracketData)
    const jugadoresOrdenados = [...jugadoresIds]

    const partidosCuartos = []
    const horaBase = 13
    const cantidadPartidos = Math.floor(jugadoresOrdenados.length / 2)

    for (let i = 0; i < cantidadPartidos; i++) {
      const hora = `${String(horaBase + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`
      partidosCuartos.push({
        hora,
        cancha: i % 2 === 0 ? 'C1' : 'C2',
        jugador_a_id: jugadoresOrdenados[i * 2],
        jugador_b_id: jugadoresOrdenados[i * 2 + 1],
        categoria: 'Cat. A',
        estado: 'Por iniciar',
        sets_a: 0, sets_b: 0,
        actual_a: 0, actual_b: 0,
        bracket_id: bracket.id,
        ronda: 'cuartos',
        posicion_bracket: i + 1,
      })
    }

    const { data: partidosData, error: partidosError } = await supabase
      .from('partidos')
      .insert(partidosCuartos)
      .select()

    if (partidosError) {
      mostrarAviso({ tipo: 'error', mensaje: 'Error al crear los partidos del bracket' })
      return
    }

    const nuevosPartidos = partidosData.map(mapearPartido)
    setEstado(e => ({
      ...e,
      brackets: [bracket, ...e.brackets],
      partidos: [...e.partidos, ...nuevosPartidos].sort((a, b) => a.hora.localeCompare(b.hora)),
    }))
    mostrarAviso({ tipo: 'exito', mensaje: `Bracket generado con ${cantidadPartidos} partidos de cuartos` })
    return bracket
  }, [mostrarAviso])

  useEffect(() => {
    let activo = true
    async function inicializar() {
      const [socios, partidos, brackets] = await Promise.all([
        cargarSocios(), cargarPartidos(), cargarBrackets(),
      ])
      const { data } = await supabase.auth.getSession()
      const perfil = await cargarPerfilCompleto(data.session)
      let historial = []
      let pantalla = 'login'
      if (perfil) {
        pantalla = perfil.rol === 'admin' ? 'admin' : 'jugador'
        const socioActual = socios.find(s => s.usuario === perfil.usuario)
        if (socioActual) historial = await cargarHistorialJugador(socioActual.id)
      }
      if (!activo) return
      setEstado(e => ({
        ...e,
        socios,
        partidos,
        brackets,
        historialJugador: historial,
        usuarioActual: perfil,
        pantallaActual: pantalla,
        cargando: false,
      }))
    }
    inicializar()
    return () => { activo = false }
  }, [cargarSocios, cargarPartidos, cargarBrackets, cargarPerfilCompleto, cargarHistorialJugador])

  useEffect(() => {
    const { data: escucha } = supabase.auth.onAuthStateChange(async (_, sesion) => {
      if (!sesion) {
        setEstado(e => ({ ...e, usuarioActual: null, pantallaActual: 'login' }))
      }
    })
    return () => escucha.subscription.unsubscribe()
  }, [])

  const despachar = useCallback(async (accion) => {
    switch (accion.tipo) {
      case 'INGRESAR':      return iniciarSesion(accion.usuario, accion.contrasena)
      case 'SALIR':         return cerrarSesion()
      case 'NAVEGAR':       return navegar(accion.pantalla, accion.partidoId)
      case 'ABRIR_PARTIDO': return abrirPartido(accion.partidoId)
      case 'INICIAR_PARTIDO': return iniciarPartido(accion.partidoId)
      case 'SUMAR_PUNTO':   return sumarPunto(accion.partidoId, accion.lado)
      case 'DESHACER_PUNTO': return deshacerPunto(accion.partidoId)
      case 'AGREGAR_SOCIO': return agregarSocio(accion.socio)
      case 'CAMBIAR_ESTADO_SOCIO': return cambiarEstadoSocio(accion.id)
      case 'AGREGAR_PARTIDO': return agregarPartido(accion.partido)
      case 'CREAR_BRACKET':   return crearBracket(accion.jugadoresIds)
      case 'MOSTRAR_AVISO': return mostrarAviso(accion.aviso)
      case 'LIMPIAR_AVISO': return setEstado(e => ({ ...e, aviso: null }))
      default: return
    }
  }, [
    iniciarSesion, cerrarSesion, navegar, abrirPartido,
    iniciarPartido, sumarPunto, deshacerPunto,
    agregarSocio, cambiarEstadoSocio, agregarPartido, crearBracket, mostrarAviso,
  ])

  return (
    <ContextoTienda.Provider value={{ estado, despachar }}>
      {children}
    </ContextoTienda.Provider>
  )
}

export function usarTienda() {
  const ctx = useContext(ContextoTienda)
  if (!ctx) throw new Error('usarTienda fuera de ProveedorTienda')
  return ctx
}
