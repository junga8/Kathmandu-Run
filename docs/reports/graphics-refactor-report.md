# Graphics refactor: final check

13 December 2026. Compares the game before the refactor (`b0085e6`) with the game after it (`81c9b80`). The plan is [docs/briefs/graphics-refactor.md](../briefs/graphics-refactor.md). Each change has its own row in [docs/CHANGELOG.md](../CHANGELOG.md), Round 6.

## Result

- The game draws with about a third fewer draw calls, starts faster, and holds about 60 fps on the phone test profile.
- Two places are over the triangle budget: the bandh and Basantapur. They were just as heavy before the refactor.
- Swayambhu is usually inside the draw-call budget, but one run in this check went over (308, budget 300).
- 40 of 40 tests pass. The smoke test passes with no console errors.
- Nothing has been tried on a real phone yet. All numbers come from this Mac, using Chrome's phone profile.

## What changed

1. Soft contact shadows under obstacles, vehicles, animals and the monkeys.
2. Filmic colour with a warmer sun and fill light.
3. One line of text in the sky at a time. The festival label no longer overlaps the sound button.
4. Clearer potholes, open manholes, ropes and flyers.
5. Fewer draw calls: merged pavements and kerbs, one draw call for particles, distant vehicle details hidden, shop signs in one texture, butter lamps drawn as instances.
6. Start-up work split into small slices, so the loading bar keeps moving.
7. Shop signs reworded the way Kathmandu letters them (list approved by the owner).
8. The Boudha stupa stands beside you on the kora.

The runner Kichkandi was also renamed Zombie in the same set of commits. That was not part of the refactor plan.

## Draw calls in all 13 places

One look-book frame per place, 430×932 window. Streets are random, so a single place can shift between runs.

| Place | Before | After | Change |
| --- | --- | --- | --- |
| Thamel (start) | 260 | 207 | −20% |
| Asan | 201 | 178 | −11% |
| Putalisadak | 288 | 210 | −27% |
| Bandh | 209 | 159 | −24% |
| Basantapur | 212 | 163 | −23% |
| Patan | 203 | 144 | −29% |
| Kalanki | 260 | 167 | −36% |
| Swayambhu | 306 | 221 | −28% |
| Pashupati | 267 | 178 | −33% |
| Sundhara / Dharahara | 373 | 208 | −44% |
| Samakhusi | 331 | 201 | −39% |
| Boudha | 316 | 194 | −39% |
| Thamel at night | 320 | 217 | −32% |
| **Average** | **273** | **188** | **−31%** |

Average triangles did not change: 286k before, 288k after.

## Phone profile

390×844 at 3×, CPU slowed 4×. Draw calls and triangles are the peak over 12 seconds of running. Budget: 300 draw calls, 450k triangles, 300 ms longest start-up task.

| Place | Frame rate | Draw calls | Triangles | Budget |
| --- | --- | --- | --- | --- |
| Thamel (start) | 60 | 227 | 430k | pass |
| Asan | 60 | 195 | 341k | pass |
| Putalisadak | 60 | 252 | 342k | pass |
| Bandh | 59 | 209 | **576k** | **over** |
| Basantapur | 60 | 218 | **733k** | **over** |
| Patan | 60 | 158 | 212k | pass |
| Kalanki | 60 | 204 | 270k | pass |
| Swayambhu | 60 | **308** | 360k | **over** |
| Pashupati | 60 | 191 | 348k | pass |
| Sundhara / Dharahara | 60 | 225 | 418k | pass |
| Samakhusi | 60 | 222 | 341k | pass |
| Boudha | 60 | 196 | 294k | pass |
| Thamel at night | 60 | 242 | 361k | pass |

Longest start-up task: 359 ms before, 218–228 ms after.

### The places over budget

The first baseline only covered Swayambhu, Boudha and Thamel at night. So the three places over budget were run twice on the old code and twice on the new code.

| Place | Old code | New code | Verdict |
| --- | --- | --- | --- |
| Bandh, triangles | 565k, 578k | 576k, 567k | Already there. Unchanged. |
| Basantapur, triangles | 778k, 815k | 733k, 851k | Already there. Unchanged. |
| Swayambhu, draw calls | 341, 351 | 308, 258 | Already there. Better, but not always under 300. |

- **Bandh:** each protest crowd is about 45k triangles, and six can be on screen at once. Each riot-police line is another 49k. The worst frame was 150–183 ms (217–250 ms on the old code), a short hitch that was also there before.
- **Basantapur:** about 24 carved masks are on screen at 4.6k triangles each, plus temple, statue and dancer models.
- **Proposed fix, not done:** use lighter copies of the crowd, the riot police and the carvings when they are far away. Close up they would look the same. Swayambhu needs a separate, smaller draw-call cut in the bus jam.

## Reading obstacles at 30 m

How many pixels change brightness when the obstacle is added. By day, average of 8 random builds, same script on both versions.

| Obstacle | Before | After |
| --- | --- | --- |
| Open manhole | 10 | 70 |
| Pothole | 22 | 49 |
| Rope | 86 | 122 |
| Flyers | 66 | 75 |

Treat these as rough. A row of momos can hide the obstacle, and weather changes between runs. The flyers scored from 75 to 186 in different runs of the new version. The pothole scored 35 to 59.

**Still weak by day:** tear gas (2), puddle (5–12), the drunk uncle (10–56), street dogs (17–54), sleeping dogs (25–48), and street cricket (20–65). Tear gas and puddles only slow you down. The others matter more. Paler dogs were tried and scored worse, so that change was undone.

**At night:**

- One run gave bricks 0 pixels. That looked like a new fault, but it is not. The script only compares brightness, and red bricks are about as bright as the road. Counting colour as well, in dry weather, bricks change about 1 pixel on the old code and 68–195 on the new code. Screenshots agree: they are easier to see now.
- Dark dogs and potholes are still hard to see at night. Dogs change 8–16 pixels even when colour is counted, and potholes 26–45.
- **Proposed, not done:** make the script count colour and keep momos out of the way. Then improve the dogs at night.

## Milestones in the brief

| Milestone | Status |
| --- | --- |
| M0 Baseline | Done. |
| M1 Light and ground | Mostly done. Contact shadows and the approved colour are in. Two places are over the triangle budget, as before. Not every place was checked at every time of day. |
| M2 Readable and friendly | Partly done. The text fixes and the four hazard fixes are in. Dogs, the drunk uncle and cricket are still small at 30 m. The 5-run self-test was not done. |
| M3 Coherent city | Partly done. Draw calls fell 31% (target 20%), and the signs are done. Newari facades for Asan and Patan are not. |
| M4 Every place unmistakable | Partly done. Only the Boudha stupa is in. |
| M5 Phone-ready | Not done. 10 of 13 places passed the budget in the full run. No real phone or in-app browser has been checked. |

## Not started (items 9–14 in the brief)

- 9: Putalisadak's consultancy street.
- 10: Samakhusi's residential lane, then Sundhara and Dharahara.
- 11: Newari brick facades for Asan and Patan.
- 12: People made consistent across places.
- 13: Momo size and line length. Needs the owner's yes first.
- 14: A phone pass, including the browsers inside Messenger, TikTok and Viber.

## Pictures

`docs/lookbook/before-after-places.jpg` shows all 13 places side by side. It stays on this Mac, because look-book images are not committed. The "before" shots from Pashupati to Thamel at night were taken in rain and the "after" shots were dry, so some of the extra brightness there is weather.
