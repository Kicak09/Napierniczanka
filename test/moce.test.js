// Klasy, zbroje, supermoce i nowe bronie: każda obietnica z opisu sprawdzona w pojedynku.
import { test } from 'node:test';
import { World, noInput, assert } from './helpers.js';
import { POWERS, POWER_IDS } from '../public/js/data/powers.js';
import { CLASS_IDS } from '../public/js/data/classes.js';
const duel = (a = {}, b = {}, gap = 40, o = {}) => {
  const w = new World({ map: 'rynek', mode: 'rzeznia', players: [{ id: 1, name: 'A', weapon: 'rozen', ...a }, { id: 2, name: 'B', weapon: 'rozen', ...b }], options: { time: 300, goal: 99, ...o } }), [f, e] = w.fighters, x = w.L.w / 2;
  f.x = x - gap / 2; e.x = x + gap / 2; for (const q of [f, e]) { q.y = w.L.floor(q.x); q.inv = 0; q.vx = 0; q.cd = 0; } f.face = 1; e.face = -1; w.events.length = 0; return { w, f, e };
};
const go = (w, n, fa = () => ({}), fb = () => ({})) => { const ev = []; for (let i = 0; i < n; i++) { w.step(new Map([[1, { ...noInput(), ...fa(i) }], [2, { ...noInput(), ...fb(i) }]])); ev.push(...w.events); w.events.length = 0; } return ev; };
const hold = (q, n, p) => i => i === n ? { ...q, ...p } : q, kills = ev => ev.filter(q => q.k === 'kill').length;

test('supermoc działa tylko przy włączonej opcji i pełnym pasku', () => {
  const press = i => i === 5 ? { pp: 1 } : {}; for (const [supers, sup, ok] of [[true, 100, true], [true, 60, false], [false, 100, false]]) { const { w, f } = duel({ power: 'szal' }, {}, 200, { supers }); f.sup = sup; assert.equal(go(w, 20, press).some(q => q.k === 'power'), ok, `${supers} ${sup}`); }
});
test('każda supermoc się odpala, zeruje pasek i mija po swoim czasie', () => {
  for (const power of POWER_IDS) { const { w, f } = duel({ power }, {}, 90, { supers: true }); f.sup = 100; const ev = go(w, 24, i => i === 2 ? { pp: 1 } : {}); assert.ok(ev.some(q => q.k === 'power' && q.p === power), power); assert.ok(f.sup < 10, power); go(w, (POWERS[power].dur || 0) + 60); assert.equal(f.sT, 0, power); assert.equal(f.sK, '', power); assert.equal(f.scale, 1, power); assert.ok(Number.isFinite(f.x) && Number.isFinite(f.y), power); }
});
test('Błysk stawia za plecami, Magnes wyrywa broń, Fala przewraca, Mróz zatrzymuje', () => {
  const use = (power, gap) => { const q = duel({ power }, {}, gap, { supers: true }); q.f.sup = 100; go(q.w, 14, i => i === 0 ? { pp: 1 } : {}); return q; };
  { const { f, e } = use('blysk', 120); assert.ok(f.x > e.x && f.face === -1); } { const { e } = use('magnes', 120); assert.equal(e.w, null); } { const { e } = use('fala', 70); assert.equal(e.act, 'down'); } { const { e } = use('mroz', 90); assert.ok(e.ice > 0 && e.act === 'stun'); }
});
test('Kula ognia omija gardę, a parada odsyła ją do właściciela', () => { const shot = fb => { const q = duel({ power: 'kula' }, {}, 110, { supers: true }); q.f.sup = 100; return go(q.w, 60, i => i === 0 ? { pp: 1 } : {}, fb).filter(e => e.k === 'kill').map(e => e.id); }; assert.deepEqual(shot(() => ({})), [2]); assert.deepEqual(shot(i => i === 22 ? { pd: 1 } : {}), [1]); });
test('Hełm, Nagolenniki i Zbroja płytowa zatrzymują dokładnie jeden cios na życie', () => {
  for (const [gear, y, his] of [['helm', -1, 0], ['nagolenniki', 1, 0], ['plyta', 0, -1]]) { const { w, f, e } = duel({}, { gear }, 40), hit = () => { f.x = e.x - 40; f.vx = e.vx = 0; e.inv = 0; f.inv = 0; w.set(f, 'free'); w.set(e, 'free'); e.w = 'rozen'; e.face = -1; return go(w, 40, hold({ y }, 14, { pa: 1 }), () => ({ y: his })); }; assert.equal(kills(hit()), 0, gear + ' pierwszy cios'); assert.equal(kills(hit()), 1, gear + ' drugi cios'); }
});
test('Kolczuga: rzut tylko przewraca', () => { for (const [gear, n] of [['kolczuga', 0], ['brak', 1]]) { const { w } = duel({}, { gear }, 130); assert.equal(kills(go(w, 60, hold({ y: 0 }, 12, { pu: 1 }), () => ({ y: -1 }))), n, gear); } });
test('Miecz wybija broń z gardy, a szpada nie', () => { for (const [weapon, out] of [['miecz', true], ['rozen', false]]) { const { w, e } = duel({ weapon }, {}, 40); assert.equal(go(w, 40, hold({ y: 0 }, 12, { pa: 1 })).some(q => q.k === 'disarm' && q.id === e.id), out, weapon); } });
test('Kiścień omija gardę, parada go zatrzymuje', () => { const hit = fb => { const { w } = duel({ weapon: 'kiscien' }, {}, 40); return kills(go(w, 40, hold({ y: 0 }, 5, { pa: 1 }), fb)); }; assert.equal(hit(() => ({})), 1); assert.equal(hit(i => i === 13 ? { pd: 1 } : {}), 0); });
test('Łuk strzela na wysokości gardy, a właściwa garda zatrzymuje strzałę', () => { for (const [his, n] of [[0, 0], [-1, 1]]) { const { w } = duel({ weapon: 'luk' }, {}, 150); const ev = go(w, 70, hold({ y: 0 }, 12, { pa: 1 }), () => ({ y: his })); assert.ok(ev.some(q => q.k === 'shoot')); assert.equal(kills(ev), n, 'garda ' + his); } });
test('Tarcza zasłania środek zawsze, a Pazurów nie da się wytrącić', () => { { const { w } = duel({}, { weapon: 'tarcza' }, 40); assert.equal(kills(go(w, 40, hold({ y: 0 }, 12, { pa: 1 }), () => ({ y: -1 }))), 0); } { const { w, e } = duel({ weapon: 'miecz' }, { weapon: 'pazury' }, 40); go(w, 40, hold({ y: 0 }, 12, { pa: 1 })); assert.equal(e.w || e.own, 'pazury'); } });
test('klasy różnią się w ruchu: Łotrzyk szybszy, Rycerz wolniejszy, Akrobata skacze dwa razy, Olbrzym większy', () => {
  const run = cls => { const { w, f } = duel({ cls }, { cls: 'szermierz' }, 40); f.x = 60; w.fighters[1].x = w.L.w - 40; const x = f.x; go(w, 50, () => ({ x: 1 })); return f.x - x; }, base = run('szermierz'); assert.ok(run('lotrzyk') > base && run('rycerz') < base);
  const top = cls => { const { w, f } = duel({ cls }, {}, 200); let m = f.y; const y = f.y; for (let i = 0; i < 60; i++) { w.step(new Map([[1, { ...noInput(), jump: 1, pj: i === 2 || i === 18 ? 1 : 0 }], [2, noInput()]])); m = Math.min(m, f.y); } return y - m; }; assert.ok(top('akrobata') > top('szermierz') + 15); assert.ok(duel({ cls: 'olbrzym' }).f.scale > 1.1 && duel({ cls: 'malec' }).f.scale < .9);
});
test('boty każdej klasy z włączonymi supermocami dogrywają mecz do końca', () => {
  let used = 0; for (let k = 0; k < 3; k++) { const w = new World({ map: ['rynek', 'chmury', 'burza'][k], mode: 'rzeznia', seed: 3 + k, options: { time: 45, goal: 99, supers: true }, players: CLASS_IDS.slice(k * 4, k * 4 + 4).map((cls, i) => ({ id: i + 1, name: cls, bot: 3, weapon: ['rozen', 'luk', 'katana', 'bomba'][i], cls, power: POWER_IDS[k * 4 + i] })) }); while (!w.over && w.t < 9000) { w.step(new Map()); used += w.events.filter(e => e.k === 'power').length; w.events.length = 0; } assert.ok(w.over); assert.ok(w.fighters.some(f => f.st.kills)); } assert.ok(used > 0, 'nikt nie użył supermocy');
});
test('długość trasy: od 2 do 4 ekranów w każdą stronę', () => { let last = 0; for (const len of [2, 3, 4]) { const w = new World({ map: 'rynek', mode: 'lina', players: [{ id: 1, name: 'A', team: 0 }, { id: 2, name: 'B', team: 1 }], options: { len } }); assert.equal(w.L.n, len); assert.ok(w.L.w > last); last = w.L.w; } });
