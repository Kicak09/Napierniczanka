# Napierniczanka

Szermierka piernikami na telewizor, sterowana telefonami. Jeden cios i po pierniku. Przejmij pęd, przebiegnij przez całą mapę i wskocz na tort.

![Walka na rynku](docs/walka.png)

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
- **Połączenie się rwie**: kwadrat u góry kontrolera pokazuje jego jakość. Podejdź bliżej routera i wyłącz oszczędzanie baterii. Telefon sam wraca do walki, a przez ten czas gra za Ciebie bot.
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

Przyciski w telefonie możesz przesunąć i powiększyć: **Ułóż przyciski**. Jest też tryb dla leworęcznych. Można grać na klawiaturze (dwie osoby) i na padach. Pauza: Esc lub II na telefonie.

Pierwszy raz? Kliknij **Rozgrzewka**. Jedenaście krótkich zadań uczy wszystkiego, każdego w jego tempie.

## Postacie

Maksymalnie proste: płaska sylwetka w jednym kolorze, okrągła głowa, dwie kropki oczu. Bez cieni, obrysów i min. Dzięki temu z drugiego końca pokoju widać to, co ważne: kto jest kim i na jakiej wysokości trzyma broń.

## Zawartość

- **14 broni**, każda z własnym ruchem, mocą i słabością: od Rożna i Trzepaczki po Łopatę piekarską i Rękaw cukierniczy
- **7 strojów**, zawsze coś za coś, oraz 16 kolorów, czapki, okrzyk i **własne zdjęcie jako twarz**
- **16 map** o trudności od 1 do 5, każda z jedną własną zasadą
- **9 trybów**, w tym drużynowe i wspólna obrona przed mrówkami
- **Turniej** z coraz trudniejszymi mapami, **drabinka** 1 na 1 i **Wyprawa** dla 1–4 osób: 16 etapów, 4 szefów, ulepszenia
- **10 przypraw**, które zmieniają zasady, na przykład słaba grawitacja albo tylko rzuty
- **Trybuna**: kto czeka, ten typuje zwycięzcę, klaszcze i głosuje, co spadnie na kuchnię
- Do **16 graczy**, brakujących zastąpią boty na czterech poziomach

![Zbrojownia w telefonie i poczekalnia](docs/telefon.png)

### Mapy

| Trudność | Mapy |
|---|---|
| ★ | Rynek w Pierniczkowie, Spiżarnia (niskie sufity) |
| ★★ | Las cukrowych lasek (zarośla zasłaniają gardę), Kuchnia babci (trampoliny), Miodowe Bagna (miód skleja gardę) |
| ★★★ | Mleczna Rzeka (tonące herbatniki), Waniliowy Lodowiec, Kopalnia Cukru (ciemność i wózki), Młyn Pod Zakalcem (wiatr i mąka), Zamek z marcepanu |
| ★★★★ | Cyrk „Pod Preclem”, Fabryka Landrynek (taśmy i prasy), Wafelek Ekspres (tunel co 10 sekund) |
| ★★★★★ | Czekoladowy Wulkan, Wnętrze Pieca, Lukrowy Kosmos (słaba grawitacja) |

### Okruszki i zbrojownia

Za każdy mecz, także przegrany, dostajesz okruszki: 40 za udział, 20 za wygraną i do 20 za styl. Kupujesz za nie bronie (150, 250 lub 400), stroje (200) i ozdoby (80–300). Okruszków nie da się kupić za prawdziwe pieniądze.

Droższa broń jest inna, nie lepsza. W teście na blisko 12 tysiącach pojedynków między botami każda wygrywała od 44 do 53% z nich. Codziennie dwie płatne bronie są na próbę za darmo, a w turnieju i drabince otwarte jest wszystko. Portfel jest w Twoim telefonie, więc przenosi się z imprezy na imprezę.

## Skąd te pomysły

[BURZA-MOZGOW.md](BURZA-MOZGOW.md) opisuje, co podpowiedziało dziesięciu krytyków i co z tego jest w grze.

## Dla ciekawych kodu

Bez bibliotek do instalowania: serwer Node.js tylko przekazuje wiadomości, a całą grę liczy przeglądarka na dużym ekranie.

```bash
node --test
```

- `public/js/sim` zasady i fizyka (działają bez ekranu), `public/js/gfx` rysowanie, `public/js/host` duży ekran, `public/js/pad` telefon, `public/js/data` liczby i teksty
- `node tools/balance.mjs` rozgrywa tysiące walk i pokazuje, czy bronie są równe
- `node tools/demo.mjs` składa grę w jeden plik HTML (potrzebuje `esbuild`)

Kroje pisma Tiny5 i Jersey są na licencji OFL, NoSleep.js i qrcode-generator na MIT. Licencje leżą obok plików.
