# Convenciones del repo

- Textos de la interfaz y mensajes de error de la API en español.
- La API vive en `api/` y el frontend en `web/`: cada uno con su `package.json`. No mezclar dependencias.
- Consultas SQL siempre con parámetros (`$1`, `$2`…), nunca concatenando strings.
- Cambios de esquema en un archivo nuevo dentro de `db/`, numerado (`03-...sql`). No editar los existentes.
- Antes de terminar una tarea, compilar lo que se tocó: `npx tsc --noEmit` en `api/` o `npx tsc -b` en `web/`.
