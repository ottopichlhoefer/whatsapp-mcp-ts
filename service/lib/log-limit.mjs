// Keeps wa-logs.txt bounded: past maxBytes the file becomes oldPath (replacing
// the previous one) and the pino destination opens a new file.
import { renameSync, statSync } from "node:fs";

export function rotateIfLarge(destination, logPath, oldPath, maxBytes) {
  let size;
  try {
    size = statSync(logPath).size;
  } catch (err) {
    if (err.code === "ENOENT") return false;
    throw err;
  }
  if (size < maxBytes) return false;
  renameSync(logPath, oldPath);
  destination.reopen();
  return true;
}
