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

## Ideas not implemented yet, ranked by player impact
1. Merge building slots into 1–2 meshes each (about 300 → about 120 draw calls). The biggest frame-rate win on budget phones.
2. Lazy-load models and bundle the font (target: under 1 MB and under 6 s to the title on Fast 3G, from 2.0 MB and 13.1 s).
3. Meshopt-compress the models (an estimated −40–60% of model bytes).
4. A real-phone pass: budget Android, iPhone, and in-app browsers (Facebook, Messenger, TikTok).
5. Find the 1.7 s boot freeze (shader compilation and model parsing).
6. Believable shopfronts instead of rows of coloured cubes.
7. Kathmandu pavements and wall wear.
8. Swipe threshold scaled to the screen, plus a left-edge guard.
9. Battery: lower frame rate in menus and pause; cap at 60 on 120 Hz screens.
10. Free decor for places already passed.
