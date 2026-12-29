// Teksty: podpowiedzi po śmierci, okrzyki, tytuły po meczu.
const B = ['GÓRĄ', 'ŚRODKIEM', 'DOŁEM'], G = ['gałka w górę', 'gałka na środku', 'gałka w dół'];
export function deathHint(d) {
  switch (d.cause) {
    case 'cios': return `Cios ${B[d.band]}. Zablokuje go ${G[d.band]}.`;
    case 'rzut': return d.band === 0 ? 'Rzut GÓRĄ. Kucnij albo zablokuj gałką w górę.' : `Rzut ${B[d.band]}. Zablokuj: ${G[d.band]}, albo przeskocz.`;
    case 'moc': return `Moc: ${d.spec}. Zatrzyma ją parada albo przewrót.`;
    case 'dobicie': return 'Dobity na ziemi. Po upadku odturlaj się UNIKIEM.';
    case 'przepasc': return 'Spadłeś. Przytrzymaj SKOK, żeby skoczyć dalej.';
    case 'plyn': return 'Rozmokłeś. Tam się nie pływa.';
    case 'prasa': return 'Prasa. Uciekaj, gdy zaczyna drżeć.';
    case 'ogien': return d.by ? 'Kula ognia. Przeturlaj się pod nią albo ją sparuj.' : 'Płomień. Czekaj, aż palnik zgaśnie.';
    case 'kolce': return 'Kolce. Najpierw widać czubki, potem wyskakują.';
    case 'piorun': return 'Piorun. Zejdź ze znaku na ziemi.';
    case 'krazek': return 'Radełko. Przeskocz je albo przeczekaj.';
    case 'wozek': return 'Wózek. Skacz, gdy miga lampa.';
    case 'wybuch': return 'Wybuch. Trzymaj się dalej.';
    case 'piec': return 'Piec zwęża arenę. Trzymaj się środka.';
    default: return 'Kruche to życie.';
  }
}
export const CHEERS = {
  kill: ['Ale się pokruszył!', 'Dżem dobry!', 'Po piernikach.', 'Upieczony na amen.', 'Zakalec życiowy.', 'Kruchy był z niego gość.', 'Nadziany, choć biedny.', 'Ciasto nie wybacza.', 'Skończył w okruchach.', 'Deser podano!'],
  walek: ['Wałkiem go, wałkiem!', 'Cienki jak naleśnik.', 'Rozwałkowany.'], rzut: ['Dostawa do rąk własnych!', 'Przesyłka doręczona.', 'Z daleka, ale z sercem.'], parada: ['Oddaj to, dziecko.', 'Ładnie to tak dźgać?', 'Garda jak u babci.'],
  plyn: ['Mleko się rozlało.', 'Za długo moczony.', 'Rozmokła sprawa.'], ogien: ['Przypalony ze wstydu.', 'Chrupiący na brzegach.'], prasa: ['Ubity na sztywno.', 'Wafelek.'], przepasc: ['Poszukajcie go pod stołem.', 'Zasada pięciu sekund!'],
  seria: ['Seria jak z blachy!', 'Kto go upiekł?!', 'Trzy pierniki, jeden rożen!', 'Taca pełna!'], zemsta: ['Zemsta najlepsza na zimno.', 'Rachunek wyrównany.'],
};
const pl = (n, a, b, c) => n + ' ' + (n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? b : c);
// [licznik, tytuł, opis, próg]
export const TITLES = [
  ['kills', 'Cukiernik', v => pl(v, 'pokruszony', 'pokruszonych', 'pokruszonych'), 1], ['parries', 'Żelazna babcia', v => pl(v, 'parada', 'parady', 'parad'), 1], ['throwKills', 'Listonosz', v => pl(v, 'trafienie rzutem', 'trafienia rzutem', 'trafień rzutem'), 1], ['streak', 'Prosto z pieca', v => 'seria ' + pl(v, 'zabójstwa', 'zabójstw', 'zabójstw'), 3], ['trips', 'Skórka od banana', v => pl(v, 'przewrócony', 'przewróconych', 'przewróconych'), 2],
  ['drown', 'Rozmoczony', v => `${v} × wpadł do płynu`, 1], ['falls', 'Zasada pięciu sekund', v => `${v} × spadł`, 1], ['burn', 'Przypalony spód', v => `${v} × w ogniu`, 1], ['crushed', 'Wafelek', v => `${v} × sprasowany`, 1], ['deaths', 'Kruszonka', v => pl(v, 'śmierć', 'śmierci', 'śmierci'), 3], ['disarmed', 'Maślane rączki', v => `${v} × bez broni`, 2],
];
export const BOT_NAMES = ['Pan Cynamon', 'Kruszynka', 'Imbirek', 'Babcia Zosia', 'Karmelek', 'Ciachoś', 'Rogal', 'Makowiec', 'Pączuś', 'Bułczyna', 'Sękacz', 'Keks', 'Faworek', 'Mazurek', 'Strudel', 'Piegus'];
export const BANDS = B;
