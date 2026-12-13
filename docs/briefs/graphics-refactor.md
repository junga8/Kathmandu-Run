# Agent brief: graphics refactor of Kathmandu Dash: Momo Run

> **How to use this:** paste this whole file to the coding agent as its first message. It assumes the agent knows nothing about the game. Everything it needs is in here or in the files it names.

---

## 0. Who you are working for and how

You are working on a live, finished web game owned by one solo developer. Your job is a **graphics refactor**: make the game look more like the real Kathmandu, more coherent, and easier and more fun to read while running. **You are not rewriting the game.**

**The owner's production rules (follow every one, exactly):**
1. Do NOT add new features, modes or characters unless the owner approves them. Do NOT rewrite the game from scratch.
2. One improvement per commit. The game stays playable after every commit.
3. Measure before and after. No "should be faster" or "looks better" without numbers and a screenshot.
4. If a change alters how the game plays or looks in a big way, ask the owner first. Show a before/after screenshot of the same view.
5. Never add an asset, font, sound or package without recording its licence in `docs/LICENSES.md` in the same commit.
6. Explain each change in one line.
7. If you're unsure whether something is authentic to Kathmandu or properly licensed, say so and ask. Don't guess.
8. Never use a real person's name or likeness, or a real restaurant's or company's brand (no Honda, Bajaj, JCB, Indane, real shop names), in the game.
9. Never silently swap or delete the owner's assets. Ask first.
10. Commit locally after verifying. **Push only when the owner says so.** Never add a Claude/AI co-author or attribution line to commits.

**Licences:** only CC0 or CC BY assets. Credit CC BY in the game's credits (`MODEL_CREDITS` in `js/game/04b-models.js`), in `README.md` and in `docs/LICENSES.md`. The owner signs in to Sketchfab and downloads models; you never enter credentials.

**Cultural rules:** deities, temples, stupas, chaityas, the Kumari and the chariot are never smashed, never a joke and never a target. People and animals are never hit: under a power-up they step aside. Protests and bandhs stay non-partisan: no real party flags, colours, slogans or leaders.

---

## 1. Goal & hypothesis

**We believe** that a Kathmandu Nepalis recognise at a glance, drawn in one coherent style, with hazards readable at running speed, will make players say "that's my city!" and play again. **This refactor exists to test that.**

Success looks like this:
- In a **muted 3-second clip** of each place, a Nepali names the place.
- In a playtest with 10–20 Nepali friends (the owner's only measure: there are no analytics), deaths feel fair: nobody says "I couldn't see it".
- The phone performance budget (section 9) still holds.

## 2. Non-goals (do not do these)
- No new game modes, runners, power-ups, levels or mechanics.
- No ads, no monetization, no analytics, no tracking, no accounts, no backend. The owner decided this on 12–13 Dec 2026.
- No engine upgrade: stay on Three.js r128 (`vendor/three.min.js`, used as a global).
- No bundler, no build step, no npm runtime dependencies.
- No change to controls, physics, spawn fairness or the save format (additive fields with defaults only).
- No rewriting of files "for cleanliness". Refactor only what a visual change needs.

## 3. The game as it is now (read these first)

**What it is:** "Kathmandu Dash: Momo Run", a 3D three-lane endless runner. You run a one-day tour of Kathmandu, swipe between lanes, jump and slide past street traffic, collect momos and power-ups (Dal Bhat Power is the star power), while momo-thieving monkeys chase you.
- Live: https://junga8.github.io/Kathmandu-Run/
- Repo: https://github.com/junga8/Kathmandu-Run
- Installable PWA that works offline.

**The tour** (`TOUR` in `js/game/01-base.js`) has 13 stages: start (Thamel), asan, putali (Putalisadak), bandh (Maitighar–Baneshwor), basantapur, patan, kalanki, swayambhu, pashupati, dharahara (Sundhara), samakhusi, boudha, thamel (Thamel at night).

**Code layout:**
- `js/game/*.js`: classic scripts loaded in order by `js/boot.js`, sharing one global scope. Key files:
  - `02-scene.js`: renderer, camera.
  - `03-textures.js`: canvas textures, signs.
  - `04-kit.js`: `Kit`, which merges vertex-coloured primitives into one mesh; `person()` and `visitor()` build low-poly people.
  - `04b-models.js`: photo-scanned `.kdm` models.
  - `05-sky.js`
  - `06-track.js`: buildings, per-place street decor in `buildDecor`, overheads.
  - `06b-shops.js`
  - `07-runner.js`: the runners.
  - `08*`: monkeys and street life.
  - `09-obstacles.js`: the `OBS` table and builders.
  - `12-fx.js`: particles.
  - `13-lighting.js`: time of day, haze, load-shedding.
  - `15-ui.js`: HUD, call-outs.
  - `17-flow.js`: run flow, festivals.
  - `18-loop.js`: the main loop.
- `js/core/*.js`: ES modules with pure logic (spawn, physics, festivals), exposed as `window.KDCore` and covered by tests.
- `sw.js`: the service worker. **Bump `CACHE` (currently `momo-run-v42`) in every commit that changes shipped files**, and add any new file to its list.
- **Adding a model** means registering it in 5 places: `MODEL_IDS` in `js/boot.js`, `sw.js`, `MODEL_CREDITS`, the README credits table, and `docs/LICENSES.md`.
- **Docs to read:**
  - `docs/AUDIT.md`
  - `docs/CHANGELOG.md`: every change is a row with before → after numbers; keep doing this.
  - `docs/reports/2026-12-12-eval-kathmandu-dash.md`: read **Appendix A, place by place** and **Appendix B, what reads as AI slop**.
  - `docs/STREET-LIFE.md`

**How to run and check:**
- Serve the repo root: `python3 -m http.server 8766`, then open `http://localhost:8766/?debug`.
- `?debug` shows FPS, draw calls and triangles, and exposes `window.__kd`: `start()`, `god()`, `stage(i)`, `zone(z)`, `fest(type)`, `skipTut()`, `activatePower(type)`.
- `&date=2027-03-06` plays as if it were that day. Festivals follow the real Nepali calendar.
- `npm test`: 40 unit tests, which must stay green.
- `caffeinate -d -i node tests/smoke.mjs`: headless Chrome, about 7 minutes, through every place, festival and set piece. It must pass with "no console errors". If it reports `state=paused`, the display slept; that isn't a bug.

**Current numbers** (desktop, `?debug`):

| Where | Draw calls |
|---|---|
| Title | about 160–170 |
| Running | about 200–300 |
| Places with the most life (Swayambhu foot jam, Boudha) | up to about 300 |

Assets are about 3.6 MB of models. There are no shadow maps. Most materials are `MeshLambertMaterial` with vertex colour.

## 4. What is wrong with the look today (the problems to fix)
1. **Mixed art styles.** Photo-scanned models (Kala Bhairav, temples, the momo) and sculpted runners sit next to box-built houses and very simple people. Mixing them is the biggest "asset flip" tell.
2. **Places that don't look like themselves:**
   - **Boudha** has no great stupa beside you, though real Boudha is a circle around it.
   - **Putalisadak** looks like New Road; it should be the street of education consultancies ("STUDY IN JAPAN / AUSTRALIA", IELTS, photocopy shops).
   - **Samakhusi** (a residential lane) and **Sundhara** borrow other places' shops.
   - **Swayambhu** lacks the Buddha statues and prayer-wheel rows at the stair base.
3. **Signboards in generic English** ("SALE! 50% OFF", "4G DATA PACK"). Real Kathmandu signs mix Devanagari and English: "Kirana Pasal", "Momo & Chowmein", "Tailoring & Cutting", "Khaja Ghar", "… & Fancy Store", "Pvt. Ltd.", phone numbers.
4. **Flat lighting.** There is no contact shadow under people, vehicles or obstacles, so things float, and the colour response is flat.
5. **Readability at speed.**
   - Thin or low-contrast hazards disappear at running distance. A Shivaratri rope had to be made thicker and striped before it could be seen.
   - Obstacles don't always telegraph how to pass them (jump, slide or change lane).
6. **Too much text at once** (a place name, a subtitle, a festival greeting and a tip on screen together). The festival label at the top right sits under the sound button.
7. **Too many, too big momos** in lane lines read as clutter.

## 5. Look & feel spec (the target)

**Art direction: grounded, stylised realism.** One style for everything: low-poly forms with real proportions, real materials (brick, plaster, wood, cloth, brass), weathering and dust. No cartoon outlines and no glossy plastic.

- **Colour & light:**
  - Introduce sRGB output and filmic tone mapping in r128: `renderer.outputEncoding = THREE.sRGBEncoding` and `toneMapping = THREE.ACESFilmicToneMapping`, then re-tune `13-lighting.js` so every time of day (`TODK`) still reads.
  - Add cheap **blob/contact shadows** (one shared soft radial-texture quad, instanced or merged) under people, vehicles, animals, obstacles and the runner.
  - **Ask the owner before shipping this step**: it changes the whole look. Show before/after of the same 3 views (Thamel by day, Basantapur at sunset, Thamel at night).
- **Buildings:**
  - Kathmandu concrete houses: uneven heights, painted plaster, exposed rebar on top floors, water tanks, tangled wires.
  - Old-city Newari brick: carved wooden windows (*ankhijhyal*), tiled roofs.
  - Use a **texture atlas** for facades and signs, so a building slot is one draw call instead of 3–4.
- **People:** one consistent figure style everywhere: walking crowds, dress by place (see `visitor()` kinds), children, porters with doko and namlo.
- **Signboards:** rewrite all sign sets (`SIGN_SETS` in `03-textures.js`, plus `06b-shops.js`) in the real register above, per place. No real business names.
- **Places:**
  - Fix each item in Appendix A of the 12 Dec evaluation, starting with the Boudha stupa (dome, harmika with the eyes, gilt spire, prayer-flag lines radiating from the top) beside you the whole way.
  - Then Putalisadak, then Samakhusi and Sundhara.
- **Readability & friendliness:**
  - **Hazards readable at 30 m.** Strong silhouette and contrast against the road, with the pass action telegraphed: high things (slide) have a bright band at head height, low things (jump) sit on a darker footprint, walls (lane change) are tall and solid.
  - Keep colour plus shape, never colour alone, for colour-blind players.
  - **One line of text at a time**; queue call-outs. Fix the HUD label overlap.
  - Momos smaller and in shorter lines. Measure the change in momos per run, and do it only with the owner's OK, because it touches scoring feel.
  - Respect the reduced-motion and battery-saver settings in every new effect.

## 6. Pipeline to build first (as tools, with checks)
1. **Look-book capture script** (`tests/lookbook.mjs`): headless Chrome over `?debug`. For every tour stage, at day and at that stage's time of day, it saves a screenshot plus `{fps, drawCalls, triangles}` to `docs/lookbook/<date>/`. Run it before and after every milestone. This is the owner's before/after evidence.
2. **Performance script** (`tests/perf.mjs`): 40 s of running through 3 heavy places with Chrome's 4× CPU throttle. It reports average fps, 1% low, the longest frame, draw calls and triangles, and the longest start-up task, and fails if the budget in section 9 is broken.
3. **Readability check:** in the look-book run, spawn every obstacle type 30 m ahead in the middle lane and screenshot it, so the owner can see each one at running distance.

## 7. Build order (one commit per item; each item is one improvement)
1. Look-book and perf scripts, plus a baseline look-book committed as evidence.
2. Contact shadows.
3. Tone mapping and lighting retune. **Ask first.**
4. HUD and text: one line at a time, the label overlap fixed.
5. Hazard readability pass, one obstacle family per commit.
6. Facade and sign atlas (draw-call cut).
7. Signboards rewritten in the Kathmandu register.
8. The Boudha stupa. Built in code, or a CC0/CC BY model the owner approves.
9. Putalisadak's consultancy street.
10. Samakhusi residential lane, then Sundhara and Dharahara.
11. Newari brick facades for Asan and Patan.
12. People made consistent across places.
13. Momo size and line length. **Ask first.**
14. A phone pass: in-app browsers (Messenger, TikTok, Viber) and a low-end Android profile.

## 8. Monetization & analytics
**None.** The owner decided on a free web game with no ads and no tracking. Do not add SDKs, stubs or event calls.

## 9. Tech constraints & performance budget
- Three.js r128 global, classic scripts plus `js/core` ES modules, no build step, GitHub Pages hosting.
- **Budget** (Chrome phone profile: 4× CPU throttle, 390×844, DPR 3):
  - ≥ 50 fps average while running, 1% low ≥ 30 fps.
  - Draw calls ≤ 300 while running.
  - Triangles ≤ 450k.
  - Longest start-up task ≤ 300 ms.
  - Shipped assets may grow by at most **+1.5 MB** in total. The initial download stays under 20 MB.
- There are no shadow maps (too costly on phones). Contact shadows only.
- All new effects honour the battery-saver setting and reduced motion.

## 10. Milestones and acceptance criteria

| Milestone | Done when a person can check… |
|---|---|
| **M0 Baseline** | `tests/lookbook.mjs` and `tests/perf.mjs` run. A baseline look-book of all 13 stages is in `docs/lookbook/`, and the baseline perf numbers are a CHANGELOG row. |
| **M1 Light & ground** | Contact shadows plus the tone-mapping retune. The owner approved the before/after. All 13 stages are readable at every time of day. Perf is within budget. |
| **M2 Readable & friendly** | Every obstacle type is identifiable in the 30 m screenshot. One text line at a time. The HUD overlap is fixed. A 5-run self-test has no death the agent can't explain from the screenshot. |
| **M3 Coherent city** | The atlas is in: draw calls while running drop by ≥ 20% from M0. Signs are rewritten. Newari facades are in Asan and Patan. |
| **M4 Every place unmistakable** | Boudha stupa, Putalisadak, Samakhusi, Sundhara and the Swayambhu stair base are done. The look-book has 13 distinct places: the owner can name each from its day screenshot with the HUD hidden. |
| **M5 Phone-ready** | The perf budget passes on the phone profile. In-app browsers were checked by the owner on real phones, from a checklist you write. |

## 11. Verification for every commit
- `npm test` is green, and the smoke test passes with no console errors (run it at least per milestone).
- Look-book and perf before and after, with the numbers in a CHANGELOG row: what changed, before → after, and why it is better for the player.
- `sw.js` cache bumped. New assets are in `docs/LICENSES.md`.
- Show the owner the screenshot when the look changes.

## 12. Open questions (with the default to use if nobody answers)

| Question | Default |
|---|---|
| Tone mapping: ACES filmic, or keep linear? | ACES filmic, but only after the owner approves the before/after. |
| Boudha stupa: build in code, or a model? | Build in code from primitives (no licence risk). Propose a CC0/CC BY model only if code can't reach the look. |
| The sculpted runners (Biralo Didi, Kichkandi) vs. the simple Raju and Hero Dai rig? | Leave the runners as they are. Bring the *world* up to them, not them down. |
| Momo size and count? | Don't change them until the owner says yes. |
| Remove the unused `bull.kdm`, `goat.kdm` and the untracked `mockups/`? | Leave them. Ask the owner. |
| Biralo Didi's look resembles a known comic character? | The owner chose to keep her as she is. Don't change her. |
