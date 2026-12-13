# Launch plan: Kathmandu Dash: Momo Run (zero budget)

Made with the `game-trend-skills` method (`launching-on-zero-budget`). Every term below was checked on 2026-12-13 and cites its source; anything I worked out myself is marked **estimate**. Carries forward the open items of `2026-12-12-eval-kathmandu-dash.md`.

## Verdict
**Launch on the web now, without ads:** your own site plus a CrazyGames *Basic Launch*. It costs nothing, needs no SDK and no ads, and gives the first real retention and playtime numbers. Stores and Poki wait until those numbers exist.

## 1. Terms checked today

| Channel | What it takes | Lock-in / catch | Source |
|---|---|---|---|
| **Own site** (GitHub Pages PWA) | Live now. About 5 MB, 108 files (measured). | None. | — |
| **CrazyGames, Basic Launch** | No SDK needed. Initial download ≤ 50 MB, or ≤ 20 MB for the mobile homepage; at most 1,500 files. Basic ends after ≥ 7 days live and ≥ 500 plays. | Ads off and no revenue in Basic. Full Launch needs their SDK, and only their ads are allowed. Exclusivity: **not verified**, so read the terms before submitting. | [CrazyGames docs: requirements](https://docs.crazygames.com/requirements/intro/), [technical](https://docs.crazygames.com/requirements/technical/), [ads](https://docs.crazygames.com/requirements/ads/) |
| CrazyGames, what they measure | Average play time, D1 retention and conversion; click-through rate added 23 Nov 2026. "Strong games often reach about 10–15% D1." | — | [CrazyGames docs: Basic Launch metrics](https://docs.crazygames.com/resources/basic-launch-metrics/) |
| **Poki** | Their ad SDK is required. No third-party plugins or tracking without written consent. Must work for ≥ 85% of users on each platform. | **Web exclusivity, 7 years by default** (a non-exclusive deal also exists). Not for a first test. | [Poki deals](https://sdk.poki.com/deals), [Poki requirements](https://sdk.poki.com/requirements) |
| **Google Play** | New personal accounts need a closed test with **12 testers opted in for 14 days** before production. Registration fee: not verified today. | A slow clock: start it early if a store is wanted. Needs an Android wrapper (TWA) for a web game. | [Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) |
| Apple App Store | Not checked: a paid yearly programme, and a web wrapper is a weak fit for App Review. | Later, if ever. | — |
| Social reach in Nepal | TikTok's ban was lifted in Aug 2024; the Sept 2025 block on 26 platforms (Facebook, YouTube, Instagram…) was lifted after the protests. Current 2026 status: not verified. | Policy can change suddenly, so don't depend on one platform. | [Kathmandu Post, Aug 2024](https://kathmandupost.com/national/2024/08/22/government-lifts-ban-on-tiktok), [Kathmandu Post, Sep 2025](https://kathmandupost.com/money/2025/09/10/nepal-lifts-social-media-ban-in-wake-of-deadly-crackdown-that-killed-19-protesters) |
| Analytics on our own site | Cloudflare Web Analytics is free, cookieless and has no fingerprinting. **But it counts visits only, so it can't measure D1.** | — | [Cloudflare Web Analytics](https://cloudflare.com/web-analytics) |
| Comparable reach | Lakhe Rush (a Kathmandu runner): about 4,000 Android downloads, and one TikTok clip with 100k+ views. | Sacred-motif backlash: the Majipa Lakhe guthi objected. | [Onlinekhabar, Jul 2021](https://english.onlinekhabar.com/lakhe-rush-this-mobile-game-about-kathmandu-culture-is-out-amid-a-controversy.html) |

## 2. Sequence

| When | Step |
|---|---|
| Now | Your decisions on the open questions below (portal, share hook, measuring, Biralo Didi). |
| Week 1 (from 14 Dec) | Build the share hook and the retention measure. Finish the cheapest of the 12 Dec look items (the Boudha stupa beside you, real Kathmandu signboards). |
| Week 2 | Submit to CrazyGames Basic Launch. In parallel, 10–20 Nepali friends and family play on the own site (the 12 Dec cheapest signal). |
| Weeks 2–4 | Short clips daily (below). Target 500 plays to finish Basic Launch. |
| After ~500 plays | Read D1 and playtime (`tracking-game-metrics`). The kill/iterate/scale rules are below. |
| Only if it scales | Decide on monetization (Full Launch ads, or stay free), and whether to start the Google Play 14-day clock. |

## 3. Organic plan (no ad spend)
- **Cadence:** one 10–20 s vertical clip a day, the same clip to TikTok, Reels and Shorts. Movement in the first second, a text hook on screen, and the payoff first.
- **Three hooks** that only this game has:
  1. *"POV: you're late and the microbus jam is at Swayambhu"*: the runner climbs the ramp onto the bus roofs while the conductor shouts.
  2. *"Swayambhu monkeys stole my momos"*: a thief monkey runs off with the momo line, you bop it, and the momos rain back.
  3. *"Bandh day in Kathmandu"*: empty road, shutters down, kids' cricket, burning tyres. Non-partisan, as decided on 12 Dec.
- **Who to reach:** Nepali students abroad (Australia, Japan, the UK and the US) for nostalgia, and Nepali meme and food pages.
- **Seasonal beats:** Maghe Sankranti, Sonam and Gyalpo Losar, Fagu Purnima (Holi) and Nepali New Year. The game already has Holi colours and festival skies. Exact 2027 dates: **verify before posting**.

## 4. Monetization placements (for later; none now, by your decision)
If the numbers justify it:
- A rewarded "continue" after a crash.
- No interstitials before the 3rd place on the tour.
- Never ads in the first run.

This answers the top Subway Surfers complaint, ads after every run (12 Dec eval).

## 5. Spend rules
- **No money on ads before retention is measured:** small budgets can't measure CPI.
- Spend only on things that save build time, and only once revenue exists (your profile has no budget rule yet).

## 6. Kill switch (unchanged from 12 Dec, plus the web anchor)
CrazyGames' own guidance is about 10–15% D1 for strong games ([docs](https://docs.crazygames.com/resources/basic-launch-metrics/)). The mobile median in yesterday's report was ~22%. Mobile and web aren't directly comparable, so on the portal:

| Outcome | Rule |
|---|---|
| Rethink | D1 below 8% after 500 plays (**estimate**) |
| Iterate | D1 8–15%: look at where runs end |
| Scale | D1 15% or more, plus clips that travel |

## 7. Decisions from you (2026-12-13)

| Question | Your answer | What it means |
|---|---|---|
| Where first, beyond our own site? | **Own site only for now** | No portal submission yet. Reach comes from friends, family and clips. |
| Which share hook first? | **Festival calendar** | Festivals follow the real Nepali calendar: a reason to come back and to post on the day. |
| How to measure returning players? | **Ask friends instead** | No analytics of any kind on the site. 10–20 Nepali friends play and tell us. |
| Biralo Didi before any portal | **Keep as she is** | The IP gate stays open. It matters again only if a portal or store is chosen later. |
| Outside a festival's season | **That season's festival fills every run; others now and then** | |
| New festivals | **Maha Shivaratri, Losar, Nepali New Year** | |
| What a season gives | **Look and feel only** | No rewards. |
| Countdown on the title screen | **No** | |

### Festival dates used (2027)
| Festival | Date | Source |
|---|---|---|
| Sonam Losar | 7 Feb | [Nepalical, 2083 holidays](https://nepalical.com/festivals) (one source) |
| Maha Shivaratri | 6 Mar (22 Falgun 2083) | [Digital Solution Nepal](https://digitalsolutionnepal.com/public-holidays-2083-remaining-list-nepal/) |
| Gyalpo Losar | 9 Mar | [Nepalical](https://nepalical.com/festivals) (one source) |
| Holi (Fagu Purnima, hills incl. Kathmandu) | 21 Mar | [Edusanjal, 2083 holidays](https://edusanjal.com/news/list-of-public-holidays-of-nepal/) |
| Nepali New Year 2084 | 14 Apr | [Hamro Patro 2084](https://www.hamropatro.com/nepali-public-holidays/2084), [Vedicmarga](https://vedicmarga.com/hindu-calendar/2027/04/14/) |
| Indra Jatra | about 14 Sep (provisional) | [Swotah Travel](https://www.swotahtravel.com/blogs/upcoming-festivals-in-nepal) |
| Dashain | 30 Sep – 10 Oct tika (provisional) | [Sangha One](https://sanghaone.com/articles/dashain-2027-dates-nepal-australia-usa) |
| Tihar | 27–31 Oct (provisional) | [The Everest Holiday](https://theeverestholiday.com/blog/dashain-and-tihar-2027-in-nepal-dates-closures-and-trekking) |

The 2028 dates need adding once the government publishes BS 2084's holiday list (about April 2027). Without dates, festivals fall back to appearing now and then.
