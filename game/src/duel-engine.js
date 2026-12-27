// BotArena duel engine: sealed-bid delivery orders, exactly per brief.
// 30 orders, size 1-5, ceiling 8-28, capacity 24 each, cost 3/unit,
// valid bid > cost and <= ceiling, lowest valid bid wins, seat A wins ties,
// sequence played twice with seats swapped. Deterministic from seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function orderSequence(seed) {
  const rnd = mulberry32(seed);
  const goods = ["RAMEN CRATES","NEON SIGNS","VINYL PRESS","COFFEE SACKS","SPARE SERVOS","LANTERN OIL","RICE BALES","GLASS PANELS","COPPER COIL","PAPER LANTERNS","TEA CHESTS","MOTOR PARTS"];
  const districts = ["EMBER DOCKS","PEACH MARKET","INDIGO ROW","LANTERN ALLEY","HARBOR STEPS","NEON BAZAAR","OLD DEPOT","RIVER GATE"];
  return Array.from({ length: 30 }, (_, i) => {
    const size = 1 + Math.floor(rnd() * 5);
    const ceiling = Math.max(8, Math.min(28, 3 * size + 2 + Math.floor(rnd() * 14)));
    return { n: i + 1, size, ceiling, goods: goods[Math.floor(rnd() * goods.length)], district: districts[Math.floor(rnd() * districts.length)] };
  });
}
export function hashLog(text) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i) * (i + 7), 0x85ebca6b) >>> 0;
  }
  return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")).slice(0, 12);
}
function playHalf(orders, botSeatA, botSeatB, seed, half) {
  const cap = { A: 24, B: 24 }, score = { A: 0, B: 0 }, rows = [];
  orders.forEach((o, i) => {
    const view = (seat) => ({ order: o, ordersLeft: 30 - i, capacityLeft: cap[seat], cost: 3 * o.size, seed, half });
    const bidA = botSeatA.bid(view("A")), bidB = botSeatB.bid(view("B"));
    const valid = (bid, seat) => Number.isInteger(bid) && bid > 3 * o.size && bid <= o.ceiling && cap[seat] >= o.size;
    const vA = valid(bidA, "A"), vB = valid(bidB, "B");
    let winner = null, why = "no valid bid — order goes to nobody";
    if (vA && vB) { winner = bidA <= bidB ? "A" : "B"; why = bidA === bidB ? "equal bids — seat A priority (fixed, shown)" : `lowest valid bid ${Math.min(bidA, bidB)} beats ${Math.max(bidA, bidB)}`; }
    else if (vA) { winner = "A"; why = "only valid bid"; }
    else if (vB) { winner = "B"; why = "only valid bid"; }
    let profit = 0;
    if (winner) { profit = (winner === "A" ? bidA : bidB) - 3 * o.size; cap[winner] -= o.size; score[winner] += profit; }
    rows.push({ half, ...o, bidA: vA ? bidA : null, bidB: vB ? bidB : null, rawA: bidA, rawB: bidB, winner, why, profit, capA: cap.A, capB: cap.B, scoreA: score.A, scoreB: score.B });
  });
  return { rows, score, cap };
}
export function runDuel(botX, botY, seed) {
  const orders = orderSequence(seed);
  const h1 = playHalf(orders, botX, botY, seed, 1);
  const h2 = playHalf(orders, botY, botX, seed, 2); // seats swapped
  const totalX = h1.score.A + h2.score.B, totalY = h1.score.B + h2.score.A;
  const log = { seed, botX: botX.id, botY: botY.id, orders, halves: [h1.rows, h2.rows], totalX, totalY,
    winner: totalX === totalY ? "draw" : totalX > totalY ? botX.id : botY.id };
  log.hash = hashLog(JSON.stringify({ seed, x: botX.id, y: botY.id, rows: [...h1.rows, ...h2.rows].map(r => [r.half, r.n, r.bidA, r.bidB, r.winner]) }));
  return log;
}
