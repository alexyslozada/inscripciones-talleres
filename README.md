# Inscripciones a talleres

Aplicación para listar talleres e inscribirse en ellos.

_Última actualización: 19 de diciembre de 2026._

| Carpeta | Contenido |
|---|---|
| `db/` | Esquema (`01-schema.sql`) y datos de ejemplo (`02-datos.sql`) de PostgreSQL |
| `api/` | API REST con Express 5, `pg` y TypeScript |
| `web/` | Frontend con React 19 y Vite |

## Requisitos

- Podman con `podman compose` (o Docker con `docker compose`)
- Node.js y npm

## Cómo levantar el proyecto

Cada parte se levanta en su propia terminal, desde la raíz del repositorio y en este orden.

### 1. Base de datos

```sh
podman compose up -d
```

Levanta PostgreSQL 18 en `localhost:5432` con usuario, contraseña y base `talleres`. Al crear el volumen por primera vez se ejecutan los scripts de `db/`, que crean las tablas y cargan talleres e inscripciones de ejemplo.

Los scripts de `db/` solo se ejecutan cuando el volumen está vacío. Para recrear la base desde cero:

```sh
podman compose down -v && podman compose up -d
```

### 2. API

```sh
cd api
npm install
npm run dev
```

Queda escuchando en http://localhost:3000 y se reinicia sola al cambiar el código.

Variables de entorno opcionales:

| Variable | Valor por defecto |
|---|---|
| `DATABASE_URL` | `postgres://talleres:talleres@localhost:5432/talleres` |
| `PORT` | `3000` |

Otros scripts: `npm test` ejecuta las pruebas y `npm run typecheck` revisa los tipos.

### 3. Frontend

```sh
cd web
npm install
npm run dev
```

Queda en http://localhost:5173. Vite redirige las peticiones a `/api` hacia la API en `localhost:3000`, así que la API debe estar corriendo.

## Cómo correr los tests

Los tests de la API usan `node:test` y están junto al código (`src/*.test.ts`). Desde la raíz del repositorio:

```sh
cd api
npm install
npm run typecheck
npm test
```

`npm run typecheck` revisa los tipos con `tsc --noEmit` sin generar archivos, y `npm test` ejecuta todos los `src/**/*.test.ts`. Los tests actuales no necesitan la base de datos levantada.

## Endpoints de la API

Todas las respuestas son JSON. Los errores tienen la forma `{ "error": "mensaje" }`.

### `GET /api/talleres`

Devuelve todos los talleres ordenados por fecha, con la cantidad de inscritos.

```json
[
  {
    "id": 1,
    "titulo": "Introducción a Git",
    "descripcion": "Aprende a versionar tu código...",
    "fecha": "2027-01-14T23:00:00.000Z",
    "cupo": 20,
    "inscritos": 3
  }
]
```

### `GET /api/talleres/:id/inscripciones`

Devuelve las inscripciones del taller `:id`, de la más antigua a la más reciente.

```json
[
  {
    "id": 7,
    "nombre": "Ana Torres",
    "email": "ana.torres@example.com",
    "creado_en": "2026-12-17T03:30:00.000Z"
  }
]
```

Errores:

| Código | Mensaje | Cuándo |
|---|---|---|
| 400 | El id del taller no es válido | `:id` no es un entero positivo |
| 404 | El taller no existe | No hay un taller con ese id |
| 500 | Error interno del servidor | Cualquier otro error |

### `POST /api/talleres/:id/inscripciones`

Inscribe a una persona en el taller `:id`.

Cuerpo:

```json
{ "nombre": "Ana Torres", "email": "ana.torres@example.com" }
```

El nombre y el email se guardan sin espacios al inicio ni al final, y el email en minúsculas.

Respuesta `201 Created`:

```json
{
  "id": 7,
  "taller_id": 1,
  "nombre": "Ana Torres",
  "email": "ana.torres@example.com",
  "creado_en": "2026-12-17T03:30:00.000Z"
}
```

Errores:

| Código | Mensaje | Cuándo |
|---|---|---|
| 400 | El id del taller no es válido | `:id` no es un entero positivo |
| 400 | El nombre y el email son obligatorios | Falta el nombre o el email, o están vacíos |
| 400 | El email no tiene un formato válido | El email no pasa la validación |
| 404 | El taller no existe | No hay un taller con ese id |
| 409 | Ese email ya está inscrito en este taller | El email ya tiene una inscripción en ese taller |
| 500 | Error interno del servidor | Cualquier otro error |

### `DELETE /api/talleres/:id/inscripciones/:inscripcionId`

Cancela la inscripción `:inscripcionId` del taller `:id`.

Respuesta `204 No Content`, sin cuerpo.

Errores:

| Código | Mensaje | Cuándo |
|---|---|---|
| 400 | El id del taller no es válido | `:id` no es un entero positivo |
| 400 | El id de la inscripción no es válido | `:inscripcionId` no es un entero positivo |
| 404 | La inscripción no existe | No hay una inscripción con ese id en ese taller |
| 500 | Error interno del servidor | Cualquier otro error |

### `PATCH /api/talleres/:id/inscripciones/:inscripcionId`

Cambia el email de la inscripción `:inscripcionId` del taller `:id`.

Cuerpo:

```json
{ "email": "ana.torres@example.com" }
```

Respuesta `200 OK` con la inscripción actualizada:

```json
{
  "id": 7,
  "taller_id": 1,
  "nombre": "Ana Torres",
  "email": "ana.torres@example.com",
  "creado_en": "2026-12-01T15:04:05.000Z"
}
```

Errores:

| Código | Mensaje | Cuándo |
|---|---|---|
| 400 | El id del taller no es válido | `:id` no es un entero positivo |
| 400 | El id de la inscripción no es válido | `:inscripcionId` no es un entero positivo |
| 400 | El email es obligatorio | Falta `email` o está vacío |
| 400 | El email no tiene un formato válido | `email` no tiene forma de email |
| 404 | La inscripción no existe | No hay una inscripción con ese id en ese taller |
| 409 | Ese email ya está inscrito en este taller | Otra inscripción del mismo taller ya usa ese email |
| 500 | Error interno del servidor | Cualquier otro error |
