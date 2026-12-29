// Balans w pojedynkach botów, równolegle na wszystkich rdzeniach. Użycie: node tools/balance.mjs [bron|klasa|zbroja|moc] [ile meczów na parę]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { World } from '../public/js/sim/world.js';
import { WEAPONS, WEAPON_IDS, GEAR, GEAR_IDS } from '../public/js/data/weapons.js';
import { CLASSES, CLASS_IDS } from '../public/js/data/classes.js';
import { POWERS, POWER_IDS } from '../public/js/data/powers.js';
const kind = isMainThread ? process.argv[2] || 'bron' : workerData.kind, [IDS, D, KEY] = { bron: [WEAPON_IDS, WEAPONS, 'weapon'], klasa: [CLASS_IDS, CLASSES, 'cls'], zbroja: [GEAR_IDS, GEAR, 'gear'], moc: [POWER_IDS, POWERS, 'power'] }[kind];
const maps = ['rynek', 'spizarnia', 'las', 'mlyn', 'zamek'], arms = ['rozen', 'miecz', 'sztylet', 'widelec', 'noz', 'laska', 'luk', 'walek'], zero = () => Object.fromEntries(IDS.map(k => [k, [0, 0, 0]]));
if (isMainThread) {
  const N = +process.argv[3] || 2, jobs = []; for (const a of IDS) for (const b of IDS) if (a < b) for (let n = 0; n < N; n++) jobs.push([a, b, n]);
  const C = Math.max(1, os.cpus().length), S = zero(); await Promise.all(Array.from({ length: C }, (_, c) => new Promise((ok, no) => { const q = new Worker(fileURLToPath(import.meta.url), { workerData: { kind, jobs: jobs.filter((_, i) => i % C === c) } }); q.on('message', m => { for (const k in m) m[k].forEach((v, i) => { S[k][i] += v; }); }); q.on('exit', ok); q.on('error', no); })));
  const r = s => s[0] / (s[0] + s[1]); for (const [k, s] of Object.entries(S).sort((a, b) => r(b[1]) - r(a[1]))) console.log(D[k].name.padEnd(22), (100 * r(s)).toFixed(1) + '%', `(${s[0]}:${s[1]}, rzutem ${s[2]})`);
} else {
  const S = zero(); for (const [a, b, n] of workerData.jobs) { const z = IDS.indexOf(a) * 5 + IDS.indexOf(b), one = (id, k) => ({ id, name: k, bot: 3, weapon: arms[(n + z) % arms.length], tag: k, [KEY]: k }), w = new World({ map: maps[(n + z) % maps.length], mode: 'rzeznia', seed: n * 31 + z * 7 + 1, options: { time: 60, goal: 12, mercy: false, supers: kind === 'moc' }, players: n % 2 ? [one(1, a), one(2, b)] : [one(1, b), one(2, a)] }), none = new Map(); while (!w.over) { w.step(none); w.events.length = 0; } for (const f of w.fighters) { const s = S[f.name]; s[0] += f.st.kills; s[1] += f.st.deaths; s[2] += f.st.throwKills; } } parentPort.postMessage(S);
}
