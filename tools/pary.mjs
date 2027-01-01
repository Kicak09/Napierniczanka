// Balans każdej pary broni. Dla każdej pary gra wszystkimi stylami z obu stron i liczy, ile wygrywa broń, gdy obaj gracze dobiorą najlepszy styl.
// Użycie: node tools/pary.mjs [bron|klasa|zbroja|moc] [pojedynki na układ stylów, domyślnie 12]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { World } from '../public/js/sim/world.js';
import { WEAPONS, WEAPON_IDS } from '../public/js/data/weapons.js';
import { GEAR, GEAR_IDS } from '../public/js/data/weapons.js';
import { CLASSES, CLASS_IDS } from '../public/js/data/classes.js';
import { POWERS, POWER_IDS } from '../public/js/data/powers.js';
import { Gracz, STYLES } from './gracz.mjs';
const KIND = { bron: [WEAPON_IDS, WEAPONS, 'weapon'], klasa: [CLASS_IDS, CLASSES, 'cls'], zbroja: [GEAR_IDS, GEAR, 'gear'], moc: [POWER_IDS, POWERS, 'power'] }, ARMS = ['rozen', 'miecz', 'sztylet', 'widelec', 'katana', 'luk', 'walek', 'wlocznia', 'topor'];
const K = STYLES.length, MAPS = ['rynek', 'spizarnia'];
// Jeden układ: broń a w stylu i kontra broń b w stylu j. Zwraca udział wygranych a.
export function series(a, b, i, j, n, seed = 1, kind = 'bron') {
  let win = 0, s = seed * 48271 % 2147483647 || 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; const w = new World({ map: MAPS[seed % 2], mode: 'rzeznia', seed, options: { time: 1e6, goal: 1e9, mercy: false, supers: kind === 'moc' }, players: [{ id: 1, name: 'A', weapon: ARMS[seed % ARMS.length], [KIND[kind][2]]: a }, { id: 2, name: 'B', weapon: ARMS[seed % ARMS.length], [KIND[kind][2]]: b }] }), [f, e] = w.fighters, P = new Gracz(STYLES[i], rnd), Q = new Gracz(STYLES[j], rnd), inp = new Map();
  for (let k = 0; k < n; k++) {
    w.shots.length = w.items.length = w.puddles.length = w.bolts.length = 0; w.t = 0; const mid = w.L.w / 2, d = k % 2 ? 1 : -1; w.spawn(f, w.safeX(mid - d * 85), null, d); w.spawn(e, w.safeX(mid + d * 85), null, -d); f.inv = e.inv = 0; f.cd = e.cd = 50; f.sup = e.sup = 100; P.reset(); Q.reset(); w.events.length = 0; let r = .5;
    for (let t = 0; t < 1200; t++) { inp.set(1, P.act(w, f, e)); inp.set(2, Q.act(w, e, f)); w.step(inp); const fd = f.act === 'dead', ed = e.act === 'dead'; w.events.length = 0; if (fd || ed) { r = fd && ed ? .5 : ed ? 1 : 0; break; } } win += r;
  }
  return win / n;
}
// Wartość gry macierzowej (obie strony mieszają style najlepiej, jak się da).
export function value(M) { const m = M.length, n = M[0].length, A = Array(m).fill(0), B = Array(n).fill(0); let i = 0, lo = 0, hi = 1, best = .5, gap = 9; for (let t = 1; t <= 1500; t++) { for (let j = 0; j < n; j++) B[j] += M[i][j]; let j = 0; for (let q = 1; q < n; q++) if (B[q] < B[j]) j = q; for (let q = 0; q < m; q++) A[q] += M[q][j]; i = 0; for (let q = 1; q < m; q++) if (A[q] > A[i]) i = q; lo = B[j] / t; hi = A[i] / t; if (hi - lo < gap) { gap = hi - lo; best = (hi + lo) / 2; } } return best; }
if (!isMainThread && workerData && workerData.jobs) { const { jobs, n, kind } = workerData, out = []; for (const [a, b, seed] of jobs) out.push([a, b, value(STYLES.map((_, i) => STYLES.map((_, j) => series(a, b, i, j, n, seed * 97 + i * 13 + j + 1, kind))))]); parentPort.postMessage(out); }
else if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const kind = KIND[process.argv[2]] ? process.argv[2] : 'bron', [IDS, D] = KIND[kind], n = +process.argv[3] || 12, jobs = []; for (const a of IDS) for (const b of IDS) if (a < b) jobs.push([a, b, jobs.length + 1]);
  const C = Math.max(1, os.cpus().length), all = (await Promise.all(Array.from({ length: C }, (_, c) => new Promise((ok, no) => { const q = new Worker(fileURLToPath(import.meta.url), { workerData: { n, kind, jobs: jobs.filter((_, i) => i % C === c) } }); q.on('message', ok); q.on('error', no); })))).flat(), V = {}; for (const k of IDS) V[k] = []; for (const [a, b, v] of all) { V[a].push([b, v]); V[b].push([a, 1 - v]); }
  const rows = IDS.map(k => ({ k, l: V[k].sort((a, b) => a[1] - b[1]), m: V[k].reduce((s, q) => s + q[1], 0) / V[k].length })).sort((a, b) => b.m - a.m), P = v => Math.round(v * 100), N = q => D[q[0]].name + ' ' + P(q[1]);
  for (const { k, l, m } of rows) console.log(D[k].name.padEnd(20), (m * 100).toFixed(1).padStart(5) + '%', ' najgorzej:', l.slice(0, 3).map(N).join(', ').padEnd(52), 'najlepiej:', l.slice(-3).reverse().map(N).join(', ')); const bad = all.map(([x, y, q]) => q < .5 ? [y, x, 1 - q] : [x, y, q]).filter(q => q[2] > .68).sort((x, y) => y[2] - x[2]); console.log('najbardziej nierówne: ' + bad.map(q => `${q[0]}>${q[1]} ${P(q[2])}`).join(', ')); const v = all.map(q => Math.abs(q[2] - .5)); console.log(`par: ${all.length}, poza 35-65%: ${v.filter(q => q > .15).length}, poza 25-75%: ${v.filter(q => q > .25).length}, pojedynków: ${all.length * K * K * n}`);
}
