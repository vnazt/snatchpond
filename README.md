# snatchpond

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/vnazt/snatchpond/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/vnazt/snatchpond/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**SNATCHPOND** — a tongue-aim arcade game. You are the frog of the dusk pond.
Snatch prey with your tongue: farther prey pays more, chained catches build a
combo up to ×5, and every fifth pond the heron comes for you.

## How to play

- **Mouse** aims the tongue. **Click** or **SPACE** snatches.
- Farther prey pays more. Chain catches without a miss to raise the combo.
- Five prey: housefly, dusk moth, dragonfly (lead your aim), golden fly
  (zigzags, pays 50), armored beetle (your tongue sticks — risky!).
- **Never snatch a wasp** — it stings and costs a life.
- Every 5th pond, a heron strikes at telegraphed zones. Snatch 5 prey to
  drive it off. You have 3 lives. **R** restarts instantly, **M** mutes,
  **P** pauses.

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop
browser. No build step, no network requests, no libraries — plain ES modules
and canvas, with synthesized WebAudio sound.

## Hand in

`node main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes `dossier.json` with the vendored make.fun library. Locally:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
