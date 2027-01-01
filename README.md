# Napierniczanka

Szermierka na telewizor, sterowana telefonami. Jeden cios i po walce. Przejmij pęd, przebiegnij przez całą mapę i wskocz na tort.

![Walka na Wzgórzu Burz](docs/walka.png)

To oryginalna gra w gatunku szybkich pojedynków na jeden cios. Ma własne postacie, bronie, mapy, grafikę i muzykę. Nie zawiera niczego z innych gier.

## Uruchomienie

**Windows, bez instalowania czegokolwiek:**

1. Pobierz [**Napierniczanka.exe**](https://github.com/Kicak09/Napierniczanka/releases/download/gra/Napierniczanka.exe) na komputer podłączony do telewizora.
2. Kliknij go dwa razy. Jeśli Windows pokaże niebieskie okno, wybierz **Więcej informacji → Uruchom mimo to** (plik nie ma płatnego podpisu).
3. Gdy zapyta o zaporę, zezwól na **sieci prywatne**. Bez tego telefony się nie połączą.
4. Gra otworzy się w przeglądarce. Kliknij **Zaczynamy**, potem **Pełny ekran**.
5. Gracze skanują kod QR telefonem. Muszą być w **tej samej sieci Wi-Fi** co komputer.

Czarne okno z adresem to serwer gry. Zostaw je otwarte, bo zamknięcie kończy zabawę.

**Mac, Linux albo wersja z kodu:** **Code → Download ZIP**, rozpakuj i kliknij dwa razy **START-Mac-Linux.command** (na Windows **START-Windows.bat**). Jeśli brakuje Node.js, skrypt sam pobierze go do folderu gry.

Podczas gry internet nie jest potrzebny. Najlepiej działa w Chrome lub Edge.

## Gdy telefon się nie łączy

- **Windows pyta o zaporę**: zaznacz sieci prywatne i zezwól.
- **Kod prowadzi pod zły adres**: kliknij „Nie działa? Pokaż inny adres” pod kodem.
- **Sieć dla gości** często blokuje połączenia między urządzeniami. Użyj zwykłej sieci albo hotspotu.
- **Dużo graczy**: komputer podłącz do routera kablem, a telefony trzymaj w sieci 5 GHz.
- **Połączenie się rwie**: kwadrat u góry kontrolera pokazuje jego jakość. Podejdź bliżej routera i wyłącz oszczędzanie baterii. Gdy gracie w najwyżej cztery osoby, gra zatrzyma się i poczeka, aż telefon wróci. W większej grupie postać stoi w miejscu. Nigdy nie przejmuje jej bot.
- **iPhone i pełny ekran**: otwórz stronę w Safari, potem **Udostępnij → Do ekranu początkowego** i uruchom grę z ikony.

## Sterowanie

| Przycisk | Działanie |
|---|---|
| Gałka | Chodzenie. Góra, środek i dół to **trzy wysokości gardy**. Dłużej w jedną stronę: bieg. |
| CIOS | Pchnięcie na wysokości gardy. W powietrzu z gałką w dół: kopniak, który przewraca. |
| UNIK | Bez kierunku: **parada**. W bok: przewrót pod ostrzem. W dół i w bok: wślizg. |
| RZUT | Broń leci na wysokości gardy. Potem walczysz pięściami, aż podniesiesz inną. |
| MOC | Zagranie Twojej broni. Odnawia się po chwili. |
| SKOK | Krótki lub wysoki, zależnie od przytrzymania. |
| SUPER | Twoja supermoc, gdy kapitan je włączy. Świeci, kiedy jest gotowa. |

**Telefon trzymaj poziomo.** Cały ekran telefonu (kontroler, sklep i ustawienia) jest ułożony w poziomie. Jeśli masz zablokowany obrót, obraz obróci się sam.

Przyciski możesz przesunąć i powiększyć: **Przyciski**. Jest też tryb dla leworęcznych. Można grać na klawiaturze (dwie osoby) i na padach. Pauza: Esc lub II na telefonie.

Pierwszy raz? Kliknij **Rozgrzewka**. Jedenaście krótkich zadań uczy wszystkiego, każdego w jego tempie.

## Postacie

Maksymalnie proste: smukła, płaska sylwetka w jednym kolorze, z dużych pikseli. Bez twarzy, cieni i obrysów. Tła mają po kilka przygaszonych barw. Dzięki temu z drugiego końca pokoju widać to, co ważne: kto jest kim i na jakiej wysokości trzyma broń.

## Zawartość

- **30 broni**, każda z własnym ruchem, mocą i słabością: od Szpady, Łuku i Katany po Bicz, Kosę, Hak na linie i Bomby
- **12 klas postaci**, każda z zaletą i wadą: Łotrzyk biega szybciej, ale łatwo go odrzucić, a Olbrzym sięga dalej, ale trudno w niego nie trafić
- **19 zbroi**, zawsze coś za coś. Najmocniejsza zatrzyma jeden cios na życie
- **12 supermocy**, które można włączyć albo zostawić wyłączone: Błysk, Spowolnienie, Kula ognia, Sobowtór i inne
- **24 mapy** o trudności od 1 do 5, każda z jedną własną zasadą. Do tortu biegnie się przez 2, 3 lub 4 ekrany
- 16 kolorów, czapki, okrzyk i **własne zdjęcie jako twarz**
- **9 trybów**, w tym drużynowe i wspólna obrona przed mrówkami
- **Turniej** z coraz trudniejszymi mapami, **drabinka** 1 na 1 i **Wyprawa** dla 1–4 osób: 24 etapy, 6 szefów, 23 ulepszenia
- **10 przypraw**, które zmieniają zasady, na przykład słaba grawitacja albo tylko rzuty
- **Trybuna**: kto czeka, ten typuje zwycięzcę, klaszcze i głosuje, co spadnie na planszę
- **Klasycznie**: jedno pole w ustawieniach zostawia samą szpadę, bez klas, zbroi i supermocy
- Do **16 graczy**. Boty wchodzą do gry tylko wtedy, gdy ustawisz je w polu **Boty** (do 10, cztery poziomy)

![Zbrojownia i kontroler w telefonie](docs/telefon.png)

### Mapy

| Trudność | Mapy |
|---|---|
| ★ | Rynek w Pierniczkowie, Spiżarnia (niskie sufity) |
| ★★ | Las cukrowych lasek (zarośla zasłaniają gardę), Kuchnia babci (trampoliny), Miodowe Bagna (miód skleja gardę), Chmury z bezy (platformy znikają w rytmie) |
| ★★★ | Mleczna Rzeka (tonące herbatniki), Waniliowy Lodowiec, Kopalnia Cukru (ciemność i wózki), Młyn Pod Zakalcem (wiatr i mąka), Zamek z marcepanu, Katakumby (kolce w podłodze), Dachy nocą (ciepłe powietrze z kominów), Zatopione Miasto (przypływ) |
| ★★★★ | Cyrk „Pod Preclem”, Fabryka Landrynek (taśmy i prasy), Wafelek Ekspres (tunel co 10 sekund), Statek Widmo (pokład się przechyla), Świątynia Luster (portale), Wzgórze Burz (pioruny) |
| ★★★★★ | Czekoladowy Wulkan, Wnętrze Pieca, Lukrowy Kosmos (słaba grawitacja), Wieża Zegarowa (koła zębate i wahadła) |

### Okruszki i zbrojownia

Za każdy mecz, także przegrany, dostajesz okruszki: 40 za udział, 20 za wygraną i do 20 za styl. Kupujesz za nie bronie (150, 250 lub 400), zbroje (200, 300 lub 400) i ozdoby (80–300). Okruszków nie da się kupić za prawdziwe pieniądze.

Klasy i supermoce są za darmo. Droższa broń jest inna, nie lepsza: w teście z 94 tysiącami pojedynków każda broń wygrywała od 46 do 57% starć, a klasy od 47 do 54%. Im dłuższa broń, tym wolniejszy zamach i tym dłużej się odsłaniasz, gdy ktoś ją zablokuje. Supermoce nie są idealnie równe: te, które atakują, wygrywają częściej niż te, które tylko pomagają. Codziennie dwie płatne bronie są na próbę za darmo, a w turnieju i drabince otwarte jest wszystko. Portfel jest w Twoim telefonie, więc przenosi się z imprezy na imprezę.

## Skąd te pomysły

[BURZA-MOZGOW.md](BURZA-MOZGOW.md) opisuje, co podpowiedziało dziesięciu krytyków i co z tego jest w grze.

## Dla ciekawych kodu

Bez bibliotek do instalowania: serwer Node.js tylko przekazuje wiadomości, a całą grę liczy przeglądarka na dużym ekranie.

```bash
node --test
```

- `public/js/sim` zasady i fizyka (działają bez ekranu), `public/js/gfx` rysowanie, `public/js/host` duży ekran, `public/js/pad` telefon, `public/js/data` liczby i teksty
- `node tools/balance.mjs` rozgrywa tysiące walk i pokazuje, czy bronie, klasy, zbroje i supermoce są równe (`bron`, `klasa`, `zbroja`, `moc`)
- `node tools/pary.mjs` pokazuje, jak wypada każda broń przeciw każdej, gdy gracze pilnują odległości tak jak ludzie (`bron`, `klasa`, `zbroja`, `moc`)
- `node tools/demo.mjs` składa grę w jeden plik HTML (potrzebuje `esbuild`)

Kroje pisma Tiny5 i Jersey są na licencji OFL, NoSleep.js i qrcode-generator na MIT. Licencje leżą obok plików.
