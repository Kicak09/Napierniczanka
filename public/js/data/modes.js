// Tryby, przyprawy (mutatory) i ustawienia. lina: mapa z ekranami i metą, reszta gra na arenie.
export const MODES = {
  lina: { name: 'Bieg po tort', desc: 'Dwie drużyny. Zabij, przejmij pęd i biegnij na swój koniec mapy. Kto wbiegnie na tort, wygrywa.', force: 2, min: 2, line: true, relay: true },
  rzeznia: { name: 'Siekanina', desc: 'Każdy na każdego. Wygrywa, kto pierwszy zbierze komplet zabójstw.', teams: true, min: 2, goal: 10, time: true },
  ostatni: { name: 'Ostatnia kruszyna', desc: 'Masz kilka żyć. Z czasem piec zwęża arenę. Wygrywa ostatni cały.', teams: true, min: 2, lives: true },
  krol: { name: 'Król blatu', desc: 'Pojedynki jeden na jednego. Zwycięzca zostaje, reszta czeka w kolejce. Strącenie króla daje tyle punktów, ile miał z rzędu.', min: 3, duel: true, goal: 10, time: true },
  walek: { name: 'Złoty wałek', desc: 'Kto trzyma złoty wałek, ten zbiera punkty. Zabij go i odbierz.', teams: true, min: 2, goal: 40, time: true },
  zakalec: { name: 'Gorący zakalec', desc: 'Ktoś ma zakalec, który zaraz wybuchnie. Traf kogoś, żeby go oddać.', min: 3 },
  plesn: { name: 'Pleśń', desc: 'Jeden piernik jest spleśniały i zaraża każdego, kogo zabije. Przetrwaj do końca.', min: 3, time: true },
  kradziez: { name: 'Kradzież tortu', desc: 'Dwie drużyny. Zabierz przeciwnikom kawałek tortu i zanieś do siebie.', force: 2, min: 2, goal: 3, time: true },
  najazd: { name: 'Najazd mrówek', desc: 'Wszyscy razem przeciw falom mrówek. Co piątą falę przychodzi królowa.', min: 1, coop: true, lives: true },
  szef: { name: 'Walka z szefem', desc: 'Szef ma kilka żyć. Trafiajcie, aż padnie, i nie dajcie się mrówkom.', min: 1, coop: true, lives: true, hidden: true },
  rozgrzewka: { name: 'Rozgrzewka', desc: 'Bez punktów. Każdy uczy się swoim tempem.', min: 1, time: true, hidden: true },
};
export const MODE_IDS = Object.keys(MODES).filter(m => !MODES[m].hidden);
// Układ wieczoru: jeden mecz, turniej mieszany, drabinka 1 na 1, wyprawa dla śmiałków.
export const PLANS = {
  mecz: { name: 'Jeden mecz', desc: 'Wybierasz tryb i mapę.' },
  turniej: { name: 'Turniej', desc: 'Co runda inny tryb i inna, trudniejsza mapa. Punkty się sumują.' },
  drabinka: { name: 'Drabinka', desc: 'Pojedynki 1 na 1 aż do finału. Reszta obstawia i kibicuje.' },
  wyprawa: { name: 'Wyprawa', desc: 'Od 1 do 4 osób razem przez wszystkie mapy, od najłatwiejszej. Po każdej wybieracie ulepszenie.' },
};
export const SPICES = {
  imbir: { name: 'Imbir', desc: 'Wszystko o jedną czwartą szybciej.' }, anyz: { name: 'Anyż', desc: 'Słaba grawitacja.' }, pieprz: { name: 'Pieprz', desc: 'Zabity wybucha. Uważaj, kogo dźgasz z bliska.' },
  cynamon: { name: 'Cynamon', desc: 'Co życie losowa broń.' }, gozdzik: { name: 'Goździk', desc: 'Tylko rzuty zabijają, a broń szybko wraca do ręki.' }, kardamon: { name: 'Kardamon', desc: 'Bez broni. Przewróć i dobij.' },
  wanilia: { name: 'Wanilia', desc: 'Drugi skok w powietrzu.' }, galka: { name: 'Gałka muszkatołowa', desc: 'Wielkie głowy, łatwiej trafić górą.' }, maslo: { name: 'Masło', desc: 'Cała podłoga jest śliska.' }, maka: { name: 'Mąka', desc: 'Gęsta mgła. Widać tylko z bliska.' },
};
export const SPICE_IDS = Object.keys(SPICES);
export const DEFAULTS = { plan: 'mecz', mode: 'lina', map: 'losowa', active: 0, teams: 0, rounds: 2, lives: 3, time: 150, bots: 0, botLevel: 2, spices: [], open: false, mercy: true, crowd: true, runda: 6, len: 4, moce: false, klasyk: false };
// Ulepszenia na wyprawie. Dotyczą całej drużyny graczy.
export const PERKS = {
  zakwas: { name: 'Zakwas', desc: 'Wracacie po śmierci o połowę szybciej.' }, nogi: { name: 'Szybkie nóżki', desc: 'Biegacie o 12% szybciej.' }, polewa: { name: 'Podwójna polewa', desc: 'Co życie jeden cios Was nie zabija.' },
  sprezyna: { name: 'Sprężysty spód', desc: 'Drugi skok w powietrzu.' }, palnik: { name: 'Gorąca krew', desc: 'Moc broni odnawia się dwa razy szybciej.' }, dluga: { name: 'Długa ręka', desc: 'Zasięg większy o 5 pikseli.' }, przytulnie: { name: 'Pewna garda', desc: 'Okno parady dłuższe o połowę.' }, najemnik: { name: 'Najemnik', desc: 'Dołącza do Was pomocnik.' },
  zapas: { name: 'Zapas w kieszeni', desc: 'Raz na życie wyciągacie nową broń po stracie.', G: { spare: 1 } }, skorka: { name: 'Twarda skórka', desc: 'Kopniaki i wślizgi Was nie przewracają.', G: { firm: 1 } }, podeszwy: { name: 'Miętowe podeszwy', desc: 'Nie ślizgacie się i nie kleicie.', G: { grip: 1 } },
  czapka: { name: 'Garnek na głowie', desc: 'Raz na życie zatrzymuje cios od góry.', G: { noHigh: 1 } }, skarpety: { name: 'Blaszane skarpety', desc: 'Raz na życie zatrzymują cios od dołu.', G: { noLow: 1 } }, palce: { name: 'Klejące palce', desc: 'Z gołymi rękami łapiecie lecącą broń.', G: { catcher: 1 } },
  magnesik: { name: 'Magnes z lodówki', desc: 'Leżąca broń sama wraca do ręki.', G: { magnet: 1 } }, zagiel: { name: 'Obrus', desc: 'Przytrzymany SKOK to szybowanie.', G: { glide: 1 } }, kontra: { name: 'Riposta', desc: 'Po paradzie cios jest błyskawiczny.', G: { riposte: 1 } }, apetyt: { name: 'Apetyt', desc: 'Co drugie zabójstwo z rzędu daje tarczę.', G: { feed: 1 } },
  furia: { name: 'Imbir w żyłach', desc: 'Po zabójstwie 5 sekund szału.', G: { fury: 1 } }, zryw: { name: 'Zryw', desc: 'UNIK w powietrzu to szybki lot w bok.', G: { dash: 1 } }, iglice: { name: 'Karmelowe kolce', desc: 'Kto Was kopnie, sam dostaje.', G: { thorns: 1 } },
  pokrywka: { name: 'Pokrywka', desc: 'Raz na życie zatrzymuje rzuconą broń.', G: { noThrow: 1 } }, tluszcz: { name: 'Natłuszczona blacha', desc: 'Dłuższy i szybszy przewrót.', G: { roll: 1.25 } },
};
export const PERK_IDS = Object.keys(PERKS);
