import { test } from "node:test";
import assert from "node:assert/strict";
import { makeReconnectDelay, STABLE_MS } from "../../src/reconnect.ts";

test("doubles from 2 s and stays at 5 min", () => {
  const d = makeReconnectDelay(() => 0);
  const got = Array.from({ length: 10 }, () => d.next() / 1000);
  assert.deepEqual(got, [2, 4, 8, 16, 32, 64, 128, 256, 300, 300]);
});

test("starts again at 2 s only after a stable connection", () => {
  let t = 0;
  const d = makeReconnectDelay(() => t);
  d.next();
  d.next();
  d.opened();
  t += STABLE_MS - 1;
  assert.equal(d.next(), 8000);
  d.opened();
  t += STABLE_MS;
  assert.equal(d.next(), 2000);
});
