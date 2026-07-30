import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const clave = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !clave) {
  throw new Error(
    'Faltan variables de entorno. Crea un archivo .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.'
  )
}

export const supabase = createClient(url, clave)

// Cliente auxiliar SOLO para crear el login de nuevos socios (no persiste
// sesión), así al usar auth.signUp no se reemplaza la sesión del admin
// que está logeado en ese momento.
export const supabaseAuth = createClient(url, clave, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

export function mapearSocio(s) {
  return {
    id: s.id,
    ini: s.iniciales,
    nombre: s.nombre,
    usuario: s.usuario,
    ci: s.ci,
    categoria: s.categoria,
    genero: s.genero,
    ranking: s.ranking,
    puntos: s.puntos,
    estado: s.estado,
    colorAvatar: s.color_avatar,
    destacado: s.destacado,
  }
}

export function socioAdb(s) {
  return {
    nombre: s.nombre,
    usuario: s.usuario,
    ci: s.ci,
    iniciales: s.ini,
    categoria: s.categoria,
    genero: s.genero,
    ranking: s.ranking ?? 0,
    puntos: s.puntos ?? 0,
    estado: s.estado ?? 'Activo',
    color_avatar: s.colorAvatar ?? 'bg-slate-500',
    destacado: s.destacado ?? false,
  }
}

export function mapearPartido(p) {
  return {
    id: p.id,
    hora: p.hora,
    cancha: p.cancha,
    jugadorA_id: p.jugador_a_id,
    jugadorB_id: p.jugador_b_id,
    categoria: p.categoria,
    estado: p.estado,
    setsA: p.sets_a,
    setsB: p.sets_b,
    actualA: p.actual_a,
    actualB: p.actual_b,
    inicioTimer: p.inicio_timer ? new Date(p.inicio_timer).getTime() : null,
    ganador: p.ganador_id,
    bracketId: p.bracket_id,
    ronda: p.ronda,
    posicionBracket: p.posicion_bracket,
  }
}

export function partidoAdb(p) {
  const salida = {
    hora: p.hora,
    cancha: p.cancha,
    categoria: p.categoria,
    estado: p.estado ?? 'Por iniciar',
    sets_a: p.setsA ?? 0,
    sets_b: p.setsB ?? 0,
    actual_a: p.actualA ?? 0,
    actual_b: p.actualB ?? 0,
  }
  if (p.jugadorA_id !== undefined) salida.jugador_a_id = p.jugadorA_id
  if (p.jugadorB_id !== undefined) salida.jugador_b_id = p.jugadorB_id
  if (p.inicioTimer !== undefined) salida.inicio_timer = p.inicioTimer ? new Date(p.inicioTimer).toISOString() : null
  if (p.ganador !== undefined) salida.ganador_id = p.ganador
  if (p.bracketId !== undefined) salida.bracket_id = p.bracketId
  if (p.ronda !== undefined) salida.ronda = p.ronda
  if (p.posicionBracket !== undefined) salida.posicion_bracket = p.posicionBracket
  return salida
}

export function mapearBracket(b) {
  return {
    id: b.id,
    nombre: b.nombre,
    formato: b.formato,
    estado: b.estado,
    rondaActual: b.ronda_actual,
    ganadorId: b.ganador_id,
  }
}

export function mapearPerfil(p, email) {
  return {
    id: p.id,
    usuario: p.usuario,
    nombre: p.nombre,
    rol: p.rol,
    ini: p.iniciales,
    tituloRol: p.titulo_rol,
    colorAvatar: p.color_avatar,
    textoAvatar: p.texto_avatar,
    ranking: p.ranking ?? 0,
    puntos: p.puntos ?? 0,
    victorias: p.victorias ?? 0,
    derrotas: p.derrotas ?? 0,
    email,
  }
}

export function mapearHistorial(h) {
  return {
    id: h.id,
    fecha: h.fecha,
    rival: h.rival,
    rivalIni: h.rival_iniciales,
    rivalColor: h.rival_color,
    marcador: h.marcador,
    sets: h.sets,
    ganado: h.ganado,
  }
}
