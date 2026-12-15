CREATE TABLE talleres (
  id          SERIAL PRIMARY KEY,
  titulo      TEXT        NOT NULL,
  descripcion TEXT        NOT NULL,
  fecha       TIMESTAMPTZ NOT NULL,
  cupo        INTEGER     NOT NULL CHECK (cupo > 0)
);

CREATE TABLE inscripciones (
  id         SERIAL PRIMARY KEY,
  taller_id  INTEGER     NOT NULL REFERENCES talleres(id),
  nombre     TEXT        NOT NULL,
  email      TEXT        NOT NULL,
  creada_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
