# Kathmandu Dash: Momo Run

A 3D endless runner through the streets of Kathmandu, built with Three.js. Grab momos, dodge tempos, taxis and street dogs, and outrun the temple monkeys from Thamel to the Swayambhu stairs.

## ▶ [Play now](https://junga8.github.io/Kathmandu-Run/)

**https://junga8.github.io/Kathmandu-Run/** works in any modern browser on phone, tablet or computer.

- **iPhone / iPad (Safari):** open the link, tap **Share**, then **Add to Home Screen**. It then launches full screen like an app and works offline.
- **Android (Chrome):** open the link and tap **Install** on the title screen (or use the browser menu → *Install app*).

Controls: arrow keys or A/D to change lanes, Up/W/Space to jump (hold to jump higher), Down/S to slide, P to pause. On phones, swipe (keep your finger down after swiping up to jump higher).

## Two ways to play

- **One continuous run:** Play takes you through twelve places in a row, from Thamel in the morning to Thamel at night, and the day moves on as you go. Score, lives and momos carry on throughout. Most places have their own challenge and music: porters in Asan, shop shutters in Putalisadak, rooftops in Patan, the Kalanki jam, thieving monkeys at Swayambhu, the Dharahara climb, washing lines in Samakhusi and blackouts in Thamel at night. After the last place the tour starts again at dawn, faster.
- **Places:** start a run from any place you have reached before. The city's sights stand along the way, 65 of them; run past one and the Places screen tells you about it.
- **Roofs and ramps:** run up a ramp onto a bus, or jump at a tempo or microbus to vault onto its roof and run across.
- **Street life:** street dogs trotting down the road towards you or asleep in it, chickens and dogs walking or napping on the pavement beside parked scooters, Hiace microbuses with their route boards, water tankers, white Maruti 800 taxis, and green-striped Safa tempos with route boards, marigold garlands and Nepali flags.
- **Motion-captured people:** an uncle weaving home down the road after a night out (go round him), wedding guests dancing on the pavement, and Rajesh Dai dancing on the runner screen.
- **Runners:** **Pablo** (a boy in glasses, a green T-shirt and a chequered scarf), **Rajesh Dai** (an old-school Nepali film hero in a leather jacket and dark glasses), **Biralo Didi** (a night cat in a catsuit) and **Shila** (a girl in a yellow kurta). **Pet Puppy:** your own puppy, wearing a Kukur Tihar garland and tika.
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
| `js/game/05b-houses.js`, `06c-landmarks.js`, `06d-street.js`, `06e-landmarks.js` | The houses, the named sights of each place and the street around them |
| `assets/places/`, `assets/faces/` | Photos for the Places and Runner screens, taken in the game by `node tools/photos.mjs` (run it again when a place or a runner changes) |
| `vendor/three.min.js` | Three.js r128 (MIT licence), bundled so the game works offline |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable web app and offline cache |

## Developing

```bash
npm test          # unit tests (Node 20+, no dependencies)
npm run smoke     # end-to-end check in headless Chrome
```

Open the game with `?debug` (for example `http://localhost:8000/?debug`) to see the frame rate, worst frame time and draw calls.

## Updating

The game is hosted on GitHub Pages from the `main` branch, so every push goes live within a minute or two. After changing any game file, bump `CACHE` in `sw.js` and the same number in `js/boot.js?v=` in `index.html` (a unit test checks that they match) (for example `momo-run-v4`) so installed copies pick up the new version; new files also need adding to its `SHELL` list.

## Credits

Most of the game is built in code. These 3D models come from [Sketchfab](https://sketchfab.com) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They were changed for the game: simplified, recoloured into vertex colours, resized and rotated.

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
| [cartoon dog](https://sketchfab.com/3d-models/cartoon-dog-31af844f2b794926bda6336487e81951) | berti_buchsbaum | Puffy, the pup who runs with you |
| [low poly dog pack](https://sketchfab.com/3d-models/low-poly-dog-pack-b27eaa571da14c3b93bf664fe7d950c8) (CC BY-SA 4.0) | compost the second | The Jack Russell, basset hound, bull terrier and malamute among the street dogs |
| [Balen](https://sketchfab.com/3d-models/balen-30ea3e80aace4a238d2a9f1b6310c163) | riteshregmi06 | Baloon, the runner in namaste |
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
| [Pine Trees Pack \| PS1 Low Poly](https://sketchfab.com/3d-models/pine-trees-pack-ps1-low-poly-347d7f6122af4bf684f752df2dd0eb5a) | Vova Truestory (FlowOff) | The chir pines of the Nagarjun forest at Raniban |
| [Tree Animate](https://sketchfab.com/3d-models/tree-animate-f0f9eb5e6c104bbb8e1f41c97019e6f2) | Node_λrt (RandyGF when downloaded) | The broadleaf trees among them |
| [garden 3D FBX](https://sketchfab.com/3d-models/garden-3d-fbx-092fc3acf8b14bdab630b205e9ffec10) | Solcito Kawaii 3D (solcito3D) | The flower beds outside Raniban's plant nurseries |
| [Los Hitos visigothic hut](https://sketchfab.com/3d-models/los-hitos-visigothic-hut-a3904fa3a0fa430c9b0b787973bc61c9) | PabloGdeL | The dry-stone retaining walls along Raniban and the Nagarjun forest edge (its stone wall, baked to a texture) |
| [Pothole, Vale of Glamorgan](https://sketchfab.com/3d-models/pothole-vale-of-glamorgan-ad68f9a144134deca969e6561c630a17) | Nick Russill | Raniban's asphalt, its potholes and the leaf litter along the kerbs at the forest edge (baked to textures) |
| [WARRIOR MONK [Stylized] IDLE animation](https://sketchfab.com/3d-models/warrior-monk-stylized-idle-animation-8e577556994544b08025e5ae4b6e42e4) | nottodayrender | Lama Dai, with his own colours, spear, beads and belt |
| [Low Poly Portuguese Palace](https://sketchfab.com/3d-models/low-poly-portuguese-palace-1351169f217b4fd4afb948d6fee42208) | AlexFerrart3D | Singha Durbar |
| [Bhutan Building 3](https://sketchfab.com/3d-models/bhutan-building-3-57ae6d0656da472d901c6ee85969221d) | Klasy | Seto Gumba and the second monastery at Boudha |
| [Hindu temple](https://sketchfab.com/3d-models/hindu-temple-1b1d870fe82047578ebb5e0267974414) | Amagi_Arts | The Narasimha temple in Patan |
| [Equestrian Monument Ernst II. (Coburg)](https://sketchfab.com/3d-models/equestrian-monument-ernst-ii-coburg-b5391bc961de4a4c8e04ef6e9509030d) | DigitalSouls | The bronze rider at Tundikhel |
| [Mosque Low Poly](https://sketchfab.com/3d-models/mosque-low-poly-152d26c4b6a24fe8888639405b4bb948) | endomirebus | The Jame Masjid |
| [Ferris wheel](https://sketchfab.com/3d-models/ferris-wheel-09cc7c3403f9487ca0af0978f4e1274e) | n0stardust | The big wheel at Bhrikuti Mandap |
| [Buddha PBR](https://sketchfab.com/3d-models/buddha-pbr-9e95d92cd35547a6828ffbcaf7a3d1f2) | dievitacola | The three golden figures of Buddha Park |
| [French Neoclassical Pavilion](https://sketchfab.com/3d-models/french-neoclassical-pavilion-f206cdf57ecb4017855b79f4df56c9fe) | fowen | The pavilion in the Garden of Dreams |
| [Guardian Lion](https://sketchfab.com/3d-models/guardian-lion-e16e5d2caa7c4d82bc0dcc50e6f592da) | CaptainObvious | Stone lions at temple and palace gates |
| [Buddha Chaitya (Shrine) Photogrammetry](https://sketchfab.com/3d-models/buddha-chaitya-shrine-photogrammetry-69d45b35d4c146dfad42d9bda6a7b5b8) | Semantic Creation | Small votive stupas in courtyards |
| [Ganesha Statue](https://sketchfab.com/3d-models/ganesha-statue-4b19fcb66db049a89bf8d1dd3b0c733c) | Arodin | Ashok Binayak and the Ganesh shrines of the toles |
| [Old Style Nepali House // RPSMABT](https://sketchfab.com/3d-models/old-style-nepali-house-rpsmabt-cd6ca82d2692475dbe9696f5dd187886) | RPSMABT | The old mud house in Raniban |
| [Rickshaw](https://sketchfab.com/3d-models/rickshaw-cf0ed3955bea45119ccacde916a6d54a) | Sahjad Gaming Studio | Cycle rickshaws |
| [Low poly Realistic cow 3d modle free](https://sketchfab.com/3d-models/low-poly-realistic-cow-3d-modle-free-b47bf894ce6641fd9c033aaa260ca902) | iRahulRajput | Cows in the street |
| [Pulsar 135 Ls 2](https://sketchfab.com/3d-models/pulsar-135-ls-2-accbf2048c9344718791588b70d2ebf8) | e-restrepo1114 | Parked motorbikes |
| [Low Poly African Market Cart–Fruit Vendor Stall](https://sketchfab.com/3d-models/low-poly-african-market-cartfruit-vendor-stall-36fd56fd2be5498faf90ee72e52fbe8f) | KidBi-Gaming | Fruit carts |
| [Low-poly pigeon](https://sketchfab.com/3d-models/low-poly-pigeon-1707cf074a7e45fbbf621a886b4fb74e) | TenderMeatPopsicle | Pigeons in the squares |
| [Low Poly Crow](https://sketchfab.com/3d-models/low-poly-crow-ae4159d55561493ab5481450c094847c) | Tsar Games | Crows at Ranibari |
| [Atr_72_-_600 Domestic Airlines](https://sketchfab.com/3d-models/atr-72---600-domestic-airlines-7d5fc744e3fd49eb8cd3cafdab1733e5) | Ahmed Mahdi | The plane coming in to land |
