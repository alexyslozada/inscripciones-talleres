INSERT INTO talleres (titulo, descripcion, fecha, cupo) VALUES
  ('Introducción a Git',
   'Aprende a versionar tu código: commits, ramas, merges y cómo colaborar en equipo.',
   '2027-01-14 18:00-05', 20),
  ('TypeScript desde cero',
   'Tipos, interfaces, genéricos y cómo migrar un proyecto de JavaScript a TypeScript.',
   '2027-01-21 18:00-05', 25),
  ('SQL práctico con PostgreSQL',
   'Consultas, joins, agregaciones e índices con ejemplos reales.',
   '2027-01-28 18:00-05', 15),
  ('React para principiantes',
   'Componentes, estado, efectos y formularios construyendo una app pequeña.',
   '2027-02-04 18:00-05', 30);

INSERT INTO inscripciones (taller_id, nombre, email) VALUES
  (1, 'Ana Torres',     'ana.torres@example.com'),
  (1, 'Luis Gómez',     'luis.gomez@example.com'),
  (1, 'María Pérez',    'maria.perez@example.com'),
  (2, 'Carlos Ruiz',    'carlos.ruiz@example.com'),
  (2, 'Sofía Herrera',  'sofia.herrera@example.com'),
  (3, 'Jorge Castillo', 'jorge.castillo@example.com');
