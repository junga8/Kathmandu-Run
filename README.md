# Kathmandu Dash: Momo Run

A 3D endless runner through the streets of Kathmandu, built with Three.js. Grab momos, dodge tempos and sacred cows, and outrun the temple monkeys from Thamel to the Swayambhu stairs.

## ▶ [Play now](https://junga8.github.io/Kathmandu-Run/)

**https://junga8.github.io/Kathmandu-Run/** works in any modern browser on phone, tablet or computer.

- **iPhone / iPad (Safari):** open the link, tap **Share**, then **Add to Home Screen**. It then launches full screen like an app and works offline.
- **Android (Chrome):** open the link and tap **Install** on the title screen (or use the browser menu → *Install app*).

Controls: arrow keys or A/D to change lanes, Up/W/Space to jump (hold to jump higher), Down/S to slide, P to pause. On phones, swipe (keep your finger down after swiping up to jump higher).

## Two ways to play

- **Endless:** run as far as you can through nine parts of the city, with festivals, load-shedding and traffic jams along the way.
- **Levels (Valley Map):** eight places in the Kathmandu Valley, each a set distance with its own challenge and music: Thamel Nights, Asan Bazaar, Putalisadak, Kalanki Jam, Patan Durbar Square, Sundhara & Dharahara, Samakhusi Lanes and Swayambhu Stairs. Earn up to three stars on each by reaching the finish, collecting 60% of the momos and not getting hit.

## Files

No build step: the browser loads the files as they are.

| Path | What it is |
| --- | --- |
| `index.html` | Screens, HUD markup and styles |
| `js/boot.js` | Loader: checks WebGL, loads the core logic, then the game scripts in order |
| `js/core/` | Pure game logic with no Three.js or DOM (ES modules): jump physics, collisions, the fair spawn planner, power-up timers, scoring, saves |
| `js/game/01-base.js` … `18-loop.js` | The game itself, one file per system (scene, textures, track, runners, obstacles, audio, UI, input, game flow, Valley Map levels in `17b-levels.js`, main loop). They share one global scope and run in numbered order |
| `tests/core.test.mjs` | Unit tests for `js/core` (physics, collisions, fairness on 10,000 seeded rows, timers, save migration) |
| `tests/smoke.mjs` | Plays the game in headless Chrome through every zone, event and power-up, and fails on any console error |
| `vendor/three.min.js` | Three.js r128 (MIT licence), bundled so the game works offline |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable web app and offline cache |

## Developing

```bash
npm test          # unit tests (Node 20+, no dependencies)
npm run smoke     # end-to-end check in headless Chrome
```

Open the game with `?debug` (for example `http://localhost:8000/?debug`) to see the frame rate, worst frame time and draw calls.

## Updating

The game is hosted on GitHub Pages from the `main` branch, so every push goes live within a minute or two. After changing any game file, bump `CACHE` in `sw.js` (for example `momo-run-v4`) so installed copies pick up the new version; new files also need adding to its `SHELL` list.
