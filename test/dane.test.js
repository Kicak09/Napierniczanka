// Spójność danych: bronie, stroje, mapy, wyprawa, teksty i portfel w telefonie.
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAP_IDS, WEAPON_IDS, GEAR_IDS, assert } from './helpers.js';
import { MAPS } from '../public/js/data/maps.js';
import { WEAPONS, GEAR } from '../public/js/data/weapons.js';
import { HATS, COLORS } from '../public/js/data/cosmetics.js';
import { TRIP, levelOf } from '../public/js/data/trip.js';
import { deathHint, BOT_NAMES } from '../public/js/data/texts.js';
import { Level } from '../public/js/sim/level.js';
import { Buf } from '../public/js/gfx/pixel.js';
import { drawBody, idle, BW, BH } from '../public/js/gfx/fighterArt.js';
import { Wallet, trials, priceOf, START } from '../public/js/pad/wallet.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(path.join(d, f.name)) : [path.join(d, f.name)]);

test('każda broń ma opis, słabość i sensowną cenę', () => { for (const id of WEAPON_IDS) { const w = WEAPONS[id]; for (const k of ['name', 'desc', 'spec', 'sd', 'weak']) assert.ok(w[k], `${id}.${k}`); assert.ok([0, 150, 250, 400].includes(w.price)); } assert.equal(WEAPON_IDS.filter(k => !WEAPONS[k].price).length, 3); });
test('każdy strój coś daje i coś zabiera', () => { for (const id of GEAR_IDS) if (id !== 'brak') { assert.ok(GEAR[id].plus && GEAR[id].minus, id); assert.equal(GEAR[id].price, 200); } });
test('16 map, trudność rośnie od 1 do 5, obie strony są lustrzane', () => {
  assert.equal(MAP_IDS.length, 16); for (let d = 1; d <= 5; d++) assert.ok(MAP_IDS.some(m => MAPS[m].diff === d)); const l = MAP_IDS.map(m => MAPS[m].diff); assert.deepEqual(l, l.slice().sort());
  for (const id of MAP_IDS) { const L = new Level(id, true); assert.ok(L.w > 3000, id); for (let x = 24; x < L.w / 2; x += 16) assert.equal(L.floor(x), L.floor(L.w - x), `${id} x=${x}`); }
});
test('wyprawa: 16 etapów, szef co czwarty, mapy istnieją', () => { assert.equal(TRIP.length, 16); TRIP.forEach((s, i) => { assert.ok(MAPS[s.map], s.map); assert.equal(!!s.boss, i % 4 === 3, 'etap ' + (i + 1)); assert.ok(s.say); assert.ok(levelOf(i) >= 1 && levelOf(i) <= 4); }); });
test('podpowiedź po każdej śmierci, imiona mieszczą się w polu', () => { for (const cause of ['cios', 'rzut', 'moc', 'dobicie', 'przepasc', 'plyn', 'prasa', 'ogien', 'krazek', 'wozek', 'wybuch', 'piec', '?']) for (const band of [0, 1, 2]) { const s = deathHint({ cause, band, spec: 'Hak' }); assert.ok(s.length > 8 && !/undefined/.test(s), s); } for (const n of BOT_NAMES) assert.ok(n.length <= 12, n); assert.equal(COLORS.length, 16); });
test('portfel: zakup, brak środków, wypłata liczona raz', () => {
  const box = {}, store = { get: k => box[k] ?? null, set: (k, v) => { box[k] = v; } }, w = new Wallet(store); assert.equal(w.c, START); assert.ok(w.buy('weapon', 'widelec')); assert.equal(w.c, START - 150); assert.ok(!w.buy('weapon', 'widelec')); assert.ok(!w.buy('weapon', 'tluczek'));
  assert.ok(w.pay(60, 'a')); assert.ok(!w.pay(60, 'a')); assert.equal(w.c, 60); const again = new Wallet(store); assert.equal(again.c, 60); assert.ok(again.has('weapon', 'widelec')); assert.ok(!again.pay(60, 'a')); w.pay(1e9, 'b'); assert.equal(w.c, 560); box['pierniki-portfel'] = '{zepsute'; assert.equal(new Wallet(store).c, START);
});
test('portfel oddaje okruszki za ozdoby, których już nie ma', () => {
  const box = { 'pierniki-portfel': JSON.stringify({ c: 10, own: ['face:okulary', 'icing:paski', 'hat:korona', 'weapon:walek'], seen: [] }) }, store = { get: k => box[k] ?? null, set: (k, v) => { box[k] = v; } };
  for (let i = 0; i < 2; i++) { const w = new Wallet(store); assert.equal(w.c, 250); assert.deepEqual(w.own, ['hat:korona', 'weapon:walek']); }
});
test('postacie są proste: jeden kolor, ton na dalszą rękę i nogę, oczy', () => {
  const count = (look, over = {}) => { const b = new Buf(BW, BH); drawBody(b, look, idle({ w: null, ...over }), .3); return new Set([...b.px].filter(Boolean)).size; };
  for (let color = 0; color < COLORS.length; color++) for (const act of ['free', 'att', 'parry', 'slide', 'win']) assert.ok(count({ color, hat: 'brak', gear: 'brak' }, { act, t: 6, A: { band: 1, s: 5, a: 3, r: 10 } }) <= 3, `${COLORS[color][1]} ${act}`);
  for (const gear of GEAR_IDS) assert.ok(count({ color: 0, hat: 'brak', gear }) <= 4, gear); for (const { id } of HATS) assert.ok(count({ color: 0, hat: id, gear: 'brak' }) <= 5, id);
});
test('dwie bronie dnia są płatne, różne i takie same przez cały dzień', () => { for (let d = 0; d < 60; d++) { const day = new Date(2027, 0, 1 + d, 9), [a, b] = trials(day); assert.notEqual(a, b); assert.ok(priceOf('weapon', a) && priceOf('weapon', b)); assert.deepEqual(trials(new Date(2027, 0, 1 + d, 23)), [a, b]); } });
test('nic w sklepie nie jest za prawdziwe pieniądze, ceny ozdób są w widełkach', () => { for (const q of HATS) assert.ok(q.price === 0 || q.price >= 80 && q.price <= 300, q.id); });
test('gra nie używa cudzych nazw ani adresów z internetu', () => { for (const f of files(path.join(root, 'public')).filter(f => /\.(js|html|css)$/.test(f) && !f.includes('vendor'))) { const s = fs.readFileSync(f, 'utf8'); assert.ok(!/nidhogg/i.test(s), f); assert.ok(!/https?:\/\/(?!www\.w3\.org)[a-z]/i.test(s), f + ' odwołuje się do internetu'); } });
test('każdy import w public/js wskazuje istniejący plik', () => { for (const f of files(path.join(root, 'public/js'))) for (const [, p] of fs.readFileSync(f, 'utf8').matchAll(/(?:import|from)\s+'([./][^']+)'/g)) assert.ok(fs.existsSync(p[0] === '/' ? path.join(root, 'public', p) : path.join(path.dirname(f), p)), `${f} -> ${p}`); });
