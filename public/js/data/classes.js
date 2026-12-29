// Klasy: każda ma zaletę i wadę. Liczby łączą się ze zbroją w silniku (patrz mix w world.js).
export const CLASSES = {
  szermierz: { name: 'Szermierz', plus: 'Żadnej słabości', minus: 'Żadnej sztuczki', desc: 'Wszystko zależy od Ciebie.' },
  lotrzyk: { name: 'Łotrzyk', plus: 'Biega o 12% szybciej i dalej się turla', minus: 'Zablokowany odlatuje daleko, zasięg o 2 piksele krótszy', desc: 'Wpada, dźga i już go nie ma.', run: 1.12, walk: 1.1, roll: 1.1, recoil: 1.4, reach: -2 },
  rycerz: { name: 'Rycerz', plus: 'Gardy nie da się przełamać ani wytrącić, trudno go przewrócić', minus: 'Biega o 10% wolniej i niżej skacze', desc: 'Stoi tam, gdzie stanął.', hold: 1, firm: 1, run: .9, jump: .95 },
  berserk: { name: 'Berserker', plus: 'Po zabójstwie 5 sekund szału: szybsze ciosy i bieg', minus: 'Parada trwa o połowę krócej', desc: 'Pierwszy trup go budzi, drugi rozpędza.', fury: 1, parry: -6 },
  akrobata: { name: 'Akrobata', plus: 'Drugi skok w powietrzu', minus: 'Garda zmienia się z opóźnieniem', desc: 'Rzadko bywa na ziemi.', dbl: 1, lag: 11 },
  fechmistrz: { name: 'Fechmistrz', plus: 'Dłuższa parada, a po niej błyskawiczny cios', minus: 'Biega o 8% wolniej', desc: 'Czeka na Twój błąd.', parry: 5, riposte: 1, run: .92 },
  miotacz: { name: 'Miotacz', plus: 'Rzuca o 40% dalej, a broń wraca do ręki po 2 sekundach', minus: 'Zasięg ciosu krótszy o 3 piksele', desc: 'Po co podchodzić?', thrR: 1.4, thrBack: 100, reach: -3 },
  olbrzym: { name: 'Olbrzym', plus: 'Większy: dalej sięga i mocniej odpycha', minus: 'Łatwiej go trafić, biega o 10% wolniej', desc: 'Duży cel z długą ręką.', scale: 1.16, push: 2, run: .9 },
  malec: { name: 'Malec', plus: 'Mały cel, wysokie ciosy mijają go w przysiadzie', minus: 'Krótsze ręce', desc: 'Trudno trafić coś, czego prawie nie ma.', scale: .84, walk: 1.06 },
  cien: { name: 'Cień', plus: 'Dłużej nietykalny w przewrocie, a w przysiadzie po chwili znika', minus: 'Wraca po śmierci o 30% dłużej', desc: 'Byłeś pewien, że tu stał.', ghost: 1, resp: 1.3 },
  alchemik: { name: 'Alchemik', plus: 'Moc broni i supermoc ładują się o połowę szybciej', minus: 'Wolniej wraca do gardy po ciosie', desc: 'Szermierka to dla niego przerwa między sztuczkami.', cdk: 1.5, rec: 3 },
  wampir: { name: 'Wampir', plus: 'Co drugie zabójstwo z rzędu daje tarczę na jeden cios', minus: 'Chodzi o 8% wolniej i niżej skacze', desc: 'Im dłużej żyje, tym trudniej go zabić.', feed: 1, walk: .92, jump: .95 },
};
export const CLASS_IDS = Object.keys(CLASSES);
