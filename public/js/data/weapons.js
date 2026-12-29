// Bronie. Zasada z burzy mózgów: droższa broń jest INNA, nigdy lepsza. Każda ma słabość.
// reach: zasięg od ciała (px), s/a/r: rozruch, trafianie, powrót (klatki przy 60/s), dead: martwa strefa z bliska,
// heavy: przełamuje gardę, thr: rzut [prędkość, zasięg], cd: odnowienie mocy (klatki).
export const WEAPONS = {
  rozen: { name: 'Rożen', price: 0, reach: 30, s: 6, a: 3, r: 14, lunge: 2.4, thr: [7.2, 260], cd: 170, spec: 'Wypad', sd: 'Długi skok z pchnięciem do przodu.', weak: 'W niczym nie jest najlepszy.', desc: 'Prosty, szybki, uczciwy. Od niego zaczyna każdy piernik.' },
  noz: { name: 'Nóż do tortu', price: 0, reach: 27, s: 7, a: 4, r: 15, lunge: 2.6, wide: true, thr: [6.4, 200], cd: 200, spec: 'Tort na pół', sd: 'Wolne cięcie przez wszystkie wysokości. Zatrzyma je tylko parada.', weak: 'Krótki.', desc: 'Szerokie ostrze tnie dwie wysokości naraz, więc trudniej je przeskoczyć lub obejść dołem.' },
  trzepaczka: { name: 'Trzepaczka', price: 0, reach: 21, s: 4, a: 3, r: 11, lunge: 2.2, parry: 9, thr: [6.8, 220], cd: 210, spec: 'Ubijanie', sd: 'Wir, który blokuje każdą wysokość i odbija rzuty.', weak: 'Trzeba podejść bardzo blisko.', desc: 'Najlepsza do parowania: okno parady jest prawie dwa razy dłuższe.' },
  widelec: { name: 'Widelec', price: 150, reach: 37, s: 8, a: 3, r: 16, lunge: 1.8, dead: 12, thr: [7, 240], cd: 190, spec: 'Zaklinowanie', sd: 'Pchnięcie, które wyrywa broń, gdy trafi na gardę.', weak: 'Bezradny, gdy ktoś stoi tuż przy Tobie.', desc: 'Trzyma na dystans, a zęby łapią cudze ostrza.' },
  lyzeczki: { name: 'Dwie łyżeczki', price: 150, reach: 20, s: 4, a: 3, r: 12, lunge: 2.4, dual: true, thr: [7.4, 200], cd: 220, spec: 'Grad ciosów', sd: 'Pięć szybkich dźgnięć na zmianę: góra, środek, dół.', weak: 'Zablokowane odrzucają Cię najdalej.', desc: 'Najszybsze w kuchni. Każdy cios poprawia drugą łyżeczką na innej wysokości.' },
  walek: { name: 'Wałek', price: 150, reach: 33, s: 7, a: 4, r: 12, lunge: 2.6, heavy: true, thr: [5.4, 150], cd: 240, spec: 'Rozwałkowanie', sd: 'Toczysz się z wałkiem i przewracasz wszystkich po drodze.', weak: 'Wolny, widać go z daleka.', desc: 'Przełamuje gardę. Trafieni kończą jako naleśnik.' },
  laska: { name: 'Laska cukrowa', price: 250, reach: 32, s: 8, a: 3, r: 17, lunge: 1.8, thr: [6.6, 230], cd: 170, spec: 'Hak', sd: 'Przyciąga przeciwnika z daleka i na chwilę ogłusza.', weak: 'Pudło hakiem odsłania na pół sekundy.', desc: 'Świąteczna klasyka. Ściąga uciekinierów z powrotem na środek.' },
  patelnia: { name: 'Patelnia', price: 250, reach: 24, s: 7, a: 4, r: 14, lunge: 2.4, bat: true, thr: [5.8, 170], cd: 200, spec: 'Odbitka', sd: 'Zamach, który wybija przeciwnika w powietrze i odsyła rzuty.', weak: 'Krótka i dość wolna.', desc: 'Jej garda odbija każdy rzut, bez względu na wysokość.' },
  precel: { name: 'Precel', price: 250, reach: 23, s: 7, a: 3, r: 12, lunge: 2.4, boom: true, thr: [6.6, 190], cd: 210, spec: 'Wielki obwarzanek', sd: 'Rzut górą, który wraca dołem.', weak: 'Niezłapany leży na ziemi, a Ty stoisz z gołymi rękami.', desc: 'Rzucony wraca jak bumerang i trafia w obie strony.' },
  wykalaczki: { name: 'Wykałaczki', price: 250, reach: 15, s: 6, a: 3, r: 13, lunge: 2.4, picks: 5, thr: [8.2, 210], cd: 230, spec: 'Jeżyk', sd: 'Trzy naraz na trzech wysokościach.', weak: 'W zwarciu prawie jak gołe ręce.', desc: 'Pięć sztuk, które same się uzupełniają. Rzut nie rozbraja.' },
  tluczek: { name: 'Tłuczek', price: 400, reach: 34, s: 7, a: 4, r: 12, lunge: 2.8, heavy: true, thr: [5, 90], cd: 260, spec: 'Trzęsienie blatu', sd: 'Skok i uderzenie w ziemię. Kto stoi obok, ten leży.', weak: 'Ledwo da się nim rzucić.', desc: 'Do mięsa, ale z piernikiem też sobie radzi. Przełamuje gardę.' },
  lopata: { name: 'Łopata piekarska', price: 400, reach: 50, s: 8, a: 4, r: 12, lunge: 2.6, dead: 4, thr: [5.6, 180], cd: 200, spec: 'Zamiatanie', sd: 'Szeroko po nogach. Przewraca i odbija rzuty.', weak: 'Wolna i niegroźna z bliska.', desc: 'Najdłuższa broń w grze. Wsadza do pieca bez podchodzenia.' },
  rekaw: { name: 'Rękaw cukierniczy', price: 400, reach: 24, s: 6, a: 3, r: 13, lunge: 2.4, thr: [6, 170], cd: 95, spec: 'Lukier w oko', sd: 'Kleks spowalnia i skleja gardę na 2 sekundy.', weak: 'Lukier nie zabija, trzeba dokończyć ręcznie.', desc: 'Dla cierpliwych. Najpierw oblep, potem dźgnij.' },
  chochla: { name: 'Chochla', price: 400, reach: 29, s: 7, a: 3, r: 15, lunge: 2.2, thr: [6.2, 200], cd: 190, spec: 'Gorący kisiel', sd: 'Rzuca łukiem kisiel, który zostawia śliską kałużę.', weak: 'Na własnej kałuży też się ślizgasz.', desc: 'Kto kontroluje podłogę, ten kontroluje walkę.' },
};
export const WEAPON_IDS = Object.keys(WEAPONS), FREE_WEAPONS = WEAPON_IDS.filter(k => !WEAPONS[k].price);
export const FIST = { name: 'Gołe ręce', reach: 13, s: 5, a: 3, r: 11, lunge: 2.4, fist: true, cd: 90, spec: 'Kopniak' };

// Stroje: zawsze coś za coś. Żaden nie chroni przed ciosem z ręki.
export const GEAR = {
  brak: { name: 'Goły piernik', price: 0, plus: 'Bez zmian', minus: 'Bez zmian' },
  czekolada: { name: 'Polewa czekoladowa', price: 200, plus: 'Przeżywasz jeden rzut na życie', minus: 'Biegasz o 10% wolniej', run: .9, noThrow: 1 },
  kapcie: { name: 'Kapcie z pianki', price: 200, plus: 'Skaczesz o 20% wyżej', minus: 'Zderzenie ostrzy odrzuca Cię dalej', jump: 1.1, recoil: 1.7 },
  posypka: { name: 'Posypka', price: 200, plus: 'Dłuższy i szybszy przewrót', minus: 'Krótsze okno parady', roll: 1.25, parry: -3 },
  fartuch: { name: 'Fartuch z kieszenią', price: 200, plus: 'Po utracie broni wyciągasz zapasową', minus: 'Wolniej wracasz do gardy po ciosie', spare: 1, rec: 3 },
  marcepan: { name: 'Marcepanowy gorset', price: 200, plus: 'Kopniaki i wślizgi Cię nie przewracają', minus: 'Skaczesz o 15% niżej', firm: 1, jump: .92 },
  mieta: { name: 'Miętowy lukier', price: 200, plus: 'Nie ślizgasz się i nie kleisz', minus: 'Chodzisz o 10% wolniej', grip: 1, walk: .9 },
  drozdze: { name: 'Drożdżowa bluza', price: 200, plus: 'Szybciej wracasz po śmierci', minus: 'Jesteś szerszy i łatwiej Cię trafić', resp: .65, fat: 3 },
};
export const GEAR_IDS = Object.keys(GEAR);
