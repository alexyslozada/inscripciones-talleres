INSERT INTO talleres (titulo, descripcion, fecha, cupo) VALUES
  ('Git desde cero', 'Commits, ramas y pull requests sin miedo.', '2027-01-20 18:00-05', 20),
  ('React para principiantes', 'Componentes, estado y tu primera app.', '2027-01-27 18:00-05', 25),
  ('SQL en una tarde', 'Consultas, joins y agregaciones con PostgreSQL.', '2027-02-03 18:00-05', 15),
  ('Docker práctico', 'Imágenes, contenedores y compose.', '2027-02-10 18:00-05', 3);

INSERT INTO inscripciones (taller_id, nombre, email) VALUES
  (1, 'Ana Torres', 'ana@example.com'),
  (1, 'Luis Pérez', 'luis@example.com'),
  (2, 'Ana Torres', 'ana@example.com'),
  (4, 'Carla Ruiz', 'carla@example.com'),
  (4, 'Diego Mora', 'diego@example.com'),
  (4, 'Sofía León', 'sofia@example.com');
