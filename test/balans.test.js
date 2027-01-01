// Żadna broń nie może po prostu wygrywać. Symulowani gracze walczą w kilku stylach, a wynik liczy się dla najlepszego stylu obu stron.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { series, value } from '../tools/pary.mjs';
import { STYLES } from '../tools/gracz.mjs';
import { WEAPON_IDS } from '../public/js/data/weapons.js';
const RIVALS = ['rozen', 'miecz', 'sztylet', 'widelec', 'topor', 'wlocznia'];
test('każda broń wygrywa od 35 do 65% starć z podstawowymi', () => { let s = 1; for (const a of WEAPON_IDS) { const l = RIVALS.filter(b => b !== a).map(b => value(STYLES.map((_, i) => STYLES.map((_, j) => series(a, b, i, j, 12, ++s))))), m = l.reduce((q, v) => q + v, 0) / l.length; assert.ok(m > .35 && m < .65, `${a}: ${Math.round(m * 100)}%`); } });
