// Momo Run service worker: caches the game so it loads instantly and works offline.
// Bump CACHE when you change any game file so players get the new version.
const CACHE = 'momo-run-v4';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'vendor/three.min.js', 'js/boot.js', 'js/core/collide.js',
  'js/core/index.js', 'js/core/physics.js', 'js/core/powerups.js', 'js/core/rng.js', 'js/core/save.js',
  'js/core/score.js', 'js/core/spawn.js', 'js/game/01-base.js', 'js/game/02-scene.js',
  'js/game/03-textures.js', 'js/game/04-kit.js', 'js/game/05-sky.js', 'js/game/06-track.js',
  'js/game/07-runner.js', 'js/game/08-monkeys.js', 'js/game/09-obstacles.js', 'js/game/10-momos.js',
  'js/game/11-powerups.js', 'js/game/12-fx.js', 'js/game/13-lighting.js', 'js/game/14-audio.js',
  'js/game/15-ui.js', 'js/game/16-input.js', 'js/game/17-flow.js', 'js/game/18-loop.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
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
  // Network first for the page itself (so updates show up), cache first for everything else.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return res; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
