/* Portal Słupsk i Ustka: portal. Czyta publiczne pliki aplikacji i odsyła do nich. */
(function () {
  "use strict";
  var CFG = window.PORTAL, D = {}, miasto = pam("portal_miasto") || "";
  var FR = { zmieszane: ["Zmieszane", "#374151"], plastik: ["Metale i tworzywa", "#8a5a00"], papier: ["Papier", "#2563eb"], szklo: ["Szkło", "#15803d"], bio: ["Bio", "#92400e"], tekstylia: ["Tekstylia", "#0e7490"], gabaryty: ["Gabaryty", "#b91c1c"], choinki: ["Choinki", "#7e22ce"] };
  var ADR = { smieci: CFG.aplikacje[0].adres, wydarzenia: CFG.aplikacje[1].adres, terminy: CFG.aplikacje[2].adres, odjazdy: CFG.aplikacje[3].adres, plaza: CFG.aplikacje[4].adres };

  function $(i) { return document.getElementById(i); }
  function pam(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function norm(s) { return String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\bul\.?\s+/g, "").replace(/[.,\-]/g, " ").replace(/\s+/g, " ").trim(); }

  /* ---- daty, zawsze w czasie polskim ---- */
  function teraz() {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var q = new URLSearchParams(location.search).get("dzis");
    return { d: /^\d{4}-\d\d-\d\d$/.test(q || "") ? q : p.year + "-" + p.month + "-" + p.day, g: p.hour + ":" + p.minute };
  }
  function utc(s) { return new Date(s + "T12:00:00Z"); }
  function dluga(s) { return new Intl.DateTimeFormat("pl", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(utc(s)); }
  function kiedy(s) { var n = Math.round((utc(s) - utc(teraz().d)) / 864e5); return n === 0 ? "Dziś" : n === 1 ? "Jutro" : n === 2 ? "Pojutrze" : "Za " + n + " dni"; }
  function dzien(s) { var k = kiedy(s); return /^Za/.test(k) ? dluga(s) : k + ", " + dluga(s); }

  /* ---- wczytywanie: najpierw sieć, bez internetu ostatnia zapisana kopia ---- */
  function wczytaj(k, rysuj) {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 12000);
    fetch(CFG.dane[k], { cache: "no-cache", signal: stop.signal }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      D[k] = d; pam("portal_d_" + k, JSON.stringify(d)); rysuj("");
    }).catch(function () {
      if (!D[k]) try { D[k] = JSON.parse(pam("portal_d_" + k)); } catch (e) { }
      if (D[k]) rysuj('<p class="cicho">Brak połączenia. To ostatnie zapisane dane.</p>');
      else $(k).innerHTML = '<p>Nie udało się pobrać danych. Aplikację możesz otworzyć bezpośrednio.</p>' + btn(ADR[k], "Otwórz aplikację");
    }).then(function () { clearTimeout(t); });
  }
  function btn(u, t) { return '<a class="btn" target="_blank" rel="noopener" href="' + esc(u) + '">' + t + "</a>"; }

  /* ---- śmieci ---- */
  function gmina(id) { return D.smieci.gminy.filter(function (g) { return g.id === id; })[0]; }
  function linkSmieci(m) { return ADR.smieci + "?gmina=" + encodeURIComponent(m.gm) + (m.n ? "&ulica=" + encodeURIComponent(m.n) : ""); }
  function smieci(info) {
    var m = null, box = $("smieci"), d = D.smieci;
    try { m = JSON.parse(pam("portal_adres")); } catch (e) { }
    var g = m && gmina(m.gm), p = g && m.n && d.places.filter(function (x) { return x.gm === m.gm && x.n === m.n; })[0];
    if (!g || (m.n && !p) || (!m.n && !g.wkr)) { szukaj(info); return; }
    var h = "<p>" + esc(m.n ? m.n + " · " + g.n : g.n) + "</p>", dzis = teraz().d;
    if (g.wkr || p.brak) h += '<p class="uw">' + esc(g.wkr || "Harmonogramu na " + d.rok + " rok dla tego adresu jeszcze nie ma.") + " Terminy pokażą się tutaj, gdy zostaną ogłoszone.</p>";
    else {
      var dni = {}, numery = p.w && p.w.length;
      Object.keys(p.f).forEach(function (f) {
        p.f[f].forEach(function (v) { if (v[1].length) { numery = true; return; } (d.groups[v[0]] || []).forEach(function (x) { if (x >= dzis) { dni[x] = dni[x] || []; if (dni[x].indexOf(f) < 0) dni[x].push(f); } }); });
      });
      var l = Object.keys(dni).sort();
      if (l.length) {
        h += '<p class="duze">' + kiedy(l[0]) + "<small>" + dluga(l[0]) + ", wystaw do " + esc(g.godz) + '</small></p><ul class="frak">' + dni[l[0]].map(function (f) { var x = FR[f] || [f, "#374151"]; return '<li style="--k:' + x[1] + '">' + esc(x[0]) + "</li>"; }).join("") + "</ul>";
        if (l[1]) h += '<p class="cicho">Potem ' + dluga(l[1]) + ": " + dni[l[1]].map(function (f) { return esc((FR[f] || [f])[0].toLowerCase()); }).join(", ") + ".</p>";
      } else h += "<p>Nie ma kolejnych terminów w ogłoszonym harmonogramie.</p>";
      if (dzis < d.rok + "-01-01") h += '<p class="uw">Do 31 grudnia obowiązuje jeszcze poprzedni harmonogram. Tu są terminy od 1 stycznia ' + d.rok + ".</p>";
      if (numery) h += '<p class="uw">Część adresów ma tu osobny harmonogram (utrudniony dojazd). Sprawdź swój numer domu w aplikacji.</p>';
    }
    box.innerHTML = h + info + btn(linkSmieci(m), "Wszystkie terminy i przypomnienia") + '<button class="sam" type="button" id="zmien">Zmień adres</button>';
    $("zmien").onclick = function () { szukaj(info); $("adres").focus(); };
  }
  function szukaj(info) {
    var box = $("smieci"), d = D.smieci;
    box.innerHTML = '<div><label for="adres">Twoja ulica lub wieś</label><input id="adres" type="search" autocomplete="off" placeholder="Np. Kościuszki albo Ustka"><div class="podp" id="podp" hidden></div></div><p>Wpisz adres raz, a przy każdym wejściu zobaczysz najbliższy wywóz.</p>' + info + btn(ADR.smieci, "Otwórz „Kiedy wywóz?”");
    var wszystkie = d.gminy.filter(function (g) { return g.wkr; }).map(function (g) { return { gm: g.id, n: "", t: g.n, g: "cała gmina" }; })
      .concat(d.places.map(function (p) { return { gm: p.gm, n: p.n, t: p.n, g: gmina(p.gm).n }; }));
    $("adres").oninput = function () {
      var q = norm(this.value), w = $("podp"), traf = [];
      if (!q) { w.hidden = true; return; }
      wszystkie.forEach(function (x) { var k = norm(x.t), r = k.indexOf(q) === 0 ? 0 : (" " + k).indexOf(" " + q) >= 0 ? 1 : k.indexOf(q) > 0 ? 2 : 9; if (r < 9) traf.push([r, x]); });
      traf.sort(function (a, b) { return a[0] - b[0] || a[1].t.localeCompare(b[1].t, "pl"); });
      traf = traf.slice(0, 7);
      w.innerHTML = traf.length ? traf.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + esc(x[1].t) + "<span>" + esc(x[1].g) + "</span></button>"; }).join("") : "<p>Nie ma takiej ulicy ani wsi na liście. Dla ulic w Ustce wpisz „Ustka”.</p>";
      w.hidden = false;
      w.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var x = traf[+b.dataset.i][1]; pam("portal_adres", JSON.stringify({ gm: x.gm, n: x.n })); if (!pam("portal_adres")) { location.href = linkSmieci(x); return; } smieci(info); };
    };
  }

  /* ---- odjazdy Słupsk–Ustka (godziny w minutach; 1441 = 00:01 po północy) ---- */
  var kier = pam("portal_kier") === "us" ? "us" : "su";
  function odjazdy(info) {
    var t = teraz(), d = D.odjazdy, m = +t.g.slice(0, 2) * 60 + +t.g.slice(3), hm = function (x) { x %= 1440; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
    var kursy = function (n) { var k = utc(t.d); k.setUTCDate(k.getUTCDate() + n); var y = d.typy[d.dni[k.toISOString().slice(0, 10)]]; return (y ? y[kier] : []).map(function (x) { return [x[0] + n * 1440, x[1] === null ? null : x[1] + n * 1440, x[2]]; }); };
    var l = kursy(-1).concat(kursy(0), kursy(1)).filter(function (x) { return x[0] >= m; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 4);
    var h = '<div class="miasta" role="group" aria-label="Kierunek">' + [["su", "Do Ustki"], ["us", "Do Słupska"]].map(function (k) { return '<button type="button" data-k="' + k[0] + '" aria-pressed="' + (kier === k[0]) + '">' + k[1] + "</button>"; }).join("") + "</div>";
    d.uwagi.forEach(function (u) { if (t.d >= u.od && t.d <= u.do) h += '<p class="uw">' + esc(u.t) + "</p>"; });
    h += l.length ? '<div class="wyd">' + l.map(function (x) { var p = d.przew[x[2]], s = p[kier]; return '<a target="_blank" rel="noopener" href="' + ADR.odjazdy + "#ustka=" + kier + '"><b>' + hm(x[0]) + "</b><span><strong>" + (p.t === "pociag" ? "Pociąg " : "Autobus ") + esc(p.l + " " + p.n) + "</strong><span>" + (x[0] >= 1440 ? "w nocy lub jutro, " : "") + esc(s[0]) + (x[1] !== null ? ", na miejscu " + hm(x[1]) : "") + "</span></span></a>"; }).join("") + "</div>" : "<p>Nie mamy teraz rozkładu na ten dzień.</p>";
    $("odjazdy").innerHTML = h + '<p class="cicho">Godziny z rozkładu, nie na żywo.</p>' + info + '<button type="button" class="filmB" data-film="https://rozklad.naszlastminute.pl/film-odjazd">▶ Film: złap autobus</button>' + btn(ADR.odjazdy, "Sprawdź dojazd pod adres i wszystkie odjazdy");
    $("odjazdy").querySelector(".miasta").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; kier = b.dataset.k; pam("portal_kier", kier); odjazdy(info); $("odjazdy").querySelector('[data-k="' + kier + '"]').focus(); };
  }

  /* ---- plaża: tylko prognoza MET Norway (CC BY 4.0); danych IMGW portal nie pokazuje ---- */
  function plaza(info) {
    var t = Date.now() / 1000, H = D.plaza.prog.h, i = 0; while (i < H.length - 1 && H[i + 1][0] <= t) i++;
    var x = H[i], l = function (v) { return v.toFixed(1).replace(".", ","); }, st = Math.round(x[1]) || 0;
    if (t - D.plaza.pobrano > 43200) { $("plaza").innerHTML = "<p>Nie mamy teraz świeżej prognozy.</p>" + btn(ADR.plaza, "Otwórz aplikację"); return; }
    $("plaza").innerHTML = '<p class="duze">' + st + '°C<small>Ustka, prognoza na teraz</small></p><ul class="morze"><li><b>' + Math.round(x[3] * 3.6) + " km/h</b>wiatr</li><li><b>" + (x[10] === null ? "–" : l(x[10]) + " m") + "</b>fale</li><li><b>" + (x[11] === null ? "–" : Math.round(x[11]) + "°C") + '</b>woda</li></ul><p class="cicho">Ostrzeżenia są w aplikacji.</p>' + info + '<button type="button" class="filmB" data-film="https://plaza.naszlastminute.pl/film-spacer">▶ Film: chodź na spacer</button>' + btn(ADR.plaza, "Ostrzeżenia i prognoza na tydzień");
  }

  /* ---- wydarzenia ---- */
  function wydarzenia(info) {
    var t = teraz(), all = D.wydarzenia.events.filter(function (e) { return !miasto || e.city === miasto; });
    var l = all.filter(function (e) { return e.date && (e.date > t.d || (e.date === t.d && (!e.time || e.time >= t.g))); })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.time || "99").localeCompare(b.time || "99"); });
    var trwa = all.filter(function (e) { return e.endDate && e.endDate >= t.d && (!e.date || e.date < t.d); }).length;
    var h = '<div class="miasta" role="group" aria-label="Miasto">' + [["", "Oba"], ["slupsk", "Słupsk"], ["ustka", "Ustka"]].map(function (m) { return '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (miasto === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div>";
    var pusto = !l.length || l[0].date !== t.d;
    if (pusto && trwa) h += '<p><a target="_blank" rel="noopener" href="' + ADR.wydarzenia + '#odkrywaj"><b>Dziś trwają wystawy i cykle: ' + trwa + "</b></a></p>";
    if (!l.length) h += "<p>Nie ma teraz nadchodzących wydarzeń na liście.</p>";
    else if (pusto) h += trwa ? "<p>Najbliższe wydarzenia:</p>" : "<p>Na dziś nie ma już nic na liście. Najbliższe:</p>";
    var dn = "";
    h += '<div class="wyd">' + l.slice(0, 4).map(function (e) {
      var n = e.date !== dn ? "<h3" + (dn ? ' style="margin-top:12px"' : "") + ">" + dzien(e.date) + "</h3>" : ""; dn = e.date;
      return n + '<a target="_blank" rel="noopener" href="' + ADR.wydarzenia + "#e=" + encodeURIComponent(e.id) + '"><b>' + esc(e.time || "–") + "</b><span><strong>" + esc(e.title) + "</strong><span>" + esc(e.place) + ", " + (e.city === "ustka" ? "Ustka" : "Słupsk") + "</span></span></a>";
    }).join("") + "</div>";
    if (trwa && !pusto) h += '<p class="cicho">Trwające wystawy i cykle: ' + trwa + ".</p>";
    $("wydarzenia").innerHTML = h + info + btn(ADR.wydarzenia, "Wszystkie wydarzenia");
    $("wydarzenia").querySelector(".miasta").onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; miasto = b.dataset.m; pam("portal_miasto", miasto); wydarzenia(info);
      $("wydarzenia").querySelector('[data-m="' + miasto + '"]').focus();
    };
  }

  /* ---- wolne terminy ---- */
  function terminy(info) {
    var t = teraz(), d = D.terminy, sal = {}, dn = "";
    d.salons.forEach(function (s) { sal[s.slug] = s; });
    var l = d.slots.filter(function (s) { return sal[s.salon] && (s.date > t.d || (s.date === t.d && s.start >= t.g)); }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    var h = l.length ? '<div class="wyd">' + l.slice(0, 4).map(function (s) {
      var n = s.date !== dn ? "<h3>" + dzien(s.date) + "</h3>" : ""; dn = s.date;
      var c = s.promo_price_pln != null ? s.promo_price_pln : s.price_pln;
      return n + '<a target="_blank" rel="noopener" href="' + (/^https:\/\//.test(s.app_url) ? esc(s.app_url) : ADR.terminy) + '"><b>' + esc(s.start) + "</b><span><strong>" + esc(s.service || "Wolne godziny do " + s.end) + "</strong><span>" + esc(sal[s.salon].name) + (c != null && s.price_mode === "exact" ? ", " + esc(c) + " zł" : "") + "</span></span></a>";
    }).join("") + "</div>"
      : '<p class="duze">Teraz brak<small>Nie ma wolnych terminów na najbliższe 14 dni.</small></p><p>' + (d.salons.length ? "W aplikacji możesz włączyć powiadomienie o nowych terminach." : "Salony i gabinety dopiero dołączają. W aplikacji możesz włączyć powiadomienie o nowych terminach.") + "</p>";
    $("terminy").innerHTML = h + info + btn(ADR.terminy + "#wszystkie", "Otwórz wolne terminy") + '<a class="sam" target="_blank" rel="noopener" href="' + ADR.terminy + '#add">Prowadzę salon lub gabinet</a>';
  }

  /* ---- start ---- */
  function start() {
    $("data").textContent = dluga(teraz().d);
    // nie przerysowujemy śmieci, gdy ktoś właśnie wpisuje adres
    wczytaj("smieci", function (i) { if (!($("adres") && $("adres").value)) smieci(i); });
    wczytaj("odjazdy", odjazdy); wczytaj("plaza", plaza); wczytaj("wydarzenia", wydarzenia); wczytaj("terminy", terminy);
  }
  $("lista").innerHTML = CFG.aplikacje.map(function (a) { return '<li><a target="_blank" rel="noopener" href="' + esc(a.adres) + '"><img src="' + esc(a.ikona) + '" alt="" width="56" height="56"><span><b>' + esc(a.nazwa) + "</b><small>" + esc(a.opis) + "</small><small>" + esc(a.adres.replace(/^https:\/\/|\/$/g, "")) + "</small></span></a></li>"; }).join("");
  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("instal").hidden = true;
  start();
  var ost = Date.now();
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && Date.now() - ost > 6e5) { ost = Date.now(); start(); } });
  setInterval(function () { if (D.odjazdy && document.visibilityState === "visible" && !$("odjazdy").contains(document.activeElement)) odjazdy(""); }, 60000);
  if ("serviceWorker" in navigator && !window.PORTAL.podglad) navigator.serviceWorker.register("sw.js").catch(function () { });
})();

/* ---- film o spacerach: wczytuje się dopiero po naciśnięciu przycisku ---- */
(function () {
  var d = document.getElementById("film"), v = d.querySelector("video");
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-film]");
    if (b) { var f = b.dataset.film; if (v.getAttribute("src") !== f + ".mp4") { v.poster = f + ".jpg"; v.src = f + ".mp4"; } if (d.showModal) d.showModal(); else d.setAttribute("open", ""); var p = v.play(); if (p) p.catch(function () { }); }
    else if (e.target === d || e.target.id === "filmX") { if (d.close) d.close(); else { d.removeAttribute("open"); v.pause(); } }
  });
  d.addEventListener("close", function () { v.pause(); });
})();
