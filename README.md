# Club Unión — Los Infantinos

Sistema de gestión de torneos de frontón del Club Unión de Cochabamba. Proyecto de la materia **Interacción Humano Computador** (UMSS – FCyT – Ingeniería de Sistemas 7mo semestre).

## Stack

- React 18 + Vite 5
- Tailwind CSS 3
- Supabase (PostgreSQL + Auth)
- lucide-react + clsx

---

## Setup rápido (paso a paso)

### 1. Crear proyecto en Supabase

1. Entrá a https://supabase.com y crea una cuenta (con GitHub es más rápido)
2. Click en **New Project**
3. Datos del proyecto:
   - **Name:** `club-union-losinfantinos`
   - **Database Password:** una que recuerdes (ej. `LosInfantinos2026`)
   - **Region:** `South America (São Paulo)` (la más cercana)
4. Esperá ~2 minutos a que se cree

### 2. Crear las tablas

1. En el dashboard de Supabase, andá a **SQL Editor** (menú lateral)
2. Click en **New query**
3. Copiá TODO el contenido del archivo `supabase-schema.sql` y pegalo ahí
4. Click en **Run** (o Ctrl+Enter)

Deberías ver algo como *"Success. No rows returned"*. Ya tenés:
- Tabla `perfiles` (linkeada con Auth)
- Tabla `socios` con los 22 socios cargados
- Tabla `partidos` con los 4 partidos de la jornada 12
- Tabla `puntos` (historial del marcador)
- Tabla `historial_partidos` con 5 partidos jugados por Bruno
- Políticas RLS y trigger automático de creación de perfiles

### 3. Crear los usuarios demo

En Supabase, andá a **Authentication → Users** y click en **Add user → Create new user**.

**Usuario admin:**
- Email: `fernando.omonte@clubunion.bo`
- Password: `123456`
- ✅ Marcá **Auto Confirm User**

Después de crearlo, copiá su UUID (el ID que aparece en la lista). Luego andá a **SQL Editor** y ejecutá:

```sql
UPDATE perfiles
SET nombre = 'Fernando Omonte',
    usuario = 'fernando.omonte',
    rol = 'admin',
    iniciales = 'FO',
    titulo_rol = 'Fiscal principal',
    color_avatar = 'bg-orange-300',
    texto_avatar = 'text-orange-900'
WHERE id = 'PEGAR_UUID_AQUI';
```

**Usuario jugador:**
- Email: `bruno.meneses@clubunion.bo`
- Password: `123456`
- ✅ Marcá **Auto Confirm User**

Copiá su UUID y ejecutá:

```sql
UPDATE perfiles
SET nombre = 'Bruno Meneses',
    usuario = 'bruno.meneses',
    rol = 'jugador',
    iniciales = 'BM',
    titulo_rol = 'Jugador Cat. A',
    color_avatar = 'bg-brand-600',
    texto_avatar = 'text-white',
    ranking = 3,
    puntos = 135,
    victorias = 12,
    derrotas = 6
WHERE id = 'PEGAR_UUID_AQUI';
```

### 4. Copiar las credenciales del proyecto

En Supabase, andá a **Project Settings → API**. Copiá:
- **Project URL** (algo como `https://abcdefgh.supabase.co`)
- **anon public key** (empieza con `eyJhbGci...`)

### 5. Configurar el proyecto local

En la raíz del proyecto, creá el archivo `.env`:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Pegá los valores que copiaste de Supabase.

### 6. Correr localmente

```bash
npm install
npm run dev
```

Abrí `http://localhost:5173`. En la pantalla de login, usá los botones amarillos "Usar →" para autocompletar las credenciales demo. Todo lo que hagas (crear partidos, cambiar el marcador, agregar socios) queda guardado en Supabase.

---

## Deploy en Vercel

### 1. Subir el código a GitHub

```bash
git init
git add .
git commit -m "Prototipo Los Infantinos"
git branch -M main
git remote add origin https://github.com/tu-usuario/club-union-losinfantinos.git
git push -u origin main
```

### 2. Conectar con Vercel

1. Entrá a https://vercel.com y hacé login con GitHub
2. Click en **Add New → Project**
3. Seleccioná el repo `club-union-losinfantinos`
4. En **Environment Variables**, agregá dos variables:
   - `VITE_SUPABASE_URL` = tu URL de Supabase
   - `VITE_SUPABASE_ANON_KEY` = tu clave anon
5. Click en **Deploy**

En ~1 minuto tenés tu URL pública: `https://club-union-losinfantinos.vercel.app`

Cada `git push` a main hace deploy automático.

---

## Estructura del proyecto

```
src/
├── main.jsx
├── App.jsx
├── index.css
├── lib/
│   └── supabase.js              Cliente Supabase + mapeos snake_case ↔ camelCase
├── store/
│   └── AppStore.jsx             Estado global sincronizado con Supabase
├── components/
│   ├── ui/                      Avatar, Boton, Tarjeta, Etiqueta, Modal, Toast
│   └── layout/                  BarraLateralAdmin, NavegacionInferior, Marcos
└── screens/
    ├── PantallaIngreso.jsx      Login con Supabase Auth
    ├── PanelAdministrador.jsx   Dashboard con partidos del día
    ├── DetallePartido.jsx       Configuración antes de iniciar
    ├── MarcadorEnVivo.jsx       Cronómetro + detección automática de sets
    ├── PantallaSocios.jsx       Con paginación real de 10 por página
    ├── PantallaBrackets.jsx     Bracket relámpago
    ├── CrearPartido.jsx         Formulario con selectores
    ├── PanelJugador.jsx         Dashboard del jugador
    ├── PantallaFixture.jsx      Calendario del torneo
    ├── PantallaRanking.jsx      Ranking con podio
    ├── PantallaHistorial.jsx    Partidos jugados con estadísticas
    └── PantallaCuenta.jsx       Perfil y configuración

supabase-schema.sql              SQL completo para copiar y pegar en Supabase
.env.example                     Plantilla de variables de entorno
```

## Cosas a tener en cuenta

- **Optimistic updates**: al crear/actualizar algo, la interfaz cambia primero y después se persiste en Supabase. Si falla la persistencia, muestra un aviso.
- **Sesión persistente**: Supabase guarda el token en el localStorage, así que si recargás la página seguís logueado.
- **RLS**: por defecto está todo abierto para lectura pública y solo escritura para usuarios autenticados. Si querés más restricción, editá las políticas en el schema.
- **Realtime**: Supabase ofrece realtime gratis. Si querés que el marcador se sincronice entre dispositivos en vivo, se puede agregar después.
