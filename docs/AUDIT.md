# Momo Run: audit

Audited 12 Dec 2026, commit `b374a27`. Nothing in the game was changed for this audit.

Every number below was measured. How it was measured, and what it cannot tell us, is in the **Measurements** section. Please read that before trusting the phone numbers.

---

## 1. How the code is organized

No build step. `index.html` loads Three.js r128 (`vendor/three.min.js`, with a CDN fallback) and then `js/boot.js`.

| Part | Where | Notes |
| --- | --- | --- |
| Boot and loading | `js/boot.js` | Registers the service worker, checks WebGL, loads the `js/core` ES modules as `window.KDCore`, fetches the 25 `.kdm` models (8 s timeout each, with hand-built fallbacks), then runs `js/game/*.js` in order. All game scripts share one global scope. |
| Pure logic (tested) | `js/core/` | `physics` (jump, coyote, buffer, variable height), `collide`, `spawn` (row planner and fairness check), `powerups`, `score`, `save` (v2→v3 migration), `rng`. Covered by 28 `node --test` tests. |
| Scene and textures | `02-scene`, `03-textures`, `05-sky`, `13-lighting` | One renderer and camera. Textures are drawn on canvases in code. Fog and lighting are set per place. |
| Models | `04-kit` (Kit/mergeParts geometry builder), `04b-models` (.kdm loader and credits) | |
| Track | `06-track` | Recycled road tiles. Building "slots" on both sides are rebuilt per place, and decor for later places is built in the background (`buildDecorStep`). |
| Runner | `07-runner` | Aarav and Maya are built from kit parts. Raju and Hero Dai are a skinned model posed in code. Outfits and extras live here too. |
| Obstacles and street life | `09-obstacles`, `08-monkeys`, `08a-moves`, `08b-street` | The `OBS` table defines 40 obstacle types. Obstacles are pooled per type (`spawnObs` and `releaseObs`). |
| Pickups and effects | `10-momos`, `11-powerups`, `12-fx` | Pooled particles and emitters. |
| Audio | `14-audio` | Entirely procedural Web Audio (madal and bansuri loops, all sound effects). No audio files. |
| UI and input | `15-ui`, `16-input`, `index.html` | DOM screens over the canvas. Keyboard (remappable), swipes and gamepad. |
| Game flow | `17-flow`, `17b-levels` | States: title, intro, play, paused, dying, over. Also collisions, spawning rows from `KDCore` plans, set pieces, and the 12-place tour. |
| Main loop | `18-loop` | One `requestAnimationFrame` loop. `dt` is clamped to 50 ms. Includes hit-stop, slow motion, adaptive resolution and a 30 fps battery-saver cap. |
| Saving | `js/core/save.js` and `01-base` | `localStorage` key `kd_save_v3`, migrated from v2 and v1. |
| Offline | `sw.js` | Precaches every file. Google Fonts are cached on first use. The cache version is bumped by hand. |
| Tests | `tests/core.test.mjs` (unit), `tests/smoke.mjs` (headless Chrome, about 45 scripted steps, fails on any console error) | |

Size: 4,959 lines, 352 KB of game code plus HTML (131 KB gzipped). The lines are very dense: `17-flow.js` (38 KB) and `09-obstacles.js` (33 KB) are the largest files.

---

## 2. Measurements

### Method
- **Hardware:** Chrome 120+, headless, on an Apple M5 Pro using its real GPU (ANGLE/Metal). The tools are in the session scratchpad.
- **Phone emulation:** 390×844 at device pixel ratio 3, touch, and an Android user agent, with **4× CPU throttle** (and 6× for a "low-end" run).
- **Caveat on the phone numbers:** CPU throttling does not throttle the GPU. An M5 Pro GPU is roughly 10× a 2021 mid-range Android GPU. So the "phone" FPS below is a best case, not a prediction. **A real budget Android has to be measured.** The game's `?debug` overlay shows FPS and draw calls on a real device.
- **Network:** Fast 3G is DevTools' preset (1.44 Mbps down, 562 ms latency), with the cache disabled, against the live GitHub Pages site (gzip on). The live site is one commit behind local; the difference is about 80 KB.

### Numbers

| What | Desktop (1280×713, DPR 1) | Phone emulation (4× CPU, DPR 3 → rendered at 1.75) | Phone, 6× CPU |
| --- | --- | --- | --- |
| FPS, title screen | 60 | 60 | 60 |
| FPS, running (20 s) | 60.0 (p99 16.8 ms, 0 frames over 33 ms) | 60.0 (p99 16.8 ms) | 60 |
| Draw calls, running (average / max) | 320 / 350 | 311 / 333 | n/a |
| Draw calls, title | 300 | 290 | n/a |
| Triangles, running | 158k | 151k | n/a |
| Textures on the GPU after the first minute | 35–38 | 40 | 41 |
| JS heap | 73 → 81 MB | 157 → 165 MB | 80 → 85 MB |
| Main-thread blocks at boot (long tasks) | 472 ms + 1,700 ms (both after first paint) | 187 ms + 337 ms | n/a |

**Download and load time** (live site, cold, Fast 3G)

| What | Value |
| --- | --- |
| Requests | 70 |
| Transferred | **2.0 MB** |
| Time to title screen | **13.1 s** |
| Three.js | 145 KB gz (589 KB raw) |
| Game code and HTML | 131 KB gz (352 KB raw) |
| Models (`.kdm` and their `.jpg` textures) | **1,573 KB gz** (2,856 KB raw); 79% of the download |
| Baloo 2 font (Google Fonts) | 113 KB, from a third-party server |
| Icons | 126 KB, only used for install and favicon |

Largest single files (gzipped): `raju.kdm` 164 KB, `three.min.js` 148 KB, `bhairav.kdm` 114 KB, font 113 KB, `stupa.kdm` 110 KB, `kastha.kdm` 105 KB, `monkey.kdm` 98 KB, `momo.kdm` 95 KB, `truck.kdm` 88 KB, `temple.kdm` 86 KB.

**Five-minute session** (desktop, god mode, 7.1 km run through all 12 places; heap measured after a forced garbage collection)

| Time | 0 | 1 min | 2 min | 3 min | 4 min | 5 min |
| --- | --- | --- | --- | --- | --- | --- |
| Heap (MB) | 72.8 | 85.1 | 85.8 | 90.2 | 90.6 | 90.9 |
| Geometries | 149 | 386 | 525 | 692 | 867 | 873 |
| Textures | 27 | 38 | 59 | 76 | 84 | 86 |
| FPS | n/a | 59.5 | 60 | 60 | 60 | 60 |

The geometry and texture counts climb while each place's decor is built for the first time, then flatten once every place exists. That is not a leak, but **everything stays resident**, which matters on phones with 2–3 GB of RAM. A 30-minute session has not been run yet.

### Where the draw calls go (one frame, running)

| Source | Draw calls |
| --- | --- |
| Building slots (about 20 visible, about 13 separate meshes each: facade, roof, signs, awnings, shop goods) | about 200 |
| One Safa tempo (body plus separate route board, plate, signs and garland) | 21 |
| Runner | 17 |
| Sky, overheads, momos, everything else | about 60 |

---

## 3. Bugs, crashes and console errors

- **Console:** no errors in the smoke test, the profiles or the 5-minute run.
  - Every load logs 6 warnings: *"AudioContext was not allowed to start"*. Audio is created before the first tap. It's harmless, but it's noise, and on iOS it relies on the unlock path working.
- **WebGL context loss is not handled.** There's no `webglcontextlost` / `webglcontextrestored` listener. On Android, switching apps or a GPU reset can leave a black canvas until reload.
- **No global error recovery.**
  - There's no `window.onerror` or `unhandledrejection` handler.
  - If an update function throws, the loop keeps running (`requestAnimationFrame` is called first), but the same error repeats every frame. The game freezes in place with no way back to the menu.
- **Corrupted save means silent progress loss.** If `kd_save_v3` fails to parse, `loadSave` falls back to defaults. The next `save()` then overwrites the damaged data. There is no backup copy, and no warning when storage is full (`set` swallows the error).
- **Resuming after a pause is instant.** Coming back from a phone call or app switch drops you straight into a 14–34 m/s run, with no countdown.
- **Unreproduced:** one headless run logged a single 18-second frame on the title screen right after loading. Repeated runs with a long-task observer did not show it. I'm noting it in case players report a freeze on first load.
- **Not checked yet:** real iOS Safari, Samsung Internet and in-app browsers (Facebook, Messenger, TikTok). I have no devices here; this needs a real-phone pass.

---

## 4. Performance problems, ranked by impact on a budget phone

1. **Slow first load: 13 s to the title on Fast 3G, 2.0 MB.**
   - All 25 models are fetched before the title screen, though the title only needs the road, buildings and runner. Models are 79% of the bytes.
   - The `.kdm` format is quantized but not meshopt-compressed.
   - The font comes from Google's servers. That's an extra DNS lookup and connection, and on first load it needs internet access.
2. **Draw calls: 300–350 every frame.**
   - Budget Android GPUs (Mali-G52 / Adreno 610 class) usually need about 150 or fewer to hold 60 fps.
   - About 200 come from building slots that keep 13 separate meshes each. Merging each slot (or instancing the repeated parts) is the single biggest win.
   - The tempo's 21 calls and the runner's 17 can also be merged.
3. **Start-up freezes.**
   - The main thread is blocked for up to 1.7 s after first paint, even on desktop, while the loading screen sits frozen. A phone CPU 5–8× slower turns that into several seconds of an unresponsive page.
   - The likely causes are shader compilation for 34 programs and model parsing. The fix needs a profile on a phone.
4. **Memory.**
   - Geometries reach about 870 and stay resident.
   - The heap is about 91 MB on desktop and 157–165 MB in phone emulation, which is worth investigating.
   - Decor for places you've left is never freed.
5. **Battery.**
   - The game renders every frame at the full display rate in menus and while paused, and isn't capped on 120 Hz screens.
   - Only the opt-in battery saver caps the rate.
6. **Small per-frame allocations** (`forEach` closures in the monkey and flock updates; an object literal per spawn). They're minor: no garbage-collection hitches were seen at 60 fps.

**Already good:**
- Pixel ratio is clamped to 1.75, and adaptive resolution drops it when the frame rate falls.
- No real-time shadows (blob shadows are used).
- Obstacles, particles and momos are pooled.
- Lazy decor building is time-sliced.
- The tab pauses when hidden or when the window loses focus.

---

## 5. Game-feel problems

I tested with scripted and headless input, and briefly in the browser pane. **I have not played it by hand on a phone.** Treat this section as a first pass; a hands-on session would add to it.

- **No countdown after resuming** (see Bugs). It's the most unfair moment in the game.
- **The swipe threshold is a fixed 28 px.** That's a long swipe on an iPhone SE and a twitchy one on a tablet. There's also no guard near the left screen edge, where iOS Safari's back-swipe can steal the gesture.
- **Dal Bhat Power smashes people and animals** (see Respect, section 6). It's also a feel problem: the power reads as "violence", not "unstoppable".
- **Pooled obstacles keep the look they were built with.** The first few tempos, dogs and protesters you meet are the ones you keep seeing, so variety drops after the first minute.
- **The 2.6 s intro plays every run.** "Tap to skip" exists, but returning players pay it on every retry.
- **Already in place:** coyote time (0.1 s), jump buffering, hold-to-jump-higher, eased lane changes, squash and stretch, hit-stop, slow motion on losing a life, screen shake (with a setting), haptics, and a first-run tutorial.

---

## 6. Visual problems, including what looks generic or AI-made

- **Shop interiors are rows of randomly coloured cubes.** It's the strongest "generated" tell in the game: from a distance every shop looks like confetti. Real Kathmandu shopfronts have rolled-up shutters, stacked goods and hanging packets, and each kind of shop has its own colours.
- **Pavements are cream bathroom-style tiles.** Kathmandu footpaths are grey concrete slabs, brick and dust.
- **Facades repeat** the same window grid with clean, even paint. There's no wear, water staining, patched plaster or exposed brick. Only some buildings are Newari brick-and-wood.
- **Five art styles at once:**
  - a body-scan human (Raju);
  - photogrammetry temples and Bhairav with realistic textures;
  - a PS1-style Maruti;
  - a hand-painted hen and cartoon dog;
  - Aarav and Maya built from boxes.
  
  An outline is drawn on the runner only. The strongest, most consistent look in the game today is the warm, low-poly, vertex-coloured street, and everything else should move toward it.
- **The sky** is a flat beige gradient, and the mountain is one pale pyramid. It reads as "generic mountains", not the Ganesh Himal or Langtang skyline.
- **Signage:** English tourist signs ("PASHMINA", "TREKKING GEAR", "ROOFTOP CAFE", "GUEST HOUSE") also appear outside Thamel. Most Nepali text is correct and natural. To fix:
  - `ईंटा भट्टा` is a Hindi spelling; Nepali is **`इँटा भट्टा`**.
  - `न्युरोड` and `न्यूरोड` are both used; pick one.
  - `होली है!` is a Hindi phrase. Something like **`होली!`** or **`फागु पूर्णिमा!`** reads as Nepali.
  - Number-plate letters (`बा २ प` on the tempo, `बा १ ज` on the taxi): **I'm not sure these are the right classes for public vehicles. Please check with someone local.**
- **UI:** the Baloo 2 font, the brick-red buttons and the receipt-style game-over screen are custom and consistent. The power-up icons are SVG, with emoji only as a fallback.
- **Respect (needs your decision):**
  - **Dal Bhat Power can smash a chaitya** (a Buddhist shrine obstacle), protesters, riot police, porters, the drunk uncle, dogs and goats. Only cows, potholes and the chariot are spared.
  - **Prayer wheels are a speed pad** you run between. I'm unsure whether that's respectful; I'd like a Buddhist or Nepali player's view.
  - Temples and stupas in the background decor are never touched. Cows are obstacles you avoid, and you can never smash one.

---

## 7. Licence problems (summary; the full table is Step 2, `docs/LICENSES.md`)

| Item | Status |
| --- | --- |
| 25 Sketchfab models | CC BY 4.0. Credited in game (Credits screen) and in the README. **OK.** |
| **Raju model** ("Raju Sitting Talking", faizalramlan) | CC BY, but its Sketchfab tags are *"boy, indian, bodyscan"*, so it is likely **a 3D scan of a real child**. Your rule is "never use a real person's likeness". It's used for Raju, Hero Dai, the protesters, the riot police, the dancers and the drunk uncle. **Problem; your decision.** |
| Two motions (Drunk Walk, Rumba Dancing) | CC BY uploads, but both are Mixamo (Adobe) animations. Mixamo's terms allow use in games but not redistribution as stand-alone assets. The rumba was uploaded on a Naruto fan model; only the motion is used, the character is not. **Flag: OK in my reading, worth your check.** |
| "Midnight Confidence" (in your Downloads) | AI-generated (Meshy) and 1.9 million triangles. **Not used.** |
| Three.js r128 | MIT. **OK.** |
| Baloo 2 font | SIL OFL. **OK**, but loaded from Google's servers: a privacy and offline issue. It should be bundled. |
| Textures | Drawn in code by the game. **OK.** |
| Audio | Generated in code. "Resham Firiri" is a traditional folk tune. **OK.** |
| App icons | In the repo since the first commit; the origin isn't recorded. **Please confirm you made them.** |
| npm | No dependencies at all (`package.json` has none). **Nothing to check.** |
| Real company names | **"साझा यातायात" (Sajha Yatayat), a real bus company**, is painted on buses. No other brands were found ("Safa Tempo" is the generic name). **Flag.** |

---

## 8. Ranked improvements

Impact is for the player holding a phone. Effort: S is under half a day, M is 1–2 days, L is 3+ days. Risk is the chance it changes how the game plays or looks.

| # | Improvement | Impact | Effort | Risk |
| --- | --- | --- | --- | --- |
| 1 | **Decide on the Raju body scan** and replace that base mesh if needed. It's used by six characters. | High (legal / ethics) | M–L | Med (looks change) |
| 2 | **Stop Dal Bhat from smashing people, animals and the chaitya.** They should step aside like cows do. | High (respect) | S | Low |
| 3 | **Countdown on resume** after pause, app switch or a call. | High | S | Low |
| 4 | **Merge each building slot into 1–2 meshes.** About 300 → about 120 draw calls. | High | M | Low |
| 5 | **Lazy-load models:** fetch the title's models first, the rest during the first run. Bundle a Baloo 2 subset (Latin + Devanagari). Target under 1 MB and under 6 s on Fast 3G before the title. | High | M | Low |
| 6 | **Meshopt-compress the `.kdm` models** (or move to GLB + meshopt): an estimated −40–60% of model bytes. | High | M | Low |
| 7 | **Handle WebGL context loss and add global error recovery** (back to the menu, save intact). | High | S–M | Low |
| 8 | **Save backup** (keep the last good save, never overwrite with defaults) and a warning when storage is full. | Med–High | S | Low |
| 9 | **Measure on real phones** (a budget Android, an iPhone, in-app browsers) and fix what shows up. | High | M | n/a |
| 10 | **Find the boot freeze** (1.7 s on desktop): pre-compile shaders over several frames, parse models off the critical path. | Med–High | M | Low |
| 11 | **Replace the confetti shop interiors** with believable shopfronts (shutters, stacked goods, a palette per shop type). | High (looks) | M | Med (visual change) |
| 12 | **Kathmandu pavements and wall wear** (concrete and brick, staining, patched plaster). | Med | M | Med |
| 13 | Fix the Nepali spellings and Hindi-isms; verify the number plates. | Med | S | Low |
| 14 | Replace "Sajha Yatayat" with a generic name, e.g. "सार्वजनिक यातायात". | Med (legal) | S | Low |
| 15 | Scale the swipe threshold to the screen and add a left-edge guard. | Med | S | Low |
| 16 | Battery: render at a reduced rate in menus and pause, cap at 60 on 120 Hz screens. | Med | S | Low |
| 17 | Free decor for places you've left (memory on 2–3 GB phones). | Med | M | Low |
| 18 | Create audio on the first tap (removes the 6 warnings, makes the iOS unlock reliable). | Low | S | Low |
| 19 | Merge the tempo and runner extras (−30 draw calls). | Low–Med | S | Low |
| 20 | Vary pooled obstacles on reuse (tint and stripe per spawn). | Low–Med | S | Low |
| 21 | Bring the art toward one style (outline or no outline everywhere, matched poly density, one palette pass on the sky and mountain). | Med | L | High; needs your approval |
| 22 | A 30-minute soak test and a memory check on a real phone. | Med | S | n/a |

---

## 9. What I need from you

1. **Raju body scan:** keep it, or replace the base mesh for Raju, Hero Dai and all the background people?
2. **Dal Bhat smash:** may I make people, animals and the chaitya step aside instead of being smashed?
3. **Prayer-wheel speed pad:** keep it, or turn it into something non-religious?
4. **Sajha Yatayat name and number plates:** may I change the bus name, and can someone local confirm the plate letters?
5. **Icons:** did you make them?
6. **Which improvements to do, and in what order.** My suggestion is 2, 3, 7, 8, 13 and 14 first (small, safe, high value), then 4, 5 and 6 (the big performance wins), then a real-phone pass (9).
