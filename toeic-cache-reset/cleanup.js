/* Same-origin recovery page, deliberately outside /toeic-cards/ scope. */
(function () {
  'use strict';
  var oldScope = new URL('/toeic-cards/', location.origin).href;
  var status = document.getElementById('cleanupStatus');
  var backup = document.getElementById('backupButton');
  var backupStatus = document.getElementById('backupStatus');
  var localProgress = null;
  try { localProgress = localStorage.getItem('toeic-cards-v1'); } catch (error) {}
  if (localProgress) {
    backup.hidden = false;
    backup.addEventListener('click', function () {
      var blob = new Blob([localProgress], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'toeic-cards-local-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      backupStatus.textContent = '已產生本機備份。這份檔案只下載到你的裝置，不會傳送到其他網站。';
    });
  }
  (async function () {
    var ok = true;
    if ('serviceWorker' in navigator) {
      try {
        var registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.filter(function (registration) {
          return registration.scope === oldScope;
        }).map(function (registration) { return registration.unregister(); }));
      } catch (error) { ok = false; }
    }
    if ('caches' in window) {
      try {
        var names = await caches.keys();
        await Promise.all(names.filter(function (name) {
          return name.indexOf('toeic-cards-') === 0;
        }).map(function (name) { return caches.delete(name); }));
      } catch (error) { ok = false; }
    }
    status.textContent = ok ? '這台瀏覽器的舊版離線檔案已清理，學習紀錄已保留。請改用新網址。'
      : '瀏覽器未允許完整清理。請關閉舊版分頁後重開本頁；仍無法清理時，請在瀏覽器設定中清除舊站的快取。';
  })();
})();
