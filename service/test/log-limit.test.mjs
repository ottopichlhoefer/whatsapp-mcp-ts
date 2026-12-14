import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { once } from "node:events";
import { tmpdir } from "node:os";
import path from "node:path";
import { pino } from "pino";
import { rotateIfLarge } from "../lib/log-limit.mjs";

test("moves a large log aside and keeps logging to a new file", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "wa-log-"));
  const log = path.join(dir, "wa-logs.txt");
  const old = path.join(dir, "wa-logs.old.log");
  const dest = pino.destination(log);
  await once(dest, "ready");
  const logger = pino(dest);
  try {
    logger.info("first");
    dest.flushSync();
    assert.equal(rotateIfLarge(dest, log, old, 1_000_000), false);
    const reopened = once(dest, "ready");
    assert.equal(rotateIfLarge(dest, log, old, 10), true);
    await reopened;
    logger.info("second");
    dest.flushSync();
    assert.match(readFileSync(old, "utf8"), /first/);
    assert.match(readFileSync(log, "utf8"), /second/);
    assert.doesNotMatch(readFileSync(log, "utf8"), /first/);
  } finally {
    dest.destroy();
    rmSync(dir, { recursive: true, force: true });
  }
});
