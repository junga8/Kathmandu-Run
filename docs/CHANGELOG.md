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

## Round 4: real things in the street (your model requests)

| Commit | Change | Before → after | Why it's better for the player |
| --- | --- | --- | --- |
| `e22e6b6` | Tempos, taxis, microbuses and Sajha buses drive towards you; parked ones (jams, the bus-roof ramp) stay still. The spawner reserves the lane a vehicle drives in along, and places it so it meets you where planned. | Obstacles per km over a 200 km simulation: 54.6 → 53.1 (16 m/s), 54.1 → 53.1 (24 m/s), 48.4 → 48.4 (32 m/s). New test: 10,000 rows, nothing ever spawns in a driving vehicle's path. 31 tests pass. | The road feels alive, and it stays fair: the same density, every row still has a way through. |
| `abed093` | Prayer flags are square cotton lungta in the fixed order blue, white, red, green, yellow, each printed with a wind horse and frayed at the bottom; they sway and sag on the cord. | Desktop 60 fps, 263 draw calls; phone profile 59.9 fps, 253 calls, no frame hitches. | They read as real prayer flags instead of coloured squares. |
| `48feef8` | The momos you collect are one real momo (pleats and twisted top) cut from seirogan's scan of a plate of momos, 487 triangles, still tinted per kind. Only live momos are drawn. | Triangles while running: 179k → 132k (desktop), 178k → 121k (phone profile); draw calls unchanged; no hitches. | The thing you chase looks like a momo, and the game draws less. |
| `5e89ed5` | Shopkeepers and passers-by are polyone's low-poly people, dressed per person: kurta suruwal, saris with a darker border, shirts and trousers, daura suruwal; some men wear a simplified dhaka topi. Wavers get a matching waving arm; walkers carry an umbrella or a backpack. | Desktop: 265 → 271 calls, 157k → 141k triangles; phone profile: 250 → 264 calls, 143k → 155k triangles; 60 fps, no hitches. 44 KB gzipped. | The street is full of people who look like Kathmandu, not cylinders. |
| d928641 | Two new runners at the owner's request: **Kanchha** (sherif shawky's "2PAC" model) and **Biralo Didi** (DshGames' "Catwoman" model), on the same skinned rig as Raju, so every run, jump, slide and cheer works. | Triangles in view while running: Raju 151k, Kanchha 173k, Biralo Didi 167k. Files 234 KB and 96 KB gzipped, loaded after the title unless already picked. | More characters to pick. **Licence note:** both are recorded in LICENSES.md as owner's exceptions (a real person's likeness; a DC/Warner character). |
| 55c9282 | Two more runners: **Boksi**, the witch of the old tales (Nvikelo.Nyathi's "Lady of the Asylum", which had no skeleton, so it was given one and skin weights by tools), and **Dorje Lama**, nottodayrender's warrior monk re-dressed in a maroon zen and saffron dhonka like the monks of Boudha, with his staff and paper charms left out. | Measured on the same empty street: Raju 89k, Kanchha 116k, Boksi 102k, Dorje Lama 124k triangles in view. Files 134 KB and 212 KB gzipped. | More characters to pick, and one of them is a Kathmandu figure: a Boudha monk. Both CC BY 4.0. |
| 056e0ac | The Himalaya on the skyline are real mountains: the elevation grid of Nate Loper's "Mount Everest, Himalayan Mountains" (shape only, never labelled Everest), four turned copies meeting in valleys, snow and rock painted by height and slope, in place of the flat painted triangles. | Profile, 20 s: desktop 60 fps, 269 → 270 draw calls; phone 60 fps, 253 → 265 calls. The range is 18.4k triangles and 35 KB gzipped. | Every open place (Swayambhu, Pashupati, the title) now has a real Himalayan skyline. |
| c6ab5f6 | Thamel at night looks like Thamel at night. Four shops in ten are shuttered and padlocked with their signs dark. The rest are neon-framed bars with a live band, a dohori saanjh (a man and a woman trading verses over the madal), sekuwa corners with charcoal smoke, and late momo and thukpa, all under strings of bulbs. The neon dies in a power cut. | Night Thamel, 8 s average: draw calls about 330 → 300, triangles about 150k → 160k (noise), +6 sign textures. | The "Neon signs" promise is finally on screen, and nightlife reads at a glance. |
| 2e867d6 | A club in night Thamel: a lit dance floor on the pavement (WwWuengy's dance floor), a spinning mirror ball (GrafilArtwork's disco ball), a DJ, a dancer moving to motion capture, and more of the crowd. | Night Thamel, 12 s average over 3 runs: triangles about 164k → 185k (peak about 176k → 207k), draw calls unchanged. 42 KB of models. The 15k-triangle dancer only shows within 40 m. | Your disco-ball and dance-floor idea, as a Thamel club front. |
| bb50551 | On the runner screen, Biralo Didi, Boksi and Dorje Lama cheer with their arms up instead of flipping upside down. The Rumba dance there is recorded for Raju's skeleton, so now only Raju and Hero Dai dance. | Checked on the runner screen for each runner. | The runner screen no longer shows a broken figure. |
| 99fa94f | Kanchha (the 2PAC model), Aarav and Maya are removed at your request. Old saves for those runners open as Raju, and new players start as Raju. | kanchha.kdm (373 KB) deleted. Old saves checked for each removed runner. | Five runners left: Raju, Hero Dai, Biralo Didi, Boksi, Dorje Lama. |
| 122a1f9 | A new place after Putalisadak: **Maitighar to Baneshwor on a bandh day**. Every shutter is down, there is no traffic and no stalls, kids play cricket in the empty road, tyres burn, and every other set piece is the protest with riot police and tear gas. It is non-partisan. | 40 s on the stage: 266 draw calls, 311k triangles on average, 521k at the protest's peak (the random protest it replaces averaged 637k). A 5,000-row test checks that every bandh row is passable. | The bandh has its own place, as decided in the evaluation. |
| 9e0af65 | Random protests no longer turn up anywhere. Instead, about one Sundhara set piece in three is a small sit-in beside Ratna Park, with no police. | The sit-in came up in 4 of 14 forced pieces. | Protests appear where they really gather in Kathmandu. |
| c6dfb08 | Biralo Didi, Kichkandi and the warrior monk stand like people on the runner screen, at the start and at a finish, instead of cheering with both arms up. Raju and Hero Dai still dance. | Checked on the runner screen for each. | Your request. |
| a9808bf | Those three always wear their own clothes, so the outfit chips are hidden for them. | They already ignored the outfit, so the buttons did nothing. | Your request. |
| f3cd604 | Boksi is renamed **Kichkandi**. | Saves keep working (same internal id). | Your request. |
| 51bb7d8 | The warrior monk (Dorje Lama) is back in the original model's own colours, without the maroon and saffron recolour. | Same skeleton, 31k triangles, 225 KB gzipped. | Your request. |
| 8d98730 | No Devanagari on screen titles: the logo, the map, the place banners and the call-outs are in English letters. Nepali script stays on shop signs, protest placards and the welcome arches. | No Devanagari found in the title, map or call-outs. | Your request. |
| 29c91c3 | The momo you collect is modelled in code: a round base with ten twisted pleats and a small knot on top, like a real Kathmandu momo. | 1,040 triangles per momo (was 487): about +14k triangles in a typical run, draw calls unchanged; 4.6 KB less to download. | Your request. |
| f78769e | Each runner runs their own way: Raju jogs, Hero Dai runs chest up with high knees and pumping fists, Biralo Didi prowls with long low strides, Kichkandi glides with her feet under her gown. | Pose only: speed, hitboxes and controls are the same for everyone. | Your request. |
| 1da13c0 | The warrior monk (Dorje Lama) is removed. Runners: Raju, Hero Dai, Biralo Didi, Kichkandi. | Old saves that used him start as Raju. | Your request. |
| 17d1b31 | Prayer flags carry the mantra ༀ་མ་ཎི་པདྨེ་ཧཱུྃ (Om Mani Padme Hum) in Tibetan above and below the wind horse; the flag print is twice as sharp. | A 3.7 KB picture set in Noto Serif Tibetan (SIL OFL); the 2 MB font is not shipped. Draw calls unchanged. | Your request. Worth a check by someone who reads Tibetan. |
| 4f00496 | Every runner has their own wardrobe. Raju: Daura-Suruwal, Dashain, School, Trekker. Hero Dai: Leather Jacket, White Disco Suit, Denim Jacket, Film Inspector. Biralo Didi: own catsuit plus a red silk scarf or gold chain. Kichkandi: own gown plus a silver hasuli or a marigold garland. | Outfits bought before stay bought for Raju and become Hero Dai's matching outfit (tested). | Your request. |
| a1dddff | The Dhaka topi gives +1 life (like juju dhau); the Topi Multiplier is gone. | Turns up only while you have fewer than 5 lives. | Your request. |
| c48068e | Kite Flight lasts 15 seconds (was 6). | | Your request. |
| 4bc236d | The prayer wheel shield plays a monks' chant of Om Mani Padme Hum while it lasts. | Synthesised in the browser, no recording. | Your request. |
| 62692d0 | Power-ups come in a Lucky Chit (चिठ्ठा): grab it and a three-window reel spins; the middle one is yours. The draw helps whoever is struggling (more lives and shields on your last life or with the monkeys close); Dal Bhat Power is a rare jackpot. | Built in code, no new assets. Tested: the draw's bias, and a full chit payout in the smoke test. | Your request, picked from the mock-up. |
| 8f1b6bd | Biralo Didi and Kichkandi wear only their own clothes; their add-ons are withdrawn and refunded. | Tested: the refund happens once. | Your request. |
| 35e9e86 | A grander chit reveal: it flies up and unfolds, spins to a madal roll, rings out with bell, cymbal, golden rays and marigold petals, and the prize flies to where it applies. The Dal Bhat jackpot glows gold. | No new assets. | Your request. |
| 4053309 | Real accessories from Sketchfab: Raju's trekker rucksack and a new Dusty Road Bandana outfit; Hero Dai's sunglasses on every look and a new Fedora Don outfit. | 4 CC BY models, +132 KB, credited. | Your picks: 1, 4, 11, 12. |
| 55e387b | Rucksack straps now lie on Raju's chest and go over his shoulders; Hero Dai's moustache curves along his lip instead of sticking out. | Checked in run, jump, slide and back poses. | Your ask: make the new clothes fit. |
| 435ccac | The pet puppy no longer wears the marigold mala or tika. | | Your ask. |
| 71df436 | The top bar names the place you're in, then the next one ("SWAYAMBHU → PASHUPATI"). | **Before:** it showed only the next stop, and kept the last run's name for the first seconds. **After:** right from the first frame (checked starting at Swayambhu, Boudha and Maitighar). | Your report: the labels looked wrong. |
| 7e510c9 | The Selfie Stick only shows with the Everest Trekker look. | Its shop button is hidden with other outfits. | Your ask. |
| 9e7b129 | Prayer flags only in Thamel, Swayambhu and Boudha; everywhere else, black electric wires and cable coils. | Flags: Thamel 6 of 15 overheads, Asan and Patan 0 of 9, Swayambhu 9 of 10. | Your ask: look like Kathmandu. |
| b660953 | Your four heritage models placed: the golden Nandi at Pashupatinath, Bhairav masks at Thamel curio shops and Basantapur, Yetkha Bahal's stupa in Thamel and Asan squares, chortens on Swayambhu's stairs. | Photo-scans cut to 4–5k triangles each, +178 KB, credited. | Your downloads. |
| c58f7d1 | The street-life plan (docs/STREET-LIFE.md). | | Your ask: research first. |
| c93cb92 | Cows off the road: taxis take their place. | The bull model is no longer loaded: −43.7 KB. | Your ask. |
| 47c13af | Goats off the road: street dogs asleep in it instead, and asleep on the pavement. | The goat model is no longer loaded: −52.4 KB. Sleeping dogs are one mesh each, as the goats were. | Your ask: more street dogs. |
| d4c904b | Each place gets its own traffic: buses only on the main roads, no taxis in the old city, no engines at the shrines. | New test: 9,000 rows across the mixes, none with the wrong vehicle, all passable. | Each place feels like itself. |
| 457eb91 | Face masks on passers-by, most on the Ring Road and New Road. | Merged into the street mesh: no extra draw calls. | Air pollution, shown not told. |
| fa85730 | Distant horns by place, more in a jam, none at the shrines or on a bandh day. | | Noise pollution, and the shrines' quiet feels like relief. |
| 5b94256 | A light haze on the main roads, thicker in a jam. | Fog edge at Putalisadak 124 m (was 140 m). | Air pollution. |
| 60b0f29 | Face masks sit a little lower, over the mouth and chin. | | Looked like blindfolds on some faces. |
| cbcff03 | Swayambhu starts on the busy road at the foot of the hill: full traffic, a bus and microbus jam to climb over, then the stairs. | Stop length 750 → 900 m (300 m of road). | Your ask: Swayambhu has traffic jams and buses. |
| 8ede09c | More monkeys at Swayambhu. | Railing monkeys 0–2 → 1–3 per stretch, plus some on the wall and steps; thief monkeys every 5.5–9 s (was 9–14 s). | Your ask: it is the Monkey Temple. |
| ab8592a | Mixed crowds at Swayambhu and Boudha: monks, devotees in red, tourists with backpacks, children, families. | 1–3 more people per stretch, merged into the street mesh: no extra draw calls. | Your ask: show how diverse these places are. |
| 65dd084 | Pigeon flocks at Boudha. | One more place uses the existing flocks: no new models. | Your pick: pigeons, not monkeys, for Boudha. |

## Round 5: the festival calendar (your 13 Dec decisions)

| Commit | Change | Before → after | Why it's better for the player |
| --- | --- | --- | --- |
| (this) | Festivals follow the real Nepali calendar. In a festival's days that festival fills the whole run; the rest of the year a festival comes only now and then. Dates for 2027 are in `js/core/festivals.js`, with sources in the 13 Dec launch report. | Before: one of four festivals at random every 70–100 s, all year (Holi colours in October). After: a headless run dated 21 Mar 2027 got Holi at 4 s, still on at 19 s; a run dated today got none in 40 s (next at 129 s). New unit test (39 pass). | A reason to come back on the day, and the game is right about the calendar. |
| (this) | Maha Shivaratri, a new festival (in season 4–7 Mar 2027). Kids hold a striped rope across a lane for firewood money (slide under or jump; they step aside under a power, never hit), bonfires on the pavements, and devotees and sadhus crowd Pashupati. | No new models: the kids, the fire and the crowds are built from the existing people and flames. New test: 3,000 Shivaratri rows, 200+ ropes, every row passable (40 pass). Draw calls with ropes and fires on screen: 254 in Thamel, 194 at Pashupati. | A festival every Nepali knows from the street, and the rope is a new move to read. |
| (this) | Losar, a new festival (Sonam Losar 5–9 Feb, Gyalpo Losar 8–11 Mar 2027). Families in their best dark bakhu, with the striped pangden apron, and men in chuba walk the kora at Boudha and climb Swayambhu. More butter lamps are lit at Boudha, every string of prayer flags in Thamel is up, and the greeting is "Losar Tashi Delek!". No masked dances (your call: they are monastery rites). | No new models: the families are the existing people with a new apron. Boudha with Losar crowds: 219 draw calls. | The Sherpa, Tamang and Tibetan new year is part of Kathmandu too. |
| (this) | Nepali New Year, a new festival (12–15 Apr 2027). Red cloth banners across the street read "नयाँ वर्ष २०८४ को शुभकामना" (the year is worked out from the date), more people are out and dancing, and Basantapur has concert stages with a band and a crowd. | No new assets: the banner uses the Baloo 2 font the game already ships (OFL, in LICENSES). Basantapur with stages: 220 draw calls; Thamel with a banner: 266. | Every Nepali knows 1 Baisakh, at home and abroad. |

The service-worker cache is now `momo-run-v44`.

## Round 6: the graphics refactor (docs/briefs/graphics-refactor.md)

| Commit | Change | Before → after | Why it's better for the player |
| --- | --- | --- | --- |
| (this) | Two measuring tools. `npm run lookbook` photographs every place with no screen text, and every obstacle 30 m ahead, with frame rate, draw calls and triangles (`docs/lookbook/<label>/`; images stay local). `npm run perf` runs three busy places in Chrome's phone profile (390×844 at 3×, 4× slower CPU) and fails when the budget breaks. | **Baseline (this Mac on battery, real GPU):** Swayambhu 60 fps, 1% low 60, 343 draw calls, 346k triangles; Boudha 60 fps, 340, 309k; Thamel at night 60 fps, 353, 440k. Longest start-up task 359 ms. **Over budget:** draw calls (300) in all three, start-up task (300 ms). Look-book: 188–358 draw calls across the 13 places. At 30 m in a portrait phone view, a microbus is about 25 px wide. | Every look change from now on is measured against this, so nothing gets prettier at the cost of a phone. |
| (this) | Contact shadows: a soft dark patch on the ground under every obstacle, vehicle, animal, the dogs and dancers on the pavement, and the chasing monkeys. | One instanced mesh for all of them: +1 draw call (260 → 261 in the same frozen view). Phone profile: Swayambhu 343 → 337 draw calls, Boudha 340 → 332, Thamel 353 → 332 (run-to-run spread; still over the 300 budget, which the atlas step addresses); 60 fps unchanged. | Nothing floats: you can see where a tempo or a cart stands on the road, so you can judge when to jump. |
| (this) | Filmic look: colours are handled as real light and drawn through ACES filmic tone mapping (exposure 1.22), with a warmer sun and fill light so daylight stays golden; lit windows glow less so night facades don't wash out. `?debug&tone=old` shows the old look. Model colours that are labels (people's clothing regions, monkey skin) are read as stored. | Same cost: phone profile Swayambhu 337 → 340, Boudha 332 → 327, Thamel 332 → 348 draw calls (different random streets), all still 60 fps; 40/40 tests, smoke passed. Owner chose it from a before/after. | Brick, shop paint and neon are richer, shade is deeper and bright skies no longer clip to flat colour, so places look more like real streets at the same frame rate. |
| (this) | One line of text in the sky at a time: a place banner clears any quip, a quip that arrives during a banner waits its turn (dropped after 4 s as stale), and bottom toasts wait while a tutorial hint is up. The event/festival label moved below the pause and sound buttons. | Label top 66 px → 110 px; sound button ends at 102 px, so they no longer overlap. No cost: HUD only. 40/40 tests, smoke passed. | Nothing to read is ever stacked on something else to read, and the festival label is no longer hidden under the sound button. |
| (this) | `npm run readability`: every obstacle 30 m ahead in a 390×844 window, drawn with and without it in the same frozen frame; reports how many pixels it changes and by how much (average of 4 builds). | Baseline, fewest pixels first: manhole 10, dog 18, sleeping dogs 20, pothole 27, rope 66, flyers 69, tyre 70 … microbus 575, chariot 1,153. | Turns "can you read it at running distance?" into a number, so each readability fix is measured. |

## Ideas not implemented yet, ranked by player impact
1. Merge more per frame: building slots are still 3–4 draw calls each (bld, merged decor, candle, sign). An atlas for facades and signs could halve the remaining ~250.
2. Lossy model compression (quantise to 12 bits and simplify the heaviest scans: momo, bhairav, stupa), with a visual check of each.
3. A real-phone pass: budget Android, iPhone, and in-app browsers (Facebook, Messenger, TikTok).
4. Swipe threshold scaled to the screen, plus a left-edge guard.
5. Free decor for places already passed.
