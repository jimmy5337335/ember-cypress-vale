# Ember Cypress Vale — an open-world lantern journey

![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/jimmy5337335/ember-cypress-vale/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/jimmy5337335/ember-cypress-vale/reward.svg)

Entry for the make.fun bounty: https://make.fun/bounty/best-open-world-game-20261224-0000

A complete open world in one valley: Lantern Village, Ember Market, Cypress Bridge,
Mirror Lake, Wheatwind Mill, the Vale Lighthouse, Singing Falls and the Summit Shrine —
crossed on foot, by reed boat down the river, or by pony cart on the ring road. Gather
ember seeds, light three beacons and ring the shrine bell to bring the lanterns back.

## How to play

Serve the folder (or open `game/index.html`) in a desktop browser — fully offline,
no network requests, no build step.

- `WASD` / arrow keys move; `Shift` sprints (stamina); mouse wheel zooms; click sets a waypoint.
- `E` talks to villagers, rides the reed boat / pony cart, lights beacons, rings the bell.
- `M` opens the full vale map: every landmark, the river, the ring road and the gold
  dotted route to your current quest ★ (also drawn on the ground and the minimap).
- Five quests walk, boat and cart you across the whole map; a day cycle, drifting ember
  motes and a generated WebAudio soundscape run throughout.

## Structure

- `game/src/world-data.js` — geography: river, lake, roads, landmarks, seeded flora, NPCs.
- `game/src/quests.js` — the five-quest chain and the three beacons.
- `game/src/render.js` — canvas painter: terrain, water, buildings, people, boat, cart.
- `game/src/hud.js` — quest card, minimap with route, full map, banners, dialogue, title.
- `game/src/main.js` — game loop, movement modes, interaction, camera, screenshot staging.
- `game/src/audio.js` — generated sound effects (no audio files).
- `main.ts` + `vendor/makefun-game.ts` — hands the game and screenshots in as a dossier.
- `screenshots/` — bridge crossing, full map, river boat, shrine beacons at dusk.

MIT licensed. Original world, names, art and sounds, made for this bounty.
