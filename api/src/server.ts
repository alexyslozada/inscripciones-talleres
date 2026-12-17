import express from "express";
import { pool } from "./db.js";
import { esEmailValido } from "./validacion.js";

const app = express();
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

  const taller = await pool.query("SELECT 1 FROM talleres WHERE id = $1", [tallerId]);
  if (taller.rowCount === 0) {
    res.status(404).json({ error: "El taller no existe" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO inscripciones (taller_id, nombre, email)
       VALUES ($1, $2, $3)
       RETURNING id, taller_id, nombre, email, creado_en`,
      [tallerId, nombre, email],
    );
    res.status(201).json(rows[0]);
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

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});
