import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer, MAX_PLAYERS } from '../server/server.js';
const { WebSocket } = createRequire(import.meta.url)('../server/ws.cjs');
const wait = (f, ms = 2000) => new Promise((ok, no) => { const t = Date.now(), i = setInterval(() => { const v = f(); if (v) { clearInterval(i); ok(v); } else if (Date.now() - t > ms) { clearInterval(i); no(new Error('timeout')); } }, 5); });
const open = (port, q) => new Promise((ok, no) => { const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?${q}`); ws.m = []; ws.b = []; ws.on('message', (d, bin) => bin ? ws.b.push(d) : ws.m.push(JSON.parse(d))); ws.on('open', () => ok(ws)); ws.on('error', no); });
const pad = i => `role=pad&token=token-${i}-abc`;

test('serwer łączy telefony z ekranem', async t => {
  const s = createServer(); await new Promise(r => s.listen(0, '127.0.0.1', r)); t.after(() => s.shutdown()); const port = s.address().port, U = `http://127.0.0.1:${port}`;
  const host = await open(port, 'role=host'), pads = [];
  for (let i = 0; i < MAX_PLAYERS; i++) pads.push(await open(port, pad(i)));
  await t.test('16 graczy ma różne numery, 17. dostaje „komplet”', async () => { await wait(() => pads.every(p => p.m[0])); assert.equal(new Set(pads.map(p => p.m[0].pid)).size, MAX_PLAYERS); const x = await open(port, pad(99)); await wait(() => x.m.some(m => m.t === 'full')); });
  await t.test('profil jest czyszczony, złe zdjęcie odrzucane', async () => { pads[0].send(JSON.stringify({ t: 'profile', profile: { name: 'Bardzo długie imię gracza', weapon: 'rozen', color: 99, photo: 'javascript:alert(1)' } })); const j = await wait(() => host.m.find(m => m.t === 'join')); assert.equal(j.profile.name.length, 12); assert.equal(j.profile.color, 15); assert.equal(j.profile.photo, null); });
  await t.test('sterowanie dociera z numerem gracza', async () => { pads[3].send(Buffer.from([1, 127, 127, 2, 0, 0, 0])); const b = await wait(() => host.b[0]); assert.deepEqual([...b], [pads[3].m[0].pid, 1, 127, 127, 2, 0, 0, 0]); });
  await t.test('zepsute wiadomości nie wywracają serwera', async () => { pads[1].send('{zle'); pads[1].send('null'); pads[1].send(Buffer.alloc(100)); assert.equal((await fetch(U + '/info')).status, 200); });
  await t.test('powrót po zerwaniu daje ten sam numer', async () => { const id = pads[0].m[0].pid; pads[0].close(); await wait(() => host.m.some(m => m.t === 'off' && m.pid === id)); const again = await open(port, pad(0)); await wait(() => again.m[0]); assert.equal(again.m[0].pid, id); });
  await t.test('nowe połączenie w miejsce wiszącego prosi ekran o stan gry', async () => { const id = pads[2].m[0].pid; pads[2].send(JSON.stringify({ t: 'profile', profile: { name: 'Ola' } })); await wait(() => host.m.some(m => m.t === 'join' && m.pid === id && !m.re)); const again = await open(port, pad(2)); await wait(() => host.m.some(m => m.t === 'join' && m.pid === id && m.re)); again.send(JSON.stringify({ t: 'echo', at: 5 })); await wait(() => again.m.some(m => m.t === 'echo' && m.at === 5)); });
  await t.test('drugi ekran nie przejmuje gry sam z siebie', async () => { const h2 = await open(port, 'role=host'); await wait(() => h2.m.some(m => m.t === 'busy')); const h3 = await open(port, 'role=host&take=1'); await wait(() => h3.m.some(m => m.t === 'host')); await wait(() => host.m.some(m => m.t === 'replaced')); });
  await t.test('nie da się wyjść poza folder gry', async () => { for (const p of ['/..%2fserver%2fserver.js', '/%2e%2e/package.json', '/js/../../package.json', '/%zz']) assert.notEqual((await fetch(U + p)).status, 200); });
  await t.test('telefon dostaje kontroler, komputer ekran', async () => { const g = async ua => (await fetch(U, { headers: { 'user-agent': ua } })).text(); assert.match(await g('Mozilla/5.0 (iPhone)'), /Kontroler/); assert.doesNotMatch(await g('Mozilla/5.0 (Windows NT 10.0)'), /Kontroler/); });
});
