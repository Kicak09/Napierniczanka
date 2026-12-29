// Wygląd: kolor i czapka. Czysta ozdoba. Postacie mają być jak najprostsze, więc nic więcej tu nie ma.
export const COLORS = [
  ['#e8274b', 'malina'], ['#f08a1d', 'morela'], ['#f5cf2e', 'cytryna'], ['#7ecb33', 'agrest'], ['#1fa66a', 'mięta'], ['#23b9c9', 'niebieska galaretka'], ['#3f74e0', 'borówka'], ['#8a4fd8', 'śliwka'],
  ['#e65bb8', 'guma balonowa'], ['#a8122e', 'wiśnia'], ['#ff7a5c', 'brzoskwinia'], ['#c9e36b', 'kiwi'], ['#6fd6b0', 'pistacja'], ['#9ab4ff', 'lawenda'], ['#d0a05a', 'karmel'], ['#f2e6d8', 'śmietanka']];
export const TEAMS = [{ name: 'Maliny', color: '#e8274b' }, { name: 'Borówki', color: '#3f74e0' }, { name: 'Cytryny', color: '#f5cf2e' }, { name: 'Mięty', color: '#1fa66a' }];
export const HATS = [['brak', 'Bez czapki', 0], ['kucharz', 'Czapa kucharska', 80], ['wisienka', 'Wisienka', 80], ['swieczka', 'Świeczka', 80], ['garnek', 'Garnek', 120], ['korona', 'Korona z opłatka', 300], ['rogi', 'Rogaliki', 120], ['babeczka', 'Babeczka', 120], ['kapelusz', 'Kapelusz góralski', 160], ['wianek', 'Wianek', 160], ['durszlak', 'Durszlak', 160], ['irokez', 'Irokez z bezy', 200], ['cylinder', 'Cylinder z czekolady', 240], ['sombrero', 'Naleśnik', 160], ['kokarda', 'Kokarda', 80]].map(([id, name, price]) => ({ id, name, price }));
export const has = (list, id) => list.some(q => q.id === id);
