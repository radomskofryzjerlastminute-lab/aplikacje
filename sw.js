/* Praca offline. Po KAŻDEJ zmianie plików podbij numer CACHE (np. portal-v2). */
var CACHE = "portal-slupsk-ustka-v12";
var START = ["./", "index.html", "styl.css?v=5", "portal.js?v=5", "dzis.js?v=5", "minutek.js?v=6", "licznik.js", "minutek-stoi.webp", "minutek.webp", "dane-portalu.js?v=5", "qrcode.js", "ikona.svg", "ikona-192.png", "kawa-qr.png",
  "app-smieci.svg", "app-wydarzenia.svg", "app-terminy.svg", "app-odjazdy.svg", "app-plaza.svg", "ikona-talerzyk.png", "ikona-kilowatek.png", "ikona-terminy.png", "ikona-kocieoko.png", "font-poppins-latin-500.woff2", "font-poppins-latin-700.woff2", "font-poppins-latin-ext-500.woff2", "font-poppins-latin-ext-700.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(START); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
/* Najpierw sieć, bez internetu kopia z pamięci. Filmów nie zapisujemy (są duże). */
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: false }).then(function (m) { return m || caches.match("index.html"); }); }));
});
