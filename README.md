# Inscripciones a talleres

App web para publicar talleres e inscribirse en ellos.

- `api/`: API en Node + TypeScript (Express 5 y `pg`).
- `web/`: frontend en React + TypeScript (Vite).
- `db/`: esquema y datos de ejemplo de PostgreSQL.

## Requisitos

- Node.js 24 o superior.
- Docker o Podman con compose.

## Cómo levantarla

1. Base de datos (crea las tablas y carga los datos de ejemplo la primera vez):

   ```bash
   docker compose up -d     # o: podman compose up -d
   ```

2. API, en <http://localhost:3000>:

   ```bash
   cd api
   npm install
   npm run dev
   ```

3. Frontend, en <http://localhost:5173>:

   ```bash
   cd web
   npm install
   npm run dev
   ```

El frontend envía las rutas `/api` a la API mediante el proxy de Vite.

## Endpoints

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/health` | Estado de la API y de la conexión a PostgreSQL |
| GET | `/api/talleres` | Talleres con la cantidad de inscritos |
| POST | `/api/talleres/:id/inscripciones` | Inscribe a una persona (`nombre`, `email`) |
