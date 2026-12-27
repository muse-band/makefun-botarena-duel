# BOTARENA — 30 orders, 24 capacity, 2 seatings, 1 hash

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/muse-band/makefun-botarena-duel/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/muse-band/makefun-botarena-duel/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

**One-sentence mechanic:** every sealed bid you lose still spends nothing, so the
whole duel is deciding which of the 30 orders your 24 capacity units are *for* —
and the replay proves, move by move, where you chose wrong.

A complete replayable duel arena for autonomous bots. Static files, no build
step, no network: serve `game/` with any static server and open it in Chrome.

## The duel (exactly per brief)
- 30 delivery orders, size 1–5 capacity units, price ceiling 8–28 points.
- Each bot starts each playing with 24 capacity units; cost is 3 points/unit.
- Both bots see size, ceiling and their own remaining capacity, then submit one
  hidden integer bid or pass. Valid: above cost, at most the ceiling, enough
  capacity left. Lowest valid bid wins; equal bids go to seat A (fixed, shown
  on screen); no valid bid means the order goes to nobody.
- Winner spends capacity and earns bid − cost. The sequence is played twice
  with seats swapped; higher total wins, equal totals draw.

## Screens
1. **Arena** — pick bot X, bot Y and a seed; play/pause/step both ways with
   bids, winner, capacity and running score visible.
2. **Replay** — step any finished duel from its seed; every order shows why it
   was won or lost; seed and log hash in large type.
3. **Leaderboard** — round-robin of the 4 reference bots, both seat orders,
   W/D/L, league points (3/1), average score.
4. **Version comparison** — TAKTIK v1 vs v2 against the same 3 opponents on
   the same 3 seeds, with the orders where the result changed.
5. **Developer** — bot interface, JSON export/import of a full duel log;
   import re-runs the seed and verifies the hash.

## Bots
SPRINT (volume), MARGE (margin), TAKTIK (capacity-adaptive), ZUFALL-FIX
(seeded pseudo-random), TAKTIK v2 (endgame capacity dump). All deterministic.

## Add your bot
A bot is one function in `game/src/bots.js`:
`bid({order, ordersLeft, capacityLeft, cost, seed, half}) -> integer | null`.

## Determinism
Same seed + same bots = same 60-move log, same 12-hex hash, every time.
Engine: `game/src/duel-engine.js`; league/versions:
`game/src/league-and-versions.js`; log export/import:
`game/src/replay-log-export-import.js`.

MIT license. No external libraries, fonts, or network requests.
