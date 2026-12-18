/* Kathmandu Dash boot loader.
 * 1. Registers the offline cache (service worker).
 * 2. Checks that Three.js loaded and the device can do WebGL, showing a friendly message if not.
 * 3. Loads the core logic (ES modules in js/core, also used by the tests) as window.KDCore.
 * 4. Loads the game scripts in js/game: downloaded in parallel, run in order. They share one global scope.
 */
(function () {
  'use strict';
  // The offline cache downloads every file, so it is registered only once the game is running (js/game/18-loop.js):
  // on a slow connection it must not compete with the files the title screen needs.
  window.KD_REGISTER_SW = function () {
    if (!('serviceWorker' in navigator)) return;
    // On your own computer the game always shows the files as they are now: no offline copy, and any older one is cleared
    // (a browser that blocks the copy's own requests, as some in-app ones do, would otherwise show the old game for ever).
    // Saves are kept elsewhere (localStorage) and are not touched.
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
      navigator.serviceWorker.getRegistrations().then(function (l) { l.forEach(function (r) { r.unregister(); }); }).catch(function () {});
      if (window.caches) caches.keys().then(function (k) { k.forEach(function (n) { if (n.indexOf('momo-run-') === 0) caches.delete(n); }); }).catch(function () {});
      return;
    }
    if (location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache unavailable */ });
    }
  };
  var GAME = ['01-base', '02-scene', '03-textures', '04-kit', '04b-models', '05-sky', '05b-houses', '06-track', '06b-shops', '06c-landmarks', '06d-street', '06e-landmarks', '06f-quarters', '06g-home', '06h-water', '06i-rivers', '07-runner', '08-monkeys', '08a-moves', '08b-street',
    '09-obstacles', '10-momos', '11-powerups', '12-fx', '13-lighting', '14-audio', '15-ui', '16-input', '17-flow', '17b-levels', '17c-selfie', '18-loop'];
  // Every script carries the page's version (?v= on this file's tag in index.html, the same number as CACHE in sw.js),
  // so a phone that still holds an older release can never run old scripts in a new page, or the other way round.
  var V = (/\?v=\w+/.exec((document.currentScript || {}).src) || [''])[0];
  var bar = document.getElementById('loadBar');

  function fail(msg) {
    var e = document.getElementById('err'); e.style.display = 'block'; e.textContent = msg + ' Tap here to reload.';
    e.style.cursor = 'pointer'; e.onclick = function () { location.reload(); };
    var l = document.getElementById('loading'); if (l) l.style.display = 'none';
  }
  // a script error before the game is running would otherwise leave the loading screen up forever
  window.addEventListener('error', function () { if (!window.KD_RUNNING && document.getElementById('loading')) fail('Something went wrong while starting the game.'); });
  if (!window.THREE) { fail('Could not load Three.js. Check your internet connection and reload.'); return; }
  try {
    var c = document.createElement('canvas');
    if (!(c.getContext('webgl') || c.getContext('experimental-webgl'))) throw new Error('no webgl');
  } catch (e) {
    fail('This device or browser cannot run 3D graphics (WebGL). Try an up-to-date Safari, Chrome or Firefox.');
    return;
  }

  // Sketchfab models (CC-BY, see js/game/04b-models.js). Fetched alongside the core; a model that fails
  // or is slow (over 8 s) is skipped and the game uses its hand-built version instead.
  var MODEL_IDS = ['dhara', 'stop3', 'cbus', 'dogjr', 'dogbh', 'dogbt', 'dogmal', 'bus', 'truck', 'temple', 'wheel', 'momo', 'chiya', 'cart', 'bell', 'raju', 'rajulo', 'topi', 'beanie', 'beanie2', 'balaclava', 'snapback', 'vans', 'trail', 'whites', 'jewel', 'redheel', 'paddy', 'khukuri', 'selfie', 'monkey', 'shrine', 'stupa', 'bhairav', 'kastha', 'dog', 'hen', 'hiace', 'tanker', 'scooter', 'shield', 'maruti', 'labdog', 'people', 'topip', 'biralo', 'discoball', 'dancefloor', 'rucksack', 'bandana', 'shades', 'nandi', 'bmask', 'yetkha', 'chorten', 'biralo_jacket', 'shila', 'bank', 'majid', 'guddu', 'baloon', 'garden', 'stonewall',
    'singha', 'dzong', 'shikhar', 'horse', 'masjid', 'pinge', 'gbuddha', 'hiti', 'pavilion', 'lion', 'chaitya2', 'ganesh', 'kothi', 'cycle', 'gaiya', 'bike', 'fruit', 'pigeon', 'crow', 'atr',
    'archbridge', 'redbridge', 'plankbridge', 'pier', 'villa', 'steps', 'column', 'irondoor', 'armydoor', 'tcan', 'pallet', 'paverpile', 'mota', 'bablue'];
  var MODEL_TEX = { archbridge: 1, bank: 1, labdog: 1, cbus: 1, stop3: 1, bus: 1, wheel: 1, topi: 1, shrine: 1, stupa: 1, bhairav: 1,
    stonewall: 1 };   // a name instead of 1: a texture shared with other models
  window.KD_MODEL_DATA = {};
  // Extra runners kept only on this computer: local/runners.json (git-ignored, so never published). Read only when the
  // game is opened from localhost; the public site never asks for it. Used in js/game/07-runner.js. `runs` in it: captured runs whose licence keeps them here too.
  var LOCAL = window.KD_LOCAL = {};
  var localRunners = !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? Promise.resolve() :
    fetch('local/runners.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { window.KD_RUNS = j.runs; delete j.runs; for (var k in j) LOCAL[k] = j[k]; }).catch(function () {});
  var WEAR_PIC = { plaid: 1, leopard: 1, dragon: 1, winter: 1 };   // clothes with a fine pattern wear their own picture, one for every body (tools/garments.mjs)
  function loadModel(id) {
    var worn = /wear\/([a-z]+)-/.exec(id), tex = worn ? (WEAR_PIC[worn[1]] ? 'wear/' + worn[1] + '.jpg' : 0) : MODEL_TEX[id];
    var buf = fetch((id.indexOf('/') > 0 ? id : (LOCAL[id] ? 'local/' : 'assets/models/') + id) + '.kdm').then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
    var img = !tex ? Promise.resolve(null) : new Promise(function (ok, no) {
      var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = 'assets/models/' + (typeof tex === 'string' ? tex : id + '.jpg');
    });
    return Promise.all([buf, img]).then(function (r) { window.KD_MODEL_DATA[id] = { buf: r[0], img: r[1] }; }).catch(function () {});
  }
  var models = localRunners.then(function () {
    MODEL_IDS = MODEL_IDS.concat(Object.keys(LOCAL));
    // First wave: models the game reads while starting up (runners, chasing monkeys and dogs, the pet).
    // Everything else (temples, vehicles, animals) loads after the title is up: see loadLateModels() in 04b-models.js.
    var FIRST = ['topi', 'monkey', 'dog', 'labdog', 'people', 'topip'];
    try {   // a runner's model (the biggest files) is needed up front only by a player who runs as that runner
      var saved = JSON.parse(localStorage.getItem('kd_save_v3') || '{}');
      var RIG = { majid: 'majid', hero: 'raju', biralo: 'biralo', shila: 'shila', guddu: 'guddu', baloon: 'baloon', mota: 'mota', bablue: 'bablue' };   // runners built from a model (Guddu's has no skeleton: he rides)
      FIRST.push(RIG[saved.runner] || (LOCAL[saved.runner] ? saved.runner : 'majid'));   // new players (and removed runners) start as Majid
      if (saved.runner === 'biralo') FIRST.push('biralo_jacket');   // her leather jacket, so it doesn't pop on late
    } catch (e) { FIRST.push('majid'); }
    window.KD_LATE_IDS = MODEL_IDS.filter(function (id) { return FIRST.indexOf(id) < 0; });
    window.KD_LOAD_MODEL = loadModel;
    return Promise.race([
      Promise.all(FIRST.map(loadModel)),
      new Promise(function (ok) { setTimeout(ok, 8000); })
    ]);
  });

  Promise.all([import('./core/index.js' + V), models]).then(function (res) {
    var core = res[0];
    window.KDCore = core;
    for (var id in LOCAL) { core.WARDROBE[id] = { classic: { name: LOCAL[id].outfit, price: 0, look: { orig: true } } }; core.FITS[id] = LOCAL[id].fits || { wear: [] }; }
    var loaded = 0;
    GAME.forEach(function (name) {
      var s = document.createElement('script');
      s.src = 'js/game/' + name + '.js' + V;
      s.async = false;                      // keep execution order
      s.onload = function () { loaded++; if (bar) bar.style.width = Math.round(5 + 30 * loaded / GAME.length) + '%'; };
      s.onerror = function () { fail('Could not load the game files. Check your connection and reload.'); };
      document.body.appendChild(s);
    });
  }).catch(function () { fail('Could not load the game files. Check your connection and reload.'); });
})();
