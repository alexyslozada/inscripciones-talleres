@AGENTS.md

# Inscripciones a talleres

App web para publicar talleres e inscribirse. Monorepo sin workspaces:

- `api/`: Node + TypeScript, Express 5 y `pg`. Las rutas en `src/app.ts` (exporta `app`), el arranque en `src/server.ts` y la conexión en `src/db.ts`. Tests con `node:test` junto al código (`src/*.test.ts`).
- `web/`: React + TypeScript con Vite. La app está en `src/App.tsx`; el proxy de `/api` al puerto 3000 está en `vite.config.ts`.
- `db/`: PostgreSQL 18. `compose.yaml` monta esta carpeta en `docker-entrypoint-initdb.d`: los scripts solo corren cuando el volumen está vacío.

## Comandos

- Base de datos: `docker compose up -d` (o `podman compose up -d`).
- API: `cd api && npm run dev` (puerto 3000). Tests: `npm test`. Tipos: `npm run typecheck`.
- Frontend: `cd web && npm run dev` (puerto 5173). Lint: `npm run lint`.
