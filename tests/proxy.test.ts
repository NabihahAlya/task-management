import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

const visit = (cookie = "") => proxy(new NextRequest("http://localhost:3000/dashboard", { headers: { cookie } }));

test("tanpa sesi diarahkan ke /login", () => {
  const response = visit();
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "http://localhost:3000/login");
});

test("dengan cookie sesi diteruskan", () => {
  for (const name of ["authjs.session-token", "__Secure-authjs.session-token", "authjs.session-token.0"]) {
    assert.equal(visit(`${name}=x`).headers.get("location"), null);
  }
});
