# Kathmandu Dash: Momo Run

A 3D endless runner through the streets of Kathmandu, built with Three.js. Grab momos, dodge tempos and sacred cows, and outrun the temple monkeys from Thamel to the Swayambhu stairs.

## Play

Open `index.html` through any web server, or host the folder (see below). On a phone:

- **iPhone / iPad (Safari):** open the game's link, tap **Share**, then **Add to Home Screen**. It then launches full screen like an app and works offline.
- **Android (Chrome):** open the link and tap **Install** on the title screen (or use the browser menu → *Install app*).

Controls: arrow keys or A/D to change lanes, Up/W/Space to jump, Down/S to slide, P to pause. On phones, swipe.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole game (code, styles, procedural art and audio) |
| `vendor/three.min.js` | Three.js r128 (MIT licence), bundled so the game works offline |
| `manifest.webmanifest` | Makes the game installable (name, icons, full screen) |
| `sw.js` | Service worker: caches the game for offline play |
| `icons/` | App icons for home screens and browser tabs |

## Hosting

Any static host works, because there is no build step. Upload this whole folder as-is.

- **GitHub Pages:** push this repo to GitHub, then *Settings → Pages → Deploy from branch → main / root*.
- **Netlify Drop:** drag this folder onto https://app.netlify.com/drop.

The game must be served over **https** (all of the hosts above do this) for installing and offline play to work.

## Updating

After changing any file, bump `CACHE` in `sw.js` (for example `momo-run-v2`) so installed copies pick up the new version.
