// Keeps a phone from being left on the splash screen when the app cannot start:
// the splash is lifted from here, not from app.js, and if the app is still empty
// after a few seconds this offers a reload and a way to drop a broken saved copy.
(function () {
  var slow = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : 1300;
  function lift() {
    var s = document.getElementById('splash'); if (!s) return;
    s.classList.add('off'); setTimeout(function () { if (s.parentNode) s.remove(); }, 500);
  }
  setTimeout(lift, slow);
  setTimeout(function () {
    var app = document.getElementById('app');
    if (app && app.innerHTML.trim()) return;
    lift();
    if (!app || app.innerHTML.trim()) return;
    app.innerHTML = '<div class="pad"><h1>مش بيفتح؟</h1>' +
      '<p class="small">التطبيق ما كملش التحميل. اضغط تحديث، ولو لسه واقف امسح النسخة المحفوظة.<br>Stuck? The app did not finish loading. Reload, or clear the saved copy if it stays stuck.</p>' +
      '<button class="btn sun" id="bootReload" type="button">تحديث · Reload</button>' +
      '<button class="btn quiet" id="bootClear" type="button">مسح البيانات · Clear saved data</button></div>';
    var r = document.getElementById('bootReload'), c = document.getElementById('bootClear');
    if (r) r.addEventListener('click', function () { location.reload(); });
    if (c) c.addEventListener('click', function () {
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('masar.') === 0) localStorage.removeItem(k); }); } catch (e) {}
      var go = function () { location.reload(); };
      try {
        if (!window.caches) return go();
        caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }).catch(function () {}).then(go);
      } catch (e) { go(); }
    });
  }, 8000);
})();
