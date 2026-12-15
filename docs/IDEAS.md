# Ideas and findings, 13 December 2026

A review after the wardrobe, chit and chant work. Nothing here is built unless marked **done**; each idea needs the
owner's go-ahead before it changes how the game plays or looks.

## 1. What is slow, measured

Measured in the browser pane on an M5 Pro Mac during a 15 s god-mode run in Thamel (535×963 window, pixel ratio 1.75),
with GPU timer queries (`EXT_disjoint_timer_query_webgl2`) and timing wrapped round every update function.
A phone is several times slower, so read the shares, not the milliseconds.

| What | Cost | Value | Verdict |
| --- | --- | --- | --- |
| Game logic (all update functions together) | ~0.2 ms CPU a frame | everything | Fine. Nothing to cut. |
| Drawing (CPU side of `renderer.render`) | ~0.84 ms CPU a frame | everything | Fine, but grows with draw calls (240–300 a frame). |
| **Two point lights that are off most of the time** (the headlamp, on only at night and in blackouts, and the select-screen front light) | **~22% of GPU time** (0.94 → 0.73 ms with both removed) | none while they are at zero | **Worth fixing.** Three.js still computes a light at intensity 0 for every vertex. Add each light only while it is used, and compile both shader variants up front so switching never stutters. |
| Buildings: 34 groups, 68 draw calls | ~20% of GPU time | high (the street) | Merge each zone's static buildings into fewer meshes; fewer draw calls helps phones most. |
| Momos: 1,040 triangles each, ~35 visible = 36k triangles (≈19% of all triangles) | small on this Mac | high close up, none far away | A 250-triangle far version beyond ~30 m would look the same. |
| Sky dome: 18,432 triangles for a colour gradient | small | the same with ~1,000 | Easy win on old phones. |
| Download: 3.3 MB of models, 0.6 MB Three.js | first visit only (cached after) | all models are used | Fine. The unused `momopick.kdm` was deleted on 15 Dec 2026 with five other models the game no longer loaded (owner's call). |

Nothing in the update loop is wasted work: the game already caps drawing at 60 fps (30 in menus, 5 when paused),
lowers resolution when a phone struggles, and writes the HUD only 10 times a second.

## 2. Ideas to make the game better

Ranked by how much they would add for the effort, in my opinion.

1. **Near-miss bonus ("Jhyamma!").** Dodging within a hand's width of a bus or cow pays a little and builds the streak.
   It rewards risky, stylish play, which runners live on, and needs no new art.
2. **Prize-specific chit fanfare.** The reveal is now grand (**done**: unfold, madal roll, bell and jhyali, petals);
   next, each prize could get its own sting (a kite whoosh, a chiya slurp, a crowd "Dal bhat power!").
3. **Daily chit.** One free chit on the title screen each day: a reason to open the game daily, reusing the reel.
4. **Festival meter.** Momo streaks fill a meter that, when full, turns the street into a short festival
   (Holi colours, Tihar lights) already in the game. It joins two systems players already understand.
5. **Ghost of your best run.** A faint runner running your best line in endless mode; beating him is a clear, personal goal.
6. **Smoother runner animation for Biralo Didi and Shila.** Raju's rig gets motion capture; the two own models
   run on hand-tuned code. A short run cycle per model from a CC0 library (Quaternius's Universal Animation Library)
   would match them up; it needs retargeting to their skeletons.
7. **Clothes that are real meshes.** Today outfits recolour Raju's model and add simple code-built accessories.
   Rigid accessories from Sketchfab (hats, sunglasses, a backpack) are easy to fit on the head and back bones.
   Jackets and hoodies are hard: they must be skinned to Raju's skeleton or they tear when he runs.
8. **First-chit explainer.** The first time a chit appears, a one-line hint: "Grab the chit: what's inside is a surprise."

## 3. End-to-end test, 13 December 2026

- `npm test`: unit tests for physics, collisions, the spawn planner, timers, saves, wardrobes and the chit draw.
- `tests/smoke.mjs`: plays every place, set piece and power-up in headless Chrome, including a full chit payout,
  and fails on any console error.
- Headless screenshots of every stage of the chit reveal, the wardrobes and the select screen.
