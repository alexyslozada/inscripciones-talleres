---
name: crear-endpoint
description: Crea un endpoint nuevo en la API de inscripciones a talleres (Express + PostgreSQL) con la estructura del equipo, con migración si hace falta, test con node:test y README.
when_to_use: Cuando pidan agregar, crear o exponer una ruta o un endpoint de la API, aunque no digan «endpoint». Ejemplos: «lista los inscritos de un taller», «permite cancelar una inscripción», «agrega una ruta para editar un taller».
---

# Crear un endpoint en la API

Sigue estos pasos en orden. No te saltes ninguno.

## 1. Entender el pedido

Antes de escribir código, deja claro (pregunta lo que falte):

- Método y ruta. Rutas en español y en plural, bajo `/api` (ej.: `GET /api/talleres/:id/inscripciones`).
- Qué recibe (params, query, body) y qué devuelve con éxito.
- Qué errores puede dar y con qué código.
- Si necesita cambiar el esquema de la base de datos.

## 2. Migración (solo si hace falta)

- Si el endpoint necesita tablas o columnas nuevas, crea un archivo nuevo y numerado en `db/` con el siguiente número libre (`03-...sql`, `04-...sql`).
- Nunca edites un `.sql` que ya existe.
- Si no hace falta cambiar el esquema, dilo y sigue.

## 3. Endpoint

En `api/src/app.ts`, junto a los demás endpoints y antes del middleware de errores:

- Valida los ids de la ruta: entero positivo, si no → `400`.
- SQL siempre con parámetros (`$1`, `$2`…), nunca concatenando strings.
- Mensajes de error en español con la forma `{ "error": "mensaje" }`.
- Códigos: `200` lectura, `201` creación, `204` borrado sin cuerpo, `400` datos inválidos, `404` no existe, `409` conflicto.
- Si toca varias tablas o debe ser atómico, usa una transacción como en `POST /api/talleres/:id/inscripciones`.

## 4. Test

En `api/src/app.test.ts`, un `describe` con el método y la ruta. Como mínimo, un test por cada `400`. Sigue el patrón del archivo: el servidor arranca en el puerto `0` en `before()` y se prueba con `fetch`.

## 5. README

Agrega la sección del endpoint en `README.md`, en «Endpoints de la API», con el mismo formato que las demás: descripción, ejemplo de respuesta y tabla de errores.

## 6. Comprobar

En `api/`:

```bash
npm run typecheck
npm test
```

Si algo falla, corrígelo antes de terminar. Al final, resume qué archivos tocaste.
