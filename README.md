# Inscripciones a talleres

```sh
podman compose up -d          # PostgreSQL 18 con el esquema y los datos de db/
cd api && npm install && npm run dev   # API en http://localhost:3000
cd web && npm install && npm run dev   # Web en http://localhost:5173
```

Los scripts de `db/` solo se ejecutan cuando el volumen está vacío. Para recrear la base:
`podman compose down -v && podman compose up -d`.
