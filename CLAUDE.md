@AGENTS.md

# Inscripciones a talleres

App web para publicar talleres e inscribirse. Monorepo sin workspaces:

- `api/`: Node + TypeScript, Express 5 y `pg`. Todo en `src/server.ts`; la conexión en `src/db.ts`.
- `web/`: React + TypeScript con Vite. La app está en `src/App.tsx`; el proxy de `/api` al puerto 3000 está en `vite.config.ts`.
- `db/`: PostgreSQL 18. `compose.yaml` monta esta carpeta en `docker-entrypoint-initdb.d`: los scripts solo corren cuando el volumen está vacío.

## Comandos

- Base de datos: `docker compose up -d` (o `podman compose up -d`).
- API: `cd api && npm run dev` (puerto 3000).
- Frontend: `cd web && npm run dev` (puerto 5173).

## Reglas

- Todavía no hay validación de cupos: inscribirse en un taller lleno funciona. Es a propósito; se agrega más adelante.
