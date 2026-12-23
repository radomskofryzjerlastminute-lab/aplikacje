// Ustawienia portalu. Portal tylko CZYTA dane z trzech aplikacji i niczego w nich nie zmienia.
window.PORTAL = {
  dane: {
    plaza: "https://plaza.naszlastminute.pl/pogoda.json",
    odjazdy: "https://rozklad.naszlastminute.pl/ustka.json",
    smieci: "https://smieci.naszlastminute.pl/dane.json",
    wydarzenia: "https://wydarzenia.naszlastminute.pl/events.json",
    terminy: "https://naszlastminute.pl/terminy.json"
  },
  // Lista „Wszystkie aplikacje”. Nowa aplikacja = nowy wpis (ikona to plik w tym samym folderze).
  aplikacje: [
    { nazwa: "Kiedy wywóz?", opis: "Terminy wywozu śmieci i przypomnienia", adres: "https://smieci.naszlastminute.pl/", ikona: "app-smieci.svg" },
    { nazwa: "Wydarzenia", opis: "Koncerty, teatr, kino, wystawy", adres: "https://wydarzenia.naszlastminute.pl/", ikona: "app-wydarzenia.svg" },
    { nazwa: "Nasz Last Minute", opis: "Wolne terminy w salonach i gabinetach", adres: "https://naszlastminute.pl/", ikona: "app-terminy.svg" },
    { nazwa: "Kiedy odjazd?", opis: "Dojazd pod adres, odjazdy i mapa", adres: "https://rozklad.naszlastminute.pl/", ikona: "app-odjazdy.svg" },
    { nazwa: "Plaża dziś", opis: "Pogoda, fale i woda w Ustce", adres: "https://plaza.naszlastminute.pl/", ikona: "app-plaza.svg" }
  ]
};
