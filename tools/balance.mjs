// Balans broni: każda z każdą w pojedynkach botów, równolegle na wszystkich rdzeniach. Użycie: node tools/balance.mjs [ile meczów na parę]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { World } from '../public/js/sim/world.js';
import { WEAPONS, WEAPON_IDS } from '../public/js/data/weapons.js';
const maps = ['rynek', 'spizarnia', 'las', 'mlyn', 'zamek'], zero = () => Object.fromEntries(WEAPON_IDS.map(k => [k, [0, 0, 0]]));
if (isMainThread) {
  const N = +process.argv[2] || 4, jobs = []; for (const a of WEAPON_IDS) for (const b of WEAPON_IDS) if (a < b) for (let n = 0; n < N; n++) jobs.push([a, b, n]);
  const C = Math.max(1, os.cpus().length), S = zero(); await Promise.all(Array.from({ length: C }, (_, c) => new Promise((ok, no) => { const q = new Worker(fileURLToPath(import.meta.url), { workerData: jobs.filter((_, i) => i % C === c) }); q.on('message', m => { for (const k in m) m[k].forEach((v, i) => { S[k][i] += v; }); }); q.on('exit', ok); q.on('error', no); })));
  const r = s => s[0] / (s[0] + s[1]); for (const [k, s] of Object.entries(S).sort((a, b) => r(b[1]) - r(a[1]))) console.log(WEAPONS[k].name.padEnd(20), (100 * r(s)).toFixed(1) + '%', `(${s[0]}:${s[1]}, rzutem ${s[2]})`);
} else {
  const S = zero(); for (const [a, b, n] of workerData) { const w = new World({ map: maps[n % maps.length], mode: 'rzeznia', seed: n * 31 + a.length * 7 + b.length, options: { time: 60, goal: 12, mercy: false }, players: [{ id: 1, name: a, bot: 3, weapon: n % 2 ? a : b }, { id: 2, name: b, bot: 3, weapon: n % 2 ? b : a }] }), none = new Map(); while (!w.over) { w.step(none); w.events.length = 0; } for (const f of w.fighters) { const s = S[f.own]; s[0] += f.st.kills; s[1] += f.st.deaths; s[2] += f.st.throwKills; } } parentPort.postMessage(S);
}
