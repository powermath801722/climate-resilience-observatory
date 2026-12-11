/* Lists saved public pages and the saved data release with its date. No private data is ever in Cache Storage. */
(async function () {
  var ul = document.getElementById('saved');
  try {
    var items = [];
    var names = await caches.keys();
    for (var i = 0; i < names.length; i++) {
      if (!/^shell-/.test(names[i])) continue;
      var reqs = await (await caches.open(names[i])).keys();
      reqs.forEach(function (r) {
        var p = new URL(r.url).pathname;
        if (/^\/(map|atlas|evidence|methods|about|data-sources|limitations|changelog)?$/.test(p) && p !== '/') items.push(p);
      });
    }
    var meta = await caches.open('meta');
    var s = await meta.match('/__meta/saved-release');
    var rel = '';
    if (s) {
      var v = (await s.json()).version;
      var m = await (await caches.open('release-' + v)).match('/data/releases/' + v + '/manifest.json');
      var built = m ? (await m.json()).build_date : null;
      if (built) rel = 'Saved data release ' + v + ', built ' + built + '. Newer data may exist.';
    }
    ul.textContent = '';
    items.forEach(function (p) { var li = document.createElement('li'); var a = document.createElement('a'); a.href = p; a.textContent = p; li.appendChild(a); ul.appendChild(li); });
    if (rel) { var li = document.createElement('li'); li.textContent = rel; ul.appendChild(li); }
    if (!ul.children.length) ul.innerHTML = '<li>No saved data on this device. Connect to download.</li>';
  } catch (e) { ul.innerHTML = '<li>No saved data on this device. Connect to download.</li>'; }
})();
