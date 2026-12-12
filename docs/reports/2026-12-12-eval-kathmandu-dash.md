# Evaluation: Kathmandu Dash: Momo Run (beta 3)

Made with the method of the `game-trend-skills` plugin (`evaluating-game-ideas`), applied by hand in Claude Code. Every market number cites a live source; anything I worked out myself is marked **estimate**.

## 1. Verdict: PIVOT (small, cheap pivot), then GO

**The strongest reason:** the game's real advantage is something no big studio has: a Kathmandu that Nepalis recognise and laugh at. But today that advantage is spread thin over 12 places, 8 runners and many systems, and one hard gate fails (third-party IP). Fix the gate, make every place unmistakable, and the re-scored game reaches the GO line (24/35).

## 2. Core loop
Swipe to change lane, jump or slide past Kathmandu street traffic → grab momos and power-ups (feedback: score, streak, Dal Bhat Power) → reach the next place on a one-day tour of the city (goal) → three hits or a crash and the run ends (fail state).

## 3. Scorecard (the game as it is now)

| Criterion | Score | Reason (evidence) |
|---|---|---|
| Simplicity | 2 | 3D, 12 tour stages, 8 runners, wardrobe, missions, festivals, levels, power-ups. Each extra system costs weeks to polish. |
| Content cost | 3 | Rows are procedural, with a fairness test over 10,000 seeded rows (`npm test`). But each place's decor is hand-built in `06-track.js`, and 4 stages reuse another place's look instead of having their own. |
| Virality | 3 | A muted clip of a lane runner is ordinary to the world. Nepali-specific moments (a "Kalanki! Kalanki!" conductor, a bandh, a momo thief chased through Asan) are readable and shareable for a Nepali audience, but they aren't strong enough yet to carry a clip. |
| Monetization | 2 | Natural hooks exist in the design (continue after a crash, Dal Bhat Power, the momo bank) but nothing is wired. Portals like Poki run their own ads; Poki reports 100M+ monthly players ([tech-insider, 2026](https://tech-insider.org/crazygames-vs-poki-vs-coolmath-games-2026/)). |
| Competition gap | 3 | Globally there is no gap. Subway Surfers is still about 5th in downloads at 13.5M installs a month ([PocketGamer.biz, Mar 2026](https://www.pocketgamer.biz/march-2026-mobile-game-charts-brawl-stars-revenue-rises-nearly-50/)), its sequel Subway Surfers City launched in Feb 2026 ([Appfigures, 2026](https://appfigures.com/resources/insights/subway-surfers-city-launch-sequel-downloads/amp)), and Temple Run 3 is in soft launch ([PocketGamer.biz, 2025](https://www.pocketgamer.biz/temple-run-3-soft-launches-on-mobile/)). Locally the niche is open: Kathmandu runners so far are small, for example Lakhe Rush at about 4,000 downloads ([Onlinekhabar, 2020](https://english.onlinekhabar.com/lakhe-rush-this-mobile-game-about-kathmandu-culture-is-out-amid-a-controversy.html)), plus Haku Run (2017) ([Onlinekhabar](https://english.onlinekhabar.com/mobile-games-developed-by-nepalis-for-nepalis.html)). |
| Trend timing | 2 | The runner is a mature genre that the original makers are re-launching, not an emerging one. The 2026 growth sits in hybrid-casual ([Phandroid, Mar 2026](https://phandroid.com/2026/03/18/top-mobile-game-genres-that-are-dominating-smartphones-in-2026/)). For a newcomer it counts as saturated, so the twist has to be the theme. |
| Creator fit | 4 | Plays to your strengths: local insight, and a code-first build with tools and tests. 3D art is the weak skill, covered by CC models and the conversion tools we built. |
| **Total** | **19 / 35** | In the PIVOT band (18–23). |

**Notes for an unfinished game:**
- **Distance to a shippable MVP:** about 15–25 working days (**estimate**) once the cuts below are made. Without them, there is no end date.
- **Reusable parts:** almost everything carries into the pivot.
  - The engine, the modules and the 31 tests.
  - The fair spawn generator.
  - Dal Bhat Power, the model pipeline (`kdm`, the skinned rig and the auto-rig), and the Himalaya range.
  - The festivals, and the Asan, Basantapur, Patan, Kalanki and Swayambhu looks.

**Sunk cost is not a reason to keep something.** Some of what we built (extra stages, extra runners) should be cut or folded in even though it works.

## 4. Hard gates

| Gate | Result |
|---|---|
| Third-party IP | **FAIL.** Kanchha uses a real person's likeness (2Pac), and Biralo Didi is a DC/Warner character (Catwoman). The Sketchfab licence covers the 3D files, not the person's likeness or the character's trademark. This is the one thing that can get a public game taken down. It's cheap to fix: give both original faces and costumes. |
| MVP beyond budget or skills | Pass. Static web hosting, no backend. |
| Build time longer than the trend window | Pass. A themed runner doesn't depend on a short trend. |
| Saturated with no twist visible in a 3-second clip | **At risk.** The twist (it's Kathmandu) has to show in the first 3 seconds of every place. Right now Thamel by day and Thamel at night look the same, and so do Samakhusi and Thamel, and Putalisadak, Sundhara and New Road. |

## 5. Comparables

| Title | Publisher | Launch | Chart / trend | Money | Top complaints |
|---|---|---|---|---|---|
| Subway Surfers | SYBO | 2012 | About 5th worldwide by downloads, 13.5M/month ([PocketGamer.biz, Mar 2026](https://www.pocketgamer.biz/march-2026-mobile-game-charts-brawl-stars-revenue-rises-nearly-50/)) | Mostly ads, plus cosmetic IAP ([Levvvel](https://levvvel.com/statistics/subway-surfers/)) | Ads after every run, repetition, lag ([Kimola review analysis](https://kimola.com/reports/in-depth-subway-surfers-feedback-analysis-report-google-play-en-us-142108), [Common Sense Media](https://www.commonsensemedia.org/app-reviews/subway-surfers/user-reviews/child)) |
| Subway Surfers City | SYBO | Feb 2026 | About $1.9M player spending in its first 2 months ([PocketGamer.biz](https://www.pocketgamer.biz/subway-surfers-city-runs-towards-2m-in-player-spending-in-two-months/)) | IAP-led | Too new for review data (not verified) |
| Temple Run 3 | Imangi | Soft launch, late 2025 | 4 regions only; 2.5★ from 19 ratings in the Philippines ([App Store PH](https://apps.apple.com/ph/app/id6748088379)) | Ads + IAP | Too few ratings to say |
| Lakhe Rush | Utsav Dev Manandhar | 2020 | About 4k downloads | Proceeds pledged to charity | **A backlash over putting a sacred festival figure (Majipa Lakhe) in a game** ([Kathmandu Post, 2020](https://kathmandupost.com/art-culture/2020/09/04/the-thin-line-between-artistic-homage-and-cultural-appropriation)) |
| Haku Run | Sroth Code Academy | 2017 | Not verified | Movie tie-in | Not verified |

## 6. Gaps to exploit
1. **Ads after every run** are the top Subway Surfers complaint. A web game with no ads, or only optional ones (watch an ad to continue), answers it directly.
2. **Repetition.** Players praise Subway Surfers' changing world-tour locations ([Kimola](https://kimola.com/reports/in-depth-subway-surfers-feedback-analysis-report-google-play-en-us-142108)). One run through a whole day in Kathmandu, where each place plays and looks different, is exactly that, if each place truly is different.
3. **Nobody has done a funny, respectful, recognisable Kathmandu.** Lakhe Rush shows both the appetite for it and the trap (see "Assumptions & unknowns" below).

## 7. Pivot: the one change that raises the score most
**"Fewer places, each unmistakable."**
- Cut the tour from 12 stages to the places that look and play differently. Either give Samakhusi, Putalisadak and Sundhara their own look, or fold them into others.
- Make each place pass a test: **can a Nepali name it from a muted 3-second clip?**
- Freeze new systems (runners, outfits, modes) until every place passes.

Re-scored with that pivot plus the IP fix:

| Criterion | Before | After | Why |
|---|---|---|---|
| Simplicity | 2 | 3 | Fewer stages, no new systems. |
| Content cost | 3 | 3 | Same pipeline. |
| Virality | 3 | 4 | Each place gets one clip-worthy Kathmandu moment: an empty road during a bandh with kids playing cricket, the Kalanki conductor, Thamel bar neon at night, the monkeys of Swayambhu. |
| Monetization | 2 | 3 | Optional rewarded continue + a portal release (natural breaks between places). |
| Competition gap | 3 | 4 | The only polished Kathmandu runner. |
| Trend timing | 2 | 2 | Unchanged: the genre is mature. |
| Creator fit | 4 | 5 | Local insight becomes the whole product. |
| **Total** | **19** | **24** | GO line reached, with no score of 1. |

## 8. Kill switch (hand-off to `tracking-game-metrics`)
Anchors: the GameAnalytics 2026 all-games median is D1 ≈ 22% and D7 ≈ 4%; the top 10% reach about 40% and 12% ([InvestGame summary of GameAnalytics, Jan 2026](https://investgame.net/news/pdf/2026-01-20-mobile_retention_benchmarks_2026/)).

| Outcome | Rule |
|---|---|
| **Kill or rethink** | D1 below 22% after about 300 real players. |
| **Iterate** | D1 between 22% and 30%. Look at where runs end and which place players quit in. |
| **Scale** (portals, social push) | D1 of 30% or more and D7 of 8% or more. The 30% and 8% cut-offs are an **estimate** between the median and the top decile. |

This needs a privacy-respecting analytics hook, which we don't have yet. Until then, playtests with 10 Nepali friends are the cheapest signal.

## 9. Assumptions & unknowns
- **Assumed:**
  - Solo creator with Claude Code and no budget.
  - Web first (GitHub Pages PWA), with Nepal and the diaspora as the core audience.
  - Money is not yet the goal. **This is a question for you**, because it changes the monetization plan.
- **Unknown:** play numbers, retention, and whether portals accept the game. None of it is measured yet.
- **Cultural risk (the Lakhe Rush lesson):**
  - Keep deities and living goddesses (for example, the Kumari) out of play: never an obstacle, never smashable, never a joke.
  - The game already keeps temples indestructible. Kala Bhairav, stupas and the planned Buddha stay respectful scenery.
  - Dorje Lama (a monk as a playable runner) is probably fine as a lovable character, but **ask a couple of Buddhist friends**.
  - Boksi is folklore and is fine.
- **Political risk:** protests and bandhs must stay non-partisan, with no real party flags, colours, slogans or leaders.

---

## Appendix A: place-by-place: does it look like Kathmandu?

Checked by playing every stage of the tour headless (screenshots).

| Place | What already rings true | What's missing or off |
|---|---|---|
| **Thamel (day)** | Tangled wires, prayer flags, Momo House, Trekking Gear, Pashmina, Singing Bowls, Thakali Bhansa, Sekuwa | Thamel's signature is a *canyon of signboards jutting out over the street*, stacked floor by floor. Also missing: cycle rickshaws, backpackers, rooftop-restaurant umbrellas, music shops (sarangi, madal). |
| **Thamel Nights** | The moon and lit windows | **It promises "Neon signs" and shows the same day shops.** Missing: neon, live-music bar fronts with a band and spill-out sound, a club with your disco ball and dance floor, sekuwa smoke, taxis waiting, the "drunk uncle". Most bookshops, pashmina and trekking shops should be shuttered. |
| **Asan** | Spice and brass shops, porters, crowded awnings | The Annapurna Ajima temple at the six-way junction, vegetable sellers on sacks on the ground, a porter's doko and namlo. |
| **Putalisadak** | (It's the New Road look) | It should be all **education consultancies and coaching centres**: "STUDY IN AUSTRALIA / JAPAN / KOREA", IELTS, photocopy shops, students with files. Instantly recognisable and funny for Nepalis. |
| **Basantapur** | Kasthamandap, Kala Bhairav, pagodas, bells, pigeons | Kumari Ghar's carved façade (as scenery only), the nine-storey Basantapur tower, Freak Street. |
| **Patan** | Shikhara temples, hiti spouts, rooftop route | Newari brick houses with carved windows (your Old Nepali House model), the golden gate, Bhimsen temple. |
| **Kalanki** | Microbuses, jams, dust, masks, "Kalanki! Kalanki!" | The underpass construction, a traffic police booth, a wall of microbuses. |
| **Swayambhu** | Stairs, monkeys, small stupas, trees | The big Buddha statues at the base of the stairs (your Gilt Buddha model), prayer-wheel rows, butter-lamp sellers, and the stupa's eyes looming at the top. |
| **Pashupati** | Ghats, aarti lamps, sadhus, the river | The temple's gold roof across the river, flower and garland sellers, monkeys. Leave cremations out, or keep them to a very faint smoke at most. |
| **Sundhara & Dharahara** | (It's the New Road look) | The rebuilt Dharahara tower beside you, the stone dhara, Ratna Park, the bus park. |
| **Samakhusi** | Washing lines, water tanks (the level's features) | **Its shops are Thamel's tourist shops.** It should be a residential lane: kirana pasal, tailor, hardware, stationery, half-built houses with rebar sticking up, pastel concrete. |
| **Boudha** | White monastery walls with red bands, prayer wheels, monks | **No stupa beside you.** Real Boudha is a circle around a huge stupa. Show the dome and its eyes towering on one side the whole time, with thangka and carpet shops, pilgrims walking clockwise, and pigeons. |
| **Protest / bandh** | An andolan set piece with tyres and chanting, police, tear gas | It happens randomly anywhere, even in Thamel in the morning. Real protests gather at **Maitighar Mandala, New Baneshwor and Ratna Park**. A bandh looks like shutters down, empty roads, tyres burning, kids playing cricket on the road, police with lathis and shields, and a water-cannon truck. |

## Appendix B: what reads as "AI slop" today

1. **The words promise what the screen doesn't show.** "Thamel Nights · Neon signs" has no neon. Samakhusi, Putalisadak and Sundhara wear another place's look.
2. **Generic signboard English:** "SALE! 50% OFF", "4G DATA PACK", "INSTANT NOODLES", "CEMENT · EXTRA STRONG", "ELECTRONICS". Real Kathmandu signs mix Devanagari and English and use their own phrasing: "…& Fancy Store", "Kirana Pasal", "Tailoring & Cutting", "Momo & Chowmein", "Khaja Ghar", "Pvt. Ltd.", phone numbers. That phrasing reads authentic at a glance.
3. **Mixed art styles.** Sculpted or realistic runners (Kanchha, Biralo, Boksi, Dorje Lama) and a photo-scanned Bhairav sit next to box-built houses and simple low-poly people. Mixing them is the biggest "asset flip" tell.
4. **An off-theme cast.** Even renamed, players recognise 2Pac and Catwoman. They pull the game away from Kathmandu, and they fail the IP gate.
5. **Too much text at once.** Up to five layers: place title, Devanagari, subtitle, a shout, a tip, and the progress label. A runner should show one line.
6. **Too many, too big momos.** Lanes lined with giant momos read as clutter.
7. **Every system is shallow.** There are a lot of systems and each one is thin. Depth in a few beats breadth.
8. **The progress bar shows the *next* place's name**, so in Pashupati it reads "SUNDHARA". It reads like the wrong label. Write "→ Sundhara".

---

## Decisions from you (2026-12-12)

| Question | Your answer | What it means for the work |
|---|---|---|
| What is the game for right now? | **Free web game first** | No ads. Polish for Nepali players on GitHub Pages; portals come later, once retention is measured. |
| Kanchha and Biralo Didi (the IP gate) | **Keep as they are** | Your owner's exception stands, so the IP gate stays open. Before any portal or store release we revisit it; until then they stay. |
| Art direction | **More realistic everywhere** | Buildings, people and props move towards the realistic runners. Every step is measured on the phone profile (draw calls, triangles, fps), because realism costs the most there. |
| Protests and bandhs | **Their own place, plus rare small ones elsewhere** | A new Maitighar–Baneshwor stage built around an andolan and bandh, non-partisan. Small protests only at Ratna Park / New Road. |

## Suggested order (each step is one commit or a few, and the game stays playable after each)
1. **Thamel Nights made real:** neon, live-music bar fronts, a club with the disco ball and dance floor, sekuwa smoke, day shops shuttered. It fixes the biggest broken promise.
2. **The Maitighar–Baneshwor bandh stage:** move the random andolan there.
3. **Boudha's stupa beside you the whole way**, with Swayambhu's Buddha statues at the stair base (the Gilt Buddha model).
4. **Signboards rewritten in real Kathmandu register** across every place, and Putalisadak turned into the consultancy and coaching street.
5. **Samakhusi and Sundhara get their own looks**, or fold into others.
6. **Realism pass, place by place:** the Old Nepali House for Asan and Patan, then better people. Measure each step.
7. **Screen text cut to one line at a time; smaller, fewer momos.**
