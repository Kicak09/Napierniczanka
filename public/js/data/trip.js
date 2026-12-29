// Wyprawa: 16 etapów, co czwarty z szefem. Kto pilnuje mapy, jak wygląda i co mówi Babcia.
export const TRIP = [
  { map: 'rynek', gang: 'Straż miejska', look: { hat: 'garnek', icing: 'paski', face: 'zly' }, arms: ['rozen'], say: 'Wielki Tort zniknął w noc przed jubileuszem! Straż myśli, że to Wy. Biegnijcie!' },
  { map: 'spizarnia', gang: 'Słoikowi', look: { hat: 'babeczka', icing: 'kratka', face: 'usmiech' }, arms: ['lyzeczki', 'noz'], say: 'Ślad okruchów prowadzi do spiżarni. Schylcie głowy.' },
  { map: 'las', gang: 'Leśne Laski', look: { hat: 'wianek', icing: 'ludowy', face: 'jezyk' }, arms: ['laska', 'wykalaczki'], say: 'W tej trawie nic nie widać. Oni to lubią.' },
  { map: 'kuchnia', boss: { name: 'Baron Zakalec', weapon: 'tluczek', gear: 'marcepan', bot: 2, hp: 3, look: { color: 7, hat: 'cylinder', icing: 'muszka', face: 'opaska' } }, say: 'To Baron Zakalec! Nigdy nie wyrósł i ma o to żal do całego świata.' },
  { map: 'bagna', gang: 'Miodziarze', look: { hat: 'kapelusz', icing: 'paski', face: 'smutny' }, arms: ['rekaw', 'chochla'], say: 'Baron tylko pilnował drogi. Tort pojechał przez bagna.' },
  { map: 'rzeka', gang: 'Mleczni flisacy', look: { hat: 'sombrero', icing: 'paski', face: 'zeby' }, arms: ['lopata', 'widelec'], say: 'Nie stójcie na herbatnikach, bo utoną razem z Wami.' },
  { map: 'lodowiec', gang: 'Zmarźlaki', look: { hat: 'irokez', icing: 'zamek', face: 'zly' }, arms: ['rozen', 'trzepaczka'], say: 'Ślisko. Kto pierwszy zaatakuje, ten pierwszy pojedzie.' },
  { map: 'kopalnia', boss: { name: 'Sztygar Karmel', weapon: 'lopata', gear: 'fartuch', bot: 3, hp: 4, look: { color: 14, hat: 'durszlak', icing: 'zamek', face: 'zeby' } }, say: 'Sztygar Karmel zgasił światło. Wie, gdzie jest Tort, ale nie powie po dobroci.' },
  { map: 'mlyn', gang: 'Młynarczyki', look: { hat: 'kucharz', icing: 'klasyk', face: 'usmiech' }, arms: ['walek', 'precel'], say: 'Gdy zacznie wiać mąka, nie rzucajcie. Wróci do Was.' },
  { map: 'zamek', gang: 'Marcepanowa gwardia', look: { hat: 'garnek', icing: 'serce', face: 'zly' }, arms: ['widelec', 'laska'], say: 'Ściany są z wafla. Rąbcie, nie pytajcie.' },
  { map: 'cyrk', gang: 'Trupa Precla', look: { hat: 'rogi', icing: 'muszka', face: 'jezyk' }, arms: ['precel', 'patelnia'], say: 'Kto spada z wysoka, ten wyżej wraca. Taka jest cyrkowa prawda.' },
  { map: 'fabryka', boss: { name: 'Dyrektorka Landryna', weapon: 'patelnia', gear: 'czekolada', bot: 3, hp: 5, look: { color: 8, hat: 'kokarda', icing: 'serce', face: 'okulary' } }, say: 'Dyrektorka Landryna chciała pokroić Tort na cukierki. Wstyd!' },
  { map: 'pociag', gang: 'Konduktorzy', look: { hat: 'cylinder', icing: 'zamek', face: 'okulary' }, arms: ['wykalaczki', 'lyzeczki'], say: 'Tort jedzie tym pociągiem! Uwaga na tunel, tam się nie skacze.' },
  { map: 'wulkan', gang: 'Przypaleni', look: { hat: 'swieczka', icing: 'szkielet', face: 'zeby' }, arms: ['tluczek', 'chochla'], say: 'Gejzer pod nogami to też winda. Pomyślcie o tym.' },
  { map: 'piec', gang: 'Spieczeni', look: { hat: 'rogi', icing: 'szkielet', face: 'zly' }, arms: ['noz', 'lopata', 'walek'], say: 'Stąd wyszliście i tu możecie skończyć. Nie stójcie na gorącym.' },
  { map: 'kosmos', boss: { name: 'Król Lukier', weapon: 'walek', gear: 'mieta', bot: 3, hp: 5, look: { color: 5, hat: 'korona', icing: 'ludowy', face: 'zly' } }, say: 'Król Lukier wyniósł Tort w kosmos, żeby go nikt nie zjadł. Ostatni bieg, dzieci.' },
];
export const levelOf = i => Math.min(4, 1 + Math.floor(i / 4));
export const END = 'Tort wrócił na stół! Babcia kroi. Pierwszy kawałek dla Was.';
