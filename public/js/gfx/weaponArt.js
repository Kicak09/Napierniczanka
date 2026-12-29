// Bronie rysowane z ręki (x, y) pod kątem a: płaska sylwetka w jednym lub dwóch kolorach, u każdej inna.
import { flat, col } from './pixel.js';
const ST = flat('#eef2f4'), WD = flat('#e0a45e'), DK = flat('#9a94ac'), GD = flat('#f5cf2e'), W = col('#fff6e6'), RED = col('#e8274b'), PR = flat('#d08a48'), CR = flat('#fff1dc'), PINK = flat('#f3a0c0');
export function drawWeapon(b, k, x, y, a, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), P = (d, n = 0) => [x + c * d - s * n, y + s * d + c * n], L = (d0, n0, d1, n1, col_, w) => b.line(...P(d0, n0), ...P(d1, n1), col_, w), C = (d0, n0, d1, n1, r0, r1, t) => b.cap(...P(d0, n0), ...P(d1, n1), r0, r1, t); b.next();
  switch (k) {
    case 'rozen': L(3, -3, 3, 3, ST[0]); C(-4, 0, 31, 0, .8, .8, ST); break;
    case 'noz': C(-6, 0, 3, 0, 1.6, 1.6, WD); C(6, .5, 22, .5, 2.4, 3.4, ST); break;
    case 'trzepaczka': C(-6, 0, 4, 0, 1.4, 1.4, WD); for (const n of [-4, 0, 4]) { L(5, 0, 12, n, ST[0]); L(12, n, 18, n, ST[0]); L(18, n, 21, 0, ST[0]); } break;
    case 'widelec': C(-6, 0, 25, 0, 1.1, 1.1, ST); L(25, -4, 25, 4, ST[0], 2); for (const n of [-4, 0, 4]) L(26, n, 37, n, ST[0]); break;
    case 'lyzeczki': C(-3, 0, 11, 0, .8, .8, ST); C(14, 0, 17, 0, 2.8, 2.4, ST); break;
    case 'walek': case 'zloty': { const t = k === 'zloty' ? GD : WD; C(-6, 0, 31, 0, 1.5, 1.5, t); C(7, 0, 24, 0, 4, 4, t); break; }
    case 'laska': for (let i = -5; i < 26; i++) for (const n of [-1, 0, 1]) b.set(...P(i, n), Math.floor((i + 5) / 6) % 2 ? RED : W); for (let i = 0; i < 16; i++) { const z = -Math.PI / 2 + i / 15 * Math.PI; b.disc(...P(26 + Math.cos(z) * 5, 5 + Math.sin(z) * 5), 1.4, i < 8 ? [RED, RED, RED] : [W, W, W]); } break;
    case 'patelnia': C(-7, 0, 9, 0, 1.4, 1.4, WD); C(17, 0, 17.1, 0, 8, 8, DK); break;
    case 'precel': for (let i = 0; i < 40; i++) { const z = i / 40 * Math.PI * 2; b.disc(...P(11 + Math.cos(z) * 7 * (1 - .25 * Math.sin(z)), Math.sin(z) * 7), 1.6, PR); } C(6, -4, 14, 4, 1.2, 1.2, PR); C(6, 4, 14, -4, 1.2, 1.2, PR); break;
    case 'wykalaczki': if (o.pick) C(-8, 0, 10, 0, .8, .8, WD); else for (const n of [-3, 0, 3]) L(-2, n * .3, 16, n, WD[0]); break;
    case 'tluczek': C(-7, 0, 14, 0, 1.5, 1.5, WD); C(20, -3, 20, 3, 5.5, 5.5, ST); break;
    case 'lopata': C(-9, 0, 30, 0, 1.3, 1.3, WD); C(36, 0, 45, 0, 6, 5, WD); break;
    case 'rekaw': C(-4, 0, 6, 0, 5.2, 4, CR); C(6, 0, 15, 0, 4, 1.4, CR); C(15, 0, 18, 0, 1.2, 1, PINK); break;
    case 'chochla': C(-7, 0, 19, 0, 1, 1, ST); C(23, 2, 24, 2, 5, 5, ST); break;
    default: break;
  }
}
export const WLEN = { rozen: 32, noz: 25, trzepaczka: 21, widelec: 37, lyzeczki: 19, walek: 30, zloty: 30, laska: 31, patelnia: 25, precel: 19, wykalaczki: 16, tluczek: 27, lopata: 48, rekaw: 18, chochla: 28 };
