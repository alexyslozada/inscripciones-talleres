import express from "express";
import { pool } from "./db.js";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const app = express();
app.use(express.json());

// Estado de la API y de la base de datos
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "error", db: "sin conexión" });
  }
});

// Lista de talleres con la cantidad de inscritos
app.get("/api/talleres", async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT t.id, t.titulo, t.descripcion, t.fecha, t.cupo,
           COUNT(i.id)::int AS inscritos
    FROM talleres t
    LEFT JOIN inscripciones i ON i.taller_id = t.id
    GROUP BY t.id
    ORDER BY t.fecha
  `);
  res.json(rows);
});

// Inscribir a una persona en un taller
app.post("/api/talleres/:id/inscripciones", async (req, res) => {
  const tallerId = Number(req.params.id);
  const { nombre, email } = req.body ?? {};

  if (!nombre || !email) {
    res.status(400).json({ error: "nombre y email son obligatorios" });
    return;
  }

  if (!EMAIL_VALIDO.test(email)) {
    res.status(400).json({ error: "el email no tiene un formato válido" });
    return;
  }

  const { rows } = await pool.query(
    `INSERT INTO inscripciones (taller_id, nombre, email)
     VALUES ($1, $2, $3)
     RETURNING id, taller_id, nombre, email, creada_en`,
    [tallerId, nombre, email],
  );
  res.status(201).json(rows[0]);
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});
