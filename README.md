# twin-atlas-spot-difference-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/musepromax/twin-atlas-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/musepromax/twin-atlas-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Atlas — Spot the Difference. Six illustrated atlas plates, each printed twice — with a handful of quiet
changes hidden in the twin. Hunt them down plate by plate: a dawn harbor, a
lantern-lit night market, a forest cabin, an observatory hill, a bakery
street, and a coral reef. Every scene is drawn procedurally on canvas from
the same code for both panels, so the twins are identical except for the
8–9 deliberate differences: a colour swapped, an object gone, a sign
reworded, a clock telling another time.

![Twin Atlas mid-hunt: three differences ringed, six remaining](screenshots/1-cover.jpg)

## How to play

- **Mark a difference** by clicking it on *either* plate. A coral ring with
  a check marks it on both, and the big counter shows how many remain.
- **Mistakes** cost 25 points and break your streak; every third mistake
  adds 10 seconds to the clock. There is no instant failure — the hunt
  stays friendly.
- **Scoring**: 100 points per find, +25 more for each step of a finding
  streak, plus a time bonus for finishing fast. Stars (up to 3 per plate,
  18 in the atlas) reward a clean, quick, unaided eye.
- **Hints**: three per plate. A pulsing amber ring circles one unfound
  change on both plates (−40 points).
- **Magnifier**: a ×1.9 lens follows your mouse for close inspection.
- **Keyboard**: arrows/WASD move a crosshair, Enter/Space marks, Tab swaps
  plates, `H` hint, `M` lens, `1`–`6` jump to a plate, `R` restart,
  `P` pause, `V` sound, `?` help.
- Progress (stars, best scores, unlocks) is saved in `localStorage`.
- Sound is fully synthesized with WebAudio — find chimes that climb with
  your streak, a soft thud for misses, a fanfare per plate, and a gentle
  ambient pad. No audio files.

## Run it

The game is plain static files with no build step and no network requests.
Serve the `game/` folder with any static server, or use the bundled one
(Node 22+):

```sh
node serve.ts
# then open the printed address in a desktop browser
```

Screenshot poses used for the entry are deterministic game states:
`?shot=cover`, `?shot=play`, `?shot=map`, `?shot=complete`
(see `shots.json`).

To hand the entry in, `main.ts` copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun
library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; everything else is ES modules under
  `game/src/`, one job each:
  - `config.js` — layout, palette, tuning
  - `art.js` — seeded procedural-illustration helpers
  - `scenes.js` — the six plates and their difference lists
  - `state.js` — game state, progress, scoring rules
  - `ui.js` — HUD, markers, magnifier, title/map/help/complete screens
  - `input.js` — mouse and keyboard
  - `audio.js` — synthesized WebAudio sound
  - `shots.js` — deterministic screenshot poses
  - `main.js` — entry point, frame loop, game actions
- `screenshots/` — four 1280×800 renders of the game (cover first)
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — hand-in and local play

MIT licensed; see `LICENSE`.


---

<sub>Entered on [make.fun](https://make.fun/?ref=jw2g56ft&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
