# Street life: making the road look like the Kathmandu Valley

A plan. Phase 1 is built (commits c93cb92 to 5b94256); Phases 2 to 4 need the owner's model picks. It covers the owner's ask:
- Remove the cows and goats from the road.
- Add street dogs, traffic, construction, pollution and noise.
- Let each place feel like itself.

## Who it is for, and what "authentic" means here

The game has two audiences:
- **Nepalis, at home and abroad.** They should smile at details only a local would spot. Examples: a microbus conductor shouting "Kalanki! Kalanki!", a dog asleep in the middle of the road, a road dug up for the Melamchi pipes, and a gas cylinder strapped to an old bicycle.
- **Everyone else**, who should come away with a true picture of the city.

So the rules are:
- **Real proportions.** Two-wheelers are about 70–80% of the valley's vehicles, so motorbikes should be the most common thing on the road, not cars. (Sources: Kathmandu Post, Nepali Times, CEN.)
- **Each place has its own street.**
  - Thamel and Asan: rickshaws and motorbikes squeezing through.
  - New Road and Kalanki: buses, microbuses and dust.
  - Swayambhu and Boudha: walkers, monkeys and quiet.
- **Pollution and noise are things you play against, not jokes about the city.**
  - Dust is something you run through; the mask power-up already exists.
  - Horns get louder in heavy traffic, which makes the quiet of Swayambhu feel like a relief.
- **Nothing branded.** No Honda, Bajaj, JCB or Indane logos on models. Recolour or remove any logo that arrives with a model.

## Which traffic goes where

| Place | On the road | Never |
| --- | --- | --- |
| Thamel (morning and night) | rickshaws, motorbikes, taxis, walkers, dogs | buses, trucks |
| Asan | porters, rickshaws, old bicycles, motorbikes | buses, trucks, taxis |
| Putalisadak, New Road | motorbikes, taxis, microbuses, Sajha buses | rickshaws |
| Maitighar bandh | no traffic (as now): kids' cricket, tyres, protest | everything with an engine |
| Basantapur, Patan | walkers, pigeons, a few motorbikes, rickshaws | buses |
| Kalanki (Ring Road) | buses, trucks, tankers, microbuses, motorbike swarms, roadworks, dust | rickshaws |
| Swayambhu | monkeys, walkers | vehicles |
| Pashupatinath | walkers, dogs, a few motorbikes | buses |
| Samakhusi | old bicycles with gas cylinders, motorbikes, dogs, house building | buses |
| Boudha | walkers doing kora, prayer wheels | vehicles in the circle |

## Phases (one change per commit, playable after each)

### Phase 1: no new downloads
1. **Cows and goats off the road.**
   - The cow lane-blocker becomes a taxi or tempo, depending on the place.
   - The goat herd you jump becomes a pack of sleeping street dogs lying in the lane.
   - Pavement goats become pavement dogs.
   - The "Never hit the cow" game-over line goes.
2. **More street dogs.**
   - Sleeping dogs in the road, which you jump.
   - Dogs that bark and trot alongside.
   - The chasing dog event in more places.
3. **Traffic mix per place**, as in the table above, using the vehicles we already have.
4. **Air and noise.**
   - Kalanki and New Road get a brown dust haze, which thickens in traffic jams.
   - More passers-by wear face masks.
   - Horn sounds get denser where there's more traffic, and there are none in Swayambhu or Boudha.

### Phase 2: new vehicles (needs downloads; the models are below)
5. **Motorbikes with riders,** the most common thing on the road:
   - single bikes;
   - a "swarm" pattern that weaves between lanes;
   - motorbikes squeezing past jams.
6. **The old heavy bicycle** (read here as the "budo cycle": a black roadster with a rear carrier). A slow rider you overtake. Some carry LPG cylinders or milk cans on the carrier.
7. **Cycle rickshaws** in Thamel, Asan and the durbar squares: slow, wide, with a horn and bell.

### Phase 3: "बाटो बन्द" roadworks (read here as the "bado banda" ask: road closed for digging; needs downloads)
8. A roadworks set piece on New Road, Kalanki and Samakhusi:
   - a "बाटो बन्द" (road closed) sign;
   - corrugated tin-sheet fencing (built in the game);
   - a dug trench to jump;
   - stacked concrete pipes (the Melamchi pipes) to jump or slide past;
   - sand heaps and rubble;
   - an excavator arm swinging over one lane, so you slide on its rhythm;
   - a puff of dust that blurs the screen if you run through it without a mask.

### Phase 4: optional extras found while searching
9. **A photo-scanned dhunge dhara** (stone water spout) for Sundhara, in place of the drawn one.
10. **An old-style Nepali house** for the streets of Patan or Asan.

## Already in (the owner's downloads, commit b660953)
- **Golden Nandi** (Dystopia): on a stone plinth at Pashupatinath, as at the temple's west gate.
- **Bhairav mask** (Rigsters): on boards beside Thamel's curio shops and at a mask seller's on the Basantapur platform.
- **Yetkha Bahal stupa** (Airlift Technology): in little squares in Thamel (like Thahiti) and Asan.
- **Himalayan Stupa** (niraju): the small votive stupas by Swayambhu's stairs.
- **Not yet placed: the two auto-rickshaws** (rSquare, Nirmal.Justin). Kathmandu's own three-wheeler is the electric Safa tempo, which the game already has. The black Bajaj "kaalo tempo" taxi is mostly history, and e-rickshaws run mainly in the Tarai. Where they belong needs the owner's call:
  - a black "kaalo tempo" on the Ring Road;
  - e-rickshaws on the city's edge;
  - or kept for a Tarai place later.

## More things from Kathmandu's streets (many seen across South Asia)
All could be drawn in the game itself, with no download needed:
- **Rooftops:** black plastic water tanks, solar water heaters and satellite dishes. Every Kathmandu roof has them.
- **Water jars:** blue 20-litre drinking-water jars, stacked on tempos or carried on bicycles.
- **Street food carts:**
  - pani puri and chatpate carts;
  - a sugar-cane juice crusher;
  - an ice-cream cart with a bell;
  - fruit sellers with baskets on a bicycle;
  - sel roti frying in a kadai.
- **Traffic police:** an officer on a painted island under an umbrella, with a whistle and a face mask.
- **Monsoon:** umbrellas, a flooded stretch, and mud splashing from passing buses.
- **Dashain:** a bamboo linge ping (swing) in open spaces, and goats sold at the roadside (the one place goats belong; the owner's call).
- **Walls:** painted election slogans and cinema posters (generic, no real names or brands).
- **Animals:** crows on the wires, cats on walls, pigeons in the squares (already in).

## Model candidates (Sketchfab, all CC BY 4.0, downloadable)

| # | Model | Author | Triangles | For | Notes |
| --- | --- | --- | --- | --- | --- |
| A | [Red motorcycle](https://sketchfab.com/3d-models/red-motorcycle-94cbc0051ad6490b94a99ad4e047a9eb) | Chenzoss | 38.6k | motorbikes | looks like the valley's 125cc commuter bikes; reduce to about 4k; check the tank for a logo |
| B | [Low-Poly Vintage Bicycle Model](https://sketchfab.com/3d-models/low-poly-vintage-bicycle-model-5297f7525763435c8ef2e97fd3a6d30d) | wasabicats | 2.7k | old bicycle | the black roadster with tall handlebars |
| C | [Old red bicycle](https://sketchfab.com/3d-models/old-red-bicycle-577376dfd2f142359dbac143a49a2489) | patrakeevasveta | 18k | old bicycle (2nd look) | has a rear carrier for cylinders or milk cans |
| D | [Rickshaw](https://sketchfab.com/3d-models/rickshaw-cf0ed3955bea45119ccacde916a6d54a) | reshmakhatoon78654 | 55.8k | cycle rickshaw | rider in front and a hooded seat behind, as in Kathmandu; reduce to about 5k |
| E | [Excavator](https://sketchfab.com/3d-models/excavator-84cd8adb9d104010b10f3fa89e5f6a70) | rhymone | 35k | roadworks | generic yellow tracked excavator |
| F | [Backhoe Loader](https://sketchfab.com/3d-models/backhoe-loader-c517bece57d04acc9175fbc37293f280) | doty_aecom | 4.8k | roadworks (lighter option) | the yellow backhoe everyone in Nepal calls a "JCB"; check for logos |
| G | [Construction Site Asset Pack](https://sketchfab.com/3d-models/construction-site-asset-pack-a6cccf5af6514f2f9289beeead38fe1b) | vmatthew | 27k | concrete pipes, planks | only the pipes would be used |
| H | [Photoscan Low-poly Construction Sand Pile](https://sketchfab.com/3d-models/photoscan-low-poly-construction-sand-pile-7a7533e1ecab4b1d96da55cc3ad9ad98) | martin.topolski | 2.5k | sand heap | |
| I | [Pile of construction waste](https://sketchfab.com/3d-models/pile-of-construction-waste-3d-scan-8k-pbr-dd40f5b267f84146ad7ec912cf12fbe8) | MrUnityCreations | 8.7k | rubble | the 8K texture would be cut to 256 |
| J | [LPG Gas Cylinder](https://sketchfab.com/3d-models/lpg-gas-cylinder-18ca9f4949fa4682a530af2fa29f6191) | lord_hypersonic | 16.8k | cylinders on bicycles | needs its printed label checked; could be drawn instead |
| K | [Stone Tap Fountain (Dhunge Dhara) with Algae](https://sketchfab.com/3d-models/stone-tap-fountain-dhunge-dhara-with-algae-38aa9a9e585d4bcd956897b472165fd0) | nepalvr360 | 31.5k | Sundhara dhara (optional) | a real Nepali scan |
| L | [Old Style Nepali House](https://sketchfab.com/3d-models/old-style-nepali-house-rpsmabt-cd6ca82d2692475dbe9696f5dd187886) | rpsmabt | 20k | street buildings (optional) | |

Rejected:
- The Indonesian becak: the passenger sits in front, which isn't how Kathmandu's rickshaws look, and it's 125k triangles.
- Branded bikes (Honda, Harley, Vespa, Pulsar).
- Western striped barricades: Kathmandu roadworks use tin-sheet fences, which the game will draw itself.
- New buses: the game already has the Sajha bus, a long-route bus and the microbus.

Electric poles, transformers, tangled wires, milk cans, face masks, haze and horns are better drawn in the game itself. That costs no download, and they can be made to look like Kathmandu's concrete poles rather than Western wooden ones.

## Phone budget
- Every new model is reduced to at most 5k triangles, with no texture or a texture of at most 256 px.
- Vehicles reuse pooled objects, so on-screen draw calls stay where they are now (about 240–300).
- Measure before and after each phase, as with every change.

## Sources
- [Kathmandu Post: Two-wheelers rule Nepal's roads](https://kathmandupost.com/money/2016/08/31/two-wheelers-rule-nepals-roads)
- [Kathmandu Post: Motorcycle city](https://kathmandupost.com/columns/2021/04/26/motorcycle-city)
- [CEN: urban mobility in Kathmandu](https://www.cen.org.np/uploads/doc/poster-urban-mobility-kathmandu-60b9fc8544142.pdf)
- [MaYA fact sheet: air quality in the valley](https://cen.org.np/uploads/doc/aq-status-and-managment-in-kv-maya-factsheet-5-60b9e48f6b59e.pdf)
- [Himalayan Times: pollution is killing Thamel's laid-back charm](https://thehimalayantimes.com/business/pollution-is-killing-thamelaes-laid-back-charm)
- [Kathmandu Post: roads dug up for water pipelines](https://kathmandupost.com/valley/2017/03/01/roads-dug-up-for-water-pipelines-to-be-blacktopped-by-may-official)
- [Onlinekhabar: use broomers to remove dust from valley roads](https://english.onlinekhabar.com/use-broomers-remove-dust-repair-valley-roads-night-development-committee.html)
