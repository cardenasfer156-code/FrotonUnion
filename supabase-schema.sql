-- ============================================================
-- Club Unión - Los Infantinos
-- Esquema de base de datos para Supabase
-- ============================================================

-- Limpieza (por si vuelves a correr el script)
DROP TABLE IF EXISTS puntos CASCADE;
DROP TABLE IF EXISTS historial_partidos CASCADE;
DROP TABLE IF EXISTS partidos CASCADE;
DROP TABLE IF EXISTS socios CASCADE;
DROP TABLE IF EXISTS perfiles CASCADE;

-- ============================================================
-- Tabla PERFILES - datos adicionales de los usuarios con auth
-- ============================================================
CREATE TABLE perfiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    usuario TEXT UNIQUE NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('admin', 'jugador')),
    iniciales TEXT NOT NULL,
    titulo_rol TEXT,
    color_avatar TEXT DEFAULT 'bg-brand-600',
    texto_avatar TEXT DEFAULT 'text-white',
    ranking INTEGER DEFAULT 0,
    puntos INTEGER DEFAULT 0,
    victorias INTEGER DEFAULT 0,
    derrotas INTEGER DEFAULT 0,
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Tabla SOCIOS - jugadores del club
-- ============================================================
CREATE TABLE socios (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    usuario TEXT UNIQUE NOT NULL,
    ci TEXT UNIQUE NOT NULL,
    iniciales TEXT NOT NULL,
    categoria TEXT NOT NULL CHECK (categoria IN ('Cat. A', 'Cat. B')),
    genero TEXT NOT NULL CHECK (genero IN ('M', 'F')),
    ranking INTEGER NOT NULL DEFAULT 0,
    puntos INTEGER NOT NULL DEFAULT 0,
    estado TEXT NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo')),
    color_avatar TEXT DEFAULT 'bg-slate-500',
    destacado BOOLEAN DEFAULT FALSE,
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Tabla PARTIDOS - encuentros programados
-- ============================================================
CREATE TABLE partidos (
    id SERIAL PRIMARY KEY,
    hora TEXT NOT NULL,
    cancha TEXT NOT NULL CHECK (cancha IN ('C1', 'C2')),
    jugador_a_id INTEGER NOT NULL REFERENCES socios(id),
    jugador_b_id INTEGER NOT NULL REFERENCES socios(id),
    categoria TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Por iniciar' CHECK (estado IN ('Por iniciar', 'En curso', 'Finalizado')),
    sets_a INTEGER NOT NULL DEFAULT 0,
    sets_b INTEGER NOT NULL DEFAULT 0,
    actual_a INTEGER NOT NULL DEFAULT 0,
    actual_b INTEGER NOT NULL DEFAULT 0,
    inicio_timer TIMESTAMPTZ,
    ganador_id INTEGER REFERENCES socios(id),
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Tabla BRACKETS - torneos relámpago
-- ============================================================
CREATE TABLE brackets (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL DEFAULT 'Campeonato relámpago',
    formato TEXT NOT NULL DEFAULT 'eliminacion_directa',
    estado TEXT NOT NULL DEFAULT 'En curso' CHECK (estado IN ('En curso', 'Finalizado', 'Cancelado')),
    ronda_actual TEXT DEFAULT 'cuartos' CHECK (ronda_actual IN ('cuartos', 'semis', 'final', 'terminado')),
    ganador_id INTEGER REFERENCES socios(id),
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Agregar columnas al partido para linkear con brackets
ALTER TABLE partidos ADD COLUMN bracket_id INTEGER REFERENCES brackets(id) ON DELETE SET NULL;
ALTER TABLE partidos ADD COLUMN ronda TEXT CHECK (ronda IN ('cuartos', 'semis', 'final'));
ALTER TABLE partidos ADD COLUMN posicion_bracket INTEGER;

-- ============================================================
-- Tabla PUNTOS - historial de puntos por partido
-- ============================================================
CREATE TABLE puntos (
    id SERIAL PRIMARY KEY,
    partido_id INTEGER NOT NULL REFERENCES partidos(id) ON DELETE CASCADE,
    lado TEXT NOT NULL CHECK (lado IN ('A', 'B')),
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Tabla HISTORIAL_PARTIDOS - partidos jugados por jugador
-- ============================================================
CREATE TABLE historial_partidos (
    id SERIAL PRIMARY KEY,
    socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
    fecha TEXT NOT NULL,
    rival TEXT NOT NULL,
    rival_iniciales TEXT NOT NULL,
    rival_color TEXT DEFAULT 'bg-slate-500',
    marcador TEXT NOT NULL,
    sets TEXT NOT NULL,
    ganado BOOLEAN NOT NULL,
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE socios ENABLE ROW LEVEL SECURITY;
ALTER TABLE partidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE brackets ENABLE ROW LEVEL SECURITY;
ALTER TABLE puntos ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_partidos ENABLE ROW LEVEL SECURITY;

-- Lectura publica para todas las tablas (para el prototipo)
CREATE POLICY "Lectura publica perfiles" ON perfiles FOR SELECT USING (true);
CREATE POLICY "Lectura publica socios" ON socios FOR SELECT USING (true);
CREATE POLICY "Lectura publica partidos" ON partidos FOR SELECT USING (true);
CREATE POLICY "Lectura publica brackets" ON brackets FOR SELECT USING (true);
CREATE POLICY "Lectura publica puntos" ON puntos FOR SELECT USING (true);
CREATE POLICY "Lectura publica historial" ON historial_partidos FOR SELECT USING (true);

-- Escritura solo para usuarios autenticados
CREATE POLICY "Insertar socios autenticado" ON socios FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Actualizar socios autenticado" ON socios FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Insertar partidos autenticado" ON partidos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Actualizar partidos autenticado" ON partidos FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Insertar brackets autenticado" ON brackets FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Actualizar brackets autenticado" ON brackets FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Insertar puntos autenticado" ON puntos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Eliminar puntos autenticado" ON puntos FOR DELETE USING (auth.role() = 'authenticated');
CREATE POLICY "Insertar historial autenticado" ON historial_partidos FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- El usuario puede leer y actualizar su propio perfil
CREATE POLICY "Actualizar propio perfil" ON perfiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Insertar propio perfil" ON perfiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ============================================================
-- FUNCION: crear perfil automaticamente al registrar usuario
-- ============================================================
CREATE OR REPLACE FUNCTION public.crear_perfil_al_registrar()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.perfiles (id, nombre, usuario, rol, iniciales, titulo_rol)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'nombre', 'Usuario'),
        COALESCE(NEW.raw_user_meta_data->>'usuario', SPLIT_PART(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'rol', 'jugador'),
        COALESCE(NEW.raw_user_meta_data->>'iniciales', 'US'),
        COALESCE(NEW.raw_user_meta_data->>'titulo_rol', 'Jugador')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.crear_perfil_al_registrar();

-- ============================================================
-- SEEDS - 22 SOCIOS
-- ============================================================
INSERT INTO socios (id, nombre, usuario, ci, iniciales, categoria, genero, ranking, puntos, estado, color_avatar, destacado) VALUES
(1,  'Andrea Mercado',       'andrea.mercado',      '3082456', 'AM', 'Cat. A', 'F', 1,  168, 'Activo',   'bg-pink-500',     true),
(2,  'Bruno Meneses',        'bruno.meneses',       '6194823', 'BM', 'Cat. A', 'M', 3,  135, 'Activo',   'bg-brand-600',    false),
(3,  'Roberto Quiroga',      'roberto.quiroga',     '4826170', 'RQ', 'Cat. A', 'M', 4,  128, 'Activo',   'bg-sky-500',      false),
(4,  'Jorge Torrez',         'jorge.torrez',        '5738291', 'JT', 'Cat. A', 'M', 7,  112, 'Activo',   'bg-violet-600',   false),
(5,  'Luis Herrera',         'luis.herrera',        '3947281', 'LH', 'Cat. B', 'M', 2,  142, 'Inactivo', 'bg-orange-500',   false),
(6,  'Marcelo Ríos',         'marcelo.rios',        '4128374', 'MR', 'Cat. B', 'M', 5,  121, 'Activo',   'bg-orange-500',   false),
(7,  'Diego Salazar',        'diego.salazar',       '5837162', 'DS', 'Cat. B', 'M', 6,  118, 'Activo',   'bg-lime-500',     false),
(8,  'Fernando Ortiz',       'fernando.ortiz',      '2938471', 'FO', 'Cat. A', 'M', 8,  108, 'Activo',   'bg-red-500',      false),
(9,  'Alberto Rojas',        'alberto.rojas',       '6172839', 'AR', 'Cat. A', 'M', 9,  102, 'Activo',   'bg-cyan-500',     false),
(10, 'Laura López',          'laura.lopez',         '7381624', 'LL', 'Cat. B', 'F', 4,  124, 'Activo',   'bg-fuchsia-500',  false),
(11, 'Dayra Rojas',          'dayra.rojas',         '8271936', 'DR', 'Cat. A', 'F', 3,  130, 'Activo',   'bg-rose-500',     false),
(12, 'Alex Camacho',         'alex.camacho',        '9182647', 'AC', 'Cat. B', 'M', 10, 98,  'Activo',   'bg-teal-500',     false),
(13, 'Carlos Mamani',        'carlos.mamani',       '2837461', 'CM', 'Cat. A', 'M', 11, 94,  'Activo',   'bg-indigo-500',   false),
(14, 'Gabriela Vargas',      'gabriela.vargas',     '3746182', 'GV', 'Cat. A', 'F', 2,  156, 'Activo',   'bg-purple-500',   false),
(15, 'Ricardo Suárez',       'ricardo.suarez',      '4837261', 'RS', 'Cat. B', 'M', 12, 89,  'Inactivo', 'bg-amber-600',    false),
(16, 'Patricia Céspedes',    'patricia.cespedes',   '5928374', 'PC', 'Cat. B', 'F', 5,  118, 'Activo',   'bg-pink-600',     false),
(17, 'Juan Montaño',         'juan.montano',        '6019485', 'JM', 'Cat. A', 'M', 13, 85,  'Activo',   'bg-slate-600',    false),
(18, 'María Loza',           'maria.loza',          '7192856', 'ML', 'Cat. A', 'F', 6,  110, 'Activo',   'bg-emerald-500',  false),
(19, 'Sergio Peredo',        'sergio.peredo',       '8273946', 'SP', 'Cat. B', 'M', 14, 80,  'Activo',   'bg-red-600',      false),
(20, 'Valeria Núñez',        'valeria.nunez',       '9364857', 'VN', 'Cat. B', 'F', 7,  105, 'Inactivo', 'bg-violet-500',   false),
(21, 'Hugo Rocha',           'hugo.rocha',          '1746283', 'HR', 'Cat. A', 'M', 15, 76,  'Activo',   'bg-blue-600',     false),
(22, 'Isabel Fernández',     'isabel.fernandez',    '2857394', 'IF', 'Cat. A', 'F', 8,  96,  'Activo',   'bg-fuchsia-600',  false);

-- Reiniciar secuencia
SELECT setval('socios_id_seq', 22, true);

-- ============================================================
-- SEEDS - PARTIDOS DE LA JORNADA 12
-- ============================================================
INSERT INTO partidos (id, hora, cancha, jugador_a_id, jugador_b_id, categoria, estado, sets_a, sets_b, actual_a, actual_b) VALUES
(1, '09:30', 'C1', 3, 4, 'Cat. A', 'En curso',    2, 1, 3,  5),
(2, '10:30', 'C2', 2, 9, 'Cat. A', 'Por iniciar', 0, 0, 0,  0),
(3, '11:00', 'C1', 6, 7, 'Cat. B', 'Por iniciar', 0, 0, 0,  0);

INSERT INTO partidos (id, hora, cancha, jugador_a_id, jugador_b_id, categoria, estado, sets_a, sets_b, actual_a, actual_b, ganador_id) VALUES
(4, '12:00', 'C2', 5, 8, 'Cat. B', 'Finalizado',  2, 1, 15, 21, 5);

SELECT setval('partidos_id_seq', 4, true);

-- ============================================================
-- SEEDS - HISTORIAL DEL JUGADOR BRUNO MENESES (id=2)
-- ============================================================
INSERT INTO historial_partidos (socio_id, fecha, rival, rival_iniciales, rival_color, marcador, sets, ganado) VALUES
(2, '18/07/2026', 'M. Ríos',     'MR', 'bg-orange-500', '2-0', '21-14 · 21-18',              true),
(2, '11/07/2026', 'L. Herrera',  'LH', 'bg-orange-500', '0-2', '18-21 · 15-21',              false),
(2, '04/07/2026', 'J. Torrez',   'JT', 'bg-violet-600', '2-1', '21-19 · 17-21 · 21-15',      true),
(2, '27/06/2026', 'A. Rojas',    'AR', 'bg-cyan-500',   '2-0', '21-13 · 21-16',              true),
(2, '20/06/2026', 'F. Ortiz',    'FO', 'bg-red-500',    '2-1', '19-21 · 21-14 · 21-18',      true);

-- ============================================================
-- INSTRUCCIONES PARA CREAR LOS USUARIOS DEMO
-- ============================================================
-- Después de correr este SQL, en el dashboard de Supabase:
--
-- 1. Ir a Authentication > Users > Add User (invite)
-- 2. Crear el usuario ADMINISTRADOR:
--    Email:    fernando.omonte@clubunion.bo
--    Password: 123456
--    Auto Confirm User: SI (marcar el check)
--
-- 3. Copiar el UUID que se genera y correr este UPDATE
--    (reemplaza AQUI_EL_UUID por el UUID real):
--
--    UPDATE perfiles
--    SET nombre = 'Fernando Omonte',
--        usuario = 'fernando.omonte',
--        rol = 'admin',
--        iniciales = 'FO',
--        titulo_rol = 'Fiscal principal',
--        color_avatar = 'bg-orange-300',
--        texto_avatar = 'text-orange-900'
--    WHERE id = 'AQUI_EL_UUID';
--
-- 4. Crear el usuario JUGADOR:
--    Email:    bruno.meneses@clubunion.bo
--    Password: 123456
--    Auto Confirm User: SI
--
-- 5. Copiar el UUID y correr:
--
--    UPDATE perfiles
--    SET nombre = 'Bruno Meneses',
--        usuario = 'bruno.meneses',
--        rol = 'jugador',
--        iniciales = 'BM',
--        titulo_rol = 'Jugador Cat. A',
--        color_avatar = 'bg-brand-600',
--        texto_avatar = 'text-white',
--        ranking = 3,
--        puntos = 135,
--        victorias = 12,
--        derrotas = 6
--    WHERE id = 'AQUI_EL_UUID';
-- ============================================================
