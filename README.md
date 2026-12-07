# STARFALL DRIFT — Space Exploration Game

[![competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/sugalate/starfall-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/sugalate/starfall-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A complete, original, fully offline space exploration game in vanilla
HTML/CSS/JS. No external assets, no network requests — all art is drawn
with canvas at runtime.

## Play

Open `game/index.html` in a desktop browser. (`node main.ts` is the make.fun
entry program: it copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` there.)

Pilot the survey ship *Meridian* across a deterministic, seeded sector
(seed 4217 — same 14 worlds every run):

- **WASD / Arrow keys** — thrust · **Mouse** — aim readout · **Click map** — set a course waypoint
- **Shift** — boost (burns extra fuel) · **E** — scan a nearby world · **F** — land & collect

Manage **fuel** and **hull** while building **data** and **samples**.
Ice worlds refuel you; crystal and ruined worlds hide artifacts.

**Win:** catalogue 10 worlds and recover 3 artifacts.
**Lose:** run out of fuel or hull.

The HUD shows fuel / hull / data / samples / catalogued count at all times,
a star-chart minimap tracks you and every world, and every scan, landing,
artifact and mishap is written to the on-screen **Discovery Log** — exactly
what the bounty screenshots need to show.

## Layout

- `main.ts` — Node 22 entry program; copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` there via `buildDossier`
- `game/` — `index.html`, `style.css`, `game.js` (the whole game)
- `vendor/makefun-game.ts` — the official make.fun game framework file,
  copied unchanged from the competition kit
- `screenshots/` — four real gameplay captures (launch, approach, scanned,
  landed)
