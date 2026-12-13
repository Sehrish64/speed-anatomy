// Speed Anatomy PWA registration (13 Dec 2026 preview)
// Service worker sirf https/localhost par chalta hai — file:// par chup chaap skip.
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {
      // Registration fail ho to site waise hi chalti rahe — koi error user ko nahi.
    });
  });
})();
