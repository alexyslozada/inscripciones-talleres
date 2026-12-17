import { test } from "node:test";
import assert from "node:assert/strict";
import { esEmailValido } from "./validacion.js";

test("acepta emails con formato válido", () => {
  for (const email of ["ana@ejemplo.com", "luis.perez+talleres@correo.edu.pe", "a@b.co"]) {
    assert.equal(esEmailValido(email), true, email);
  }
});

test("rechaza emails con formato inválido", () => {
  for (const email of [
    "ana",
    "ana@",
    "@ejemplo.com",
    "ana@ejemplo",
    "ana@@ejemplo.com",
    "ana @ejemplo.com",
    "ana@ejemplo..com",
    "ana@.ejemplo.com",
    "ana@ejemplo.com.",
    `${"a".repeat(250)}@b.co`,
  ]) {
    assert.equal(esEmailValido(email), false, email);
  }
});
