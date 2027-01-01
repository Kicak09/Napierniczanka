// Supermoce: opcja w przepisie na wieczór. Pasek ładuje się z czasem, za trafienia, parady i po śmierci.
export const POWERS = {
  blysk: { name: 'Błysk', desc: 'Pojawiasz się za plecami najbliższego przeciwnika.' },
  czas: { name: 'Spowolnienie', desc: 'Przez 2,5 sekundy przeciwnicy ruszają się dwa razy wolniej.', dur: 150 },
  kula: { name: 'Kula ognia', desc: 'Leci na każdej wysokości. Garda nie pomaga. Przewrót tak, a parada odsyła ją z powrotem.' },
  sobowtor: { name: 'Sobowtór', desc: 'Twój cień biegnie przodem i dźga środkiem.' },
  niewidka: { name: 'Niewidzialność', desc: 'Znikasz na 4 sekundy.', dur: 240 },
  fala: { name: 'Fala', desc: 'Przewraca wszystkich dookoła i odbija lecącą broń.' },
  skrzydla: { name: 'Skrzydła', desc: 'Przez 4 sekundy skaczesz w powietrzu bez końca.', dur: 240 },
  piorun: { name: 'Piorun', desc: 'Celuje w najbliższego przeciwnika i po chwili uderza. Znak na ziemi pokazuje gdzie.' },
  magnes: { name: 'Magnes', desc: 'Wyrywa broń wszystkim w pobliżu.' },
  szal: { name: 'Szał', desc: 'Przez 5 sekund bijesz i biegasz szybciej.', dur: 300 },
  mroz: { name: 'Mróz', desc: 'Zamraża przeciwników tuż przed Tobą na pół sekundy.' },
  wzrost: { name: 'Wzrost', desc: 'Przez 5 sekund jesteś ogromny, przełamujesz gardę i wytrzymujesz jeden cios.', dur: 300 },
};
export const POWER_IDS = Object.keys(POWERS);
