// Reference bots: deterministic, shipped with the app.
// Bot interface: bid(visibleState) -> integer bid or null (pass).
// visibleState = { order:{n,size,ceiling}, ordersLeft, capacityLeft, cost, seed, half }
import { mulberry32 } from "./duel-engine.js";
const clampBid = (v, s) => {
  const lo = s.cost + 1, hi = s.order.ceiling;
  // A custom bot returning NaN/Infinity passes (null), never a phantom bid:
  // Math.round(NaN) would otherwise leak through Math.max/min as NaN.
  if (!Number.isFinite(v) || s.capacityLeft < s.order.size || lo > hi) return null;
  return Math.max(lo, Math.min(hi, Math.round(v)));
};
export const BOTS = [
  { id: "sprint", name: "SPRINT", tag: "bids low, wins volume", color: "#ffb347", glyph: "»",
    bid: (s) => clampBid(s.cost + 1 + (s.order.size >= 4 ? 1 : 0), s) },
  { id: "marge", name: "MARGE", tag: "bids for margin, walks away", color: "#ff6b9d", glyph: "◈",
    bid: (s) => (s.order.ceiling - s.cost >= 7 ? clampBid(s.cost + Math.ceil((s.order.ceiling - s.cost) * 0.62), s) : null) },
  { id: "taktik", name: "TAKTIK", tag: "adapts to capacity + orders left", color: "#4dd8ff", glyph: "♞",
    bid: (s) => {
      const pressure = s.capacityLeft / Math.max(1, s.ordersLeft);
      const share = pressure > 1.1 ? 0.22 : pressure > 0.7 ? 0.38 : 0.58;
      return clampBid(s.cost + Math.max(1, (s.order.ceiling - s.cost) * share), s);
    } },
  { id: "zufall", name: "ZUFALL-FIX", tag: "seeded pseudo-random", color: "#b6ff5e", glyph: "⚄",
    bid: (s) => {
      const r = mulberry32(s.seed * 7919 + s.order.n * 104729 + s.half * 1299709)();
      if (r < 0.12) return null;
      return clampBid(s.cost + 1 + r * (s.order.ceiling - s.cost - 1), s);
    } },
  { id: "taktik2", name: "TAKTIK v2", tag: "v1 + scarcity pricing, endgame capacity dump", color: "#c792ff", glyph: "♟",
    bid: (s) => {
      const pressure = s.capacityLeft / Math.max(1, s.ordersLeft);
      // Endgame dump: capacity left after order 30 is worthless, so in the
      // last 3 orders bid low enough to actually spend it instead of
      // holding out for margin on orders that will never come.
      const endgame = s.ordersLeft <= 3 && s.capacityLeft >= s.order.size;
      const share = endgame ? 0.12 : pressure > 1.1 ? 0.2 : pressure > 0.7 ? 0.34 : 0.75;
      return clampBid(s.cost + Math.max(1, (s.order.ceiling - s.cost) * share), s);
    } },
];
export const botById = (id) => BOTS.find((b) => b.id === id);
