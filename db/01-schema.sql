CREATE TABLE talleres (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo      text        NOT NULL,
  descripcion text        NOT NULL,
  fecha       timestamptz NOT NULL,
  cupo        integer     NOT NULL CHECK (cupo > 0)
);

CREATE TABLE inscripciones (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  taller_id integer     NOT NULL REFERENCES talleres (id) ON DELETE CASCADE,
  nombre    text        NOT NULL,
  email     text        NOT NULL,
  creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (taller_id, email)
);

CREATE INDEX inscripciones_taller_id_idx ON inscripciones (taller_id);
