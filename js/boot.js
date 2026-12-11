/* Kathmandu Dash boot loader.
 * 1. Registers the offline cache (service worker).
 * 2. Checks that Three.js loaded and the device can do WebGL, showing a friendly message if not.
 * 3. Loads the core logic (ES modules in js/core, also used by the tests) as window.KDCore.
 * 4. Loads the game scripts in js/game: downloaded in parallel, run in order. They share one global scope.
 */
(function () {
  'use strict';
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache unavailable */ });
  }
  var GAME = ['01-base', '02-scene', '03-textures', '04-kit', '05-sky', '06-track', '07-runner', '08-monkeys',
    '09-obstacles', '10-momos', '11-powerups', '12-fx', '13-lighting', '14-audio', '15-ui', '16-input', '17-flow', '17b-levels', '18-loop'];
  var bar = document.getElementById('loadBar');

  function fail(msg) {
    var e = document.getElementById('err'); e.style.display = 'block'; e.textContent = msg;
    var l = document.getElementById('loading'); if (l) l.style.display = 'none';
  }
  if (!window.THREE) { fail('Could not load Three.js. Check your internet connection and reload.'); return; }
  try {
    var c = document.createElement('canvas');
    if (!(c.getContext('webgl') || c.getContext('experimental-webgl'))) throw new Error('no webgl');
  } catch (e) {
    fail('This device or browser cannot run 3D graphics (WebGL). Try an up-to-date Safari, Chrome or Firefox.');
    return;
  }

  import('./core/index.js').then(function (core) {
    window.KDCore = core;
    var loaded = 0;
    GAME.forEach(function (name) {
      var s = document.createElement('script');
      s.src = 'js/game/' + name + '.js';
      s.async = false;                      // keep execution order
      s.onload = function () { loaded++; if (bar) bar.style.width = Math.round(5 + 30 * loaded / GAME.length) + '%'; };
      s.onerror = function () { fail('Could not load the game files. Check your connection and reload.'); };
      document.body.appendChild(s);
    });
  }).catch(function () { fail('Could not load the game files. Check your connection and reload.'); });
})();
