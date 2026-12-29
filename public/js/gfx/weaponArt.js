// Bronie rysowane z ręki (x, y) pod kątem a: płaska sylwetka w jednym lub dwóch kolorach, u każdej inna.
import { flat, col } from './pixel.js';
const ST = flat('#eef2f4'), WD = flat('#e0a45e'), DK = flat('#9a94ac'), GD = flat('#f5cf2e'), W = col('#fff6e6'), RED = col('#e8274b'), PR = flat('#d08a48'), CR = flat('#fff1dc'), PINK = flat('#f3a0c0');
// o.k: skala (postać rysujemy w połowie rozdzielczości, więc tam jest .5), o.draw: napięcie łuku, o.open: otwarty parasol, o.ext: długość rozwiniętego bicza.
const IR = flat('#c3ccd8'), BOMB = flat('#5a4a70'), LE = flat('#a8643c');
export function drawWeapon(b, k, x, y, a, o = {}) {
  const K = o.k || 1, c = Math.cos(a) * K, s = Math.sin(a) * K, P = (d, n = 0) => [x + c * d - s * n, y + s * d + c * n], L = (d0, n0, d1, n1, col_, w) => b.line(...P(d0, n0), ...P(d1, n1), col_, K < 1 ? 1 : w), C = (d0, n0, d1, n1, r0, r1, t) => { const [x0, y0] = P(d0, n0), [x1, y1] = P(d1, n1); if (Math.max(r0, r1) * K < .8) b.line(x0, y0, x1, y1, t[0], 1); else b.cap(x0, y0, x1, y1, Math.max(.55, r0 * K), Math.max(.55, r1 * K), t); }, st = Math.max(1, 1 / K); b.next();
  switch (k) {
    case 'rozen': L(3, -3, 3, 3, ST[0]); C(-4, 0, 32, 0, .8, .8, ST); break;
    case 'noz': C(-6, 0, 3, 0, 1.6, 1.6, WD); C(6, .5, 22, .5, 2.4, 3.4, ST); break;
    case 'trzepaczka': C(-6, 0, 4, 0, 1.4, 1.4, WD); for (const n of [-4, 0, 4]) { L(5, 0, 12, n, ST[0]); L(12, n, 18, n, ST[0]); L(18, n, 21, 0, ST[0]); } break;
    case 'widelec': C(-6, 0, 25, 0, 1.1, 1.1, ST); L(25, -4, 25, 4, ST[0], 2); for (const n of [-4, 0, 4]) L(26, n, 37, n, ST[0]); break;
    case 'lyzeczki': C(-3, 0, 11, 0, .8, .8, ST); C(14, 0, 17, 0, 2.8, 2.4, ST); break;
    case 'walek': case 'zloty': { const t = k === 'zloty' ? GD : WD; C(-6, 0, 31, 0, 1.5, 1.5, t); C(7, 0, 24, 0, 4, 4, t); break; }
    case 'laska': for (let i = -5; i < 26; i += st / 2) for (const n of K < 1 ? [0] : [-1, 0, 1]) b.set(...P(i, n), Math.floor((i + 5) / 6) % 2 ? RED : W); for (let i = 0; i < 16; i++) { const z = -Math.PI / 2 + i / 15 * Math.PI, q = P(26 + Math.cos(z) * 5, 5 + Math.sin(z) * 5), t = i < 8 ? RED : W; K < 1 ? b.set(...q, t) : b.disc(...q, 1.4, [t, t, t]); } break;
    case 'patelnia': C(-7, 0, 9, 0, 1.4, 1.4, WD); C(17, 0, 17.1, 0, 8, 8, DK); break;
    case 'precel': for (let i = 0; i < 40; i++) { const z = i / 40 * Math.PI * 2; b.disc(...P(11 + Math.cos(z) * 7 * (1 - .25 * Math.sin(z)), Math.sin(z) * 7), Math.max(.6, 1.6 * K), PR); } C(6, -4, 14, 4, 1.2, 1.2, PR); C(6, 4, 14, -4, 1.2, 1.2, PR); break;
    case 'wykalaczki': if (o.pick) C(-8, 0, 10, 0, .8, .8, WD); else for (const n of [-3, 0, 3]) L(-2, n * .3, 16, n, WD[0]); break;
    case 'tluczek': C(-7, 0, 14, 0, 1.5, 1.5, WD); C(20, -3, 20, 3, 5.5, 5.5, ST); break;
    case 'lopata': C(-9, 0, 30, 0, 1.3, 1.3, WD); C(36, 0, 45, 0, 6, 5, WD); break;
    case 'rekaw': C(-4, 0, 6, 0, 5.2, 4, CR); C(6, 0, 15, 0, 4, 1.4, CR); C(15, 0, 18, 0, 1.2, 1, PINK); break;
    case 'chochla': C(-7, 0, 19, 0, 1, 1, ST); C(23, 2, 24, 2, 5, 5, ST); break;
    case 'miecz': C(-5, 0, 3, 0, 1.2, 1.2, WD); C(6, 0, 26, 0, 2, 1.7, ST); L(4, -5, 4, 5, GD[0], 2); break;
    case 'sztylet': C(-4, 0, 1, 0, 1.2, 1.2, WD); L(2, -3, 2, 3, GD[0], 2); C(4, 0, 14, 0, 1.4, .8, ST); break;
    case 'luk': { const q = (o.draw || 0) * 9; for (let n = -13; n <= 13; n += st / 3) b.set(...P(5 - (n / 13) ** 2 * 7, n), WD[0]); if (K === 1) for (let n = -13; n <= 13; n += .3) b.set(...P(6 - (n / 13) ** 2 * 7, n), WD[0]); L(-2, -13, -2 - q, 0, ST[0]); L(-2 - q, 0, -2, 13, ST[0]); if (o.draw || K === 1) { L(-2 - q, 0, 16 - q, 0, W); L(13 - q, -2, 16 - q, 0, IR[0]); L(13 - q, 2, 16 - q, 0, IR[0]); } break; }
    case 'kusza': C(-9, 0, 14, 0, 1.7, 1.4, WD); for (let n = -9; n <= 9; n += st / 3) { b.set(...P(13 - (n / 9) ** 2 * 5, n), IR[0]); if (K === 1) b.set(...P(12 - (n / 9) ** 2 * 5, n), IR[0]); } L(8, -9, 2, 0, W); L(2, 0, 8, 9, W); break;
    case 'wlocznia': C(-16, 0, 36, 0, 1, 1, WD); C(38, 0, 45, 0, 2.6, .7, ST); break;
    case 'tarcza': C(4, 0, 27, 0, 1.5, 1.2, ST); b.next(); C(5, 1, 5.1, 1, 8, 8, IR); C(5, 1, 5.1, 1, 2.6, 2.6, GD); break;
    case 'topor': C(-7, 0, 23, 0, 1.2, 1.2, WD); C(19, 3, 20, 8, 2.4, 5, ST); break;
    case 'pazury': for (const n of [-3, 0, 3]) L(2, n * .8, 13 - Math.abs(n) * .4, n * 1.3, ST[0]); break;
    case 'bicz': { C(-5, 0, 3, 0, 1.3, 1.3, WD); const e = o.ext; if (e) for (let i = 3; i < e; i += st / 2) b.set(...P(i, Math.sin(i * .16 + 1) * 3 * (1 - i / e)), LE[0]); else for (let i = 0; i < 1; i += K < 1 ? .03 : .008) { const q = P(4 + Math.sin(i * 5) * 9, i * 20); b.set(...q, LE[0]); if (K === 1) b.set(q[0] + 1, q[1], LE[0]); } break; }
    case 'hak': C(-4, 0, 2, 0, 1.2, 1.2, WD); for (let i = 3; i < 15; i += st) b.set(...P(i, Math.sin(i) * 1.2), W); for (let i = 0; i < 20; i++) { const z = -1.9 + i / 19 * 3.9; b.disc(...P(18 + Math.cos(z) * 4.4, 3 + Math.sin(z) * 4.4), Math.max(.55, 1.2 * K), IR); } break;
    case 'katana': C(-8, 0, 2, 0, 1.2, 1.2, LE); L(3, -3, 3, 3, GD[0], 2); for (let i = 5; i < 36; i += st / 3) { const q = P(i, -((i / 36) ** 2) * 4); b.set(...q, ST[0]); if (K === 1) b.set(q[0], q[1] + 1, ST[0]); } break;
    case 'parasol': C(-8, 0, 28, 0, .8, .8, WD); if (o.open) for (let n = -15; n <= 15; n += st / 3) for (let d = 0; d < 9 - (n / 15) ** 2 * 7; d += st / 2) b.set(...P(17 + d, n), Math.floor((n + 15) / 6) % 2 ? W : RED); else C(6, 0, 27, 0, 3.4, .8, [RED, RED, RED]); break;
    case 'kosa': C(-14, 0, 30, 0, 1.1, 1.1, WD); for (let i = 0; i < 26; i++) { const z = i / 25; b.disc(...P(30 - z * z * 13, 1 + z * 15), Math.max(.55, (2.6 - z * 2) * K), ST); } break;
    case 'kiscien': C(-6, 0, 10, 0, 1.3, 1.3, WD); for (let i = 11; i < 18; i += Math.max(2, st)) b.set(...P(i, (i - 10) * .4), IR[0]); C(21, 5, 21.1, 5, 4.4, 4.4, DK); for (const z of [0, 1.57, 3.14, 4.71]) L(21 + Math.cos(z) * 4, 5 + Math.sin(z) * 4, 21 + Math.cos(z) * 7, 5 + Math.sin(z) * 7, IR[0]); break;
    case 'wachlarz': for (let i = 0; i <= 30; i++) { const z = -.95 + i / 30 * 1.9; L(2, 0, 2 + Math.cos(z) * 17, Math.sin(z) * 17, Math.floor(i / 5) % 2 ? W : PINK[0], 2); } break;
    case 'bomba': C(5, 0, 5.1, 0, 5.4, 5.4, BOMB); L(8, -5, 10, -9, W, 2); C(11, -10, 11.1, -10, 1.3, 1.3, GD); break;
    case 'strzala': L(-12, 0, 10, 0, W, 1); L(7, -3, 11, 0, IR[0]); L(7, 3, 11, 0, IR[0]); L(-12, -3, -9, 0, RED); L(-12, 3, -9, 0, RED); break;
    case 'belt': C(-7, 0, 7, 0, 1.2, 1.2, IR); break;
    default: break;
  }
}
export const WLEN = { rozen: 33, noz: 25, trzepaczka: 21, widelec: 37, lyzeczki: 19, walek: 30, zloty: 30, laska: 31, patelnia: 25, precel: 19, wykalaczki: 16, tluczek: 27, lopata: 48, rekaw: 18, chochla: 28, miecz: 28, sztylet: 15, luk: 8, kusza: 14, wlocznia: 46, tarcza: 27, topor: 26, pazury: 14, bicz: 60, hak: 22, katana: 36, parasol: 28, kosa: 32, kiscien: 25, wachlarz: 19, bomba: 12, strzala: 11, belt: 7 };
