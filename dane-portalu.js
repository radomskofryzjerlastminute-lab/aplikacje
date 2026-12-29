/* ================================================================
   DANE PORTALU „Słupsk i Ustka w telefonie”
   Teksty w cudzysłowie "...", między blokami musi być przecinek.
   Po każdej zmianie podnieść ?v= w index.html i sw.js oraz CACHE w sw.js.
   ================================================================ */

window.PORTAL = {
  adres: "https://aplikacje.naszlastminute.pl/",
  kawaUrl: "https://buycoffee.to/kawadlalastminute",
  kawaQr: "kawa-qr.png",
  kontakt: "kontakt@naszlastminute.pl",

  /* Skąd sekcja „Dziś” (dzis.js) pobiera dane */
  dane: {
    plaza: "https://plaza.naszlastminute.pl/pogoda.json",
    odjazdy: "https://rozklad.naszlastminute.pl/ustka.json",
    smieci: "https://smieci.naszlastminute.pl/dane.json",
    wydarzenia: "https://wydarzenia.naszlastminute.pl/events.json",
    terminy: "https://naszlastminute.pl/terminy.json"
  },

  /* ---------- APLIKACJE (nowa = nowy blok) ---------- */
  aplikacje: [
    {
      id: "lastminute",
      nazwa: "Nasz Last Minute",
      haslo: "Wolne terminy: fryzjer, kosmetyczka, masaż, stomatolog",
      opis: "Salony i gabinety wpisują wolne okienka, a Ty widzisz je od razu na telefonie. Zadzwoń, napisz SMS albo poproś o termin w aplikacji. Płacisz na miejscu.",
      adres: "https://naszlastminute.pl/",
      ikona: "app-terminy.svg",
      kolor: "#0b7285",
      status: "dziala",
      cechy: ["Terminy na 14 dni", "Zadzwoń lub SMS jednym dotknięciem", "Powiadomienia o nowych terminach", "Asystent Minutek", "Bez prowizji"],
      ekrany: ["ekran-terminy.jpg", "ekran-terminy-2.jpg"],
      linki: [{ t: "✂️ Fryzjer i barber", u: "https://naszlastminute.pl/fryzjer-slupsk-ustka/" }, { t: "💅 Kosmetyczka", u: "https://naszlastminute.pl/kosmetyczka-slupsk-ustka/" }, { t: "💆 Masaż i stomatolog", u: "https://naszlastminute.pl/gabinety-slupsk-ustka/" }]
    },
    {
      id: "smieci",
      nazwa: "Kiedy wywóz?",
      haslo: "Terminy wywozu śmieci i przypomnienia",
      opis: "Wybierz ulicę albo wieś i zobacz najbliższe wywozy. Przypomnienie trafi do kalendarza w telefonie. Gdy gmina nie ogłosiła jeszcze harmonogramu, piszemy o tym wprost.",
      adres: "https://smieci.naszlastminute.pl/",
      ikona: "app-smieci.svg",
      kolor: "#14532d",
      status: "dziala",
      cechy: ["Słupsk, Ustka i 3 gminy", "Terminy dla Twojej ulicy", "Przypomnienie w kalendarzu", "Bez logowania"],
      ekrany: ["ekran-smieci.jpg", "ekran-smieci-2.jpg"],
      linki: []
    },
    {
      id: "rozklad",
      nazwa: "Kiedy odjazd?",
      haslo: "Dojazd pod adres, odjazdy i mapa",
      opis: "Wpisz, dokąd jedziesz, a zobaczysz przystanek, godzinę, przesiadki i cenę biletu. Autobusy miejskie w Słupsku oraz pociągi i autobusy do Ustki.",
      adres: "https://rozklad.naszlastminute.pl/",
      ikona: "app-odjazdy.svg",
      kolor: "#a8321c",
      status: "dziala",
      cechy: ["Od adresu do adresu", "Słupsk–Ustka na jednej liście", "Mapa trasy", "Ceny biletów", "Działa bez internetu"],
      ekrany: ["ekran-odjazdy.jpg", "ekran-odjazdy-2.jpg"],
      linki: []
    },
    {
      id: "plaza",
      nazwa: "Plaża dziś",
      haslo: "Pogoda, fale i woda w Ustce",
      opis: "Wiatr, fale, temperatura wody i ostrzeżenia na jednym ekranie. Aplikacja podpowie, kiedy iść na spacer, a kiedy lepiej zostać w domu.",
      adres: "https://plaza.naszlastminute.pl/",
      ikona: "app-plaza.svg",
      kolor: "#0c5a72",
      status: "dziala",
      cechy: ["Prognoza na tydzień", "Ostrzeżenia", "Najlepsza pora na spacer", "Wschód i zachód słońca"],
      ekrany: ["ekran-plaza.jpg"],
      linki: []
    },
    {
      id: "wydarzenia",
      nazwa: "Wydarzenia",
      haslo: "Co się dzieje dziś, jutro i w weekend",
      opis: "Koncerty, teatr, wystawy, kino, sport i wydarzenia dla dzieci w Słupsku, Ustce i okolicach. Tylko z oficjalnych stron. Przypomnienie w telefonie.",
      adres: "https://wydarzenia.naszlastminute.pl/",
      ikona: "app-wydarzenia.svg",
      kolor: "#9d174d",
      status: "dziala",
      cechy: ["Dziś / Jutro / Weekend", "Zapisz i przypomnij", "Dodaj wydarzenie", "Bez logowania"],
      ekrany: ["ekran-wydarzenia.jpg", "ekran-wydarzenia-2.jpg"],
      linki: []
    },
    {
      id: "talerzyk",
      nazwa: "Talerzyk",
      haslo: "Licznik kalorii ze zdjęcia posiłku",
      opis: "Zrób zdjęcie talerza, a Talerzyk policzy kalorie, białko, węglowodany i tłuszcz. Albo wybierz produkty jak w kasie samoobsługowej. Woda, kroki, waga, witaminy.",
      adres: "https://talerzyk.naszlastminute.pl/",
      ikona: "ikona-talerzyk.png",
      kolor: "#1f5c43",
      status: "dziala",
      cechy: ["Kalorie ze zdjęcia lub głosu", "Ponad 200 polskich produktów", "Woda, kroki, waga", "Bez konta, dane w telefonie"],
      ekrany: ["ekran-talerzyk.webp", "ekran-talerzyk-2.webp"],
      linki: []
    },
    {
      id: "kilowatek",
      nazwa: "Kilowatek",
      haslo: "Co w domu bierze prąd i gdzie oszczędzić",
      opis: "Zaznacz urządzenia, a zobaczysz, ile kosztują. Dodaj rachunek ze zdjęcia i sprawdź, czy kwota się zgadza. Minutek podpowie, od czego zacząć oszczędzanie.",
      adres: "https://kilowatek.naszlastminute.pl/",
      ikona: "ikona-kilowatek.png",
      kolor: "#12203a",
      status: "dziala",
      cechy: ["Koszt każdego urządzenia", "Rachunek ze zdjęcia", "Stawki Energi na 2027 rok", "Bez zakładania konta"],
      ekrany: ["ekran-kilowatek.jpg"],
      linki: []
    },
    {
      id: "pamietnik",
      nazwa: "Pamiętnik terminów",
      haslo: "Przegląd auta, OC, dowód, dentysta",
      opis: "Powiedz datę albo zrób zdjęcie polisy, a Minutek zapisze termin. Dodasz go do kalendarza w telefonie, który przypomni na czas.",
      adres: "https://terminy.naszlastminute.pl/",
      ikona: "ikona-terminy.png",
      kolor: "#7d0c11",
      status: "dziala",
      cechy: ["Data ze zdjęcia", "Zapis głosem", "Dodawanie do kalendarza", "Działa bez internetu"],
      ekrany: ["ekran-pamietnik.jpg"],
      linki: []
    },
    {
      id: "kocieoko",
      nazwa: "Kocie oko",
      haslo: "Lupa i czytanie na głos dla osób, które słabo widzą",
      opis: "Powiększa drobny druk na żywo, czyta na głos etykiety, ulotki i zrzuty ekranu i mówi, jaki to kolor. Duże przyciski i napisy.",
      adres: "https://kocieoko.naszlastminute.pl/",
      ikona: "ikona-kocieoko.png",
      kolor: "#143b4a",
      status: "dziala",
      cechy: ["Lupa na żywo", "Czytanie na głos", "Zrzuty ekranu", "Bez zakładania konta"],
      ekrany: ["ekran-kocieoko.jpg", "ekran-kocieoko-2.jpg"],
      linki: []
    }
  ],

  /* ---------- DLA SALONÓW ---------- */
  salony: {
    zaloz: "https://naszlastminute.pl/#add",
    film: "https://naszlastminute.pl/film-dla-salonow.mp4", filmOkladka: "https://naszlastminute.pl/film-dla-salonow.jpg",
    podstrony: [
      { t: "Dla wszystkich salonów", o: "Fryzjerzy, kosmetyczki, paznokcie, brwi i rzęsy, masaż, gabinety.", u: "https://naszlastminute.pl/dla-salonow/", foto: "https://naszlastminute.pl/og-salony.jpg" },
      { t: "Dla fryzjerów i barberów", o: "Odwołana wizyta? Zapełnij fotel w 30 sekund.", u: "https://naszlastminute.pl/dla-fryzjerow/", foto: "https://naszlastminute.pl/og-fryzjerzy.jpg" }
    ],
    zalety: [
      ["⚡", "30 sekund na termin", "Usługa z ceną albo same wolne godziny, prosto z telefonu."],
      ["💸", "0 zł prowizji", "Bez abonamentu, bez umów, bez reklam."],
      ["🔔", "Powiadomienia dla klientów", "Klienci, którzy obserwują salon lub branżę, dostają powiadomienie."],
      ["📱", "Własny link i kod QR", "Etykieta do druku: klient skanuje i widzi tylko Twój salon."],
      ["💬", "Rezerwacje i czat", "Bez wymiany numerów, odpowiedzi także głosem."],
      ["📊", "Statystyki", "Ile osób oglądało terminy i kliknęło „Zadzwoń”."]
    ],
    ekrany: ["https://naszlastminute.pl/sl-dodaj.jpg?v=3", "https://naszlastminute.pl/sl-lista.jpg?v=3", "https://naszlastminute.pl/sl-czat.jpg?v=3", "https://naszlastminute.pl/sl-statystyki.jpg?v=3"]
  },

  /* ---------- GALERIA: typ „film” albo „grafika” ---------- */
  galeria: [
    { typ: "film", app: "plaza", t: "Chodź na spacer", plik: "https://plaza.naszlastminute.pl/film-spacer.mp4", okladka: "https://plaza.naszlastminute.pl/film-spacer.jpg", pion: true },
    { typ: "film", app: "rozklad", t: "Złap autobus", plik: "https://rozklad.naszlastminute.pl/film-odjazd.mp4", okladka: "https://rozklad.naszlastminute.pl/film-odjazd.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Kasia znalazła termin jednym dotknięciem", plik: "https://naszlastminute.pl/film-szukam-terminu-reklama.mp4", okladka: "https://naszlastminute.pl/film-szukam-terminu-reklama.jpg", pion: true },
    { typ: "film", app: "lastminute", t: "Pokaż to swojej fryzjerce!", plik: "https://naszlastminute.pl/film-pokaz-fryzjerce.mp4", okladka: "https://naszlastminute.pl/film-pokaz-fryzjerce.jpg", pion: true },
    { typ: "film", app: "salony", t: "Dla salonów – wolny termin w 30 sekund", plik: "https://naszlastminute.pl/film-dla-salonow.mp4", okladka: "https://naszlastminute.pl/film-dla-salonow.jpg", pion: true },
    { typ: "grafika", app: "wszystkie", t: "Słupsk i Ustka w telefonie", plik: "og-portal.jpg" },
    { typ: "grafika", app: "wydarzenia", t: "Wydarzenia – post", plik: "https://wydarzenia.naszlastminute.pl/post-wydarzenia.jpg" },
    { typ: "grafika", app: "wydarzenia", t: "Wydarzenia – status", plik: "https://wydarzenia.naszlastminute.pl/status-wydarzenia.jpg", pion: true },
    { typ: "grafika", app: "smieci", t: "Kiedy wywóz? – grafika", plik: "https://smieci.naszlastminute.pl/og-image.png" },
    { typ: "grafika", app: "lastminute", t: "Wolne terminy – uroda i zdrowie", plik: "https://naszlastminute.pl/og-last-minute.jpg" },
    { typ: "grafika", app: "salony", t: "Dla salonów i gabinetów", plik: "https://naszlastminute.pl/og-salony.jpg" }
  ],

  /* ---------- NOWOŚCI: najnowsze na górze ---------- */
  nowosci: [
    { data: "2026-12-29", app: "wszystkie", t: "Cztery nowe aplikacje", o: "Talerzyk, Kilowatek, Pamiętnik terminów i Kocie oko. Za darmo i bez zakładania konta." },
    { data: "2026-12-29", app: "wszystkie", t: "Nowy portal i Zapytaj Minutka", o: "Napisz lub powiedz pytanie, a kotek poszuka odpowiedzi: śmieci, pociąg do Ustki, plaża, wydarzenia." },
    { data: "2026-12-29", app: "lastminute", t: "Nasz Last Minute: duża aktualizacja", o: "Asystent Minutek, prostszy układ do wyboru i łatwiejsze zakładanie profilu salonu." },
    { data: "2026-12-29", app: "rozklad", t: "Kiedy odjazd? w nowym wyglądzie", o: "Skróty do dworca, szpitala i Ustki oraz czytelniejsze menu." },
    { data: "2026-12-29", app: "smieci", t: "Kiedy wywóz? z obrazkami", o: "Rysunki pojemników i szybszy wybór: Słupsk, Ustka, okoliczne gminy." },
    { data: "2026-12-29", app: "wydarzenia", t: "Wydarzenia: wybierz, na co masz ochotę", o: "Kafelki z rodzajami wydarzeń na pierwszym ekranie." }
  ]
};
