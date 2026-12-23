// Praca offline. Po każdej zmianie plików podnieś numer w CACHE i ?v= w index.html.
var CACHE = "portal-slupsk-ustka-v6";
var PLIKI = ["./", "style.css?v=6", "config.js?v=6", "app.js?v=6", "manifest.webmanifest", "ikona.svg", "ikona-192.png", "kawa-qr.png", "app-smieci.svg", "app-wydarzenia.svg", "app-terminy.svg", "app-odjazdy.svg", "app-plaza.svg",
  "font-poppins-latin-500.woff2", "font-poppins-latin-700.woff2", "font-poppins-latin-ext-500.woff2", "font-poppins-latin-ext-700.woff2"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PLIKI); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
// Tylko pliki portalu. Dane z trzech aplikacji pobiera app.js i sam trzyma ich ostatnią kopię.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var k = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, k); }); } return r; })
    .catch(function () { return caches.match(e.request).then(function (m) { return m || (e.request.mode === "navigate" ? caches.match("./") : Response.error()); }); }));
});
