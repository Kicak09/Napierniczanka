// Boty rozgrywają pełne mecze: Bieg po tort na każdej mapie i każdy inny tryb. Mecz musi się skończyć, a liczby zostać liczbami.
import { test } from 'node:test';
import { run, team, MAP_IDS, MODES, MODE_IDS, assert } from './helpers.js';
import { TRIP, levelOf } from '../public/js/data/trip.js';
export function check(part) {
  MAP_IDS.forEach((map, i) => { if (i % 4 !== part) return;
    test(`Bieg po tort: ${map}`, () => { const w = run({ map, mode: 'lina', players: team(4).map((q, k) => ({ ...q, bot: 3, team: k % 2 })), seed: 11 + i, options: { rounds: 1 } }); assert.ok(w.over, 'mecz się nie skończył'); assert.equal(Math.max(...w.wins), 1); assert.ok(w.fighters.some(f => f.st.kills)); });
    MODE_IDS.forEach((mode, k) => { if (mode !== 'lina' && (k + i) % 3 === 0) test(`${MODES[mode].name}: ${map}`, () => { const w = run({ map, mode, players: team(6).map((q, z) => ({ ...q, team: MODES[mode].force ? z % 2 : undefined })), seed: 5 + k, options: { time: 60, lives: 2 } }); assert.ok(w.over, 'mecz się nie skończył'); assert.equal(w.results.length, 6); assert.ok(w.results.some(r => r.place === 1)); }); });
  });
  TRIP.forEach((s, i) => { if (s.boss && (i >> 2) % 4 === part) test('Szef: ' + s.boss.name, () => { let won = 0; for (let k = 1; k <= 6; k++) { const w = run({ map: s.map, mode: 'szef', players: team(2).map(q => ({ ...q, bot: 4, weapon: 'rozen', gear: 'brak', team: 1 })), seed: k * 7, options: { boss: s.boss, lives: 4, botLevel: levelOf(i) } }); assert.ok(w.over); if (w.won) won++; } assert.ok(won > 0, 'szef nie do pokonania'); }); });
}
