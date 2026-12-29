/* Słupsk i Ustka w telefonie – logika portalu. Sekcję „Dziś” rysuje dzis.js.
   Treści (aplikacje, filmy, grafiki, nowości, porady) są w pliku dane-portalu.js. */
(function () {
  "use strict";
  var P = window.PORTAL || {};
  var $ = function (id) { return document.getElementById(id); };
  var DNI = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
  var DNI_K = ["nd", "pon", "wt", "śr", "czw", "pt", "sob"];
  var MIES = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  var MIES_K = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
  var APP_NAZWY = { salony: "Salony", wszystkie: "Portal" };
  var APP_IKONY = { salony: "app-terminy.svg", wszystkie: "ikona-192.png" };
  (P.aplikacje || []).forEach(function (a) { if (!APP_NAZWY[a.id]) APP_NAZWY[a.id] = a.nazwa; if (!APP_IKONY[a.id]) APP_IKONY[a.id] = a.ikona; });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dt(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diff(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function addDays(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return iso(d); }
  var TESTDZIS = new URLSearchParams(location.search).get("dzis");
  var TODAY = TESTDZIS && /^\d{4}-\d{2}-\d{2}$/.test(TESTDZIS) ? TESTDZIS : iso(new Date());
  function nowHM() { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function shortDate(s) { var d = dt(s); return DNI_K[d.getDay()] + ", " + d.getDate() + " " + MIES_K[d.getMonth()]; }
  function whenWord(s) {
    var n = diff(TODAY, s);
    if (n === 0) return "Dziś"; if (n === 1) return "Jutro"; if (n === 2) return "Pojutrze";
    if (n > 0 && n < 7) return DNI[dt(s).getDay()].replace(/^./, function (c) { return c.toUpperCase(); });
    return shortDate(s);
  }
  function src(f) { return f || ""; }

  function getJSON(url, timeout, headers) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, timeout || 8000) : null;
    return fetch(url, { cache: "no-cache", signal: ctl ? ctl.signal : undefined, headers: headers || {} }).then(function (r) {
      if (t) clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }
  function getWithFallback(url, zapas) {
    return getJSON(url).catch(function () { if (!zapas) throw new Error("brak"); return getJSON(zapas); });
  }
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2200);
  }
  function copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast("Skopiowano link"); }, function () { prompt("Skopiuj link:", text); });
    else prompt("Skopiuj link:", text);
  }
  function share(title, text, url) {
    if (navigator.share) navigator.share({ title: title, text: text, url: url }).catch(function () { });
    else copy(url);
  }

  /* ================= NAGŁÓWEK ================= */
  function hero() {
    $("heroApps").innerHTML = (P.aplikacje || []).filter(function (a) { return a.status !== "wkrotce"; }).map(function (a) {
      return '<a href="' + esc(!a.adres || a.wkrotce || a.status === "wkrotce" ? "#app-" + a.id : a.adres) + '"><img src="' + esc(a.ikona) + '" alt="" width="76" height="76">' + esc(a.nazwa) + "</a>";
    }).join("");
    var d = dt(TODAY);
    $("dzisData").textContent = DNI[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + ", " + d.getDate() + " " + MIES[d.getMonth()] + " " + d.getFullYear();
  }

  /* ================= APLIKACJE ================= */
  function qrSvg(url, cell) {
    try { var q = qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag(cell || 4, 2); } catch (e) { return ""; }
  }
  function apps() {
    $("apps").innerHTML = (P.aplikacje || []).map(function (a) {
      var soon = a.status === "wkrotce";
      return '<article class="app' + (soon ? " soon" : "") + '" id="app-' + esc(a.id) + '">' +
        '<div class="app-row">' + (soon ? '<span class="app-top">' : '<a class="app-top" href="' + esc(a.adres) + '">') + '<img src="' + esc(a.ikona) + '" alt="" loading="lazy"><span><b>' + esc(a.nazwa) + "</b><small>" + esc(a.haslo) + "</small></span>" + (soon ? "</span>" : "</a>") +
        '<button type="button" class="app-i" data-wiecej="' + esc(a.id) + '" aria-expanded="false" aria-label="Więcej: ' + esc(a.nazwa) + '"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg></button></div>' +
        '<div class="app-body" hidden><p>' + esc(a.opis) + "</p>" +
        (a.cechy && a.cechy.length ? '<ul class="tags">' + a.cechy.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
        (a.ekrany && a.ekrany.length ? '<div class="strip">' + a.ekrany.map(function (e) { return '<img src="' + esc(src(e)) + '" alt="' + esc(a.nazwa) + '" loading="lazy" data-zoom="' + esc(src(e)) + '">'; }).join("") + "</div>" : "") +
        (a.linki && a.linki.length ? '<div class="app-links">' + a.linki.map(function (l) { return '<a href="' + esc(l.u) + '">' + esc(l.t) + "</a>"; }).join("") + "</div>" : "") +
        '<div class="qrmini" hidden data-qr="' + esc(a.id) + '"></div>' +
        '<div class="app-btns">' + (soon ? "" : '<a class="btn" style="background:' + esc(a.kolor) + '" href="' + esc(a.adres) + '">Otwórz aplikację</a>') +
        (soon ? "" : '<button class="btn ghost" type="button" data-share="' + esc(a.id) + '">📤 Poleć</button><button class="btn ghost" type="button" data-qrbtn="' + esc(a.id) + '">QR</button>') +
        "</div></div></article>";
    }).join("");
    $("apps").onclick = function (ev) {
      var t = ev.target, id, a, w = t.closest("[data-wiecej]");
      if (w) { var ot = w.getAttribute("aria-expanded") !== "true"; w.setAttribute("aria-expanded", ot); w.closest(".app").querySelector(".app-body").hidden = !ot; return; }
      if ((id = t.getAttribute("data-share"))) { a = appById(id); share(a.nazwa, a.haslo, a.adres); }
      else if ((id = t.getAttribute("data-qrbtn"))) {
        a = appById(id); var box = document.querySelector('[data-qr="' + id + '"]');
        if (box.hidden) box.innerHTML = qrSvg(a.adres, 3) + '<div><b>' + esc(a.nazwa) + '</b><br><small class="mut">' + esc(a.adres.replace(/^https:\/\//, "").replace(/\/$/, "")) + "</small><br><small class=\"mut\">Pokaż komuś do zeskanowania.</small></div>";
        box.hidden = !box.hidden;
      } else if (t.getAttribute("data-zoom")) openImg(t.getAttribute("data-zoom"), t.alt);
    };
  }
  function appById(id) { return (P.aplikacje || []).filter(function (a) { return a.id === id; })[0]; }

  /* ================= SALONY ================= */
  function salony() {
    var S = P.salony; if (!S) { $("salony").hidden = true; return; }
    $("salZaloz").href = S.zaloz;
    $("salFilmImg").src = S.filmOkladka;
    $("salFilm").onclick = function () { openVideo(S.film, "Dla salonów i gabinetów", S.filmOkladka); };
    $("salZalety").innerHTML = (S.zalety || []).map(function (z) { return "<div><span>" + z[0] + "</span><b>" + esc(z[1]) + "</b><small>" + esc(z[2]) + "</small></div>"; }).join("");
    $("salPodstrony").innerHTML = (S.podstrony || []).map(function (p) {
      return '<a href="' + esc(p.u) + '"><img src="' + esc(p.foto) + '" alt="" loading="lazy"><div><b>' + esc(p.t) + " →</b><small>" + esc(p.o) + "</small></div></a>";
    }).join("");
    $("salEkrany").innerHTML = (S.ekrany || []).map(function (e) { return '<img src="' + esc(e) + '" alt="Ekran aplikacji" loading="lazy" data-zoom="' + esc(e) + '">'; }).join("");
    $("salEkrany").onclick = function (ev) { var z = ev.target.getAttribute("data-zoom"); if (z) openImg(z, "Ekran aplikacji"); };
  }

  /* ================= GALERIA ================= */
  var galF = "all", galAll = false, GAL_LIMIT = 6;
  function galeria() {
    var G = P.galeria || [];
    var ids = []; G.forEach(function (g) { if (ids.indexOf(g.app) < 0) ids.push(g.app); });
    var chips = [["all", "Wszystko"], ["film", "🎬 Filmy"], ["grafika", "🖼️ Grafiki"]].concat(ids.map(function (i) { return [i, APP_NAZWY[i] || i]; }));
    function draw() {
      $("galFiltr").innerHTML = chips.map(function (c) { return '<button type="button" class="chip' + (c[0] === galF ? " on" : "") + '" data-f="' + esc(c[0]) + '">' + esc(c[1]) + "</button>"; }).join("");
      var shown = 0, total = 0, grupa = "";
      $("gal").innerHTML = G.map(function (g, i) {
        if (galF !== "all" && g.typ !== galF && g.app !== galF) return "";
        total++; if (!galAll && shown >= GAL_LIMIT) return ""; shown++;
        var thumb = g.typ === "film"
          ? (g.okladka ? '<img src="' + esc(g.okladka) + '" alt="" loading="lazy">' : '<video src="' + esc(g.plik) + '#t=0.8" preload="metadata" muted playsinline></video>')
          : '<img src="' + esc(g.plik) + '" alt="" loading="lazy" style="object-fit:contain;background:#04293d;padding:32px 0 40px">';
        var nag = ""; if (galF === "all" && galAll && g.typ !== grupa) { grupa = g.typ; nag = '<h3 style="grid-column:1/-1;margin:10px 0 0;font-size:1.1rem">' + (g.typ === "film" ? "🎬 Filmy" : "🖼️ Grafiki do udostępnienia") + "</h3>"; }
        return nag + '<button type="button" class="gi' + (g.pion ? " pion" : "") + '" data-i="' + i + '">' + thumb +
          '<span class="ty">' + (g.typ === "film" ? "🎬 film" : "🖼️ " + esc(APP_NAZWY[g.app] || "")) + "</span>" +
          (g.typ === "film" ? '<span class="pl">▶</span>' : "") + '<span class="t">' + esc(g.t) + "</span></button>";
      }).join("");
      $("galMore").innerHTML = total > shown ? '<button class="btn ghost" type="button" id="galMoreBtn">Pokaż wszystkie (' + total + ")</button>" : "";
      if (total > shown) $("galMoreBtn").onclick = function () { galAll = true; draw(); };
    }
    $("galFiltr").onclick = function (ev) { var b = ev.target.closest("[data-f]"); if (b) { galF = b.getAttribute("data-f"); galAll = false; draw(); } };
    $("gal").onclick = function (ev) {
      var b = ev.target.closest("[data-i]"); if (!b) return;
      var g = G[+b.getAttribute("data-i")];
      if (g.typ === "film") openVideo(g.plik, g.t, g.okladka); else openImg(g.plik, g.t);
    };
    draw();
  }

  /* ================= OKNO PODGLĄDU ================= */
  function fileName(u) { return String(u).split("/").pop().split("?")[0]; }
  function mediaButtons(u, title) {
    return '<div class="mb"><a class="btn gold" href="' + esc(u) + '" download="' + esc(fileName(u)) + '">⬇️ Pobierz</a>' +
      '<button class="btn glass" type="button" id="mShare">📤 Udostępnij</button></div>';
  }
  function bindShareFile(u, title) {
    var b = $("mShare"); if (!b) return;
    b.onclick = function () {
      if (navigator.canShare) {
        fetch(u).then(function (r) { return r.blob(); }).then(function (bl) {
          var f = new File([bl], fileName(u), { type: bl.type });
          if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: title, text: title + " – " + P.adres });
          return share(title, title, P.adres);
        }).catch(function () { });
      } else share(title, title, P.adres);
    };
  }
  function openModal(html) { $("modalBody").innerHTML = html; $("modal").hidden = false; document.body.style.overflow = "hidden"; }
  function closeModal() { $("modal").hidden = true; $("modalBody").innerHTML = ""; document.body.style.overflow = ""; }
  function openImg(u, title) { openModal('<img src="' + esc(u) + '" alt="' + esc(title || "") + '"><h4>' + esc(title || "") + "</h4>" + mediaButtons(u, title)); bindShareFile(u, title || ""); }
  function openVideo(u, title, poster) {
    openModal('<video src="' + esc(u) + '"' + (poster ? ' poster="' + esc(poster) + '"' : "") + ' controls autoplay playsinline></video><h4>' + esc(title || "") + "</h4>" + mediaButtons(u, title));
    bindShareFile(u, title || "");
  }

  /* ================= NOWOŚCI ================= */
  function nowosci() {
    var prev = ls("portal_ostatnia"), L = P.nowosci || [];
    var granica = prev || addDays(TODAY, -7);
    $("news").innerHTML = L.map(function (n) {
      var d = dt(n.data), nowe = n.data > granica || (!prev && n.data >= granica);
      return '<li><img src="' + esc(APP_IKONY[n.app] || "ikona-192.png") + '" alt=""><div><time datetime="' + esc(n.data) + '">' + d.getDate() + " " + MIES[d.getMonth()] + " " + d.getFullYear() + "</time>" +
        "<b>" + esc(n.t) + (nowe ? '<span class="new">NOWE</span>' : "") + "</b><p>" + esc(n.o) + "</p></div></li>";
    }).map(function (x, i) { return i < 3 ? x : x.replace("<li>", "<li hidden>"); }).join("") + (L.length > 3 ? '<li class="nw"><button type="button" class="btn ghost" id="newsBtn">Starsze</button></li>' : "");
    if ($("newsBtn")) $("newsBtn").onclick = function () { $("news").querySelectorAll("li[hidden]").forEach(function (x) { x.hidden = false; }); this.parentNode.remove(); };
    ls("portal_ostatnia", TODAY);
  }

  /* ================= KAWA I POLEĆ ================= */
  function kawaPolec() {
    $("kawaBtn").href = P.kawaUrl; $("kawaQr").src = P.kawaQr;
    $("footMail").href = "mailto:" + P.kontakt; $("footMail").textContent = P.kontakt;
    var url = P.adres, txt = "Słupsk i Ustka w telefonie – odjazdy, wywóz śmieci, plaża, wydarzenia i wolne terminy. Za darmo: ";
    $("shWa").href = "https://wa.me/?text=" + encodeURIComponent(txt + url);
    $("shFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
    $("shSms").href = "sms:?&body=" + encodeURIComponent(txt + url);
    $("shNative").onclick = function () { share("Słupsk i Ustka w telefonie", txt, url); };
    $("shCopy").onclick = function () { copy(url); };
    $("qrPortal").innerHTML = qrSvg(url, 5);
  }

  /* ================= INSTALACJA, PASEK, SW ================= */
  function install() {
    var deferred = null, btn = $("btnInstall");
    var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone) return;
    window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; btn.hidden = false; });
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (ios) btn.hidden = false;
    btn.onclick = function () {
      if (deferred) { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; btn.hidden = true; }); }
      else openModal('<div class="card" style="max-width:360px"><h3>📲 Dodaj do ekranu</h3><p>Na iPhonie w Safari dotknij <b>Udostępnij</b> (kwadrat ze strzałką), potem <b>Do ekranu początkowego</b>.</p><p>Na Androidzie w Chrome: menu ⋮ → <b>Zainstaluj aplikację</b> lub <b>Dodaj do ekranu głównego</b>.</p></div>');
    };
  }
  function tabbar() {
    var links = [].slice.call(document.querySelectorAll(".tabbar a"));
    if (!window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id === "nowosci" ? "galeria" : e.target.id === "polec" ? "kawa" : e.target.id;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-s") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["dzis", "aplikacje", "salony", "galeria", "nowosci", "kawa", "polec"].forEach(function (id) { var el = $(id); if (el) io.observe(el); });
  }

  $("modalX").onclick = closeModal;
  $("modal").onclick = function (e) { if (e.target === this) closeModal(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("modal").hidden) closeModal(); });

  hero(); apps(); salony(); galeria(); nowosci(); kawaPolec(); install(); tabbar();

  if ("serviceWorker" in navigator && location.protocol === "https:" && /naszlastminute\.pl$/.test(location.hostname)) {
    navigator.serviceWorker.register("sw.js").catch(function () { });
  }
})();
