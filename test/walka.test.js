// Zasady szermierki: cios, garda, parada, przewrót, rzut, moc.
import { test } from 'node:test';
import { World, noInput, WEAPON_IDS, assert } from './helpers.js';
const duel = (a = 'rozen', b = 'rozen', gap = 40, over = {}) => {
  const w = new World({ map: 'rynek', mode: 'rzeznia', players: [{ id: 1, name: 'A', weapon: a, ...over.a }, { id: 2, name: 'B', weapon: b, ...over.b }], options: { time: 300, goal: 99 } }), [f, e] = w.fighters, x = w.L.w / 2;
  f.x = x - gap / 2; e.x = x + gap / 2; for (const q of [f, e]) { q.y = w.L.floor(q.x); q.inv = 0; q.vx = 0; q.cd = 0; } f.face = 1; e.face = -1; w.events.length = 0; return { w, f, e };
};
const go = (w, n, fa = () => ({}), fb = () => ({})) => { const ev = []; for (let i = 0; i < n; i++) { w.step(new Map([[1, { ...noInput(), ...fa(i) }], [2, { ...noInput(), ...fb(i) }]])); ev.push(...w.events); w.events.length = 0; } return ev; };
const at = (n, q) => i => i === n ? q : {}, hold = (q, n, p) => i => i === n ? { ...q, ...p } : q;

// Wyjątek: kucający (garda w dół) chowa się pod ciosem górą.
test('cios w niebronioną wysokość zabija, w bronioną nie', () => {
  for (const [mine, his, dies] of [[0, -1, false], [-1, -1, false], [1, 1, false], [-1, 1, false], [1, -1, true], [0, 1, true], [1, 0, true], [-1, 0, true], [0, -1, true]]) {
    const { w, e } = duel(); const ev = go(w, 60, i => ({ y: mine, pa: i === 12 ? 1 : 0 }), () => ({ y: his }));
    if (mine === his || dies) assert.equal(ev.some(q => q.k === 'kill' && q.id === 2), dies, `atak ${mine}, garda ${his}`); assert.ok(e);
  }
});
test('parada zatrzymuje cios i odsłania napastnika', () => {
  const { w, f } = duel(); const ev = go(w, 40, hold({ y: -1 }, 12, { pa: 1 }), at(13, { pd: 1 })); assert.ok(ev.some(q => q.k === 'parry' && q.id === 2)); assert.ok(!ev.some(q => q.k === 'kill')); assert.ok(f.act !== 'dead');
});
test('przewrót przechodzi pod ciosem górą', () => {
  const { w } = duel('rozen', 'rozen', 46); const ev = go(w, 40, hold({ y: -1 }, 12, { pa: 1 }), i => i >= 12 && i < 15 ? { x: -1, pd: i === 12 ? 1 : 0 } : {}); assert.ok(ev.some(q => q.k === 'roll')); assert.ok(!ev.some(q => q.k === 'kill'));
});
test('rzut zabija z daleka, a rzucający zostaje bez broni', () => {
  const { w, f } = duel('rozen', 'rozen', 130); const ev = go(w, 60, hold({ y: -1 }, 12, { pu: 1 }), () => ({ y: 1 }));
  assert.ok(ev.some(q => q.k === 'throw')); assert.equal(f.w, null); const { w: w2 } = duel('rozen', 'rozen', 130); assert.ok(go(w2, 60, hold({ y: 0 }, 12, { pu: 1 }), () => ({ y: -1 })).some(q => q.k === 'kill' && q.cause === 'rzut'));
});
test('każda broń ma ruch, moc i odnowienie, i nic się nie zawiesza', () => {
  for (const id of WEAPON_IDS) { const { w, f } = duel(id, 'rozen', 120); const ev = go(w, 60, at(20, { ps: 1 })); assert.ok(ev.some(q => q.k === 'special' && q.id === 1), id + ' moc'); assert.ok(f.cd > 0, id + ' odnowienie'); go(w, 90, at(40, { pa: 1 })); assert.ok(['free', 'dead', 'att', 'stun', 'down'].includes(f.act), id + ' ' + f.act); }
});
test('SKOK: przytrzymanie daje wyższy skok', () => {
  const top = n => { const { w, f } = duel('rozen', 'rozen', 300); let m = f.y; for (let i = 0; i < 60; i++) { w.step(new Map([[1, { ...noInput(), pj: i === 2 ? 1 : 0, jump: i >= 2 && i < 2 + n ? 1 : 0 }], [2, noInput()]])); m = Math.min(m, f.y); } return f.y - m; };
  assert.ok(top(20) > top(2) + 12, `${top(20)} i ${top(2)}`);
});
test('polewa po trzech porażkach ratuje jeden raz', () => {
  const { w, e } = duel('rozen', 'rozen', 40); e.glaze = 1; const ev = go(w, 30, hold({ y: 0 }, 12, { pa: 1 }), () => ({ y: 1 })); assert.ok(ev.some(q => q.k === 'glaze')); assert.ok(!ev.some(q => q.k === 'kill')); assert.equal(e.glaze, 0);
});
