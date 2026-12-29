// Turniej, drabinka i wyprawa bez ekranu.
import { test } from 'node:test';
import { MODES, assert } from './helpers.js';
import { MAPS } from '../public/js/data/maps.js';
import { Turniej, Drabinka, Wyprawa } from '../public/js/plans.js';
import { rng } from '../public/js/gfx/pixel.js';

test('turniej: tryby się nie powtarzają pod rząd, trudność rośnie, finał liczy się podwójnie', () => {
  for (let s = 1; s < 60; s++) for (const n of [3, 6, 12]) for (const k of [2, 3, 8]) { const t = new Turniej(n, rng(s * 77)); let last = '', d0 = 0; for (let i = 0; i < n; i++) { const q = t.next(k); assert.ok(MODES[q.mode].min <= k && !MODES[q.mode].coop, q.mode); if (k > 2) assert.notEqual(q.mode, last); last = q.mode; const d = MAPS[q.map].diff; if (i === 0) d0 = d; if (i === n - 1) { assert.ok(d > d0); assert.ok(q.double); } t.award([{ id: 1, place: 1 }, { id: 2, place: 2 }]); } assert.ok(t.done); const tb = t.table(); assert.equal(tb[0].id, 1); assert.equal(tb[0].v, 10 * (n + 1)); assert.equal(tb[1].place, 2); }
});
test('drabinka: od 2 do 16 graczy zawsze wyłania jednego mistrza', () => {
  for (let n = 2; n <= 16; n++) { const ids = Array.from({ length: n }, (_, i) => i + 1), d = new Drabinka(ids, rng(n * 31)); let m = 0; while (!d.done) { const c = d.current(); assert.ok(c && c.a && c.b && c.a !== c.b, 'para ' + n); assert.ok(MAPS[d.map()]); assert.ok(d.name(c.r)); d.report(m % 2 ? c.a : c.b); assert.ok(++m < 20); } assert.equal(m, n - 1); assert.ok(ids.includes(d.champion)); }
});
test('wyprawa: 16 wygranych to koniec, 3 porażki to koniec, ulepszenia się nie powtarzają', () => {
  const w = new Wyprawa(0, rng(5)); for (let i = 0; i < 16; i++) { assert.ok(w.now); w.report(true); if (i < 15) { assert.ok(new Set(w.offer).size === w.offer.length && w.offer.length >= (i < 13 ? 2 : 1)); assert.ok(!w.choose('nie ma')); assert.ok(w.choose(w.offer.find(p => p !== 'serce') || 'serce')); } } assert.ok(w.done && w.won); assert.equal(new Set(w.perks).size, w.perks.length);
  const p = new Wyprawa(0, rng(9)); p.report(false); p.report(false); assert.ok(!p.done); p.report(false); assert.ok(p.done && !p.won); const c = new Wyprawa(8, rng(3)); assert.equal(c.stage, 8); assert.equal(c.perks.length, 4); assert.equal(c.checkpoint, 8);
});
test('każde ulepszenie z wyprawy naprawdę coś zmienia', async () => {
  const { World } = await import('./helpers.js'), { PERKS, PERK_IDS } = await import('../public/js/data/modes.js'); assert.ok(PERK_IDS.length >= 13);
  const w = new World({ map: 'rynek', mode: 'lina', players: [{ id: 1, name: 'A', weapon: 'rozen', team: 0, perks: PERK_IDS }, { id: 2, name: 'B', weapon: 'rozen', team: 1 }] }), [a, b] = w.fighters; for (const k of PERK_IDS) if (PERKS[k].G) for (const [q, v] of Object.entries(PERKS[k].G)) { assert.equal(a.G[q], v, k); assert.notEqual(b.G[q], v, k); } assert.ok(a.glaze > b.glaze);
});
