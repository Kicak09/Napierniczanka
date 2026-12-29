// Wyprawa: 24 etapy, co czwarty z szefem. Kto pilnuje mapy, jak wygląda i co mówi Babcia.
export const TRIP = [
  { map: 'rynek', gang: 'Straż miejska', cls: 'szermierz', look: { hat: 'garnek' }, arms: ['rozen'], say: 'Wielki Tort zniknął w noc przed jubileuszem! Straż myśli, że to Wy. Biegnijcie!' },
  { map: 'spizarnia', gang: 'Słoikowi', cls: 'lotrzyk', look: {}, arms: ['sztylet', 'lyzeczki'], say: 'Ślad okruchów prowadzi do spiżarni. Schylcie głowy.' },
  { map: 'las', gang: 'Leśne Laski', cls: 'szermierz', look: { hat: 'wianek' }, arms: ['laska', 'wykalaczki'], say: 'W tej trawie nic nie widać. Oni to lubią.' },
  { map: 'kuchnia', boss: { name: 'Baron Zakalec', weapon: 'tluczek', gear: 'marcepan', bot: 2, hp: 3, look: { color: 7, hat: 'cylinder' } }, say: 'To Baron Zakalec! Nigdy nie wyrósł i ma o to żal do całego świata.' },
  { map: 'bagna', gang: 'Miodziarze', cls: 'alchemik', look: { hat: 'kapelusz' }, arms: ['rekaw', 'chochla'], say: 'Baron tylko pilnował drogi. Tort pojechał przez bagna.' },
  { map: 'chmury', gang: 'Bezowi', cls: 'akrobata', look: {}, arms: ['parasol', 'wachlarz'], say: 'Chmury z bezy lubią znikać pod nogami. Policzcie, zanim skoczycie.' },
  { map: 'rzeka', gang: 'Mleczni flisacy', cls: 'szermierz', look: { hat: 'sombrero' }, arms: ['wlocznia', 'widelec'], say: 'Nie stójcie na herbatnikach, bo utoną razem z Wami.' },
  { map: 'kopalnia', boss: { name: 'Sztygar Karmel', weapon: 'lopata', gear: 'fartuch', bot: 3, hp: 4, look: { color: 14, hat: 'durszlak' } }, say: 'Sztygar Karmel zgasił światło. Wie, gdzie jest Tort, ale nie powie po dobroci.' },
  { map: 'lodowiec', gang: 'Zmarźlaki', cls: 'berserk', look: {}, arms: ['topor', 'trzepaczka'], say: 'Ślisko. Kto pierwszy zaatakuje, ten pierwszy pojedzie.' },
  { map: 'katakumby', gang: 'Sucharki', cls: 'cien', look: {}, arms: ['kosa', 'sztylet'], say: 'Tu leżą herbatniki sprzed wojny. Patrzcie pod nogi, podłoga ma zęby.' },
  { map: 'zatopione', gang: 'Topielcy', cls: 'szermierz', look: {}, arms: ['hak', 'wlocznia'], say: 'Gdy przyjdzie woda, machajcie rękami. Powietrza jest na cztery sekundy.' },
  { map: 'statek', boss: { name: 'Admirał Rodzynek', weapon: 'hak', gear: 'peleryna', bot: 3, hp: 4, look: { color: 11, hat: 'kapelusz' } }, say: 'Admirał Rodzynek wiózł Tort za morze. Na jego pokładzie nic nie stoi prosto.' },
  { map: 'mlyn', gang: 'Młynarczyki', cls: 'miotacz', look: { hat: 'kucharz' }, arms: ['walek', 'precel'], say: 'Gdy zacznie wiać mąka, nie rzucajcie. Wróci do Was.' },
  { map: 'dachy', gang: 'Kominiarze', cls: 'akrobata', look: { hat: 'cylinder' }, arms: ['pazury', 'bicz'], say: 'Ciepłe powietrze z kominów niesie wysoko. Kto chce zostać na ziemi, niech kucnie.' },
  { map: 'zamek', gang: 'Marcepanowa gwardia', cls: 'rycerz', gear: 'helm', look: {}, arms: ['tarcza', 'miecz'], say: 'Ściany są z wafla. Rąbcie, nie pytajcie.' },
  { map: 'fabryka', boss: { name: 'Dyrektorka Landryna', weapon: 'patelnia', gear: 'czekolada', bot: 3, hp: 5, look: { color: 8, hat: 'kokarda' } }, say: 'Dyrektorka Landryna chciała pokroić Tort na cukierki. Wstyd!' },
  { map: 'cyrk', gang: 'Trupa Precla', cls: 'malec', look: { hat: 'rogi' }, arms: ['precel', 'bomba'], say: 'Kto spada z wysoka, ten wyżej wraca. Taka jest cyrkowa prawda.' },
  { map: 'lustra', gang: 'Odbicia', cls: 'fechmistrz', look: {}, arms: ['katana', 'rozen'], say: 'Wejdziecie jednym lustrem, wyjdziecie drugim. Nie pytajcie, co jest pomiędzy.' },
  { map: 'pociag', gang: 'Konduktorzy', cls: 'szermierz', gear: 'kolczuga', look: { hat: 'cylinder' }, arms: ['kusza', 'lyzeczki'], say: 'Tort jedzie tym pociągiem! Uwaga na tunel, tam się nie skacze.' },
  { map: 'burza', boss: { name: 'Hrabina Beza', weapon: 'parasol', gear: 'sandaly', bot: 3, hp: 5, look: { color: 15, hat: 'korona' } }, say: 'Hrabina Beza ściągnęła pioruny. Najpierw znak na ziemi, potem huk. Macie sekundę.' },
  { map: 'wulkan', gang: 'Przypaleni', cls: 'berserk', look: { hat: 'swieczka' }, arms: ['kiscien', 'chochla'], say: 'Gejzer pod nogami to też winda. Pomyślcie o tym.' },
  { map: 'piec', gang: 'Spieczeni', cls: 'wampir', look: { hat: 'rogi' }, arms: ['noz', 'lopata', 'walek'], say: 'Stąd wyszliście i tu możecie skończyć. Nie stójcie na gorącym.' },
  { map: 'zegar', gang: 'Zegarmistrze', cls: 'fechmistrz', gear: 'plyta', look: {}, arms: ['katana', 'luk', 'miecz'], say: 'Tu wszystko chodzi równo. Poczekajcie na swój takt i biegiem.' },
  { map: 'kosmos', boss: { name: 'Król Lukier', weapon: 'walek', gear: 'mieta', bot: 3, hp: 5, look: { color: 5, hat: 'korona' } }, say: 'Król Lukier wyniósł Tort w kosmos, żeby go nikt nie zjadł. Ostatni bieg, dzieci.' },
];
export const LAST = TRIP.length - 4; // najdalszy etap, od którego można zacząć
export const levelOf = i => Math.min(4, 1 + Math.floor(i / 6));
export const END = 'Tort wrócił na stół! Babcia kroi. Pierwszy kawałek dla Was.';
