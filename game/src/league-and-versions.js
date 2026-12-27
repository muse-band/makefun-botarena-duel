// Leaderboard round-robin + version comparison on identical seeds.
import { runDuel } from "./duel-engine.js";
export function roundRobin(bots, seedBase = 1000) {
  const table = bots.map((b) => ({ id: b.id, name: b.name, color: b.color, w: 0, d: 0, l: 0, pts: 0, scored: 0, duels: 0 }));
  const byId = Object.fromEntries(table.map((t) => [t.id, t]));
  let pair = 0;
  for (let i = 0; i < bots.length; i++) for (let j = i + 1; j < bots.length; j++) {
    const log = runDuel(bots[i], bots[j], seedBase + pair * 17); pair++;
    const a = byId[bots[i].id], b = byId[bots[j].id];
    a.scored += log.totalX; b.scored += log.totalY; a.duels++; b.duels++;
    if (log.winner === "draw") { a.d++; b.d++; a.pts++; b.pts++; }
    else if (log.winner === bots[i].id) { a.w++; b.l++; a.pts += 3; }
    else { b.w++; a.l++; b.pts += 3; }
  }
  return table.sort((x, y) => y.pts - x.pts || y.scored / y.duels - x.scored / x.duels)
    .map((t) => ({ ...t, avg: (t.scored / t.duels).toFixed(1) }));
}
export function compareVersions(botX, botY, opponents, seeds = [4242, 777, 20261227]) {
  const rows = [], changed = [];
  let totX = 0, totY = 0;
  for (const opp of opponents) for (const seed of seeds) {
    const lx = runDuel(botX, opp, seed), ly = runDuel(botY, opp, seed);
    totX += lx.totalX; totY += ly.totalX;
    rows.push({ opp: opp.name, seed, x: lx.totalX, y: ly.totalX, oppX: lx.totalY, oppY: ly.totalY });
    const flat = (log) => [...log.halves[0], ...log.halves[1]];
    flat(lx).forEach((r, k) => {
      const s = flat(ly)[k];
      const wx = r.winner === "A" && r.half === 1 || r.winner === "B" && r.half === 2;
      const wy = s.winner === "A" && s.half === 1 || s.winner === "B" && s.half === 2;
      if (wx !== wy) changed.push({ opp: opp.name, seed, half: r.half, n: r.n, goods: r.goods, xBid: r.half === 1 ? r.bidA : r.bidB, yBid: s.half === 1 ? s.bidA : s.bidB, xWon: wx });
    });
  }
  return { rows, changed: changed.slice(0, 14), totX, totY, delta: totY - totX };
}
