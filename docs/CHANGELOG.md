# Changelog

Changes made after the audit (`docs/AUDIT.md`), one per commit. Numbers are from the tests described in each entry.

## Round 1: small, safe, high-value fixes (audit items 2, 3, 7, 8, 13, 14)

| Commit | Change | Before → after | Why it's better for the player |
| --- | --- | --- | --- |
| `3c5d19e` | People, animals and sacred things are never smashed. Under Dal Bhat Power, Chiya Boost or the shield they step aside, or you slip past a chaitya or the chariot. | **Before:** Dal Bhat smashed protesters, police, porters, the drunk uncle, dogs, goats and the chaitya; Chiya Boost and the shield could smash cows. **After:** a live test ran into a crowd, a tempo, a chaitya and a dog with Dal Bhat on. Only the tempo broke; the crowd and dog stepped 1.1 m aside. | The power feels unstoppable without being cruel, and nothing sacred is ever a target. |
| `577e108` | A 3-2-1 countdown before a paused run moves again. | **Before:** resuming was instant, at 14–34 m/s. **After:** 2.1 s countdown with zero distance travelled during it (tested). Leaving the app mid-count returns to the pause screen. | Coming back from a call or a notification is never an instant crash. |
| `f548221` | Recovery from a lost WebGL context and from runtime errors. | **Before:** no context-loss handling; an error in the loop repeated every frame (frozen game); a boot error left the loading screen up forever. **After:** context loss pauses the run, and on restore the scene renders again (303 draw calls). One error banks the run's momos, saves and returns to the title. Four errors within 5 s show "Tap here to reload". Boot errors show a reload message. | No more black or frozen screens, and progress survives a bug. |
| `87c7a4a` | Every save is backed up and read back; the player is told when storage is full. | **Before:** a damaged save was silently reset to nothing. **After:** in a live test, a deliberately corrupted save came back with best 31,337 and 777 momos, and the player saw a note. The damaged copy is kept. A refused write shows one toast. Two new unit tests (30 pass). | Nobody loses months of momos to a crash or a full phone. |
| `b239506` | Nepali spelling fixes. | `ईंटा भट्टा` → `इँटा भट्टा`; `न्यूरोड` → `न्युरोड` (one spelling everywhere); `होली है!` (Hindi) → `फागु पूर्णिमा!`. | Reads right to a Nepali player. |
| `c5a61ab` | A generic city bus instead of a real operator. | `साझा यातायात` in Sajha green → `सार्वजनिक यातायात` in blue and cream. | No real company name on a vehicle. |

**Not changed, waiting on you:**
- Number-plate letters (`बा २ प`, `बा १ ज`) need a local check.
- The Raju body-scan model.
- The prayer-wheel speed pad.
- The origin of the app icons.

The service-worker cache is now `momo-run-v15`, so returning players get these fixes.

## Round 2: performance

Measured on this Mac (M5 Pro, on battery, so frames were capped at 30 fps), old and new build back to back. "Fast 3G" is Chrome's network emulation against a local server **without gzip**, so its absolute times are longer than on GitHub Pages (live, gzipped: 13.1 s before this round).

| Commit | Change | Before → after | Why it's better for the player |
| --- | --- | --- | --- |
| `6119fde` | Each building's roof, water tank and shop decor are merged into one mesh. | Draw calls on the title 295 → 242; while running 310 avg / 330 max → 260 / 277 (−16%). Looks identical. | Less CPU per frame on budget phones, more headroom before frames drop. |
| `5421449` | Models load in two waves, and the offline cache registers after the title. | Fast 3G (no gzip) to the title: 25.4 s → 13.4 s. 5 of 25 models load first; the other 20 arrive after the title, and anything built from a fallback meanwhile is rebuilt when next reused (tested). | The title shows up about twice as fast on a slow connection. |
| `0c9c347` | Baloo 2 is bundled instead of loaded from Google Fonts; `docs/LICENSES.md` added. | Third-party requests 2 → 0. Time to title unchanged (13.4 → 13.3 s). Latin 33 KB, Devanagari 115 KB, SIL OFL 1.1. | Works without Google, no IP sent to a third party, one less DNS and TLS handshake. |
| `1145c62` | 18 of 25 models packed losslessly into a smaller KDM2 layout. | Models 1,328 → 1,110 KB gzipped (−16%); every vertex decodes bit-identical; decoding all models 2.6 → 4.5 ms. Fast 3G transfer 1,707 → 1,645 KB. | Less data for the player to download. |
| `3307062` | The pet husky is replaced by the Baby Dog puppy (your request), still in its Tihar garland and tika. | 3.4k vertices, 65 KB gzipped. | A cuter pet that looks nothing like the street dogs. |

| `dfb8768` | No more frames drawn than needed: 60 fps while running, 30 in menus, 5 while paused. | Frames drawn per second, 60 Hz screen: title 60 → 30, running 60 → 60, paused 60 → 5. Simulated 120 Hz screen: title 125 → 30, running 125 → 62, paused 125 → 5. Battery saver still 30; the resume countdown is unchanged (tested). | Less battery and heat, most of all on 120 Hz phones and with the game left paused. |
| `22883e6` | Raju's model (the largest, 140 KB) loads before the title only for players who run as Raju or Hero Dai. | Fast 3G (no gzip) to the title: 12.9 s → 11.5 s (−11%). Picked before it arrives: Aarav stands in, then Raju appears (tested). | Faster first load for everyone else. |

**Measured, no change needed:**
- **Garbage collection:** 4 MB/s of short-lived garbage while running, mostly inside three.js. At phone CPU speed (4× slower), 15 s of running costs 4–5 minor collections of at most 1.6 ms and one major collection of at most 6.4 ms, which fits inside one 16.7 ms frame. Rewriting the hot paths for zero allocations would not change anything a player sees.
- **Start-up freeze:** the 1.7 s freeze from the audit no longer happens. The longest start-up task is 121 ms on desktop and 300 ms at phone CPU speed, while the loading screen is still up (previous build: 321 ms).
- **Mid-run shader hitches:** none. 40 s of running at phone CPU speed had every frame within 17 ms, and all 34 shaders are compiled before the title appears.

**Not done this round:**
- **Sans (girl_explorer.glb):** Sketchfab's converted glTF is internally inconsistent: her head and her hair are bound to the same bone but stored at scales about 8 times apart, so she can't be reassembled correctly. The code for her (runner entry and four modern-only outfits) is saved in `git stash` ("Sans runner wiring"). It needs the model re-exported from the original download, for example through Blender.
- **realistic_female_kick.glb:** not added. Its Sketchfab description says it is a model of a real, named Nepali actress, and the brief rules out any real person's likeness.
- Meshopt-style lossy compression was not used. It would shrink models more, but it changes vertex data, and there's no tool for it here without new packages.

The service-worker cache is now `momo-run-v17`.

## Round 3: a hand-crafted look (audit items 11 and 12)

Same method as round 2: the old and new builds measured back to back on this Mac in Chrome's phone profile (on battery, so frames are capped at 30 fps). `docs/look-before-after.jpg` shows the same Thamel view in both builds.

| Commit | Change | Before → after | Why it's better for the player |
| --- | --- | --- | --- |
| `eb4541b` | Thamel shops sell what their sign says (pashminas, trekking jackets and boots, brass bowls with thangkas, books, a momo steamer, a sekuwa grill, a chiya kettle with tea glasses, a guest-house door), behind concrete pillars, a step and a rolled-up shutter. | Draw calls 258 → 258 (built into the slot's existing merged mesh). Triangles 147k → 178k. No frame hitches. | Shops read as real Thamel shops instead of coloured cubes and giant T-shirts. |
| `fb53d75` | Pavements are worn grey concrete slabs with stains, cracks and dust; walls get rain streaks, faded patches, soot and hairline cracks. | Draw calls unchanged (texture only). Longest start-up task 204 → 215 ms. No frame hitches. | The street looks lived in instead of freshly tiled. |
| `942e74a` | Asan, New Road and Ring Road shops sell real goods too. Asan: spice and grain sacks, steel and brass utensils, cloth. New Road: goods follow the sign (phones, televisions, clothes, sarees, cyber cafe, photo studio, sweets, gold). Ring Road: a tyre-puncture stall on some slots. | Draw calls 267 → 268 (desktop), 261 → 255 (phone profile), the same within run-to-run noise. Triangles 187k → 207k / 182k → 190k. No frame hitches. | Every market street now reads as a real market; `docs/look-before-after-2.jpg` shows Asan and New Road. |

The service-worker cache is now `momo-run-v18`.

## Ideas not implemented yet, ranked by player impact
1. Merge more per frame: building slots are still 3–4 draw calls each (bld, merged decor, candle, sign). An atlas for facades and signs could halve the remaining ~250.
2. Lossy model compression (quantise to 12 bits and simplify the heaviest scans: momo, bhairav, stupa), with a visual check of each.
3. A real-phone pass: budget Android, iPhone, and in-app browsers (Facebook, Messenger, TikTok).
4. Swipe threshold scaled to the screen, plus a left-edge guard.
5. Free decor for places already passed.
