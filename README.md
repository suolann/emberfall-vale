# emberfall-vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/suolann/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/suolann/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Emberfall Vale — Relight the Sky Lanterns. A complete original open world game
that plays offline in a desktop browser: cross one continuous vale on foot or
by lantern-cart, follow the golden route through nine districts and six
linked tasks, meet its villagers, gather 30 ember shards, and ring the Sunken
Bell to light the sky. Day and night, rain and fog roll over the vale; a quest
journal (J) tracks every task. Keyboard and mouse; no network request; every
sound is synthesized in the browser.

Districts: Ember Market, Pinewood Hollow, Windmill Hill, Crystal Lake,
Lantern Dock, Sunken Bell Temple, Watchtower Ridge, Starfall Observatory
(a brass telescope tracks falling stars) and Emberglass Cove (glassblowers
shape lanterns from beach sand).

## Run it

```sh
node serve.ts
```

Then open the printed local address in desktop Chrome. To hand the entry in
locally and build the dossier the judge reads:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- WASD / arrows — walk, or steer the lantern-cart
- Shift — sprint · E — talk, drive or park, light lanterns, mend, ring
- F or mouse click — swing your lantern at slimes
- M — full map with the golden route · J — quest journal · H — traveller's handbook · R — return to Ember Market

## Layout

- `game/` — the playable game as static files (`game/index.html` plus ES modules in `game/src/`)
- `game/src/worldData.js` — districts, landmarks, roads, quests and seeded scatter
- `game/src/terrainRender.js` — terrain, river, roads, buildings and landmarks
- `game/src/actorsRender.js` — Wren the traveller, the lantern-cart, villagers and slimes
- `game/src/minimapRoute.js` — minimap, full vale map and the golden route ribbon
- `game/src/audioSynth.js` — synthesized chimes, bell and ambient breeze
- `game/src/gameMain.js` — quest chain, driving, combat, HUD and screenshot scenes
- `screenshots/` — four real renders of the game (cover first)
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
