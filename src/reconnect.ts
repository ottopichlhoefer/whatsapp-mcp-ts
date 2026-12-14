// Local addition: reconnect delay. Without it a lost network makes the daemon
// open tens of thousands of sockets per hour. See service/README-local.md.
export const RECONNECT_MIN_MS = 2_000;
export const RECONNECT_MAX_MS = 300_000;
// A connection has to last this long before the delay starts from 2 s again.
export const STABLE_MS = 60_000;

export function makeReconnectDelay(now: () => number = Date.now) {
  let failures = 0;
  let openedAt: number | null = null;
  return {
    opened(): void {
      openedAt = now();
    },
    // Milliseconds to wait before the next attempt; doubles per failure.
    next(): number {
      if (openedAt !== null && now() - openedAt >= STABLE_MS) failures = 0;
      openedAt = null;
      const delay = Math.min(RECONNECT_MIN_MS * 2 ** failures, RECONNECT_MAX_MS);
      if (delay < RECONNECT_MAX_MS) failures++;
      return delay;
    },
  };
}
