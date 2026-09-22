import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Only the Cloudflare base class is stubbed; exercise the production fetch handler.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "cloudflare:workers") {
      return { url: "data:text/javascript,export class DurableObject {}", shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
const { default: worker } = await import("../workers/visit-counter.js");
const productionOrigin = "https://yaowenhu-pm.github.io";

function request(method = "POST", origin = productionOrigin, path = "/count") {
  return new Request(`https://counter.example${path}`, {
    method,
    headers: origin ? { Origin: origin } : {},
  });
}

test("production POST forwards the counter result and exact CORS origin", async () => {
  let calls = 0;
  const env = { VISIT_COUNTER: {
    idFromName(name) { assert.equal(name, "ai-product-playbook"); return "counter-id"; },
    get(id) {
      assert.equal(id, "counter-id");
      return { async fetch(url) {
        assert.equal(url, "https://counter/count");
        calls++;
        return Response.json({ total: 123, today: 4 });
      } };
    },
  } };
  const response = await worker.fetch(request(), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), productionOrigin);
  assert.deepEqual(await response.json(), { total: 123, today: 4 });
  assert.equal(calls, 1);
});

for (const origin of ["https://yaowenhu-uestc.github.io", "https://other.github.io", null]) {
  for (const method of ["POST", "OPTIONS"]) {
    test(`${method} rejects origin ${origin} before accessing storage`, async () => {
      const response = await worker.fetch(request(method, origin), {});
      assert.equal(response.status, 403);
      assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
    });
  }
}

test("production preflight allows POST without incrementing the counter", async () => {
  const response = await worker.fetch(request("OPTIONS"), {});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), productionOrigin);
  assert.equal(response.headers.get("Access-Control-Allow-Methods"), "POST, OPTIONS");
});

for (const method of ["GET", "HEAD", "PUT", "DELETE"]) {
  test(`${method} cannot increment the counter`, async () => {
    assert.equal((await worker.fetch(request(method), {})).status, 404);
  });
}
for (const method of ["POST", "OPTIONS"]) {
  test(`${method} requires the /count path`, async () => {
    assert.equal((await worker.fetch(request(method, productionOrigin, "/other"), {})).status, 404);
  });
}
