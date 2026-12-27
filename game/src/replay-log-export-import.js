// Duel log export / import (JSON) + replay verification by re-running the seed.
import { runDuel, hashLog } from "./duel-engine.js";
import { botById } from "./bots.js";
export function exportDuelLog(log) {
  return JSON.stringify({ format: "botarena-log/v1", seed: log.seed, botX: log.botX, botY: log.botY,
    totalX: log.totalX, totalY: log.totalY, winner: log.winner, hash: log.hash, halves: log.halves }, null, 1);
}
export function importDuelLog(text) {
  const data = JSON.parse(text);
  if (data.format !== "botarena-log/v1") throw new Error("not a botarena-log/v1 file");
  const rerun = runDuel(botById(data.botX), botById(data.botY), data.seed);
  return { log: rerun, hashMatches: rerun.hash === data.hash, importedHash: data.hash };
}
export { hashLog };
