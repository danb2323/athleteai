// Lightweight smoke tests using Node's built-in test runner + supertest-style
// raw fetch against an in-memory app instance. Demonstrates testing
// practice without pulling in a heavy framework for a portfolio project.
//
// Prerequisite: run `npx prisma generate` once before `npm test` — the app
// imports the generated Prisma client at startup. (No live database is
// required for these particular tests; they only exercise routing, input
// validation, and the auth guard.)
import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

const app = createApp();

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });

test("GET /api/health returns ok", async () => {
  const server = await startServer();
  const { port } = server.address();
  const res = await fetch(`http://localhost:${port}/api/health`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  server.close();
});

test("POST /api/auth/login rejects invalid payload with 400", async () => {
  const server = await startServer();
  const { port } = server.address();
  const res = await fetch(`http://localhost:${port}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-an-email" }),
  });
  assert.equal(res.status, 400);
  server.close();
});

test("Protected route rejects request with no token", async () => {
  const server = await startServer();
  const { port } = server.address();
  const res = await fetch(`http://localhost:${port}/api/auth/me`);
  assert.equal(res.status, 401);
  server.close();
});
