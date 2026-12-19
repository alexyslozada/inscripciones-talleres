import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { app } from "./app.js";

let server: Server;
let baseUrl: string;

before(() => {
  // Puerto 0: el sistema elige uno libre, así el test no choca con `npm run dev`
  server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://localhost:${port}`;
});

after(() => {
  server.close();
});

function inscribir(tallerId: string, cuerpo: object) {
  return fetch(`${baseUrl}/api/talleres/${tallerId}/inscripciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
}

describe("POST /api/talleres/:id/inscripciones", () => {
  test("responde 400 si el id del taller no es válido", async () => {
    const res = await inscribir("abc", { nombre: "Ana", email: "ana@ejemplo.com" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El id del taller no es válido" });
  });

  test("responde 400 si faltan el nombre o el email", async () => {
    const res = await inscribir("1", { nombre: "Ana" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El nombre y el email son obligatorios" });
  });

  test("responde 400 si el email no tiene formato válido", async () => {
    const res = await inscribir("1", { nombre: "Ana", email: "ana-sin-arroba" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El email no tiene un formato válido" });
  });
});

describe("DELETE /api/talleres/:id/inscripciones/:inscripcionId", () => {
  test("responde 400 si el id del taller no es válido", async () => {
    const res = await fetch(`${baseUrl}/api/talleres/abc/inscripciones/1`, { method: "DELETE" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El id del taller no es válido" });
  });

  test("responde 400 si el id de la inscripción no es válido", async () => {
    const res = await fetch(`${baseUrl}/api/talleres/1/inscripciones/0`, { method: "DELETE" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El id de la inscripción no es válido" });
  });
});

describe("GET /api/talleres/:id/inscripciones", () => {
  test("responde 400 si el id del taller no es válido", async () => {
    const res = await fetch(`${baseUrl}/api/talleres/abc/inscripciones`);

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El id del taller no es válido" });
  });
});

describe("PATCH /api/talleres/:id/inscripciones/:inscripcionId", () => {
  function cambiarEmail(tallerId: string, inscripcionId: string, cuerpo: object) {
    return fetch(`${baseUrl}/api/talleres/${tallerId}/inscripciones/${inscripcionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
  }

  test("responde 400 si el id del taller no es válido", async () => {
    const res = await cambiarEmail("abc", "1", { email: "ana@ejemplo.com" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El id del taller no es válido" });
  });

  test("responde 400 si el id de la inscripción no es válido", async () => {
    const res = await cambiarEmail("1", "0", { email: "ana@ejemplo.com" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El id de la inscripción no es válido" });
  });

  test("responde 400 si falta el email", async () => {
    const res = await cambiarEmail("1", "1", {});

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El email es obligatorio" });
  });

  test("responde 400 si el email no tiene formato válido", async () => {
    const res = await cambiarEmail("1", "1", { email: "ana-sin-arroba" });

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "El email no tiene un formato válido" });
  });
});
