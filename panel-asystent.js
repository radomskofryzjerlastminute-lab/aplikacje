/* Minutek w panelu administratora. Bez AI: rozpoznaje słowa w telefonie, pytania nigdzie nie są wysyłane ani zapisywane.
   Niczego sam nie zatwierdza i nie zmienia, tylko wyjaśnia i prowadzi do właściwego miejsca. Dane bierze z window.PANEL (app.js). */
(function () {
"use strict";
var P = window.PANEL, $ = function (i) { return document.getElementById(i); };
function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
function odm(n, a, b, c) { var d = n % 10, s = n % 100; return n + " " + (n === 1 ? a : d > 1 && d < 5 && (s < 12 || s > 14) ? b : c); }
var EK = { spr: "Zgłoszenia", zad: "Zadania", sta: "Statystyki", kon: "Konta" };
/* odpowiedź: { t: akapity, l: kroki, i: [zakładka, napis] } */
function o(t, l, i) { return { t: [].concat(t), l: l || null, i: i ? [].concat(i) : null }; }

/* ---- co zrobić teraz: z aktualnych danych ---- */
function plan() {
  var s = P.stan(), w = [];
  if (!s.gotowe) return o("Jeszcze wczytuję dane. Zapytaj za chwilę.");
  if (s.brakKont.length) w.push(["Zaloguj się"+ " kontem administratora" + ".", "kon"]);
  if (s.bledy.length) w.push(["Coś się nie wczytało (" + s.bledy[0].split(":")[0] + "). Dotknij strzałki u góry, żeby odświeżyć.", null]);
  if (s.zgl.length) w.push(["Sprawdź " + odm(s.zgl.length, "zgłoszenie", "zgłoszenia", "zgłoszeń") + ". Najpierw zadzwoń, potem zatwierdź.", "spr"]);
  s.pilne.forEach(function (x) { w.push([x.a + ": " + x.t.charAt(0).toLowerCase() + x.t.slice(1) + ".", "zad"]); });
  if (s.wej && !s.nieLicz) w.push(["Wyłącz liczenie tego urządzenia, żeby nie zawyżać statystyk.", "sta"]);
  if (s.adminS && s.plik && !s.plik.blad && !s.plik.czas) w.push(["Wgraj plik dla Claude. Bez niego nowy czat nie będzie znał aplikacji.", "zad"]);
  if (!w.length) return o("Nic pilnego. Wszystko jest sprawdzone.");
  var z = w.slice(0, 4), cel = z.filter(function (x) { return x[1]; })[0];
  return o(w.length === 1 ? "Jest jedna rzecz do zrobienia:" : "Zacznij od góry:", z.map(function (x) { return x[0]; }), cel ? cel[1] : null);
}
function skrot() {
  var s = P.stan(); if (!s.gotowe) return "Sprawdzam, co jest do zrobienia…"; if (s.brakKont.length) return "Zaloguj się, a powiem Ci, co jest do zrobienia.";
  var a = []; if (s.zgl.length) a.push(odm(s.zgl.length, "zgłoszenie", "zgłoszenia", "zgłoszeń")); if (s.pilne.length) a.push(odm(s.pilne.length, "pilne zadanie", "pilne zadania", "pilnych zadań"));
  return a.length ? "Do zrobienia: " + a.join(" i ") + ". Pokazać?" : s.sprawdzam ? "Sprawdzam aplikacje…" : "Nic pilnego. W czym pomóc?";
}
function zgloszenia() {
  var z = P.stan().zgl, g = {}; if (P.stan().brakKont.length) return o("Najpierw się zaloguj, wtedy zobaczę zgłoszenia.", null, "kon"); if (!z.length) return o("Teraz nic nie czeka.");
  z.forEach(function (x) { (g[x.z] = g[x.z] || []).push(x.h); });
  return o((z.length === 1 ? "Czeka " : z.length % 10 > 1 && z.length % 10 < 5 && (z.length < 12 || z.length > 14) ? "Czekają " : "Czeka ") + odm(z.length, "zgłoszenie", "zgłoszenia", "zgłoszeń") + ":", Object.keys(g).map(function (k) { return k + ": " + g[k].slice(0, 5).join(", ") + (g[k].length > 5 ? " i inne" : ""); }), "spr");
}
function pilne() { var s = P.stan(); if (s.sprawdzam) return o("Właśnie sprawdzam aplikacje. Zapytaj za chwilę."); return s.pilne.length ? o("Pilne:", s.pilne.map(function (x) { return x.a + ": " + x.t.charAt(0).toLowerCase() + x.t.slice(1) + "."; }), "zad") : o("Nie ma nic pilnego." + (s.pozniej ? " Na później " + (s.pozniej === 1 ? "jest " : "są ") + odm(s.pozniej, "zadanie", "zadania", "zadań") + "." : ""), null, "zad"); }

/* ---- aplikacje: nazwy w pytaniach ---- */
var AP = [["portal", "portal"], ["salony", "salon"], ["kocieoko", "kocie|kociego|kocim|lup"], ["kilowatek", "kilowat"], ["talerzyk", "talerz"], ["terminy", "pamietnik"], ["smieci", "smiec|wywoz"], ["rozklad", "odjazd|rozklad|autobus|pociag"], ["plaza", "plaz|pogod|morz"], ["wydarzenia", "wydarzen"]];
function apka(q) { var i, w = AP.filter(function (a) { return new RegExp("\\b(" + a[1] + ")").test(q); }); return w.length ? w[0][0] : null; }
function ileSal() {
  var s = P.stan(); if (!s.sal) return o("Liczbę salonów widać po zalogowaniu.", null, "kon"); var n = s.sal.filter(Boolean).length;
  return o("Zatwierdzone salony: " + n + ". Czekają: " + (s.sal.length - n) + "." + (s.ter ? " Wolne terminy teraz: " + s.ter.n + "." : ""), null, "sta");
}
function wejscia(q) {
  var s = P.stan(), a = apka(q), w = s.wej; if (!w) return o("Liczbę wejść widać po zalogowaniu.", null, "kon");
  function l(v) { return "Dziś " + v[0] + ", wczoraj " + v[1] + ", w 7 dni " + v[2] + ", w 30 dni " + v[3] + "."; }
  if (a) return o([P.nazwa(a) + ". " + l((w.apki || {})[a] || [0, 0, 0, 0]), "Każdy telefon liczy się raz dziennie."], null, "sta");
  var r = [0, 0, 0, 0]; Object.keys(w.apki || {}).forEach(function (k) { w.apki[k].forEach(function (x, i) { r[i] += x; }); });
  return o(["Wszystkie aplikacje razem. " + l(r), "Każdy telefon liczy się raz dziennie w każdej aplikacji."], null, "sta");
}
function dane(k, n, kiedy) { return function () { var s = P.stan().stany[k]; return o([n + (s ? ": " + s.charAt(0).toLowerCase() + s.slice(1) + "." : "."), kiedy], ["Wejdź w „Zadania” i rozwiń „Stałe polecenia”.", "Przy „" + n + "” dotknij „Skopiuj polecenie”.", "Wklej je w rozmowie z Claude."], "zad"); }; }
function wersje(q) { var s = P.stan(), a = apka(q); if (a && s.wer[a]) return o(P.nazwa(a) + " ma wersję " + s.wer[a] + "."); return o("Panel ma wersję " + s.wersja + ". Wersje pozostałych aplikacji są w „Zadaniach”, na dole.", null, "zad"); }
function plikO() { var p = P.stan().plik; return o([p && p.czas ? "W panelu jest plik z " + new Date(p.czas).toLocaleString("pl-PL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + "." : "Pliku jeszcze nie widzę.", "Jest w nim opis wszystkich aplikacji i Twoje zasady. Pobiera się sam, gdy dotkniesz „Aktualizuj dane aplikacji”. Po większych zmianach Claude da Ci nowy."], null, "zad"); }
function zalezy(q) {
  var u = [["github", 2], ["supabase|baz", 0], ["gemini|google", 1], ["ovh|domen", 3], ["cloudflare|robot", 4], ["openstreet|map", 5]].filter(function (x) { return new RegExp("\\b(" + x[0] + ")").test(q); })[0];
  if (u) { var z = P.zalezy[u[1]]; return o([z[0] + ". Korzystają: " + z[1] + ".", z[2]], null, "kon"); }
  return o("Najważniejsze są cztery rzeczy:", ["GitHub: pliki wszystkich aplikacji.", "OVH: domena. Opłacaj ją co rok.", "Supabase: logowanie, terminy i ogłoszenia.", "Google Gemini: AI w Salonach."], "kon");
}

/* ---- tematy: k = grupy słów (w grupie wszystkie muszą pasować; | = albo) ---- */
var T = [
  { id: "plan", w: 1, k: ["co|zrobic", "co|teraz", "co|robic", "zaczac", "podpowiedz", "do|zrobienia", "co|do|zrobienia", "co|dzis", "co|nowego", "co|dalej", "plan"], f: plan },
  { id: "zgl", k: ["ile|zgloszen", "jakie|zgloszen", "kto|czeka", "co|czeka", "zgloszenia", "nowe|zgloszen", "czeka|zatwierdz", "sprawy|czeka"], f: zgloszenia },
  { id: "pilne", k: ["pilne", "jakie|zadania", "zadania", "nieaktualne", "co|zaktualizowac", "przeterminowane"], f: pilne },
  { id: "zatw", k: ["jak|zatwierdzic", "zatwierdzic", "jak|sprawdzic|zgloszen", "zaakceptowac"], a: o("W „Zgłoszeniach”:", ["Dotknij „Zadzwoń” i upewnij się, że to właściwa osoba.", "Dotknij „Zatwierdź”.", "Dotknij jeszcze raz, żeby potwierdzić. Wpis od razu widzą klienci."], "spr") },
  { id: "salonZ", k: ["zatwierdzic|salon", "nowy|salon"], a: o(["Zadzwoń do salonu i zapytaj, czy sam założył konto. Potem dotknij „Zatwierdź” dwa razy.", "Gdy salon nie podał numeru, nie da się go zatwierdzić w panelu."], null, "spr") },
  { id: "odrz", k: ["odrzucic", "odrzuc", "co|odrzuce", "usunac|salon", "usunac|zgloszen", "usunac|wpis"], a: o(["Dotknij „Odrzuć i usuń”, a potem jeszcze raz, żeby potwierdzić.", "Uwaga: to kasuje profil salonu i tego nie cofniesz."], null, "spr") },
  { id: "cofn", w: 4, k: ["cofnac", "pomylk", "pomylil", "przywrocic", "omylkowo"], a: o("Zatwierdzonego salonu nie cofniesz tutaj. Zrobisz to w panelu Salonów: „Zatwierdzone”, potem „Wstrzymaj”. Usuniętego salonu nie da się przywrócić.", null, "kon") },
  { id: "naduz", k: ["naduzyc", "wstrzymac", "zglosil|salon", "nieprawdziwy|salon", "skarga"], a: o("Ktoś zgłosił, że salon może być nieprawdziwy.", ["Zadzwoń do salonu.", "Gdy wszystko się zgadza: „Salon jest w porządku”.", "Gdy nie: „Wstrzymaj salon”. Klienci przestaną go widzieć, a dane zostaną."], "spr") },
  { id: "polec", k: ["poleca|salon", "klient|poleca", "polecenie|salon", "polecony"], a: o(["Klient podał salon, którego brakuje w aplikacji.", "Zadzwoń tam i zaproponuj darmowe konto. Potem dotknij „Załatwione, usuń z listy”."], null, "spr") },
  { id: "wiad", k: ["wiadomosc", "komunikat", "odpisac", "napisac|salon", "napisac|klient"], a: o("Wiadomości i komunikaty są w panelu Salonów. Otworzysz go w „Kontach”, przyciskiem „Salony”.", null, "kon") },
  { id: "powiad", w: 4, k: ["powiadomien", "zawiadom", "skad|bede|wiedzial"], a: o(["Ten panel nie wysyła jeszcze powiadomień. Liczbę spraw zobaczysz na dole po otwarciu.", "Powiadomienia o nowych wpisach możesz włączyć w panelu Salonów."], null, "kon") },

  { id: "ileS", w: 3, k: ["ile|salon", "ile|terminow"], f: ileSal },
  { id: "nielicz", w: 4, k: ["nie|liczyc", "mojego|telefon", "nie|licz", "moj|telefon", "wylaczyc|liczenie", "moje|wejscia", "to|urzadzenie"], f: function () { return o(P.stan().nieLicz ? "To urządzenie nie jest liczone. Ustaw to też w innych przeglądarkach i na komputerze." : "To urządzenie jest teraz liczone. Żeby je wyłączyć:", P.stan().nieLicz ? null : ["Wejdź w „Statystyki”.", "Dotknij „Nie licz tego urządzenia”.", "Zrób to w każdej przeglądarce, której używasz."], "sta"); } },
  { id: "wej", w: 5, k: ["najpopularn", "najczesciej", "ile|osob", "ile|telefonow", "kto|korzysta", "ile|wejsc", "ile|odwiedz", "odwiedzin", "ile|uzytkownik", "ktos|korzysta", "ile|ludzi", "ktora|popularn"], f: wejscia },

  { id: "zal", w: 2, k: ["zalezy", "zaleznos", "przestanie|dzialac", "co|padnie", "nie|dziala|github", "supabase", "github", "cloudflare", "co|jesli|nie|dziala", "awaria|bazy"], f: zalezy },
  { id: "domena", k: ["domen", "ovh"], a: o("Domenę naszlastminute.pl opłacasz co rok w OVH. Bez niej przestaną działać wszystkie adresy. W OVH widać automatyczne odnowienie w grudniu 2027.", null, "kon") },

  { id: "akt", k: ["skopiowac|plik", "skopiowac|polecen|plik", "jak|wkleic", "jak|skopiowac|polecen", "aktualizuj", "zaktualizowac|dane", "jak|zaktualizowac", "odswiezyc|dane", "przycisk|aktualizuj", "jak|aktualizowac"], a: o("Nowe dane znajduje i wgrywa Claude, a panel wszystko przygotowuje:", ["W „Zadaniach” dotknij „Aktualizuj dane aplikacji”. Plik się pobierze, a polecenie skopiuje.", "Dotknij „Otwórz Claude” i zacznij nowy czat.", "Przytrzymaj palec w polu wiadomości i wybierz „Wklej”.", "Dotknij „+” i wskaż plik w Pobranych. Potem wyślij.", "Claude pokaże zmiany i zapyta, czy wgrać."], "zad") },
  { id: "polecen", w: 1, k: ["wkleic|polecen", "gdzie|polecen", "polecen", "stale|polecen", "skopiuj", "skopiowac", "wkleic"], a: o("Polecenie to gotowy tekst dla Claude. „Aktualizuj dane aplikacji” kopiuje jedno, ze wszystkim. W „Stałych poleceniach” skopiujesz tylko jedną rzecz, na przykład śmieci.", null, "zad") },
  { id: "czat", k: ["dolaczyc|plik", "nowy|czat", "nowego|czatu", "zaczac|czat", "usune|czat", "nowa|rozmow", "claude"], a: o("Nowy czat przygotuje jeden przycisk:", ["W „Zadaniach” dotknij „Aktualizuj dane aplikacji”.", "Dotknij „Otwórz Claude”, dołącz plik z Pobranych i wklej polecenie.", "Zostaw włączony komputer z Chrome, żeby Claude mógł wgrywać zmiany."], "zad") },
  { id: "plik", k: ["plik", "pobierz|plik", "wgraj|plik", "aktualny|plik", "plik|claude", "zip"], f: plikO },
  { id: "plikJak", w: 1, k: ["jak|wgrac|plik", "gdzie|plik", "wgrac|plik|telefon"], a: o("Plik od Claude wgrasz tak:", ["W rozmowie dotknij pliku i zapisz go na Dysku Google.", "Tutaj w „Zadaniach” rozwiń „Plik dla Claude” i dotknij „Zamień na nowszy”.", "Dotknij trzech kresek, wybierz „Dysk” i plik. Data pod spodem powinna się zmienić."], "zad") },
  { id: "kopia", k: ["kopia", "kopie", "zapasow", "komplet", "backup"], a: o("Kod wszystkich aplikacji jest na GitHubie. Dużą kopię, „Aplikacje-Slupsk-Ustka-komplet.zip”, przygotuje Claude: w „Stałych poleceniach” jest do tego ostatnia pozycja. Zapisz ją na komputerze.", null, "zad") },
  { id: "zrobione", w: 1, k: ["zrobione", "przycisk|zrobione", "zadanie|zniknie", "usunac|zadanie", "skreslic"], a: o("Dotknij „Zrobione” dwa razy, a zadanie zniknie z tego urządzenia. Zadania wykryte przez panel, na przykład śmieci, znikną same po wgraniu nowych danych.", null, "zad") },
  { id: "smieci", w: 5, k: ["smieci", "wywoz", "harmonogram", "terminy|smieci"], f: dane("smieci", "Terminy wywozu śmieci", "Odświeżaj je w grudniu i gdy gmina zmieni harmonogram.") },
  { id: "wyd", w: 5, k: ["wydarzen"], f: dane("wydarzenia", "Lista wydarzeń", "Odświeżaj ją co 2 tygodnie.") },
  { id: "rozk", w: 5, k: ["rozklad", "autobus", "pociag", "skm", "pks", "bilet"], f: dane("ustka", "Rozkład Słupsk–Ustka i ceny biletów", "Autobusy miejskie pobierają się same co noc. Pociągi, PKS i Nord Express sprawdzaj co miesiąc.") },
  { id: "plaz", w: 5, k: ["plaz", "pogod", "morz", "kapielisk"], f: dane("plaza", "Plaża dziś", "Pogoda odświeża się sama co godzinę. Kąpieliska sprawdzaj w maju.") },
  { id: "cenyp", w: 5, k: ["ceny|pradu", "taryf", "stawki"], f: dane("ceny", "Ceny prądu", "Odświeżaj w grudniu i gdy zmieni się taryfa.") },
  { id: "samo", w: 3, k: ["aktualizuja|same", "sie|same", "samo|aktualizuje", "sam|aktualizuje", "automatycznie", "samo|odswieza", "co|sprawdza"], a: o("Same odświeżają się pogoda, autobusy miejskie w Słupsku i strony z terminami salonów. Resztę panel sprawdza i mówi, co jest nieaktualne, a nowe dane wgrywa Claude po Twojej zgodzie.", null, "zad") },

  { id: "ekran", k: ["dodac|ekran", "ekran|telefon", "ikona", "zainstalowac", "skrot|telefon", "ekranu"], f: function () { return P.stan().ekran ? o("Panel jest już otwarty z ikony na ekranie.") : o("Wejdź w „Konta” i dotknij „Dodaj do ekranu”. Gdy telefon nie pokaże okienka, panel podpowie, co dotknąć.", null, "kon"); } },
  { id: "wer", w: 2, k: ["wersj", "numer|aktualizacji", "aktualn|wersj"], f: wersje },
  { id: "stara", k: ["stara|wersj", "nie|widze|zmian", "nie|widac|zmian"], a: o("Zamknij panel całkiem i otwórz ponownie albo odśwież stronę. Numer wersji jest na dole „Kont”.", null, "kon") },
  { id: "log", k: ["zalogowac", "logowanie", "nie|moge|zalogowac", "login", "dwa|konta"], a: o("Wpisz login i hasło administratora, te same co w Salonach.", null, "kon") },
  { id: "haslo", k: ["haslo", "zmienic|haslo", "hasla", "zapomnialem"], a: o("Panel nie zmienia haseł. Zmień je w Salonach, a tutaj zaloguj się nowym.", null, "kon") },
  { id: "wyl", k: ["wylogowac", "wyloguj"], a: o("W „Kontach” dotknij „Wyloguj”. Wylogujesz się ze wszystkiego naraz, ale tylko na tym urządzeniu.", null, "kon") },
  { id: "bezp", k: ["bezpieczn", "kto|widzi", "ktos|obcy", "kto|dostep", "ktos|wejdzie", "zgubie|telefon", "zgubilem|telefon"], a: o(["Bez hasła administratora nikt nie zobaczy zgłoszeń ani statystyk. Pilnuje tego baza danych.", "Gdy zgubisz telefon, zmień hasło w Salonach."], null, "kon") },
  { id: "odsw", k: ["odswiez", "strzalka", "przycisk|gorze"], a: o("Okrągła strzałka u góry pobiera najnowsze dane. W „Zadaniach” sprawdza też od nowa wszystkie aplikacje.") },
  { id: "niedz", k: ["nie|dziala", "blad", "nie|wczytuje", "problem", "zepsul"], f: function (q) { var a = apka(q), s = P.stan(); if (a && s.wer[a] !== undefined && s.gotoweZ) return o(s.wer[a] ? P.nazwa(a) + " odpowiada, wersja " + s.wer[a] + ". Jeśli coś w niej nie działa, napisz do Claude, co widzisz, najlepiej ze zrzutem ekranu." : P.nazwa(a) + " teraz nie odpowiada. Odśwież panel za kilka minut. Jeśli to się powtórzy, napisz do Claude.", null, "zad"); return o("Spróbuj po kolei:", ["Dotknij strzałki u góry.", "Sprawdź internet.", "Zamknij panel i otwórz ponownie.", "Gdy nie pomoże, zrób zrzut ekranu i wyślij go Claude."]); } },
  { id: "licz", k: ["czerwona|liczba", "co|znaczy|liczba", "cyfra", "kolko"], a: o("Liczba przy „Zgłoszeniach” to sprawy do sprawdzenia, a przy „Zadaniach” rzeczy pilne, na najbliższe 14 dni.") },
  { id: "panel", k: ["jak|dziala|panel", "do|czego|panel", "co|to|panel", "co|tu|jest", "zakladk", "wyjasnij|panel", "opisz|panel", "jak|to|dziala", "pomoc"], a: o("Panel ma cztery zakładki:", ["Zgłoszenia: salony, które czekają na zatwierdzenie.", "Zadania: co zaktualizować i jak to zrobić.", "Statystyki: ile telefonów otwiera aplikacje, ile jest salonów i terminów.", "Konta: logowanie i numer wersji."]) },
  { id: "zZgl", k: ["zakladka|zgloszenia", "do|czego|zgloszenia"], a: o("„Zgłoszenia” zbierają w jednym miejscu nowe salony, nadużycia i salony polecone przez klientów.", null, "spr") },
  { id: "zZad", k: ["zakladka|zadania", "do|czego|zadania"], a: o("„Zadania” pokazują, co jest nieaktualne. Na górze jest przycisk aktualizacji, niżej rzeczy pilne, zadania na później, stałe polecenia, plik dla Claude i wersje aplikacji.", null, "zad") },
  { id: "zKon", k: ["zakladka|konta", "do|czego|konta"], a: o("W „Kontach” logujesz się i wylogowujesz, dodasz panel do ekranu telefonu, przejdziesz do paneli innych aplikacji i sprawdzisz numer wersji.", null, "kon") },
  { id: "kim", k: ["kim|jestes", "jak|sie|nazywasz", "co|potrafisz", "w|czym|pomozesz", "co|umiesz"], a: o("Jestem Minutek. Wyjaśniam, jak działa panel, i mówię, co jest do zrobienia. Niczego sam nie zatwierdzam ani nie zmieniam.") },
  { id: "ai", k: ["czy|jestes|ai", "jestes|robotem", "sztuczna|inteligencj", "czy|uzywasz|ai"], a: o("Działam bez AI. Rozpoznaję słowa w telefonie, a Twoje pytania nigdzie nie są wysyłane i nic nie kosztują.") }
];
var GRZ = [[/^(czesc|hej|hejka|witaj|witam|siema|dzien dobry|dobry wieczor|halo)( minutku?| minutek| kotku)?$/, "Cześć! Zapytaj o panel albo wybierz pytanie niżej."], [/^(dzieki|dziekuje|dzięki|super|ok|okej|dobrze|rozumiem|jasne)( bardzo| minutku?| wielkie)*$/, "Proszę bardzo."]];
/* literówki: jedna zmieniona, brakująca albo dodatkowa litera w dłuższych słowach */
function blisko(a, b) { if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, r = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++r > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; } } return r + (a.length - i) + (b.length - j) <= 1; }
var KROTKIE = { co: 1, to: 1, nie: 1, ai: 1, api: 1, do: 1, jak: 1, ile: 1, kto: 1, tu: 1, w: 1, sie: 1, sam: 1, moj: 1, zly: 1, "7": 1, dni: 1, czy: 1, gdy: 1, mpk: 1, ovh: 1, zip: 1, sms: 1 };
/* końcówki poleceń i bezokoliczników: „zatwierdź”, „zatwierdzam” i „zatwierdzić” to to samo */
function rdzen(k) { return k.length > 6 ? k.replace(/(ywac|owac|ac|ic|yc|a|e|i|y)$/, "") : k; }
function pasuje(slowa, k) { if (KROTKIE[k]) return slowa.indexOf(k) >= 0 || k === "co" && slowa.indexOf("czego") >= 0; var r = rdzen(k); return slowa.some(function (s) { return s.indexOf(r) === 0 || r.length >= 6 && (blisko(s.slice(0, r.length), r) || blisko(s.slice(0, r.length - 1), r) || blisko(s.slice(0, r.length + 1), r)); }); }
function temat(pyt) {
  var q = norm(pyt), sl = q.split(" "), naj = null, pkt = 0;
  T.forEach(function (t) { t.k.forEach(function (g) { var k = g.split("|"); if (!k.every(function (x) { return pasuje(sl, x); })) return; var p = k.reduce(function (a, x) { return a + (KROTKIE[x] ? 1.5 : 4 + Math.min(x.length, 9) / 3); }, 0) + (k.length > 1 ? 1 : 0) + (t.w || 0); if (p > pkt) { pkt = p; naj = t; } }); });
  return naj;
}
function odpowiedz(pyt) {
  var q = norm(pyt), i; if (!q) return null; for (i = 0; i < GRZ.length; i++) if (GRZ[i][0].test(q)) return o(GRZ[i][1]);
  var t = temat(pyt); if (t) return t.f ? t.f(q) : t.a; var a = apka(q); if (a && q.split(" ").length < 4) return wersje(q);
  return { nie: 1, t: ["Tego nie wiem. Znam tylko ten panel i to, co jest do zrobienia. Zapytaj inaczej albo wybierz pytanie niżej."] };
}

/* ---- okno ---- */
var POD = { spr: ["Jak zatwierdzić zgłoszenie?", "Co się stanie, gdy odrzucę?"], zad: ["Jak zaktualizować dane?", "Jak zacząć nowy czat?"], sta: ["Ile osób korzysta?", "Jak nie liczyć mojego telefonu?"], kon: ["Jak zmienić hasło?", "Jak dodać panel do ekranu?"] };
function podp() { $("miP").innerHTML = ["Co mam teraz zrobić?"].concat(POD[P.widok()] || [], "Jak działa ten panel?").map(function (x) { return '<button type="button" data-mi="' + e(x) + '">' + e(x) + "</button>"; }).join(""); }
function dodaj(kl, h) { var d = document.createElement("div"); d.className = kl; d.innerHTML = h; $("miL").append(d); d.scrollIntoView({ block: kl === "ja" ? "start" : "nearest" }); return d; }
function pokaz(w) { dodaj("on", w.t.map(function (x) { return "<p>" + e(x) + "</p>"; }).join("") + (w.l ? "<ol>" + w.l.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ol>" : "") + (w.i && w.i[0] !== P.widok() ? '<button type="button" class="btn" data-mid="' + w.i[0] + '">Otwórz: ' + EK[w.i[0]] + "</button>" : "")); }
function zapytaj(t) { var w = odpowiedz(t); if (!w) return; dodaj("ja", "<p>" + e(t) + "</p>"); pokaz(w); podp(); }
function otworz() { if (!$("miL").children.length) pokaz(plan()); podp(); $("mi").showModal(); $("miL").scrollTop = 0; }
P.poZmianie(function () { $("miT").textContent = skrot(); });
$("miO").addEventListener("click", otworz);
$("miX").addEventListener("click", function () { $("mi").close(); });
$("mi").addEventListener("click", function (x) {
  var b = x.target.closest("button"); if (!b) { if (x.target === $("mi")) $("mi").close(); return; }
  if (b.dataset.mi) zapytaj(b.dataset.mi); if (b.dataset.mid) { $("mi").close(); location.hash = b.dataset.mid; }
});
$("miF").addEventListener("submit", function (x) { x.preventDefault(); x.stopPropagation(); var i = $("miI"), t = i.value.trim(); if (!t) return; i.value = ""; zapytaj(t); });
$("mi").addEventListener("close", function () { $("miL").innerHTML = ""; });
window.MINUTEK_PANEL = { odpowiedz: odpowiedz, temat: function (q) { var t = temat(q); return t ? t.id : null; }, plan: plan };
})();
