# Give Every Stage Its Own Kathmandu Street

*Research report for Kathmandu Dash: Momo Run, 14 December 2026. Nothing in it is built yet. Rows that touch earlier owner decisions (Raju, Catwoman, the bank, the stable) are marked as the owner's call.*

Momo Run's biggest realism problem is sameness, not missing detail. Nearly every stage is built from one template: a wide three-lane road between two unbroken walls of pastel four- and five-storey boxes. Real Kathmandu is recognisable because its places differ so much. Asan is a low, narrow brick bazaar where six streets meet, with buildings only **6.5–8.5 m** tall ([Urbani izziv 2011](http://www.urbaniizziv.si/Portals/urbaniizziv/Clanki/2011/urbani-izziv-en-2011-22-02-004.pdf)). Patan is an open brick plaza about **160 × 70 m** ([Hinduism Today](https://www.hinduismtoday.com/magazine/oct-nov-dec-2022/the-restoration-of-patan-durbar-square/)). At Kalanki an eight-lane Chinese-built Ring Road dives into an **800 m underpass** ([Kathmandu Post](https://kathmandupost.com/visual-stories/2018/08/17/kalanki-underpass-to-come-into-operation)), while Samakhusi sits on a stretch of Ring Road that is still the old, narrow road ([Kathmandu Post, Nov 2026](https://kathmandupost.com/money/2026/11/19/long-awaited-ring-road-s-kalanki-basundhara-section-widening-yet-to-take-off)). Pashupati is river terraces, and Boudha is a clockwise circle. Several things are also in the wrong place. Everest cannot be seen from central Kathmandu ([Mark Horrell](https://markhorrell.com/blog/2020/can-you-really-see-mount-everest-from-kathmandu)). Most of the valley's brick kilns are in Bhaktapur, across the valley from Kalanki ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6862110)). The research found no evidence of horses working on the Ring Road. Wires and poles are already gone from New Road–Indrachowk ([Kathmandu Post, Apr 2026](https://kathmandupost.com/national/2026/04/03/ugly-wires-still-hang-over-capital-even-after-underground-cabling-completed)). Four models carry legal or ethical risk and should go whatever else changes: Catwoman (a DC Comics character), the likely body scan "Raju", a Pakistani bank facade, and possibly a mask whose licence is not Creative Commons. The useful news is that the changes that make the game look more like Kathmandu also make it faster. Merging buildings, a single stupa builder written in code, instanced motorbikes and momos, a lighter sky dome, and a shorter draw distance (justified by Kathmandu's real winter haze) attack exactly the per-frame CPU and draw-call load that held the iPhone 15 to 22 fps. The plan at the end breaks the work into about 40 single-commit steps. It starts with changes players will not see, then removals, then a shared city-wide kit, then place-by-place fixes. Reordering the route comes last, and only with the owner's approval.

## Seven gaps, ranked: sameness hurts more than any missing detail

The ranking weighs how many stages a gap affects, how obviously it reads as "not Kathmandu" to someone who knows the city, and how cheaply it can be fixed. Two other problems are kept outside the ranking because they are not about realism. The legal risks in some models must be fixed first in any case. Performance is the constraint every fix has to respect.

| Rank | Gap | Where it shows | Why it matters | Effort |
|---|---|---|---|---|
| 1 | **One corridor template for every place** | Thamel, Asan, Putalisadak, Dharahara, Samakhusi, Basantapur, Patan | Kathmandu reads as narrow lanes opening into *chowks* (squares) and plazas. A uniform 3-lane road with pavements erases both | Medium: one "street profile" setting per stage |
| 2 | **Wrong building type** | Everywhere | Real houses are narrow concrete "pencil houses" with flat roofs and water tanks, or Newar brick houses with tiled, deep eaves. They are not wide pastel boxes with grid windows | Medium: one shared kit |
| 3 | **Things in the wrong place** | Everest behind Pashupati and Kalanki; kilns and pony stable at Kalanki; kites everywhere; wires over the ghats and squares | Each is a "that's not here" moment for local players | Low: mostly deletions |
| 4 | **Heritage sites built as corridors** | Basantapur, Patan, Asan, Pashupati | The sites are famous for being open: a square, a plaza, river terraces | Medium per site |
| 5 | **Traffic that reads Indian, not Nepali** | Every road stage | Two-wheelers are **over 80%** of vehicles in Bagmati ([Republica](https://devorigin.nagariknetwork.com/news/two-wheelers-go-scot-free-polluting-environment)). Plates are colour-coded, Sajha buses are green, and a no-horn rule has applied since 2017 | Low–medium |
| 6 | **Generic sky and greenery** | Every stage | The real horizon is green rim hills, with snow peaks only on clear days. Trees cluster at temples and chowks; they do not line every street | Low |
| 7 | **Sacred-site staging risks** | Pashupati, Boudha, the protest stage | Runner on the wrong bank, possibly the wrong direction round the kora, the Nandi in reach, protest imagery | Low, but must be right |

The rank-1 gap is the root cause of most of the others. A good street-profile system lets a stage be 10 m wide and low at Asan, 70 m wide and open at Patan, and 50 m or more wide at Kalanki. **The three playable lanes stay exactly as they are. Everything outside the lanes changes.**

## Thirteen stops checked against the real city

Kathmandu's street layout follows a repeating pattern, and the game can copy it inside a straight runner. Narrow lanes open into small squares where several streets meet. Six streets meet at Asan ([Wikipedia](https://en.wikipedia.org/wiki/Asan,_Kathmandu)) and six at Indra Chowk ([Wikipedia](https://en.wikipedia.org/wiki/Indra_Chowk)). Thamel has its own central junction at Chaksibari Chowk ([The Longest Way Home](http://www.thelongestwayhome.com/travel-guides/nepal/guide-to-thamel-kathmandu-city.html)). Each stage should therefore pulse: a narrow lane, then a chowk where the facades step back to reveal the landmark, then a narrow lane again. That rhythm alone separates a Kathmandu stage from a generic city stage. Every fact below describes 2024–2026 unless marked historical. Facts the research could not confirm are marked unverified.

### Thamel (morning): a lane grid where only one street is truly car-free

**What is real.** Thamel is a dense grid of narrow lanes, about a 20-minute walk end to end. It has five main streets and no street-name signs. The centre is Chaksibari Chowk. Thamel Marg, the longest street, is not traffic-free. Mandala Street is described as the only truly car-free one ([The Longest Way Home, 2026](http://www.thelongestwayhome.com/travel-guides/nepal/guide-to-thamel-kathmandu-city.html)). The area was declared **vehicle-free and horn-free on 22 Oct 2017** ([Kathmandu Post](https://kathmandupost.com/miscellaneous/2017/10/22/vehicles-banned-in-thamel-area-from-today)). Enforcement is weak: motorbikes, taxis and three-wheelers still pass through. Hotel pickups stop at the edge of the zone and porters carry the bags in ([The Longest Way Home](http://www.thelongestwayhome.com/travel-guides/nepal/guide-to-thamel-kathmandu-city.html)). Power lines in Thamel run underground ([Ratopati](https://english.ratopati.com/story/68001/electricity-authoritys-plan-to-underground-power-lines-target-to-complete-within-3-months)). Internet and phone cables still hang overhead, and there is no plan to bury them ([Kathmandu Post, Apr 2026](https://kathmandupost.com/national/2026/04/03/ugly-wires-still-hang-over-capital-even-after-underground-cabling-completed)). One travel guide says the famous mass of shop signs was largely removed in late 2023; this is single-source. Shops sell trekking gear, pashmina, singing bowls, books, coffee and bakery goods, alongside money-exchange booths and travel agencies ([Wikipedia](https://en.wikipedia.org/wiki/Thamel)). Mornings are quiet, and 7–10 am is the recommended time to explore. Two small landmarks sit at the edges. Thahiti Stupa is a 15th-century **white dome in a fenced garden** in a small square ([The Longest Way Home](https://www.thelongestwayhome.com/travel-guides/nepal/kathmandu/thahiti-chowk.html)). Kathesimbhu is a small copy of Swayambhu from about 1650, set in a hidden courtyard ([Lonely Planet](https://www.lonelyplanet.com/points-of-interest/shree-gha-stupa/386945)).

**What the game shows.** A wide road with pavements, lined by 4–5 storey pastel boxes, with heavy black wires overhead. Putalisadak, Dharahara and Samakhusi look almost the same.

**Changes.**
- **Layout.** Remove the pavement strip and put the facades at the outer lane edge, so the street feels like a lane. Insert one chowk node with the white Thahiti dome inside a low railing.
- **Buildings.** Mix narrow concrete houses with a few hotel blocks, and use a Newar brick front about one in five times.
- **Ground floors.** Continuous open shutters showing hanging pashmina, trekking jackets and stacked singing bowls (as shop textures).
- **Overhead.** Thin grey and black telecom bundles clipped to walls and coiled on poles. No heavy power lines and no transformers.
- **Signs.** Flat, wall-mounted, mostly English boards, one per shop, and few projecting signs.
- **Traffic and people.** Occasional motorbikes and a taxi even inside the "pedestrian" zone, at morning density. Morning extras: porters carrying hotel luggage, trekkers with rucksacks (reuse the rucksack model), dogs asleep in doorways, shutters rattling open.
- **Sound.** Shutters, a distant motorbike, and almost no horns.
- **Verdict.** Keep the stage. Its job is to show the opening contrast: tight, quiet and touristy.

### Asan: a low, narrow six-street bazaar, not a brick boulevard

**What is real.** Asan is a junction square where six streets meet, with these landmarks ([Wikipedia](https://en.wikipedia.org/wiki/Asan,_Kathmandu); [Lonely Planet snippet](https://www.lonelyplanet.com/points-of-interest/asan-tole/386803); [The Longest Way Home, Jan 2026](https://www.thelongestwayhome.com/travel-guides/nepal/kathmandu/ason-chowk.html)):
- the **three-storey Annapurna Ajima temple** in the south-east corner, decorated with mirrors, lamps and toranas (carved arches)
- a **two-storey Ganesh shrine with a brass roof** on the north side
- a small single-roof Narayan temple to the north-west
- a **stone fish (Nyalon)** on a pedestal at the centre
- the long Yita Chapā building on the south side

The square sells spices (turmeric, cumin, cardamom, timur), grains, dried fish and brass and copper ware from dawn to dusk. Tea sellers are at work by 3 am. Studies put the Asan street at **about 12 m including sidewalks, with a width-to-height ratio of 1.5:1**. Older streets are lined by **3–4 storey houses only 6.5–8.5 m high** ([Urbani izziv](http://www.urbaniizziv.si/Portals/urbaniizziv/Clanki/2011/urbani-izziv-en-2011-22-02-004.pdf)). Which segment the 12 m figure measures is unconfirmed, and the diagonal lane towards Indra Chowk is narrower. Since 2017 Asan has been vehicle-free **7 am–7 pm**, which pushed deliveries onto porters carrying **50–200 kg** loads ([Kathmandu Post, 2018](https://kathmandupost.com/miscellaneous/2018/02/24/best-foot-forward-20180224073651)). How well the ban is enforced in 2026 is not confirmed.

**What the game shows.** A wide road paved in orange brick, lined with brick-red buildings.

**Changes.**
- **Height.** Cut the buildings to 3–4 low storeys. Give them sloping clay-tile roofs with deep eaves propped on struts, red face brick, and dark carved lattice windows (tikijhya) as a texture ([Wikipedia: Newar window](https://en.wikipedia.org/wiki/Newar_window)). Low buildings plus overhanging eaves recreate the 1.5:1 enclosure even with three lanes.
- **Ground.** Change the orange road to darker, worn brick and grey stone. Low-authority sources describe old stone-paved streets; this is unverified.
- **Chowk node.** Facades step back to form an irregular square. The tiered Annapurna temple is the tallest object, on one corner. Put the brass-roofed Ganesh shrine opposite and the low stone-fish enclosure in the middle. The fish enclosure is sacred, so it is scenery to run around, never something to jump on.
- **Obstacles.** Spice sacks, brass-pot stacks, grain bags on handcarts, and a porter's load set down.
- **Traffic.** No motor traffic in the daytime version.
- **Colour.** A turmeric, chilli and brass palette at the stall fronts.
- **Sound.** Bargaining, a temple bell, and no engines.
- **Route.** The real old trade route continues south-west from Asan, past Kel Tol (with a glimpse through an arch into the white-chaitya courtyard of Seto Machhendranath) to Indra Chowk ([Lonely Planet snippet](https://www.lonelyplanet.com/nepal/kathmandu/attractions/seto-machhendranath-temple-jan-bahal/a/poi-sig/387065/357144)). Indra Chowk's landmark is **Akash Bhairav**: a temple on an upper floor above shops, with **four metal lions jutting over the street** from its balcony ([Lonely Planet snippet](https://www.lonelyplanet.com/points-of-interest/akash-bhairab-temple/1508420)). A narrow alley hung with glass beads (pote) runs off its east side ([Wikipedia](https://en.wikipedia.org/wiki/Indra_Chowk)).
- **Verdict.** Extend Asan to end at Indra Chowk. That makes it the real link into Basantapur.

### Putalisadak: banks below, study-abroad offices above

**What is real.** Putalisadak and nearby Bagbazar are Kathmandu's hub for **educational consultancies, test-prep classes, coaching institutes, bookshops and bank branches** that serve students going abroad. One bank opened a dedicated education-loan branch there in 2023 ([ShareSansar](https://www.sharesansar.com/newsdetail/nabil-bank-inaugurates-256th-branch-at-putalisadak-as-education-hub-2023-07-09)). An estimated 5,000 consultancies operate in the valley ([Onlinekhabar](https://english.onlinekhabar.com/?p=573167)). Typical addresses put upper-floor offices "opposite" bank branches. The second-hand bookshops on its corners are emptying ([Kathmandu Post, Jan 2024](https://kathmandupost.com/money/2024/01/13/ample-resources-online-frequent-course-updates-hit-second-hand-bookstores)). The research found no source that describes the signage itself, so the stacked IELTS and "study in…" boards below are an inference.

**What the game shows.** The generic corridor, plus a Pakistani bank facade with its name and flag removed.

**Changes.**
- **Bank.** Replace the facade with a bank front built in code: a glass ground floor, an ATM booth, and a fictional bilingual name. Never use a real bank's brand.
- **Upper floors.** Fill them with stacked flex boards for IELTS and PTE classes, language classes and fictional destination ads.
- **Street level.** Photocopy and print counters, and a dusty bookshop with a few stalls left.
- **People.** Students with backpacks.
- **Verdict.** Merge this stage with the protest stage into one "Putalisadak to Maitighar" stage (see next).

### The protest stage: move it to Maitighar Mandala and keep it calm

**What is real.** Kathmandu's default protest site is the Maitighar roundabout, a short walk from Singha Durbar's gate. At its centre is a decorative mandala monument built in 2001 for a SAARC summit, **with a stupa element and stone water spouts** ([Wikipedia](https://en.wikipedia.org/wiki/Maitighar_Mandala)). In July 2026 the site hosted **nine separate protests and sit-ins on one rainy Saturday**. Tents and plastic shelters lined a street where some protesters had lived for months. The groups covered the whole spectrum: doctors, caste-discrimination campaigners, road-accident victims and pro-monarchy supporters. Police were posted for security ([Kathmandu Post, Jul 2026](https://www.kathmandupost.com/national/2026/07/19/voices-of-discontent-continue-to-resonate-at-maitighar)). On **8 Sept 2025** the Gen Z protest began peacefully there, with students in school uniforms singing and carrying placards. It turned deadly after police fired tear gas, and **at least 74–76 people died** over two days ([Kathmandu Post](https://kathmandupost.com/national/2025/09/09/hatyara-sarkar-gen-z-protesters-call-out-state-violence); [Nepali Times](https://nepalitimes.com/nepals-youth-revolt-a-year-later)).

**What the game shows.** A "bandh" (general strike) set on the New Road–Maitighar road, with riot shields. New Road and Maitighar are different places. New Road is the Basantapur–Kantipath shopping street, and its wires and poles are already gone ([Kathmandu Post, Apr 2026](https://kathmandupost.com/national/2026/04/03/ugly-wires-still-hang-over-capital-even-after-underground-cabling-completed)).

**Changes.**
- **Setting.** The roundabout with the mandala monument (stupa and spouts) as its centrepiece. Treat the monument as sacred scenery.
- **Protesters.** Kerbside tents and tarps, seated sit-in groups, and hand-made placards with generic text ("Justice", "Stop corruption").
- **Police.** A few officers standing calmly. Drop the riot-shield line, or keep at most one or two shields; only tear gas was confirmed in the sources.
- **What not to show.** No smoke, fire, burnt Singha Durbar, or anything that restages September 2025.
- **Bandh flavour.** If the owner wants the strike feel, use closed shutters and an emptied road. These are not sourced but are harmless.
- **Verdict.** Merge with Putalisadak. Rename it to the place it actually shows.

### Basantapur and Kathmandu Durbar Square: open the corridor into a square

**What is real.** By 2026 the post-2015 rebuild is essentially finished ([The Longest Way Home, Jul 2026](https://www.thelongestwayhome.com/travel-guides/nepal/kathmandu-durbar-square.html)), and only one small area is still under scaffolding:
- **Kasthamandap** was rebuilt and inaugurated in April 2022 ([Himalayan Times](https://thehimalayantimes.com/nepal/president-bhandari-inaugurates-reconstructed-kashthamandap-temple)).
- The **red nine-storey Basantapur tower** was restored in 2022 and reopened in May 2025 ([Onlinekhabar](https://english.onlinekhabar.com/historic-nine-storey-palace-in-basantapur-reopens-to-the-public.html)).
- **Maju Dega** stands on a **nine-tier stepped brick plinth**, with a small **white shikhara (Kam Dev)** in front ([The Longest Way Home](https://www.thelongestwayhome.com/travel-guides/nepal/kathmandu/maju-dega.html)).
- Trailokya Mohan was rebuilt with some white plaster ([Nepali Times](https://nepalitimes.com/a-tale-of-three-cities)).
- The **Hanuman statue** by the palace gate is draped in red under an umbrella ([Wikipedia](https://en.wikipedia.org/wiki/Hanuman_Dhoka)).
- The stone Kal Bhairav is about 10 ft high ([Wikipedia](https://en.wikipedia.org/wiki/Kaal_Bhairav,_Kathmandu)).

The Basantapur platform (Dabali) is an open-air souvenir and "antique" market ([Tripadvisor](https://www.tripadvisor.com/ShowUserReviews-g293890-d8726241-r327487256-Basantpur_Dabali-Kathmandu_Kathmandu_Valley_Bagmati_Zone_Central_Region.html)). Pigeons and dogs settle in the square. Mornings are calm; afternoons bring vendors and chaos.

**What the game shows.** Corridors of red-brick buildings, with temples far away.

**Changes.**
- **Open the square.** For the middle third of the stage, remove the building wall on one side entirely and push the other side back. The temples become islands close to the lanes, not distant backdrops.
- **Maju Dega in code.** Build its nine-tier plinth from nine stacked boxes, about 108 triangles. It is cheap and instantly recognisable. Climbing that platform is normal practice, so seated locals on the steps are fine.
- **Reuse the white cones.** Move the white cones now wrongly placed in Patan here, as the Kam Dev shikhara.
- **Kept models.** Kasthamandap anchors the west end and Kal Bhairav the east. Use the existing models, reduced in detail if heavy.
- **Floor and life.** A wide paved floor with souvenir blankets, pigeons that lift off as the runner passes, and dogs.
- **Exit.** Freak Street (Jhochhen) to the south, as a quiet café lane.
- **No wires.** The city's 2023 cable-clearing drive refocused on the Indra Jatra chariot route ([Kathmandu Post, Sept 2023](https://kathmandupost.com/kathmandu/2023/09/17/drive-to-clear-cables-resumes-with-focus-on-indra-jatra-chariot-route)).
- **Kumari.** Never make the Kumari a character or a photo target; photographing her is forbidden ([Lonely Planet snippet](https://www.lonelyplanet.com/points-of-interest/kumari-ghar-kumari-bahal/386969)). The three-storey Kumari Ghar can appear as a building.
- **Verdict.** Keep the stage. It is the old-trade-route endpoint, which is a strong reason to place it right after Asan and Indra Chowk.

### New Road and Dharahara: a Rana-era high street ending at a white tower

**What is real.** New Road is a short, straight **two-lane** street built after the 1934 earthquake. It runs from Basantapur in the west to **New Road Gate** at Kantipath, opposite Tundikhel, in the east. It is a high street of banks, jewellery and electronics. A statue of Juddha Shumsher stands on a roundabout at its western end ([Wikipedia](https://en.wikipedia.org/wiki/New_Road_of_Kathmandu)), beside the fenced Pipal Bot peepal tree with metal benches (historical, 2018: [Kathmandu Post](https://kathmandupost.com/miscellaneous/2018/12/29/a-tree-grows-in-new-road)). Wires and poles are gone. Mounted traffic police patrolled New Road and Kanti Path as of 2018 ([Kathmandu Post, 2018](https://kathmandupost.com/miscellaneous/2018/06/02/tall-in-the-saddle)).

Nearby, the **new Dharahara** is a minaret-shaped viewing tower about **72–84 m** tall, depending on the source. It has a bronze mast (gajur) on top and a viewing balcony near the top. It stands beside the preserved **~10 m stump** of the tower that fell in 2015 ([Wikipedia](https://en.wikipedia.org/wiki/Dharahara); [HimalPress](https://en.himalpress.com/inaugurated-two-years-ago-dharahara-still-remains-incomplete/)). The compound has a park. The historic **Sundhara stone spout is dry**, and a mosque stands in front of the tower ([Nepali Times, Apr 2025](https://nepalitimes.com/towering-monument-to-2015-kje7jzz0)). Its colour is not stated in any text source; photos suggest white (unverified).

**What the game shows.** Dharahara as a separate night stage after Pashupati, set in the same corridor as Thamel.

**Changes.**
- **Merge.** Fold Dharahara into a "New Road → Sundhara" stage.
- **New Road.** Pole-free and wire-free (the one place where a clean skyline is accurate). Rana-era stucco mixed with glass bank and jewellery fronts. The fenced peepal-tree platform as the western set piece. New Road Gate as a stage portal; its form is unverified (commonly photographed as a pale arch).
- **Dharahara.** Build it in code: a tapered 16-sided shaft with a balcony ring and a cap topped by the gajur, made as a lathe shape (LatheGeometry, a profile spun around an axis) of about 600 triangles. Put the stump beside it.
- **Sundhara.** A sunken spout basin, shown dry.
- **Optional.** A single mounted traffic officer, which is sourced for New Road. This needs owner approval, since it would reuse the horse model in a new role.

### Patan: a 160-metre brick plaza with temples as islands

**What is real.** The square is a long north–south strip about **160 × 70 m**, paved with **red brick bordered by stone** ([Wikipedia](https://en.wikipedia.org/wiki/Patan_Durbar_Square); [Hinduism Today](https://www.hinduismtoday.com/magazine/oct-nov-dec-2022/the-restoration-of-patan-durbar-square/)). The palace forms a continuous east facade. **Free-standing temples stand in a row on the west side, their entrances facing the palace.** The key monuments:
- **Krishna Mandir** is a **stone shikhara with 21 gilded pinnacles**.
- **Hari Shankar** is a three-roof pagoda with stone elephants in front.
- **Char Narayan** and **Vishwanath** each have two roofs. Vishwanath has stone elephants and a **stone Nandi** (Shiva's bull) facing it.
- **Bhimsen** at the north end has a gilded top roof and bells along its eaves.
- The **26 ft Yoganarendra Malla pillar** stands in front of the palace.
- The **Taleju bell** hangs between two stone pillars.
- The octagonal granite **Chyasin Dewal** is at the south end.
- The sunken **Manga Hiti** spout tank is at the north-west corner.

All of these were rebuilt by 2019–2024. Only minor scaffolding remains, on Bhai Dega ([The Longest Way Home](https://www.thelongestwayhome.com/travel-guides/nepal/patan/guide-to-patan-durbar-square.html)). The square is calmer than Kathmandu's. People sit on the plinths, children play on the stone lions, students pose for class photos, couples have wedding shoots, and dogs are "ever-present" ([Hinduism Today](https://www.hinduismtoday.com/magazine/oct-nov-dec-2022/the-restoration-of-patan-durbar-square/)). Since **29 Nov 2025**, Lalitpur has run a phased, time-limited **vehicle-free trial** in the surrounding streets ([Setopati](https://en.setopati.com/social/165509)).

**What the game shows.** A corridor of red-brick buildings, temples far off, white cone-like temples by the road, and a red herringbone floor.

**Changes.**
- **Layout.** Make the stage a road-free plaza. Run the lanes north–south with the palace facade as one continuous wall on one side, and the temple row as islands with brick showing on both sides on the other.
- **Floor.** Keep the red brick floor. Add stone border bands, and stone plinths under each temple.
- **Krishna Mandir.** Replace the white cones with a **grey stone shikhara cluster** built in code: a tiered base with pavilions and a central tower ringed by small spires, about 600 triangles merged.
- **Pagodas.** Use a code-built pagoda builder: Hari Shankar with 3 roofs, Char Narayan and Vishwanath with 2, Bhimsen with 3 and a gold top roof.
- **Nandi.** Reuse the existing golden Nandi here, recoloured grey stone, facing Vishwanath. That also takes it out of Pashupati (see below).
- **Bell.** The temple bell between two pillars is the Taleju bell. It is sacred, so never make it smashable.
- **Obstacles.** Non-sacred props only: balloon carts, parked bicycles, plastic chairs, a photographer's tripod, brass pots for sale.
- **Light.** Late-afternoon warm light.
- **Entry.** Patan Dhoka, the old city gate, is a natural portal; its present look is unverified.

### Kalanki: two Ring Roads meet at an underpass

**What is real.** Kalanki is the Ring Road's western gateway. To the south-east runs the **10.5 km eight-lane Koteshwor–Kalanki section**, built with Chinese aid and handed over in January 2019 ([Himalayan Times](https://thehimalayantimes.com/business/chinese-government-hands-over-koteshwor-kalanki-road/)). It includes an **800 m, four-lane underpass** beneath Kalanki chowk ([Kathmandu Post](https://kathmandupost.com/visual-stories/2018/08/17/kalanki-underpass-to-come-into-operation)). Overpasses on this section, such as the one at Gwarko, sit on solid earth-filled embankment walls, not open viaducts ([Kantipur](https://ekantipur.com/opinion/2025/06/23/en/questions-raised-by-gwarko-overpass-21-24.html)). North of Kalanki the road is still **four lanes to Sitapaila and two lanes beyond**. Its widening was signed in April 2026 but had **not started by November 2026** ([Kathmandu Post](https://kathmandupost.com/money/2026/11/19/long-awaited-ring-road-s-kalanki-basundhara-section-widening-yet-to-take-off)).

Kalanki is a major boarding point for buses heading west, crowded around Dashain ([Kantipur, Oct 2025](https://ekantipur.com/photo_feature/2025/10/06/en/bustle-at-kalanki-bus-stop-photos-07-03.html)). The town's namesake **Kalanki Mai temple** is small and partly sunken, under a pipal tree. Its idol sits about 8 ft below ground, and it has **brass serpents on all four sides instead of a pinnacle** ([Wikimedia Commons description](https://download.osmand.net/wiki/File:Kalanki_Mai_Temple_Kalanki_Kathmandu_Nepal_Rajesh_Dhungana_(2).jpg)). Of the valley's 110 brick kilns, **63 were in Bhaktapur**, on the far side of the valley ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6862110)). The research found no evidence of horses on the Ring Road.

**What the game shows.** A bus jam, a pony stable, brick kilns, and a giant snow-mountain scan.

**Changes.**
- **Remove.** The kilns, the stable and the gate.
- **Road.** Widen the world, not the lanes. Run the three playable lanes as the surface lanes, with extra non-playable traffic lanes beyond. The underpass trench drops away beside the run.
- **Structures.** Overhead footbridges, and embankment walls with flex banners.
- **Shrine.** Put the low Kalanki Mai shrine under a broad pipal on one corner, as sacred scenery.
- **Bus jam.** Keep it. It is the most authentic thing in the stage. Re-dress it with green Sajha buses, generic private buses with black plates, and white microbuses with luggage on the roof.
- **Backdrop.** Green rim hills and haze instead of snow peaks. Chandragiri, to the south-west, is a known viewpoint ([Ratopati](https://english.ratopati.com/story/84494/this-is-how-the-mountains-looked-from-chandragiri-hill-when-the-weather-was-clear-photos)); the hills seen from Kalanki were not researched in detail.

### Swayambhu: the one stage where the monkeys belong

**What is real.** The main approach is a long eastern stairway of about **365 stone steps** (counts vary). It starts gentle, lined with prayer flags, painted Buddhas and stalls, then turns **steep near the top** ([Brief Nepal, 2026](https://briefnepal.com/travel/pilgrimage/swayambhunath)). Three 17th-century painted Buddha statues stand near the base. Paired stone animal mounts flank the upper flight; sources disagree on which animals ([Sacred Destinations](https://www.sacred-destinations.com/nepal/kathmandu-swayambhunath-stupa)). At the top, a **giant gilded vajra** on a drum carved with zodiac animals sits right in front of the stupa. The stupa has a white dome, a gilded harmika (the square tower on top of the dome) with eyes on four sides, a **13-ring spire** and a parasol ([Wikipedia](https://en.wikipedia.org/wiki/Swayambhunath)). Its two shikhara towers were rebuilt in 2018–19 ([Swoyambhu Stupa](https://swoyambhustupa.com/two-shikharas/)). The hill has **425–450 rhesus macaques** ([Kathmandu Post, 2017](https://kathmandupost.com/miscellaneous/2017/03/11/the-all-unnatural-diet)). They snatch food and **sunglasses** ([Brief Nepal](https://briefnepal.com/travel/pilgrimage/swayambhunath)).

**Changes.**
- **Stairs.** Make the stair segment gentle-then-steep. Put three painted Buddhas at the foot and paired animal mounts on the upper flight. All of them are solid scenery, never obstacles.
- **The reveal.** Finish the climb with the vajra, then the white dome behind it, as the checkpoint view. The stupa comes from the shared stupa builder. The vajra itself is never climbed.
- **Monkeys.** This is where the chase makes real-world sense. Consider giving the macaque troop its biggest moment here: more monkeys on the railings, and a sunglasses snatch.
- **Light and sound.** Golden-hour light; sunset is the recommended viewing time. Ambient monkey chatter and prayer-wheel bells.

### Pashupatinath: run the east-bank terraces; drop the mountains and the wires

**What is real.** The main temple is a two-tier pagoda with gilded copper roofs and silver-covered doors, **23 m** to the pinnacle, on the **west bank** of the Bagmati ([Wikipedia](https://en.wikipedia.org/wiki/Pashupatinath_Temple)). **Only Hindus may enter.** Others watch from the **east bank**: stone terraces with a row of **15 small Shiva-lingam shrines**, steps, footbridges, and the Mrigasthali woods above ([WeCare Holidays](https://wecareholidays.com/blog/pashupatinath-temple-complete-guide); [Peace Nepal Treks](https://www.peacenepaltreks.com/blog/pashupatinath-temple)). The nightly **Bagmati Aarti** (a lamp ceremony) has been a regular tradition since 2006. It starts around **6 pm**, with oil lamps circled by priests, mantras, bhajans (devotional songs), bells and conch ([NTB](https://ntb.gov.np/things-to-do/pashupatinath-bagmati-aarati)). Sources disagree on whether three or five priests take part. Cremations are real funerals every day. The river was still **heavily polluted** in 2025 ([Annapurna Express](https://theannapurnaexpress.com/story/53583/)). The large Nandi is inside the west courtyard, where non-Hindus cannot go.

**What the game shows.** An orange dusk sky, giant snow peaks right behind the temple, and a stone causeway with wires over it.

**Changes.**
- **Remove.** The peaks and the wires.
- **Run line.** Put it on the east-bank terraces and the footbridge. The row of white lingam shrines lines one side as untouchable scenery; the river is on the other.
- **Temple.** Show the gilded roofs only across the river, above the walls. Move the golden Nandi out of reach, and preferably to Patan as stone.
- **Sky.** Blue-hour rather than orange.
- **Aarti.** Make it the showcase: clusters of lamp glows (emissive sprites, not real lights), a seated crowd on the steps, bells and conch.
- **River.** A dull brown, opaque water plane. Pollution should never be played as a joke.
- **Cremations.** Omit them. At most, show faint distant smoke on the far bank, never interactive.

### Samakhusi: the narrow old Ring Road, not another Thamel

**What is real.** Samakhusi is a residential and mixed neighbourhood on the northern Ring Road. Its chowk is where Tokha Road branches north ([Wikipedia: Ring Road](https://en.wikipedia.org/wiki/Ring_Road_(Kathmandu)); [10Adventures](https://www.10adventures.com/mountain-biking/kathmandu/mudkhu-to-tokha/)). It lies on the Kalanki–Basundhara section, which is still old road; a footbridge for Samakhusi–Basundhara is only planned ([Kathmandu Post, Nov 2026](https://kathmandupost.com/money/2026/11/19/long-awaited-ring-road-s-kalanki-basundhara-section-widening-yet-to-take-off)). Earlier widening drives on this side of the city cut the fronts off roadside houses, including in Balaju ([Kathmandu Post, 2021](https://kathmandupost.com/valley/2021/03/06/memories-of-house-demolition-haunt-us-every-day-balaju-bypass-residents-say)). One older Republica report describes constant dust on the Gongabu–Samakhusi section during construction delays ([Republica](https://myrepublica.nagariknetwork.com/index.php/amp/news/general-public-faces-difficulty-due-to-delay-in-kalanki-chabahil-road-expansion-in-pictures)). Its housing is the city's default: **three- and four-storey concrete-frame houses** on narrow plots ([Buildings & Cities](https://journal-buildingscities.org/articles/10.5334/bc.694)), with **upright water tanks on most rooftops** ([Nepal News, Apr 2026](https://english.nepalnews.com/?p=207759)). The main long-distance bus terminal at Gongabu is next door ([Wikipedia](https://en.wikipedia.org/wiki/Gongabu_Bus_Park)). A local transport company has introduced electric microbuses ([Khabarhub](https://english.khabarhub.com/2024/12/418979/)).

**Changes.**
- **Road.** Make it read as a busy two-way arterial with almost no pavement. The sources conflict on its width. The November 2026 report says the road is two lanes beyond Sitapaila, but the older Republica piece describes widening works on the Gongabu–Samakhusi section. Check photos before fixing the width.
- **Houses.** Pencil houses at varied heights, some with **sliced-off, half-demolished fronts**. Flat roofs with tanks. Bare grey plaster on a share of them, and blank brick party walls wherever a neighbour is lower.
- **Shops and traffic.** Ordinary shops, not tourist shops. Night buses heading for Gongabu, and e-microbuses.
- **Night look.** Lit windows everywhere; scheduled power cuts ended by 2018 ([Kathmandu Post](https://kathmandupost.com/news/2018-05-14/entire-country-is-now-free-of-loadshedding.html)). Patchy street lighting.
- **Sound.** Dogs barking at night.
- **Verdict.** Keep the stage. It is the only "ordinary Kathmandu" suburb in the tour, which makes it valuable once it stops looking like Thamel.

### Boudha: keep it, and check the direction of travel

**What is real.** The stupa is **36 m** tall on three stepped terraces ([Wikipedia](https://en.wikipedia.org/wiki/Boudhanath)). The base wall has **147 niches** with prayer wheels and small Buddha images ([The Longest Way Home](https://www.thelongestwayhome.com/blog/nepal/all-the-parts-sections-of-boudhanath-stupa-named/)). The plaza is ringed by **3- and 4-storey buildings with shops below and rooftop cafés**. Everyone walks the kora (the ritual circuit) **clockwise with the stupa on the right**. It is busiest at dawn and from about 5 pm into the evening, when butter lamps and floodlights come on ([Get Lost Forever](https://getlostforever.com/nepal/kathmandu/boudhanath-stupa/)). Pigeon feeding is a morning practice; the sources for it are anecdotal.

**Changes.**
- **Direction.** Confirm that the track curves with the stupa on the runner's right. If it runs anticlockwise, flip it; this is the single most important fix in the stage.
- **Prayer wheels.** They spin clockwise only.
- **Pigeons.** Thin them out or remove them at night.
- **Stupa.** Swap the stupa mesh for the shared builder: three terraces, dome, harmika with eyes, 13 rings, and flag lines radiating from the spire.
- **Verdict.** Keep the stage. Boudha is the game's benchmark for "convincing" and needs the least work.

### Thamel (night): kebab stalls at Narsingh Chowk, music from upstairs

**What is real.** Live-music bars mostly play rock covers ([Travelling Camera, 2025](https://www.travellingcamera.com/2025/07/the-electric-nightlife-of-thamel.html)). Closing times are disputed: around midnight to 1 am, with some clubs open later ([The Longest Way Home](http://www.thelongestwayhome.com/travel-guides/nepal/guide-to-thamel-kathmandu-city.html)). **Kebab and sandwich stalls at Narsingh Chowk stay open late.** Taxis park there and on J.P. Road. Tridevi lies to the east, on the way to the **Garden of Dreams**, a neoclassical garden from about 1920 ([Wikipedia](https://en.wikipedia.org/wiki/Garden_of_Dreams)).

**Changes.**
- **Route.** Run a different route from the morning stage: Thamel Marg to Narsingh Chowk (kebab-stall glow, taxi rank with rooftop TAXI lights), ending beside the long white neoclassical wall of the Garden of Dreams. The two Thamel stages then share an atmosphere but not a street.
- **Disco ball.** If kept at all, show it only inside a bar doorway.
- **Light.** Warm pools of shop light from emissive textures. Few neon boards, since the city cracked down on digital boards in 2022 ([Kathmandu Post](https://kathmandupost.com/kathmandu/2022/09/01/in-a-new-drive-kathmandu-metropolitan-city-is-removing-digital-hoarding-boards)).

### One route that follows the real map

The current order crosses the city several times. Pashupati to Dharahara to Samakhusi, for example, runs east, then centre, then north. The order below follows real connections. The old trade route runs Asan → Indra Chowk → Basantapur ([Wikipedia](https://en.wikipedia.org/wiki/Asan,_Kathmandu)). New Road runs from Basantapur towards Tundikhel. The eight-lane Ring Road reaches Kalanki from the south-east. The northern Ring Road passes Swayambhu's west side and Samakhusi. This order is a proposal: changing it is a big design change and needs the owner's approval.

| # | Current stage | Proposed stage | Time of day | Basis |
|---|---|---|---|---|
| 1 | Thamel (morning) | Thamel (morning): Chaksibari, Thahiti | 7–10 am | Quiet mornings |
| 2 | Asan | Asan → Kel Tol → Indra Chowk | Late morning | Old trade route |
| 3 | Putalisadak | Basantapur / Durbar Square | Midday | Route continues from Indra Chowk |
| 4 | "Bandh" (New Road/Maitighar) | New Road → Dharahara/Sundhara (merged) | Midday | New Road runs east to Tundikhel |
| 5 | Basantapur | Putalisadak → Maitighar sit-in (merged) | Early afternoon | Neighbouring commercial core |
| 6 | Patan | Patan Durbar Square | Afternoon | Best light in late afternoon |
| 7 | Kalanki | Ring Road → Kalanki chowk | Late afternoon | Eight-lane section arrives from the south-east |
| 8 | Swayambhu road + stairs | Swayambhu road + stairs | Sunset | Recommended sunset views |
| 9 | Pashupati (dusk) | Samakhusi (evening rush) | Dusk | Northern Ring Road |
| 10 | Dharahara | Pashupati aarti | ~6 pm | Aarti start time |
| 11 | Samakhusi (night) | Boudha kora | Evening | Busiest from 5 pm |
| 12 | Boudha (night) | Thamel (night): Narsingh Chowk | Night | Late-night stalls |
| 13 | Thamel (night) | (merged away) | | |

One alternative keeps Samakhusi at night by placing it after Boudha. A sourced bike route runs south from Samakhusi Chowk to Thamel ([10Adventures](https://www.10adventures.com/mountain-biking/kathmandu/mudkhu-to-tokha/)), which gives a natural final link. The cost is a west-to-east jump from Swayambhu to Pashupati.

## City-wide: narrow concrete houses, cable bundles and quieter horns

### A building kit with three types and a few settings

Three building types cover almost the whole city.

**The concrete pencil house** is the default everywhere outside the heritage cores. It is a concrete frame of **three to four storeys**, rising to **six or seven on tiny plots**. Plots are very narrow: of 1,540 surveyed sites, **447 were under 4 m wide** and 507 were 4–6 m ([Buildings & Cities](https://journal-buildingscities.org/articles/10.5334/bc.694)). Walls are cement-plastered, often painted in many shades and often left bare or unfinished ([NPRC Journal](https://nepjol.info/index.php/nprcjmr/article/download/86990/67560/254734)). There is a shutter at street level, and **upright water tanks stand on most rooftops** ([Nepal News, Apr 2026](https://english.nepalnews.com/?p=207759)).

**The Newar townhouse** belongs to the old cores. It is usually four storeys of red face brick ("dachi apa") laid with almost invisible mortar joints ([Kathmandu Post](https://kathmandupost.com/news/2018-02-18/the-history-of-dachi-appa-and-ma-appa-bricks.html)). It has carved sal-wood windows, with tikijhya lattice the most common type, and clay-tile roofs whose eaves overhang the street on carved struts ([Wikipedia: Newar architecture](https://en.wikipedia.org/wiki/Newar_architecture)).

**The Rana-era white stucco front** belongs to New Road, Shukra Path (rebuilt as identical whitewashed houses after 1934: [Wikipedia](https://en.wikipedia.org/wiki/Indra_Chowk)) and the Garden of Dreams edge.

Each type needs only four settings: frontage width (3–7 m), storey count, paint colour, and roof type (flat with tanks, or tiled with eaves). Use vertex colours for the paint and one shared window-and-shutter texture atlas. Use mostly narrow frontages and visibly uneven heights; owners treat rising above the neighbours as an achievement ([Nepali Times](https://nepalitimes.com/news.php?id=9418)). Show blank brick party walls wherever a neighbour is lower, and leave roughly one house in five to ten as bare grey plaster. These proportions are judgement, not measurement. The irregular skyline that results is the single most "Kathmandu" visual the game can gain.

### Rooftops

Add one to three upright cylindrical tanks on most flat roofs, instanced across the stage (one draw call per tank type). Several other rooftop details are widely seen but were not confirmed by any source: protruding rebar left for a future floor, solar water heaters, satellite dishes, and laundry. Treat them as optional flavour. **Kites belong only to the Dashain season.** That is general knowledge, not sourced in this research. In December they should not be flying at all.

### Wires by district, not everywhere

The city's power-line burial project was reported **90% complete** across the valley in October 2026 ([Spotlight Nepal](https://www.spotlightnepal.com/2026/10/19/ninety-percent-work-underground-electricity-distribution-lines-completed-kathmandu-valley-nea/)). **Internet and phone cables still hang** everywhere, because there is no plan to bury them. **New Road–Indrachowk has no poles or wires at all** ([Kathmandu Post, Apr 2026](https://kathmandupost.com/national/2026/04/03/ugly-wires-still-hang-over-capital-even-after-underground-cabling-completed)). The correct rule for the game:
- **Dense sagging telecom bundles**, with coils and junction boxes, in Thamel, Putalisadak, Samakhusi and Kalanki.
- **None** on New Road, in the Durbar squares, over the Pashupati ghats, or at Boudha.
- Bundles rather than "a few thick black wires": many thin cables merged into one ribbon mesh per segment of track.

### Ground

Use red brick with stone borders in Patan. The old cores (Asan, Basantapur) are probably brick or stone; this is unverified. The Ring Roads are asphalt with dust and patches. Roads dug up for the Melamchi water pipes have been left unrepaired for months, for example at Shankhamul in 2025 ([Kathmandu Post](https://kathmandupost.com/visual-stories/2025/09/01/shankhamul-road-waits-maintenance-for-over-three-months)), so one dug trench with a barrier is a fair obstacle on a suburban road. Rubbish piles appear only when access to the city's landfill is blocked ([Kathmandu Post, Oct 2025](https://kathmandupost.com/kathmandu/2025/10/31/locals-block-waste-disposal-at-bancharedanda-landfill)). Do not make them a constant feature.

### Signage

Studies of commercial streets find **English dominant**, with Devanagari and code-mixed signs alongside ([TU thesis](https://elibrary.tucl.edu.np/items/ddc387b2-8153-45cd-ab1d-815c4be20250/full)). City drives removed about **9,000 unauthorised boards in three months** ([Nepalnews](https://nepalnews.com/s/nation/kmc-removes-9-000-hoarding-board-in-3-months)), and the rules allow one board per business. Build one atlas of 24–32 fictional bilingual shop boards with bright flex backgrounds. Divide it by district: trekking and pashmina for Thamel; spice and brass for Asan; jewellery and electronics for New Road; IELTS and banks for Putalisadak; groceries and hardware for Samakhusi. Never use real brands.

### Vehicles and number plates

The traffic mix should be dominated by two-wheelers. **Over 5 million of Nepal's ~6.25 million registered vehicles are motorcycles** ([Ratopati](https://english.ratopati.com/story/64945)). Electric scooters were **10.5% of new two-wheeler registrations** in the valley in FY 2025/26 ([MeroAuto](https://www.en.meroauto.com/kathmandus-two-wheeler-boom-almost-100000-new-registrations-evs-crack-10-5/)). EVs were **69% of new car, jeep and van imports** ([Himal Press](https://en.himalpress.com/?p=86016)), so boxy modern EV crossovers belong in the traffic. The major vehicle types:
- **Sajha buses stay green.** The company said so in July 2026 ([Kathmandu Post](https://kathmandupost.com/valley/2026/07/08/sajha-yatayat-dismisses-rumours-of-repainting-buses-blue-for-women-only-service)), and it has run 40 Chinese-made electric buses since 2024 ([Nepali Times](https://nepalitimes.com/sajha-s-green-buses-go-greener)).
- **Mahanagar Yatayat** runs the Ring Road service with about 89 buses ([The Nepal Weekly](https://thenepalweekly.com/2025/08/01/26003/)). Its livery is unconfirmed, so keep it generic.
- **Microbuses** are Hiace-type vans; about 5,000–6,000 Sumo, Hiace, Foton and Winger vehicles are being replaced gradually by electric vans ([MeroAuto](https://www.en.meroauto.com/electric-vans-driving-change-in-public-transport/)).
- **Safa tempos** are boxy green-and-white electric three-wheelers. 714 were running on inner-city routes in July 2026, and most reach their 30-year legal limit from 2026 ([Nepali Times](https://nepalitimes.com/for-nepal-four-wheels-good-three-wheels-bad)). They suit side streets, not the Ring Road.
- **Taxis** carry black public plates and a rooftop TAXI sign that lights green when free, red when occupied and white when off duty. Since May 2025, cars under 1,000 cc can no longer be registered as taxis ([ICT Frame](https://ictframe.com/?p=85411); [Republica](https://myrepublica.nagariknetwork.com/news/new-taxi-standards-prohibit-registration-of-vehicles-under-1000cc-69-50.html)). The Maruti 800 is therefore better as a private car than as the taxi.
- **Trucks** carry painted art and "Horn Please" slogans ([Onlinekhabar](https://english.onlinekhabar.com/tattooed-trucks-of-nepal-horn-please.html)). They fit the Kalanki highway gateway.

Use the familiar painted plates: **red with white letters for private, black with white for public and commercial, white with red for government**, in Devanagari ([Wikipedia](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Nepal)). Embossed Latin-script plates are being issued only gradually ([Kathmandu Post, Aug 2025](https://kathmandupost.com/national/2025/08/26/government-pushes-ahead-with-decision-to-enforce-embossed-number-plates-amid-confusion)). Keep the digits generic or illegible so they never match a real registration.

### People and animals

Everyday dress is mostly modern and western. A dhaka or black topi was already "a rare sight on ordinary days" a decade ago ([Himalayan Times](https://thehimalayantimes.com/kathmandu/dhaka-topi-losing-appeal-among-younger-nepalis)), although dhaka fabric is returning in women's fashion ([Kathmandu Post, Feb 2025](https://kathmandupost.com/fashion/2025/02/17/the-revival-of-nepali-dhaka)). Put the topi on a minority of older men. Further variants by place:
- Maroon-robed monks and elders with malas at Boudha.
- Traffic police in blue with white caps and gloves at junctions ([Republica](https://newtest.myrepublica.com/news/jammin-with-you); [Wikipedia](https://en.wikipedia.org/wiki/Nepal_Police)).
- Roaming carts rather than fixed footpath stalls, because footpath vending was banned from 2022 and continues only covertly ([ANN](https://asianews.network/?p=151943)).

**Street dogs are everywhere**: over 19,000 on the city's streets by the city's own estimate ([Kathmandu Post, Aug 2025](https://kathmandupost.com/national/2025/08/14/kathmandu-to-sterilise-over-10-000-street-dogs-this-year)). **Macaques are concentrated** at Swayambhu, Pashupati and Thapathali ([Kathmandu Post, 2017](https://kathmandupost.com/miscellaneous/2017/03/11/the-all-unnatural-diet)). **Pigeons** gather at Basantapur and Boudha.

### Sound

The valley has had a **no-horn rule since 14 April 2017**. The fine rose to **Rs 1,500** in December 2022 and enforcement was relaunched in October 2024 ([Kathmandu Post](https://kathmandupost.com/kathmandu/2024/10/25/traffic-police-relaunches-no-horn-campaign-in-kathmandu-valley)). Honking still happens but is policed, so replace constant horns with short occasional taps at junctions. The bed should be a constant motorbike drone, plus traffic-police whistles. Average city noise is about **67 dB**, nearing **80 dB** in busy commercial areas ([Everest Chronicle](https://everestchronicle.com/the-city-that-forgot-how-to-sound)). Accents by place:
- Temple bells near shrines.
- The scrap-collector's call "khaali sisi, purano kagaj" (empty bottles, old paper) in residential lanes ([Onlinekhabar](https://english.onlinekhabar.com/why-you-should-recognise-kawadiwalas-and-their-contribution-to-kathmandus-waste-management.html)).
- Bells and conch for the Pashupati aarti.
- Murmured mantras and prayer-wheel bells at Boudha. Use composed ambience rather than recordings of real liturgy.

### Sky, haze and the Himalaya

The hazy beige sky is the most accurate thing in the current game for a December run. The pollution season runs **mid-November to mid-April** ([ICIMOD](https://www.icimod.org/press-release/no-respite-from-choking-air-for-valley-dwellers/)), and the city logged **AQI 159 on 9 Dec 2026** ([Kathmandu Post](https://kathmandupost.com/visual-stories/2026/12/09/kathmandu-under-a-veil-of-haze)). Push the tone slightly towards grey-brown and keep it.

The mountains are wrong. **Everest is not visible from central Kathmandu.** On clear days, mostly after rain, the visible peaks are **Ganesh Himal, Langtang, Dorje Lakpa, Himalchuli, Manaslu and Gauri Shankar**, low on the northern horizon ([Kathmandu Post, 2021](https://kathmandupost.com/visual-stories/2021/02/08/clear-weather-brings-into-view-snow-capped-mountains-from-kathmandu-valley); [Ratopati](https://english.ratopati.com/story/84494/this-is-how-the-mountains-looked-from-chandragiri-hill-when-the-weather-was-clear-photos)). Replace the Everest scan with a thin, faint, code-built ridge strip on the north side, shown only on clear-weather stages (morning Thamel, the top of Swayambhu). Use green valley-rim hills as the everyday near skyline.

### Trees

Swap the generic green-blob street trees for fewer, more meaningful trees in sourced spots:
- the fenced Pipal Bot on New Road
- the pipal over Kalanki Mai
- Pashupati's ancient banyan ([Wikipedia](https://en.wikipedia.org/wiki/Pashupatinath_Temple))
- the wooded Swayambhu hill and the Mrigasthali woods

Dense commercial streets get no trees. That is both more truthful and cheaper.

### Seasons

If the game can read the date, three seasonal touches are sourced or close to it. **Kites at Dashain only** (general knowledge, as noted above). **Marigold garlands and red tika on dogs at Kukur Tihar** ([Wikipedia](https://en.wikipedia.org/wiki/Kukur_Tihar)). **Fresh prayer flags and thousands of butter lamps at Boudha for Losar** ([Visitmeet](https://blog.visitmeet.com/2026/02/boudhanath-stupa-complete-guide-to-nepals-most-sacred-buddhist-site/)). Any date-driven switch is new behaviour and needs the owner's approval. The approval-free fallback is to remove the kites.

## Models: what to keep, swap, build in code, or delete

Triangle counts and licences come from the Sketchfab Data API metadata in the research. **None of the candidates has been viewed in 3D**, so each needs a visual check, plus a check for logos on its textures, before adoption ([Sketchfab API licence record](https://api.sketchfab.com/v3/models/9000f90abf964d4896cbe3fbcbad82b3)). Every CC BY asset needs a line in the credits.

| Current model | Problem | Action | Recommended replacement | Licence | Tris |
|---|---|---|---|---|---|
| Catwoman (for "Biralo Didi") | DC Comics character: IP risk. The owner chose on 13 Dec 2026 to keep her for now and revisit before any portal or store release | **Revisit before release.** One option: re-skin Biralo Didi from the Majd Girl base with a cat-ear headband and an original outfit (owner approval) | Edit existing model | Existing | — |
| Raju (old model) | Likely body scan of a real person. Raju is no longer a runner (Majid replaced him), but the old model still dresses Rajesh Dai (the owner chose his old face on 14 Dec 2026) and the street people | **Owner's call.** Street people could move to the people pack; Rajesh Dai stays as the owner chose | Existing assets | Existing | — |
| Bank (Pakistani facade, name and flag removed) | Wrong country's building, chosen by the owner on 13 Dec 2026 | **Optional:** build a generic bank in code | Glass ground floor, ATM, fictional bilingual sign | Own | ~100 |
| Horse stable and gate | Placed at Kalanki on the owner's choice (13 Dec 2026); the research found no horses on the Ring Road | **Owner's call:** keep, move, or delete | — | — | — |
| Brick kilns | Kilns cluster in Bhaktapur | **Delete** | — | — | — |
| "Mount Everest" scan | Everest is not visible from Kathmandu | **Delete.** Build a faint northern ridge strip in code | Code | Own | ~200 |
| Balaji Bus (Meshmill) | Indian brand name | **Retexture** as a Nepali private bus (black plate, Devanagari route board), or replace with a code bus whose livery atlas covers Sajha green, Mahanagar and private | [Balaji Bus](https://sketchfab.com/models/57e04a7aac6b4a62983bdf87dfa99608) / code | CC BY | 877 |
| Indian Low-Poly Truck | 25,864 tris for a background vehicle | **Replace**, strip badges, add truck art and "Horn Please" | [Ashok Leyland Truck](https://sketchfab.com/models/86953a02719f42f1bd2278b20c8807ac) or [IBD Indian Truck](https://sketchfab.com/models/4cfa825dc40b470c8352f459adea6394) | CC BY | 4,872 / 2,451 |
| Toyota Hiace | Accurate as a microbus | **Keep.** Strip the badge, add an e-van recolour, and use a version under 2.5k tris | [Hiace 1995](https://sketchfab.com/models/4ae6334a1bc34853ac7f3e51f1e579f3) or [Hiace H100](https://sketchfab.com/models/1764351001194f66b85c495dd8ce2d71) | CC BY | 1,494 / 2,223 |
| Maruti 800 (as taxi) | New taxi rules exclude cars under 1,000 cc | **Keep as a private car** (red plate). Make taxis white hatchbacks with a roof sign and black plate | [Kay Lousberg Taxi](https://poly.pizza/m/u5PhZQ35XG) or [Quaternius Taxi](https://poly.pizza/m/x43lOScTpN) | CC0 | 1,256 / 2,426 |
| Water tanker | Accurate: tanker water is a huge trade ([Nepal News](https://english.nepalnews.com/?p=207759)) | **Keep.** Black plate; remove any oil-company branding | Existing | Existing | — |
| Old scooter | Fine, but two-wheelers are 80% of traffic | **Keep.** Add a code-built commuter motorbike with rider, instanced | Code, or [MiniPoly Scooter](https://poly.pizza/m/3vLV1QtLFP) | CC-BY 3.0 | ~250 / 2,058 |
| (missing) Safa tempo | Iconic; no free model exists | **Build in code** (owner approval: new asset) | Code; [3D Warehouse reference](https://embed-3dwarehouse-classic.sketchup.com/model/u0867a383-f0d7-41d8-90b0-934eb6ce5cc4/Safa-Tempo-Three-Wheeler-Electric-Vehicle-in-Kathmandu-Valley) for shape only | Own | ~200 |
| Temple (Muktinath pagoda) | Good generic Newar pagoda; heavy if repeated | **Keep one hero copy.** Others come from a code pagoda builder (1–3 roofs, plinth tiers) | [Muktinath Temple](https://sketchfab.com/models/45e1699679434d7894ef18019a90c498) | CC BY | 12,610 |
| Kasthamandap | If it is the rpsmabt model, it is 53k tris | **Decimate** to 10k or fewer, or bake the detail into textures | [Kasthamandap](https://sketchfab.com/models/f9b6e7c807a04690beb3a071236ada3f) | CC BY | 53,389 |
| Kala Bhairav | Correct place (Durbar Square) | **Keep.** Use its lower-detail version; never smashable | [Kala Bhairava, 2 LOD](https://sketchfab.com/models/3975835d31634f1ca1027aa82836aba7) | CC BY | 7,482 |
| Yetkha Bahal stupa | Original scan is 307k tris | **Replace** with the code stupa or a small scan | [Nagbahal shrine (nepalvr360)](https://sketchfab.com/models/bf73366362cb42bba9d10fd96568741a) | CC BY | 6,195 |
| Himalayan stupa (niraju) | Generic "Far Cry-inspired" form, not Kathmandu's | **Replace** with one code stupa builder for Swayambhu, Boudha, Thahiti and Kathesimbhu | Code | Own | ~500 |
| Shrine scans | Mixed weights | **Keep the light ones** | [Golden Temple chaitya](https://sketchfab.com/models/1f5bf7002a1341d4aa7d417f54178b8d), [Peetha](https://sketchfab.com/models/5fff040320f84718b8d514236a048653) | CC BY | 1,904 / 4,095 |
| Prayer wheel | If it is Dystopia's scan, it is 35k tris at full detail | **Build in code**, instanced (Boudha needs ~147), or use a light model | [Prayer Wheel (OzlemCandir)](https://sketchfab.com/models/8da83b65c713447586d7e6182d78dd06) | CC BY | 896 |
| Momo | 1,040 tris for a collectible | **Build in code**: a pleated lathe shape of about 80 tris, one instanced mesh | Code | Own | ~80 |
| Monkey | Should read as a rhesus macaque | **Swap if heavier:** recolour a rigged macaque brown-grey. Avoid the "macaque" model that quotes Far Cry 3 | [PS1 Japanese Macaque](https://sketchfab.com/models/ab43f905bcc545808ff8b797ff92eda8) | CC BY | 686 |
| Golden Nandi | Pashupati's Nandi is in a courtyard non-Hindus cannot enter | **Move** off the Pashupati run line. Optionally recolour to stone and place facing Vishwanath in Patan | Existing | Existing | — |
| Nepalese mask | The research flags a "Nepalese_Mask" under Sketchfab's non-CC Free Standard licence | **Verify the licence.** If it is clear, keep it as a Freak Street stall prop | — | Check | — |
| Riot shield | Protest imagery near the 2025 deaths | **Remove or reduce** (owner) | — | — | — |
| Disco ball / dance floor | Not a street sight | **Remove**, or show it only through a Thamel bar door | — | — | — |
| Dog, puppy | Accurate everywhere | **Keep.** Check the licence: "low poly dog pack" is CC BY-SA | Alternative: [Quaternius Shiba Inu](https://poly.pizza/m/y4wdQpg767), recoloured | CC0 | 1,812 |
| Hen | Plausible in the suburbs (unsourced) | **Keep** in Samakhusi only | Existing | Existing | — |
| Tea stall, food cart | Accurate as roaming vendors | **Keep**; no brands | Existing | Existing | — |
| Temple bell | Accurate (Patan's Taleju bell) | **Keep**; never smashable | Existing | Existing | — |
| Dhaka topi | Accurate on a minority | **Keep**; use on fewer people | [Dhaka Topi](https://sketchfab.com/models/eeeb2cda11f948ada5750906aa4aadd9) | CC BY | 692 |
| People pack | Accurate | **Keep.** Add material variants: maroon robes, school uniforms, blue traffic police | Existing | Existing | — |
| Rucksack, bandana, sunglasses | Accurate for trekkers | **Keep**; sunglasses tie into the Swayambhu monkeys | Existing | Existing | — |
| (add) Rooftop tank | Missing and ubiquitous | **Add**, instanced | [Quaternius Water Tank](https://poly.pizza/m/XVB8vUbnZb), or a code cylinder | CC0 | 864 / ~24 |
| (add) Pigeon | Basantapur, Boudha | **Add**, used sparingly | [Animated Pigeon (dudecon)](https://sketchfab.com/models/797d27b68af3453e865149435df6aa30) | CC BY | 710 |

**Never use** the CC BY models of real people the research found: a model titled "Balen Shah" ([Sketchfab](https://sketchfab.com/models/7e932094c43c41ba8eea0fa37e3e779a)) and scans of a named actor and of an unnamed real woman. Also avoid assets tagged as AI-generated (a "Ganesh_statue") and anything with NC, ND or SA licence flags. Heavy Nepali scans such as the dhunge dhara (31k) and Nepali Door (17k) are best used as texture sources for simple shapes, not placed directly ([model notes](https://sketchfab.com/models/38aa9a9e585d4bcd956897b472165fd0)).

## Simplifying is also the fastest route to a steady frame rate

### Fewer, more distinct pieces

Seven simplifications remove work rather than add it.

**Stages.** Merge Putalisadak with the protest stage, and Dharahara with New Road. That takes the tour from 13 stages to 12, and every remaining stage becomes visually distinct.

**Wrong systems.** Delete systems that add cost without adding truth: kites outside Dashain, kilns, the stable, the Everest scan, ubiquitous blob trees, wires in squares and over ghats, and the disco ball.

**Two builders in code.** Replace four or more stupa and temple models with a stupa builder (dome, harmika, 13 rings, parasol, optional terraces) and a pagoda builder (1–3 roofs, plinth tiers). They cover Swayambhu, Boudha, Thahiti, Kathesimbhu, the Maitighar mandala, Basantapur and Patan.

**Buildings.** Shrink the building system to three types and four settings.

**Vehicles.** Cut vehicle variety to six or seven types, weighted heavily towards the cheapest one, the motorbike.

**Signs.** Use one shared atlas instead of separate textures.

**Horns.** Use one or two short horn samples, played rarely.

### Performance work aimed at the measured bottleneck

The iPhone test points to per-frame CPU and draw-call cost, not pixel cost: about **200 draw calls and ~300k triangles**, with **buildings alone taking ~68 calls**. The estimates below are engineering judgement, not sourced research. Each line should be confirmed on the device, one commit at a time. Measure each commit with:
- `renderer.info.render.calls` and `renderer.info.render.triangles`;
- the median and 95th-percentile frame time over a fixed, seeded run of every stage;
- the same iPhone, once with Low Power Mode on and once with it off.

One caution belongs in that measurement plan. Safari is widely reported to cap animation frames at 30 per second in Low Power Mode (not verified in this research). If that is true, 30 fps, not 60, is the ceiling for that test, and the goal there is a steady 30.

| Change | Expected effect | Notes for Three.js r128 |
|---|---|---|
| Merge each chunk's static buildings into one geometry per material, with vertex colours and one atlas | ~68 → under 10 draw calls | `BufferGeometryUtils.mergeBufferGeometries` (that is the r128 name); set a bounding sphere per merged chunk so culling still works |
| Momo: 1,040 → ~80 tris, one `InstancedMesh` | Every visible momo collapses into one call; triangles fall ~92% | `InstancedMesh` is available in r128; hide collected momos by setting a zero-scale matrix |
| Sky dome: 18k → ~500 tris, or a gradient background plus fog | −17k tris per frame | The haze colour doubles as the fog colour |
| Instance repeated props (tanks, poles, prayer wheels, parked motorbikes, distant people) | Dozens of calls → one per type | Skinned (animated) meshes cannot be instanced in r128; keep the monkeys and runner as single meshes and give distant people static poses |
| Merge each vehicle's sub-meshes into one geometry with one material on load | Imported glTF vehicles often cost several calls each | Do it once at load time; keep the result in an object pool |
| Wires: one ribbon mesh per chunk | Replaces many line objects | A texture with alpha draws the thin cable strands |
| Shorter fog and camera far plane | Distant chunks never draw | Winter haze makes this realistic, not a cheat |
| `matrixAutoUpdate = false` on static objects; no per-frame allocations | Less CPU in matrix updates and garbage collection | Update matrices once after placement |
| Blob shadows instead of shadow maps (if shadows are on) | Removes the second shadow render pass | A dark transparent quad under the runner and vehicles |
| Swap heavy assets (truck 25.8k; check Kasthamandap, Yetkha Bahal, prayer wheel) | Tens of thousands of triangles saved | Confirm the in-game triangle count of each scan first |

A sensible target is **80 draw calls or fewer and about 150k triangles or fewer per frame**. This is a recommendation, not a measured threshold. On current numbers, the building merge, momo instancing and sky dome alone should cover most of the gap.

## Rules that keep the game welcome in Kathmandu

These rules turn real visitor etiquette into level design. They sit alongside the owner's existing rules: sacred things are never smashed, people and animals are never hit, and protests stay non-partisan.

| Do | Don't | Basis |
|---|---|---|
| Route every stupa circuit **clockwise, with the stupa on the runner's right**; spin prayer wheels clockwise only | Run against the kora, or let a lane change send the runner anticlockwise | [Get Lost Forever](https://getlostforever.com/nepal/kathmandu/boudhanath-stupa/) |
| Keep stupas, chaityas, lingams, Buddha and deity statues, the vajra, Nandi, bells and offerings as **solid scenery the runner goes around** | Put coins on sacred objects, use them as platforms, or let them break or be bumped | [Brief Nepal](https://briefnepal.com/travel/pilgrimage/swayambhunath) |
| Keep the Pashupati run on the **east-bank terraces and footbridge**; show the temple only from across the river | Enter the inner temple or the Nandi courtyard | [WeCare Holidays](https://wecareholidays.com/blog/pashupatinath-temple-complete-guide) |
| **Omit cremations**, or at most show distant, non-interactive smoke | Show bodies or mourners, or use pyres as hazards; turn river pollution into a gag | [Wandersmiles](https://www.wandersmiles.com/pashupatinath-temple-dusk-kathmandu-nepal/) |
| Let monkeys snatch things (momos, sunglasses) as harmless pests | Let the player harm, defeat or feed monkeys | [Brief Nepal](https://briefnepal.com/travel/pilgrimage/swayambhunath) |
| Show the Kumari Ghar as a building | Make the Kumari a character, a photo target or anything interactive | [Lonely Planet snippet](https://www.lonelyplanet.com/points-of-interest/kumari-ghar-kumari-bahal/386969) |
| Use generic placards ("Justice", "Stop corruption") and calm police | Party symbols, restaging September 2025, fire, Singha Durbar ruins | [Kathmandu Post, Jul 2026](https://www.kathmandupost.com/national/2026/07/19/voices-of-discontent-continue-to-resonate-at-maitighar) |
| Use monks, sadhus and pilgrims as respectful background figures | Make them obstacles, comic figures or things to push through | [Brief Nepal](https://briefnepal.com/travel/pilgrimage/swayambhunath) |
| Let locals sit on plinth steps; the Maju Dega platform may be climbed | Climb temple roofs, the Garuda pillar or the king's pillar | [The Longest Way Home](https://www.thelongestwayhome.com/travel-guides/nepal/kathmandu/maju-dega.html) |
| Use composed ambience, fictional shop and bank names, generic plate numbers | Use real liturgy recordings, real brands, or models of real people | [model notes](https://sketchfab.com/models/7e932094c43c41ba8eea0fa37e3e779a) |

None of the sources found offers official guidance on depicting these sites in games. Having a Nepali Hindu and Buddhist cultural reviewer play a build before release is the prudent step.

## A phased plan, one commit at a time

Steps are ordered by impact for the effort, and each is small enough for one commit with a before/after measurement. An **A** in the last column marks a change the owner should approve first (a big look change, a new asset, or a design change).

| Phase | Step (one commit) | Why | Effort | A? |
|---|---|---|---|---|
| 0 Measure | 0.1 Add a dev-only benchmark route that logs calls, triangles and frame times per stage | Makes every later step measurable | S | |
| 0 Legal | 0.2 Street people off the old Raju model (Rajesh Dai keeps it, as the owner chose) | Real-person likeness | S | A |
| | 0.3 Optional: replace the Pakistani bank facade with a code-built generic bank | Wrong country | S | A |
| | 0.4 Audit licences: mask, dog pack (SA), people pack; update credits | Licence hygiene | S | |
| | 0.5 Replace Catwoman with a re-skinned Biralo Didi | DC Comics IP | M | A |
| 1 Invisible speed | 1.1 Sky dome 18k → ~500 tris | −17k tris | S | |
| | 1.2 Momo → ~80-tri instanced mesh | Fewer calls and triangles | S | |
| | 1.3 Merge static buildings per chunk | ~60 fewer calls | M | |
| | 1.4 Merge wires per chunk; instance poles | Fewer calls | S | |
| | 1.5 Static objects stop updating matrices; remove per-frame allocations | Less CPU | S | |
| | 1.6 Swap the 25.8k truck for a sub-5k truck | Fewer triangles | S | |
| | 1.7 Check and reduce Kasthamandap, Yetkha Bahal and prayer wheel triangle counts | Fewer triangles | S | |
| | 1.8 Shorter fog and far plane; grey-brown haze colour | Fewer distant draws; accurate | S | A |
| 2 Remove wrong things | 2.1 Delete the Everest scan; add a faint northern ridge on clear stages only | Accuracy | S | A |
| | 2.2 Kilns and pony stable at Kalanki: keep, move or delete (the owner placed the stable there) | Accuracy | S | A |
| | 2.3 Remove kites (or limit them to Dashain) | Accuracy | S | A |
| | 2.4 No wires on New Road, the Durbar squares, the Pashupati ghats or Boudha | Accuracy | S | |
| | 2.5 Remove or reduce riot shields; remove the street disco ball | Sensitivity | S | A |
| | 2.6 Move the golden Nandi off the Pashupati run line | Sacred access | S | |
| 3 City kit | 3.1 Pencil-house kit (narrow, varied heights, bare-plaster share, party walls) | Biggest single visual gain | M | A |
| | 3.2 Rooftop tanks, instanced | Kathmandu skyline | S | |
| | 3.3 Newar townhouse type for the old cores | Old-core identity | M | |
| | 3.4 Bilingual fictional sign atlas by district | Place identity | M | |
| | 3.5 Number plates (red, black, white) on all vehicles | Instant "Nepal" read | S | |
| | 3.6 Traffic weights: motorbikes dominant; white taxis with roof signs; green Sajha | Accuracy | S | |
| | 3.7 Horns cut to rare short taps; add whistles and bells | No-horn rule | S | |
| | 3.8 Stupa builder in code, replacing the stupa models | Accuracy and speed | M | |
| | 3.9 Pagoda builder in code | Accuracy and speed | M | |
| 4 Places | 4.1 Boudha: verify and fix clockwise direction | Sacred rule | S | |
| | 4.2 Pashupati: east-bank run, shrine row, blue hour, aarti glows | Biggest single-stage fix | M | A |
| | 4.3 Asan: low buildings, chowk node, landmark temples, porters, no traffic | Old-core contrast | M | A |
| | 4.4 Basantapur: open square, Maju Dega plinth, pigeons | Open-square read | M | A |
| | 4.5 Patan: road-free plaza, grey Krishna Mandir, temple islands | Open-plaza read | M | A |
| | 4.6 Kalanki: underpass trench, footbridges, Kalanki Mai, Nepali bus jam | Ring Road read | M | A |
| | 4.7 Swayambhu: gentle-then-steep stairs, vajra reveal, extra monkeys | Landmark reveal | M | |
| | 4.8 Samakhusi: old narrow Ring Road, cut-off facades, night windows | Suburb read | M | |
| | 4.9 Thamel morning and night on different streets | Variety | M | |
| 5 Route | 5.1 Merge Putalisadak and the protest stage at Maitighar | Fewer, more distinct stages | M | A |
| | 5.2 Fold Dharahara into New Road | Fewer stages | M | A |
| | 5.3 Reorder the tour to follow the real map | Geographic sense | M | A |
| | 5.4 Optional: Safa tempo; mounted officer on New Road | Flavour | M | A |

Phases 0–2 involve almost no new art. They should recover most of the frame-rate shortfall and remove every embarrassing error.

## Questions only the owner can answer

| Question | Why it matters | Default if unanswered |
|---|---|---|
| Will you approve merging and reordering stages (Phase 5)? | It is the biggest design change in the report | Keep the current order; fix each place in place |
| What should replace Catwoman for Biralo Didi? | The character stays; only her look changes | Majd Girl base with cat-ear headband |
| Should the monkey troop chase in every place, or mainly at Swayambhu and Pashupati? | It is a core mechanic, but real macaques cluster at a few sites | Keep it everywhere; feature it more at Swayambhu |
| Is the protest stage meant as a *bandh* (strike) or the Maitighar sit-in, and may the riot shields go? | Sensitivity after September 2025 | A calm Maitighar sit-in, without shields |
| Can the game read the date for seasonal touches (Dashain kites, Kukur Tihar garlands, Losar lamps)? | That would be new behaviour | Remove kites and add no seasonal logic |
| Which way does the Boudha track curve today? | Clockwise is required | Check in Step 4.1 |
| Should the Kumari Ghar appear at all? | Cultural sensitivity | As a building only |
| What is the frame-rate goal in Low Power Mode: a steady 30? | It sets the budget | 30 fps in Low Power Mode, 60 otherwise |
| Are shadow maps on? | It changes the draw-call maths | Check during Step 0.1 |
| Can a Nepali cultural reviewer play a build before release? | No official guidance exists | Recommended before launch |
| Is the game set "now" (2024–26)? | That shows all temples rebuilt and nothing in ruins | Yes |

## Conclusion

The research changes what "more realistic" should mean for this game. The answer is not more props per street. It is a different kind of street per place, with the three playable lanes left untouched. Kathmandu's identity sits in its contrasts: low and narrow against wide and new, enclosed against open, clockwise against straight, haze against the rare clear day. The current template flattens exactly those contrasts. A single street-profile setting, three building types, and two code-built landmark builders restore them at a lower rendering cost than today's scenery.

The second insight is that the city's own realities help on a phone. Winter haze justifies a short draw distance. Old-core streets are cheap because the buildings are low and close. Plazas are cheap because they are mostly floor. Motorbikes, which dominate real traffic, are the easiest vehicle to instance. The no-horn rule makes the audio simpler. Most of the realism work is therefore deleting and merging rather than adding, which fits the owner's rules on scope and commit size. The cultural rules (clockwise, east bank, nothing sacred underfoot) cost nothing, and they decide whether Kathmandu players feel the game was made by someone who knows the city.
