import express from "express";
import { pool } from "./db.js";
import { esEmailValido } from "./validacion.js";

export const app = express();
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  let temporizador: NodeJS.Timeout | undefined;
  try {
    const timeout = new Promise<never>((_resolve, reject) => {
      temporizador = setTimeout(() => reject(new Error("Tiempo de espera agotado")), 2000);
    });
    await Promise.race([pool.query("SELECT 1"), timeout]);
    res.json({ estado: "ok", baseDeDatos: "ok" });
  } catch (err) {
    console.error("Health check: falló la conexión a PostgreSQL", err);
    res.status(503).json({ estado: "error", baseDeDatos: "sin conexión" });
  } finally {
    clearTimeout(temporizador);
  }
});

app.get("/api/talleres", async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT t.id, t.titulo, t.descripcion, t.fecha, t.cupo,
           count(i.id)::int AS inscritos
    FROM talleres t
    LEFT JOIN inscripciones i ON i.taller_id = t.id
    GROUP BY t.id
    ORDER BY t.fecha
  `);
  res.json(rows);
});

app.get("/api/talleres/:id/inscripciones", async (req, res) => {
  const tallerId = Number(req.params.id);
  if (!Number.isInteger(tallerId) || tallerId <= 0) {
    res.status(400).json({ error: "El id del taller no es válido" });
    return;
  }

  const taller = await pool.query("SELECT 1 FROM talleres WHERE id = $1", [tallerId]);
  if (taller.rowCount === 0) {
    res.status(404).json({ error: "El taller no existe" });
    return;
  }

  const { rows } = await pool.query(
    `SELECT id, nombre, email, creado_en
     FROM inscripciones
     WHERE taller_id = $1
     ORDER BY creado_en`,
    [tallerId],
  );
  res.json(rows);
});

app.post("/api/talleres/:id/inscripciones", async (req, res) => {
  const tallerId = Number(req.params.id);
  if (!Number.isInteger(tallerId) || tallerId <= 0) {
    res.status(400).json({ error: "El id del taller no es válido" });
    return;
  }

  const nombre = typeof req.body?.nombre === "string" ? req.body.nombre.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!nombre || !email) {
    res.status(400).json({ error: "El nombre y el email son obligatorios" });
    return;
  }
  if (!esEmailValido(email)) {
    res.status(400).json({ error: "El email no tiene un formato válido" });
    return;
  }

  // Transacción: el FOR UPDATE bloquea la fila del taller, así dos inscripciones
  // al mismo tiempo no pueden pasarse del cupo.
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    const taller = await cliente.query("SELECT cupo FROM talleres WHERE id = $1 FOR UPDATE", [
      tallerId,
    ]);
    if (taller.rowCount === 0) {
      await cliente.query("ROLLBACK");
      res.status(404).json({ error: "El taller no existe" });
      return;
    }

    // Se cuenta después de tener el bloqueo: así se ven las inscripciones que acaban de entrar.
    const inscritos = await cliente.query(
      "SELECT count(*)::int AS total FROM inscripciones WHERE taller_id = $1",
      [tallerId],
    );
    if (inscritos.rows[0].total >= taller.rows[0].cupo) {
      await cliente.query("ROLLBACK");
      res.status(409).json({ error: "El taller ya no tiene cupo" });
      return;
    }

    const { rows } = await cliente.query(
      `INSERT INTO inscripciones (taller_id, nombre, email)
       VALUES ($1, $2, $3)
       RETURNING id, taller_id, nombre, email, creado_en`,
      [tallerId, nombre, email],
    );
    await cliente.query("COMMIT");
    res.status(201).json(rows[0]);
  } catch (err) {
    await cliente.query("ROLLBACK");
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "Ese email ya está inscrito en este taller" });
      return;
    }
    throw err;
  } finally {
    cliente.release();
  }
});

app.delete("/api/talleres/:id/inscripciones/:inscripcionId", async (req, res) => {
  const tallerId = Number(req.params.id);
  const inscripcionId = Number(req.params.inscripcionId);
  if (!Number.isInteger(tallerId) || tallerId <= 0) {
    res.status(400).json({ error: "El id del taller no es válido" });
    return;
  }
  if (!Number.isInteger(inscripcionId) || inscripcionId <= 0) {
    res.status(400).json({ error: "El id de la inscripción no es válido" });
    return;
  }

  const { rowCount } = await pool.query(
    "DELETE FROM inscripciones WHERE id = $1 AND taller_id = $2",
    [inscripcionId, tallerId],
  );
  if (rowCount === 0) {
    res.status(404).json({ error: "La inscripción no existe" });
    return;
  }
  res.status(204).end();
});

app.patch("/api/talleres/:id/inscripciones/:inscripcionId", async (req, res) => {
  const tallerId = Number(req.params.id);
  const inscripcionId = Number(req.params.inscripcionId);
  if (!Number.isInteger(tallerId) || tallerId <= 0) {
    res.status(400).json({ error: "El id del taller no es válido" });
    return;
  }
  if (!Number.isInteger(inscripcionId) || inscripcionId <= 0) {
    res.status(400).json({ error: "El id de la inscripción no es válido" });
    return;
  }

  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email) {
    res.status(400).json({ error: "El email es obligatorio" });
    return;
  }
  if (!esEmailValido(email)) {
    res.status(400).json({ error: "El email no tiene un formato válido" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `UPDATE inscripciones SET email = $1
       WHERE id = $2 AND taller_id = $3
       RETURNING id, taller_id, nombre, email, creado_en`,
      [email, inscripcionId, tallerId],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "La inscripción no existe" });
      return;
    }
    res.json(rows[0]);
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "Ese email ya está inscrito en este taller" });
      return;
    }
    throw err;
  }
});

app.use(
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor" });
  },
);
