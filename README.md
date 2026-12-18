# Kathmandu Dash: Momo Run

A 3D endless runner through the streets of Kathmandu, built with Three.js. Grab momos, dodge tempos, taxis and street dogs, and outrun the temple monkeys from Thamel to the Swayambhu stairs.

## ▶ [Play now](https://junga8.github.io/Kathmandu-Run/)

**https://junga8.github.io/Kathmandu-Run/** works in any modern browser on phone, tablet or computer.

- **iPhone / iPad (Safari):** open the link, tap **Share**, then **Add to Home Screen**. It then launches full screen like an app and works offline.
- **Android (Chrome):** open the link and tap **Install** on the title screen (or use the browser menu → *Install app*).

Controls: arrow keys or A/D to change lanes, Up/W/Space to jump (hold to jump higher), Down/S to slide, P to pause. On phones, swipe (keep your finger down after swiping up to jump higher).

## Two ways to play

- **A new way through the city every run:** you set off from one of the places you have already reached and pass through all fourteen in a fresh order, from morning to Thamel at night, then round again. Each place also takes you through two or three of its quarters, picked anew (Indra Chowk under its shawls, Mandala Street under umbrellas, an old covered passage, the Kalanki underpass), and the streets bend and dip. Most places have their own challenge and music: porters in Asan, shop shutters in Putalisadak, rooftops in Patan, the jam in Kalanki.
- **Mystery Boxes:** run into one and your power jumps out of it. The Prayer Wheel Shield lasts until something hits you; Chiya Rush doubles your points for 6 seconds, but one touch ends the run (or costs a life); the Sel Roti Magnet pulls momos in; now and then Dal Bhat Power lets you smash through everything for a while.
- **Stone spouts and extra lives:** a dhunge dhara by the road, at Tin Dhara above Raniban and now and then by Sundhara, holds a Kite Flight or an extra life over the lane beside it. Run through to take it. The kite and lives come only from spouts, never a box. Kite Flight lifts you over the traffic along a trail of momos in the air. With a life (♥ beside the distance, 5 at most), a crash costs a heart instead of the run; a shield you hold takes the hit first.
- **Run clean:** the longer you go without touching anything, the higher your score multiplier, up to x5.
- **Places:** start a run from any place you have reached before. The city's sights stand along the way, 89 of them; run past one and the Places screen tells you about it.
- **Swayambhu and Raniban** are the most detailed: Buddha Park's three golden giants over rows of food stalls, a bike workshop, a snooker house with its jackpot machines and a video game parlour under the hill; a real scanned dhunge dhara, two gumbas, Nursery Chowk, the army gate with GC Gas across the road and Ichangu Narayan on its hill along the way up to Jamacho.
- **Rivers and villages:** the Bagmati, Bishnumati, Dhobi Khola, Tukucha, Balkhu and Samakhusi run under the road with old bridges, footbridges, stone steps and washing on the line; ponds at Kamal Pokhari and Taudaha; mud houses, rice terraces and haystacks on the way up to Raniban; the army headquarters and the barracks gates.
- **A quiet screen:** while you run there is one short line at the top, when a place starts or something new needs explaining, and nothing else. Missions, sights and points are on the bill afterwards, with your last selfie if you carry the stick.
- **Roofs and ramps:** run up a ramp onto a bus, or jump at a tempo or microbus to vault onto its roof and run across.
- **Street life:** vegetable crates, flower baskets, milk cans, cycle rickshaws and fruit carts in the road, a street dog among them now and then, chickens and dogs walking or napping on the pavement beside parked scooters, Hiace microbuses with their route boards, water tankers, white Maruti 800 taxis, and green-striped Safa tempos with route boards, marigold garlands and Nepali flags.
- **Motion-captured people:** an uncle weaving home down the road after a night out (go round him), wedding guests dancing on the pavement, and Rajesh Dai dancing on the runner screen.
- **Runners:** **Pablo** (a boy in glasses, a green T-shirt and a chequered scarf), **Rajesh Dai** (an old-school Nepali film hero in a leather jacket and dark glasses), **Biralo Didi** (a night cat in a catsuit) and **Shila** (a girl in a yellow kurta). **Wardrobe:** jackets, dresses, jeans, hats, shoes and heels, a khukuri, a selfie stick, a dance and taunts, bought with momos and shared by every runner they fit. **Dogs:** Puffy the Labrador and a Labrador puppy run with you; switch either one on or off under Runner.
- **Bandh:** a protest closes the road: chanting crowds with placards and Nepal flags, burning tyres, then a riot-police line with tear gas drifting through the one gap.

## Files

No build step: the browser loads the files as they are.

| Path | What it is |
| --- | --- |
| `index.html` | Screens, HUD markup and styles |
| `js/boot.js` | Loader: checks WebGL, loads the core logic, then the game scripts in order |
| `js/core/` | Pure game logic with no Three.js or DOM (ES modules): jump physics, collisions, the fair spawn planner, power-up timers, scoring, saves |
| `js/game/01-base.js` … `18-loop.js` | The game itself, one file per system (scene, textures, track, runners, obstacles, audio, UI, input, game flow, the city tour and Places map in `17b-levels.js`, main loop). They share one global scope and run in numbered order |
| `tests/core.test.mjs` | Unit tests for `js/core` (physics, collisions, fairness on 10,000 seeded rows, timers, save migration) |
| `tests/smoke.mjs` | Plays the game in headless Chrome through every zone, event and power-up, and fails on any console error |
| `js/game/04b-models.js`, `assets/models/` | Sketchfab models (CC BY 4.0, see Credits) as compact `.kdm` meshes. Each one has a hand-built fallback |
| `js/game/05b-houses.js`, `06c-landmarks.js`, `06d-street.js`, `06e-landmarks.js`, `06f-quarters.js`, `06g-home.js`, `06h-water.js`, `06i-rivers.js` | The houses, the named sights of each place, the street around them, the quarters, Swayambhu and Raniban, the water, and the rivers, villages and barracks |
| `tools/` | How the art is made: `house-atlas.mjs` (the one picture sheet of walls, windows, cloth, leaves), `glb2kdm.mjs` + `models.mjs` (models), `garments.mjs` (clothes cut to each runner), `wearpics.mjs` (shop pictures), `props.mjs`, `water-maps.mjs` |
| `assets/places/`, `assets/faces/` | Photos for the Places and Runner screens, taken in the game by `node tools/photos.mjs` (run it again when a place or a runner changes) |
| `vendor/three.min.js` | Three.js r128 (MIT licence), bundled so the game works offline |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable web app and offline cache |

## Developing

```bash
npm test          # unit tests (Node 20+, no dependencies)
npm run size      # how big the game is to download (part of npm test too)
npm run smoke     # end-to-end check in headless Chrome
```

**Size limit: 15 MB.** The whole game, as players download it (compressed, like the itch.io zip), must stay under 15 MB; `npm test` fails above that. It was about 10 MB until 18 Dec 2026, when the owner raised the limit to leave room for more. `local/` never ships, so it doesn't count.

Open the game with `?debug` (for example `http://localhost:8000/?debug`) to see the frame rate, worst frame time and draw calls.

## Updating

The game is hosted on GitHub Pages from the `main` branch, so every push goes live within a minute or two. After changing any game file, bump `CACHE` in `sw.js` and the same number in `js/boot.js?v=` in `index.html` (a unit test checks that they match) (for example `momo-run-v4`) so installed copies pick up the new version; new files also need adding to its `SHELL` list.

## Credits

Most of the game is built in code. These 3D models come from [Sketchfab](https://sketchfab.com) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), unless the row says otherwise. They were changed for the game: simplified, recoloured into vertex colours, resized and rotated.

| Model | Creator | Used for |
| --- | --- | --- |
| [Balaji Bus 3d model](https://sketchfab.com/3d-models/balaji-bus-3d-model-57e04a7aac6b4a62983bdf87dfa99608) | Meshmill | Long-route buses |
| [Indian Low-Poly Truck \| 3D Game Asset](https://sketchfab.com/3d-models/indian-low-poly-truck-3d-game-asset-e6a13185a7394eb38ab0b064d25e4d59) | Akverse | Painted trucks |
| [Muktinath Temple \|\| Nepali Low poly Temple](https://sketchfab.com/3d-models/muktinath-temple-nepali-low-poly-temple-45e1699679434d7894ef18019a90c498) | sudeepsingh | Pagoda temples in Basantapur |
| [Mani Khurtu -ish Prayer Wheel](https://sketchfab.com/3d-models/mani-khurtu-ish-prayer-wheel-9f263c7473c042cc97d5f6426affbd87) | Kroko.blend | Prayer-wheel speed pads |
| [Steamed Dumplings in Steamer with Chili Oil](https://sketchfab.com/3d-models/steamed-dumplings-in-steamer-with-chili-oil-1d5850a0632141ecb5fdd6c4e4a1cf0b) | qanitaarif0207 | Momos on the momo stalls |
| [Tea_stall](https://sketchfab.com/3d-models/tea-stall-35bf0cfdd2e542ac9bfcfffba57194af) | ProfoundTray1711 | Chiya stalls in Asan and Kalanki |
| [Low Poly Street Food Cart](https://sketchfab.com/3d-models/low-poly-street-food-cart-a74ed86472c945328f3f2cf98fb26977) | chongdashu | Food carts on New Road |
| [Hindu Temple Bell](https://sketchfab.com/3d-models/hindu-temple-bell-fd30810e3fa84866b1b4f767c083ea6d) | Rush At Games | Bells on the finish gate and temple frames |
| [Raju Sitting Talking](https://sketchfab.com/3d-models/raju-sitting-talking-83b49c7900904966b18769a3c0f792b2) | faizalramlan | Rajesh Dai and the people on the street: repainted, animated in code |
| [Nepali Dhaka Topi 3D Model](https://sketchfab.com/3d-models/nepali-dhaka-topi-3d-model-eeeb2cda11f948ada5750906aa4aadd9) | Zarus.m | The runners' Dhaka topi, and the topis worn by men on the street |
| [Monkey](https://sketchfab.com/3d-models/monkey-2c3a8f2cf7f94f8aac2e1785679233c6) | charles.tizon250 | The chasing and thieving monkeys (recoloured, tail added, posed on all fours) |
| [Shrine (Temple) Low Poly Photogrammetry](https://sketchfab.com/3d-models/shrine-temple-low-poly-photogrammetry-1f5bf7002a1341d4aa7d417f54178b8d) | nepalvr360 | Patan shikhara and the stone-shrine wall |
| [Buddhist Stupa Shrine Realistic Low Poly](https://sketchfab.com/3d-models/buddhist-stupa-shrine-realistic-low-poly-bf73366362cb42bba9d10fd96568741a) | nepalvr360 | Stupa walls and Swayambhu roadside stupas |
| [Kala Bhairava w/ 2 LOD - Nepal Heritage](https://sketchfab.com/3d-models/kala-bhairava-w-2-lod-nepal-heritage-3975835d31634f1ca1027aa82836aba7) | Dystopia | Kala Bhairav in Basantapur |
| [Kasthamandap \|\| Nepali Temple](https://sketchfab.com/3d-models/kasthamandap-nepali-temple-f9b6e7c807a04690beb3a071236ada3f) | rpsmabt | Kasthamandap in Basantapur |
| [Low poly doggy](https://sketchfab.com/3d-models/low-poly-doggy-1c8c763518ab4751bfcddf0b6a34011a) | Joe McDowall | Street dogs and the chasing pack |
| [Handpainted rooster and hen](https://sketchfab.com/3d-models/handpainted-rooster-and-hen-34b79d3f8adb43c583d08babf3ef6dc0) | Enkarra | Chickens on the pavement |
| [1990 Toyota Hiace (H100)](https://sketchfab.com/3d-models/1990-toyota-hiace-h100-1764351001194f66b85c495dd8ce2d71) | ImperialBlue3D | Microbuses |
| [10,000L Clean Water Bowser Truck](https://sketchfab.com/3d-models/10000l-clean-water-bowser-truck-dec9adee220b4bc186a07a75d83a9210) | KABURA KURIA | Drinking-water tankers |
| [Old Scooter](https://sketchfab.com/3d-models/old-scooter-5e9b5072b2224ba982366490ad5f31d9) | Nadia Ribitis | Scooters, ridden and parked |
| [Police Shield / RiotShield](https://sketchfab.com/3d-models/police-shield-riotshield-b1f1546f799943e5ac303f445a677ce1) | StVoronckov | Riot-police shields in a bandh |
| [PS1-Style Maruti 800 - Game Ready](https://sketchfab.com/3d-models/ps1-style-maruti-800-game-ready-07af5bfb6f484e3d93d97743ef04dfd0) | PROJEKTSANSSTUDIOS | Kathmandu taxis |
| [dog](https://sketchfab.com/3d-models/dog-e395f26615ca445ab32f01ded17ff3bf) | neighbor | Puffy, the Labrador who runs with you |
| [Dog Puppy](https://sketchfab.com/3d-models/dog-puppy-72331763040e4314b154f84348fe0957) | kenchoo | The Labrador puppy, your second pet |
| [Jacket](https://sketchfab.com/3d-models/jacket-72fb01a3d2d54f888aaa90874e134ae5) | Odinkaar | The field jacket any runner it fits can wear |
| [Jeans Jacket #AgisoftClothesChallenge](https://sketchfab.com/3d-models/jeans-jacket-agisoftclotheschallenge-4348be24475c45dd9a5bdf6e62ba7ebc) | Sircher | The denim jacket |
| [JNCO Twin Cannon Baggy Jeans](https://sketchfab.com/3d-models/jnco-twin-cannon-baggy-jeans-024efe9c2b4345409e3b703ab7f565fc) | Roman Demichev (romazu3) | The baggy jeans |
| [Impiant89 Bottoms Pants model 2025](https://sketchfab.com/3d-models/impiant89-bottoms-pants-model-2025-7ebcb36dca0945dcbc7cf7dd6aa273a2) | Bengala Sanskriti | The slim jeans |
| [Beanie](https://sketchfab.com/3d-models/beanie-3724de1e56ba4f4bb0be2ca3170e39f2) | oscarherry3d | The beanie |
| [Beanie Hat blend](https://sketchfab.com/3d-models/beanie-hat-blend-e30da3c70495497aa9714f0f2f06b99e) | 3DMe | The ribbed beanie |
| [Balaclava Ski Mask](https://sketchfab.com/3d-models/balaclava-ski-mask-5830d02e255246789c340d89693ce6c2) | Leandro Nicolas | The balaclava (Guddu, Lata) |
| [Iranam Snapback Cap](https://sketchfab.com/3d-models/iranam-snapback-cap-0dd82c3846b74e3dab39daa8a62b5898) | Bebe Names | The snapback cap |
| [Unused Blue Vans Shoe](https://sketchfab.com/3d-models/unused-blue-vans-shoe-96baa4684df7415ba8ba87d39bd1c2ee) | Lassi Kaukonen | The blue skate shoes |
| [Nepali Khukuri Knife \| 3D Model FBX](https://sketchfab.com/3d-models/nepali-khukuri-knife-3d-model-fbx-d88a17bdcdf341e0bfb4d149ed38187e) | ashishphantom1 | The khukuri in its sheath, worn at the back |
| [Selfie Stick](https://sketchfab.com/3d-models/selfie-stick-4b5cf17b53f94f87a23770f6df2ec7e1) | Mason (evgenivetoshkin) | The selfie stick |
| [Rida sidi ben ali Running](https://sketchfab.com/3d-models/rida-sidi-ben-ali-running-487e9e949e4a4ea3a8fd59df7e842830) | Rida.Sidi.Ben.Ali | A real person's run, motion only |
| [Donald Trump Jump](https://sketchfab.com/3d-models/donald-trump-jump-e6bf01a8787346018fa89c3e68118369) | Vadim Fedenko | The running leap, motion only |
| [Boy Jumping](https://sketchfab.com/3d-models/boy-jumping-7bd8d2d9821449abbd8657e053bafea8) | myzatulsarah | Pablo's jump, motion only |
| [Leopard Animation Run](https://sketchfab.com/3d-models/leopard-animation-run-5a36868106f843d4a24d87334f1550fe) | GremorySaiyan | The street dogs' gallop, motion only |
| [Slide Hip Hop Dance](https://sketchfab.com/3d-models/slide-hip-hop-dance-9468c80c4fc34a3c8f58f31e974ee800) | Roddaman555 | The hip-hop dance, motion only |
| [Taunt](https://sketchfab.com/3d-models/taunt-0d9dd4efec9b4add97954e6d3830a243) | Mixamo (mixamo.com2023) | A taunt before the run, motion only |
| [Taunt Gesture](https://sketchfab.com/3d-models/taunt-gesture-d403eef8a45d485e905b968cc0a1670a) | tumpi68 | A taunt before the run, motion only |
| [Taunt - 5 High quality emotes - Standard Pack](https://sketchfab.com/3d-models/taunt-5-high-quality-emotes-standard-pack-1d0d9727bfa34ac09a52634d09c4e83c) (CC BY-NC 4.0, non-commercial use only) | Kinetix | Five taunts: Neener Neener, Shoulder Brush, Boxer's Pride, Cut It Out, You Can't See Me; motion only |
| [low poly dog pack](https://sketchfab.com/3d-models/low-poly-dog-pack-b27eaa571da14c3b93bf664fe7d950c8) (CC BY-SA 4.0) | compost the second | The Jack Russell, basset hound, bull terrier and malamute among the street dogs |
| [Balen](https://sketchfab.com/3d-models/balen-30ea3e80aace4a238d2a9f1b6310c163) | riteshregmi06 | Baloon, the runner in namaste |
| [Rida sidi ben ali Running](https://sketchfab.com/3d-models/rida-sidi-ben-ali-running-487e9e949e4a4ea3a8fd59df7e842830) (CC BY 4.0) | Rida.Sidi.Ben.Ali | Mota, a runner (a scan of the author himself) |
| [Realistic Man Actor Punching (Daya Hang Rai)](https://sketchfab.com/3d-models/realistic-man-actor-punching-daya-hang-rai-18f908643e6e4f8390f31b4ee6e2989a) (CC BY 4.0) | Semantic Creation | Bablue, a runner (an actor's likeness) |
| [Fast Boy in Quill](https://sketchfab.com/3d-models/fast-boy-in-quill-d2850f50920e44889ada8053eef90b09) | Allen.Michael | Guddu, the runner on a scooter |
| [daharaha](https://sketchfab.com/3d-models/daharaha-682ab5758f48427f9e46c6d194924627) | riteshregmi06 | The rebuilt Dharahara on the New Road skyline |
| [Soviet Bus Stop 3](https://sketchfab.com/3d-models/soviet-bus-stop-3-ebcbdaab6b0f4f5596f70807832b0381) | Beograd Studio | The micro stations' shelters on the Ring Road and in Raniban |
| [Australian Bus Pack! Volgren Optimus Buses LHD](https://sketchfab.com/3d-models/australian-bus-pack-volgren-optimus-buses-lhd-54e75346887f41feb7545eac2eac04f8) | JoTrain The Aussie & MochaRacc | The city bus waiting at Raniban's micro stand (repainted) |
| [Free Pack - Lowpoly People](https://sketchfab.com/3d-models/free-pack-lowpoly-people-6c13a4d1d04943e487313f377b4f3548) | PolyOne Studio (polyone) | The shopkeepers and passers-by, dressed in kurta suruwal, saris, daura suruwal and dhaka topis |
| [Catwoman](https://sketchfab.com/3d-models/catwoman-8420acb5236e4da68f53fc691997f1cc) | DshGames | The runner Biralo Didi |
| [Animated Disco Ball - Low Poly](https://sketchfab.com/3d-models/animated-disco-ball-low-poly-714f0b588bf64c0daf83ea48588ca082) | GrafilArtwork | The mirror ball in Thamel's clubs at night |
| [Animated Dance Floor neon lights](https://sketchfab.com/3d-models/animated-dance-floor-neon-lights-440e71d520d94dccbb397a8a7df9bb47) | WwWuengy | The lit dance floor in front of Thamel's clubs |
| [Rucksack](https://sketchfab.com/3d-models/rucksack-ba8cd12090ce40ca8a649cf6d8cf8096) | sudreyskr | A rucksack for outfits (none wears it now) |
| [Bandana Mask](https://sketchfab.com/3d-models/bandana-mask-1d39e7ae6b5748acb2ffddf420893f5a) | Tactical_Beard | A dust bandana for outfits (none wears it now) |
| [Sunglasses](https://sketchfab.com/3d-models/sunglasses-2e4a9f9bc3fe4e8ab622907dae33f0f1) | Pacheco2099 | Rajesh Dai's sunglasses |
| [150th model - Golden Ox w/3 LOD - Nepal Heritage](https://sketchfab.com/3d-models/150th-model-golden-ox-w3-lod-nepal-heritage-7d84c5a0e4d04eba904d49a4c55a978f) | Dystopia | The golden Nandi at Pashupatinath |
| [Nepalese tribal mask](https://sketchfab.com/3d-models/nepalese-tribal-mask-916f5ac8df4849ed910d8b3f5ec455ef) | Rigsters | The Bhairav masks in Thamel's and Basantapur's curio shops |
| [YETKHA BAHAL](https://sketchfab.com/3d-models/yetkha-bahal-dedca951739f4362b51b777d3ea826e1) | Airlift Technology (airliftnepal) | The courtyard stupa of Yetkha Bahal in Asan |
| [Himalayan Stupa](https://sketchfab.com/3d-models/himalayan-stupa-558fac1fa00c43a49f131327ea7f0245) | niraju (Niraju Tamang) | The little votive stupas by Swayambhu's stairs |
| [Drunk Walk](https://sketchfab.com/3d-models/drunk-walk-d89b2a0777604cacbe076bb027f80296) | nico.chevalier | Motion only: the uncle weaving home from Thamel |
| [Rumba Dancing](https://sketchfab.com/3d-models/rumba-dancing-sasuke-9ae039d6d29d4be09d28f6e0795a6b5f) | kiritouJert | Motion only: wedding guests dancing, and Rajesh Dai on the runner screen |
| [Female Leather Jacket - Free Model](https://sketchfab.com/3d-models/female-leather-jacket-free-model-1dc7708fd7bd4ea1b035f4c48dbd7868) | CG StudioX | Biralo Didi's leather jacket |
| [Majd the Girl](https://sketchfab.com/3d-models/majd-the-girl-839a873262a544c9906f3f5799ca4648) | saadajaj35 | Shila (warmer skin, softer brows, a small smile) |
| [State Bank Of Pakistan, Low Poly Pakistan Bank](https://sketchfab.com/3d-models/state-bank-of-pakistan-low-poly-pakistan-bank-b04be1f2e7ca47ecb77d9a2b0db6686c) | 00amza | The bank on Putalisadak (its name and flag painted out) |
| [Majd the Boy](https://sketchfab.com/3d-models/majd-the-boy-3ee158cbf94a49789c4a3c3e9df78917) | saadajaj35 | Pablo (warmer skin, deeper colours, a small smile) |
| [garden 3D FBX](https://sketchfab.com/3d-models/garden-3d-fbx-092fc3acf8b14bdab630b205e9ffec10) | Solcito Kawaii 3D (solcito3D) | The flower beds outside Raniban's plant nurseries |
| [Los Hitos visigothic hut](https://sketchfab.com/3d-models/los-hitos-visigothic-hut-a3904fa3a0fa430c9b0b787973bc61c9) | PabloGdeL | The dry-stone retaining walls along Raniban and the Nagarjun forest edge (its stone wall, baked to a texture) |
| [Pothole, Vale of Glamorgan](https://sketchfab.com/3d-models/pothole-vale-of-glamorgan-ad68f9a144134deca969e6561c630a17) | Nick Russill | Raniban's asphalt, its potholes and the leaf litter along the kerbs at the forest edge (baked to textures) |
| [Low Poly Portuguese Palace](https://sketchfab.com/3d-models/low-poly-portuguese-palace-1351169f217b4fd4afb948d6fee42208) | AlexFerrart3D | Singha Durbar |
| [Bhutan Building 3](https://sketchfab.com/3d-models/bhutan-building-3-57ae6d0656da472d901c6ee85969221d) | Klasy | Seto Gumba and the second monastery at Boudha |
| [Hindu temple](https://sketchfab.com/3d-models/hindu-temple-1b1d870fe82047578ebb5e0267974414) | Amagi_Arts | The Narasimha temple in Patan |
| [Equestrian Monument Ernst II. (Coburg)](https://sketchfab.com/3d-models/equestrian-monument-ernst-ii-coburg-b5391bc961de4a4c8e04ef6e9509030d) | DigitalSouls | The bronze rider at Tundikhel |
| [Mosque Low Poly](https://sketchfab.com/3d-models/mosque-low-poly-152d26c4b6a24fe8888639405b4bb948) | endomirebus | The Jame Masjid |
| [Ferris wheel](https://sketchfab.com/3d-models/ferris-wheel-09cc7c3403f9487ca0af0978f4e1274e) | n0stardust | The big wheel at Bhrikuti Mandap |
| [Stone Tap Fountain (Dhunge Dhara) with Algae](https://sketchfab.com/3d-models/stone-tap-fountain-dhunge-dhara-with-algae-38aa9a9e585d4bcd956897b472165fd0) | Semantic Creation | Dhungedhara, the stone taps in Raniban |
| [Buddha PBR](https://sketchfab.com/3d-models/buddha-pbr-9e95d92cd35547a6828ffbcaf7a3d1f2) | dievitacola | The three golden figures of Buddha Park |
| [French Neoclassical Pavilion](https://sketchfab.com/3d-models/french-neoclassical-pavilion-f206cdf57ecb4017855b79f4df56c9fe) | fowen | The pavilion in the Garden of Dreams |
| [Guardian Lion](https://sketchfab.com/3d-models/guardian-lion-e16e5d2caa7c4d82bc0dcc50e6f592da) | CaptainObvious | Stone lions at temple and palace gates |
| [Buddha Chaitya (Shrine) Photogrammetry](https://sketchfab.com/3d-models/buddha-chaitya-shrine-photogrammetry-69d45b35d4c146dfad42d9bda6a7b5b8) | Semantic Creation | Small votive stupas in courtyards |
| [Ganesha Statue](https://sketchfab.com/3d-models/ganesha-statue-4b19fcb66db049a89bf8d1dd3b0c733c) | Arodin | Ashok Binayak and the Ganesh shrines of the toles |
| [Old Style Nepali House // RPSMABT](https://sketchfab.com/3d-models/old-style-nepali-house-rpsmabt-cd6ca82d2692475dbe9696f5dd187886) | RPSMABT | The old mud house in Raniban |
| [Rickshaw](https://sketchfab.com/3d-models/rickshaw-cf0ed3955bea45119ccacde916a6d54a) | Sahjad Gaming Studio | Cycle rickshaws |
| [Farm Cow Animated Dairy cattle](https://sketchfab.com/3d-models/farm-cow-animated-dairy-cattle-0e780cb5ab6d457198ded7d4e191a03e) | Rukh3D | Cows in the street, and how they stand about |
| [Pulsar 135 Ls 2](https://sketchfab.com/3d-models/pulsar-135-ls-2-accbf2048c9344718791588b70d2ebf8) | e-restrepo1114 | Parked motorbikes |
| [Low Poly African Market Cart–Fruit Vendor Stall](https://sketchfab.com/3d-models/low-poly-african-market-cartfruit-vendor-stall-36fd56fd2be5498faf90ee72e52fbe8f) | KidBi-Gaming | Fruit carts |
| [Low-poly pigeon](https://sketchfab.com/3d-models/low-poly-pigeon-1707cf074a7e45fbbf621a886b4fb74e) | TenderMeatPopsicle | Pigeons in the squares |
| [Low Poly Crow](https://sketchfab.com/3d-models/low-poly-crow-ae4159d55561493ab5481450c094847c) | Tsar Games | Crows at Ranibari |
| [Bridge](https://sketchfab.com/3d-models/bridge-545a57d9785443bca9b135da2e497bc0) | Nikolayy | The old mossy bridge over the Bishnumati |
| [Japanese Wood Bridge](https://sketchfab.com/3d-models/japanese-wood-bridge-9d483d5e092544b38ee98abccce55249) | btitkin95 | The red bridge over the fish pond |
| [Bridge over a river](https://sketchfab.com/3d-models/bridge-over-a-river-19f263cebd894d73b84169a05858312e) | ap-school | Plank footbridges over the streams |
| [Old pier [Game Ready]](https://sketchfab.com/3d-models/old-pier-game-ready-3c21842960a74452a13609a584f38762) | PT34 | The jetty at Taudaha |
| [Low Poly Vietnamese Classic House (Game-Ready)](https://sketchfab.com/3d-models/low-poly-vietnamese-classic-house-game-ready-21ace2932f17413abd18f11a79409594) | RimiChama | The yellow house by the Raniban stream |
| [Mediterranean Stone Staircase](https://sketchfab.com/3d-models/mediterranean-stone-staircase-eaa9dab45bd448d0905a1c25a6b0b45b) (CC0) | Stuffin3D.com | Stone steps down to the rivers |
| [Ornate column](https://sketchfab.com/3d-models/ornate-column-620831343a514e79976dce476a22fedc) (CC0) | Stuffin3D.com | White columns of the Rana buildings |
| [Gate of Verdant Iron 3D model free](https://sketchfab.com/3d-models/gate-of--verdant-iron-3d-model-free-4c7da711b6bf4585a3891dd33f78acb6) | iGauravRajput | The old arched doors of the barracks |
| [Big door - Gate](https://sketchfab.com/3d-models/big-door-gate-6154a6180f804157a8c110a1b07a2de5) | YouniqueĪdeaStudio | The steel gates of the barracks |
| [Metal Trash Can 01](https://sketchfab.com/3d-models/metal-trash-can-01-d961b9bfa8e94b9a98f7e64da974e949) (Sketchfab Standard licence) | Console Art Cybernetic | Rusty bins |
| [Wooden pallet free](https://sketchfab.com/3d-models/wooden-pallet-free-642781721b42419b9bb1f8ad66dfa36f) (Sketchfab Standard licence) | Tosmx | Pallets outside the shops |
| [Stacked Interlocking Concrete Pavers](https://sketchfab.com/3d-models/stacked-interlocking-concrete-pavers-c92928359bfe42fb8d1b7a80a59c41f9) (Sketchfab Standard licence) | Richard O | Pavers waiting to be laid |
| [Big retro vibe](https://sketchfab.com/3d-models/big-retro-vibe-184f3a92ef324bf993a8f7899a2d0b75) (Sketchfab Standard licence) | OldTÜRK34 | Old windows and doors, planks and rusty tin |
| [Water animation](https://sketchfab.com/3d-models/water-animation-e54ff76bef854b128af8d20cf9c03729) | Artise1 | The ripples and foam of the rivers |
| [Water wave for AR](https://sketchfab.com/3d-models/water-wave-for-ar-ed1507642e7e488fa0ae55528c2c1be6) | Zinaida.Kovrova | The ripples of the ponds |
| [Salomon XT6 Sneaker Photo Scan](https://sketchfab.com/3d-models/salomon-xt6-sneaker-photo-scan-717a18bd58544842afbabc81523cda77) | Renderedbyzhai | The trail runners |
| [Slipper](https://sketchfab.com/3d-models/slipper-87b8c0ce11474953ae96399e10c0213d) | alejandro0511gg | The white sneakers |
| [Jeweled Sandal High Heels](https://sketchfab.com/3d-models/jeweled-sandal-high-heels-8d47718cacf24c578be310d1fc9a9403) | hiirusama | The gold strap heels |
| [Zapato Fosco para Ana Loc_(king) Hunyuan IA](https://sketchfab.com/3d-models/zapato-fosco-para-ana-loc-king-hunyuan-ia-413d85a1123b407290a2963bae6efbbe) | vmmaniac | The red platform heels |
| [Leather Paddy Cap](https://sketchfab.com/3d-models/leather-paddy-cap-cba3a06ebf9b4b9bb1dbc91f054856dd) | MadeByYeshe | The suede flat cap |
| [Plaid Jacket](https://sketchfab.com/3d-models/plaid-jacket-1280b6926d0b4b94b6478c29d7ddbb1f) | MadeByYeshe | The checked jacket |
| [Female Cloth1](https://sketchfab.com/3d-models/female-cloth1-c5f828cf2c52461496a058f590e26cd6) | mega3d | The short-sleeve hoodie |
| [Leopard Dress And Fur Coat](https://sketchfab.com/3d-models/leopard-dress-and-fur-coat-45dfb3269bbb4500b19e9bb1692e6922) | GangsterKitty | The leopard dress and fur |
| [Chinese Dragon Dress](https://sketchfab.com/3d-models/chinese-dragon-dress-6edcfbd811584d3e8f9dc7d024c30e84) | GangsterKitty | The red dragon dress |
| [Brown Winter Coat](https://sketchfab.com/3d-models/brown-winter-coat-298b3b38dcdb49fda25a09cba0a87df7) | GangsterKitty | The brown winter coat |
| [Atr_72_-_600 Domestic Airlines](https://sketchfab.com/3d-models/atr-72---600-domestic-airlines-7d5fc744e3fd49eb8cd3cafdab1733e5) | Ahmed Mahdi | The plane coming in to land |
