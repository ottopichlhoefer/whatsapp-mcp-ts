// Keeps wa-logs.txt bounded: past maxBytes the file becomes oldPath (replacing
// the previous one) and the pino destination opens a new file.
import { renameSync, statSync, truncateSync } from "node:fs";

function isLarge(logPath, maxBytes) {
  try {
    return statSync(logPath).size >= maxBytes;
  } catch (err) {
    if (err.code === "ENOENT") return false;
    throw err;
  }
}

export function rotateIfLarge(destination, logPath, oldPath, maxBytes) {
  if (!isLarge(logPath, maxBytes)) return false;
  renameSync(logPath, oldPath);
  destination.reopen();
  return true;
}

// For launchd.err.log: launchd holds the file open in append mode, so a rename
// would not redirect the output. Emptying it in place does work.
export function emptyIfLarge(logPath, maxBytes) {
  if (!isLarge(logPath, maxBytes)) return false;
  truncateSync(logPath);
  return true;
}
