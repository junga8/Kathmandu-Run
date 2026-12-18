// Momo Run service worker: caches the game so it loads instantly and works offline.
// Updates arrive automatically (network first); bump CACHE when files are added or removed so old copies are cleared.
const CACHE = 'momo-run-v113';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'vendor/three.min.js', 'js/boot.js', 'js/core/collide.js', 'js/core/festivals.js',
  'js/core/index.js', 'js/core/physics.js', 'js/core/powerups.js', 'js/core/rng.js', 'js/core/save.js',
  'js/core/score.js', 'js/core/spawn.js', 'js/core/wardrobe.js', 'js/core/route.js', 'js/game/01-base.js', 'js/game/02-scene.js',
  'js/game/03-textures.js', 'js/game/04-kit.js', 'js/game/04b-models.js', 'js/game/05-sky.js', 'js/game/05b-houses.js', 'js/game/06-track.js', 'js/game/06b-shops.js', 'js/game/06c-landmarks.js', 'js/game/06d-street.js', 'js/game/06e-landmarks.js', 'js/game/06f-quarters.js', 'js/game/06g-home.js', 'js/game/06h-water.js', 'js/game/06i-rivers.js',
  'js/game/07-runner.js', 'js/game/08-monkeys.js', 'js/game/08a-moves.js', 'js/game/08b-street.js', 'js/game/09-obstacles.js', 'js/game/10-momos.js',
  'js/game/11-powerups.js', 'js/game/12-fx.js', 'js/game/13-lighting.js', 'js/game/14-audio.js',
  'js/game/15-ui.js', 'js/game/16-input.js', 'js/game/17-flow.js', 'js/game/17b-levels.js', 'js/game/17c-selfie.js', 'js/game/18-loop.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'icons/favicon-32.png',
  'assets/models/bus.kdm', 'assets/models/bus.jpg', 'assets/models/truck.kdm',
  'assets/models/temple.kdm', 'assets/models/wheel.kdm', 'assets/models/wheel.jpg', 'assets/models/momo.kdm',
  'assets/models/chiya.kdm', 'assets/models/cart.kdm', 'assets/models/bell.kdm', 'assets/models/raju.kdm', 'assets/models/rajulo.kdm', 'assets/models/topi.kdm', 'assets/models/topi.jpg',
  'assets/models/monkey.kdm', 'assets/models/shrine.kdm', 'assets/models/shrine.jpg',
  'assets/models/stupa.kdm', 'assets/models/stupa.jpg', 'assets/models/bhairav.kdm', 'assets/models/bhairav.jpg', 'assets/models/kastha.kdm',
  'assets/models/archbridge.kdm', 'assets/models/redbridge.kdm', 'assets/models/plankbridge.kdm', 'assets/models/pier.kdm', 'assets/models/villa.kdm', 'assets/models/steps.kdm', 'assets/models/column.kdm', 'assets/models/irondoor.kdm', 'assets/models/armydoor.kdm', 'assets/models/tcan.kdm', 'assets/models/pallet.kdm', 'assets/models/paverpile.kdm', 'assets/models/archbridge.jpg', 'assets/textures/water-river.jpg', 'assets/textures/water-pond.jpg',
  'assets/models/dog.kdm', 'assets/models/dhara.kdm', 'assets/models/stop3.kdm', 'assets/models/stop3.jpg', 'assets/models/cbus.kdm', 'assets/models/cbus.jpg', 'assets/models/dogjr.kdm', 'assets/models/dogbh.kdm', 'assets/models/dogbt.kdm', 'assets/models/dogmal.kdm', 'assets/models/hen.kdm', 'assets/models/hiace.kdm', 'assets/models/tanker.kdm',
  'assets/models/singha.kdm', 'assets/models/dzong.kdm', 'assets/models/shikhar.kdm', 'assets/models/horse.kdm', 'assets/models/masjid.kdm', 'assets/models/pinge.kdm', 'assets/models/gbuddha.kdm', 'assets/models/hiti.kdm', 'assets/models/pavilion.kdm', 'assets/models/lion.kdm', 'assets/models/chaitya2.kdm', 'assets/models/ganesh.kdm', 'assets/models/kothi.kdm', 'assets/models/cycle.kdm', 'assets/models/gaiya.kdm', 'assets/moves/gaiya.json', 'assets/models/bike.kdm', 'assets/models/fruit.kdm', 'assets/models/pigeon.kdm', 'assets/models/crow.kdm', 'assets/models/atr.kdm',
  'assets/models/scooter.kdm', 'assets/models/shield.kdm', 'assets/models/maruti.kdm', 'assets/models/rucksack.kdm', 'assets/models/bandana.kdm', 'assets/models/biralo_jacket.kdm', 'assets/models/shila.kdm', 'assets/models/guddu.kdm', 'assets/models/baloon.kdm', 'assets/models/mota.kdm', 'assets/models/bablue.kdm', 'assets/models/garden.kdm', 'assets/models/stonewall.kdm', 'assets/models/stonewall.jpg', 'assets/models/bank.kdm', 'assets/models/bank.jpg', 'assets/models/majid.kdm', 'assets/models/shades.kdm', 'assets/models/nandi.kdm', 'assets/models/bmask.kdm', 'assets/models/yetkha.kdm', 'assets/models/chorten.kdm', 'assets/models/labdog.kdm', 'assets/models/labdog.jpg', 'assets/models/people.kdm', 'assets/models/topip.kdm', 'assets/models/biralo.kdm', 'assets/models/discoball.kdm', 'assets/models/dancefloor.kdm',
  'assets/fonts/baloo2-latin.woff2', 'assets/fonts/baloo2-devanagari.woff2', 'assets/textures/houses.jpg', 'assets/textures/houses-lit.jpg', 'assets/textures/lungta-mantra.png', 'assets/textures/raniban-road.jpg', 'assets/textures/raniban-decals.png',
  'assets/places/asan.webp', 'assets/places/bandh.webp', 'assets/places/basantapur.webp', 'assets/places/boudha.webp', 'assets/places/dharahara.webp', 'assets/places/kalanki.webp', 'assets/places/pashupati.webp', 'assets/places/patan.webp', 'assets/places/putali.webp', 'assets/places/raniban.webp', 'assets/places/samakhusi.webp', 'assets/places/start.webp', 'assets/places/swayambhu.webp', 'assets/places/thamel.webp',
  'assets/faces/bablue.webp', 'assets/faces/baloon.webp', 'assets/faces/biralo.webp', 'assets/faces/guddu.webp', 'assets/faces/hero.webp', 'assets/faces/majid.webp', 'assets/faces/mota.webp', 'assets/faces/shila.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !fonts) return;
  // Fonts never change: serve them from the cache when we have them.
  if (fonts) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
    return;
  }
  // Scripts carry their release (?v=107). This release's own come from this cache, complete and matching; any other
  // release's come from the network, never from here. The core modules import each other without a number: the file
  // that asks for them (the referrer) has it. (On localhost there is no offline copy at all, see js/boot.js.)
  const ver = url.searchParams.get('v') || (url.pathname.includes('/js/core/') && req.referrer ? new URL(req.referrer).searchParams.get('v') : null);
  if (ver && ver !== CACHE.split('-v')[1]) return;
  if (ver) { e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req))); return; }
  // Everything else: network first, so an update arrives on the next visit. Offline, or if the network takes more than
  // 4 s, the cached copy is used instead. The page itself is never stored from here: it is cached only at install,
  // together with the scripts that belong to it.
  const nav = req.mode === 'navigate', key = nav ? 'index.html' : req;
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fallback = () => caches.match(key).then(hit => { if (hit && !done) { done = true; resolve(hit); } return hit; });
    const timer = setTimeout(fallback, 4000);
    fetch(req).then(res => {
      clearTimeout(timer);
      if (res.ok && !nav) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
      if (!done) { done = true; resolve(res); }
    }).catch(() => { clearTimeout(timer); fallback().then(hit => { if (!hit && !done) { done = true; resolve(Response.error()); } }); });
  }));
});
