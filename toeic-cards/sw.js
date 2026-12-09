/* Retire the legacy TOEIC offline application and its republished v27 cache. */
'use strict';
var OLD_PATH = '/toeic-cards/';
var REPAIR_PATH = '/toeic-cache-reset/';
function isLegacyPage(value) {
  try {
    var url = new URL(value);
    return url.origin === self.location.origin &&
      (url.pathname === OLD_PATH.slice(0, -1) || url.pathname.indexOf(OLD_PATH) === 0);
  } catch (error) { return false; }
}
self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.filter(function (key) {
        return key.indexOf('toeic-cards-') === 0;
      }).map(function (key) { return caches.delete(key); }));
    } catch (error) { /* Still stop the old worker if cache storage is unavailable. */ }
    try { await self.clients.claim(); } catch (error) {}
    var windows = [];
    try { windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); }
    catch (error) {}
    try { await self.registration.unregister(); } catch (error) {}
    await Promise.all(windows.filter(function (client) {
      return isLegacyPage(client.url);
    }).map(function (client) {
      return client.navigate(new URL(REPAIR_PATH, self.location.origin).href).catch(function () {});
    }));
  })());
});
