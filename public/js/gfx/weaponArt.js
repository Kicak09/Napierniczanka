// Bronie rysowane z ręki (x, y) pod kątem a. Każda ma inną sylwetkę, żeby było ją widać z drugiego końca pokoju.
import { tones, col } from './pixel.js';
const ST = tones('#b9c4cf'), WD = tones('#c98d4b'), WD2 = tones('#9a5f33'), DK = tones('#4b4150'), GD = tones('#f3bd3a'), W = col('#fff6e6'), RED = col('#d8283f'), PR = tones('#b96a2c'), CR = tones('#fff1dc'), PINK = tones('#f3a0c0'), AL = tones('#dfe5ea');
export function drawWeapon(b, k, x, y, a, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), P = (d, n = 0) => [x + c * d - s * n, y + s * d + c * n], L = (d0, n0, d1, n1, col_, w) => b.line(...P(d0, n0), ...P(d1, n1), col_, w), C = (d0, n0, d1, n1, r0, r1, t) => b.cap(...P(d0, n0), ...P(d1, n1), r0, r1, t); b.next();
  switch (k) {
    case 'rozen': C(-5, 0, 2, 0, 1.6, 1.6, WD2); L(3, -3, 3, 3, ST[0], 1); L(3, 0, 31, 0, ST[1], 1); L(6, -1, 26, -1, ST[2]); b.set(...P(32, 0), W); break;
    case 'noz': C(-6, 0, 2, 0, 1.8, 1.8, DK); C(5, .5, 22, .5, 2.6, 3.6, ST); L(5, -2, 24, -3, W); break;
    case 'trzepaczka': C(-6, 0, 4, 0, 1.6, 1.4, DK); for (const n of [-4, -2, 0, 2, 4]) { L(5, 0, 12, n, ST[2]); L(12, n, 18, n, ST[1]); L(18, n, 21, n * .3, ST[2]); } break;
    case 'widelec': C(-6, 0, 24, 0, 1.2, 1.2, ST); L(25, -4, 25, 4, ST[1], 1); for (const n of [-4, 0, 4]) { L(26, n, 36, n, ST[2], 1); b.set(...P(37, n), W); } break;
    case 'lyzeczki': C(-3, 0, 10, 0, .9, .9, ST); C(14, 0, 17, 0, 3, 2.4, AL); L(13, -1, 16, -1, W); break;
    case 'walek': case 'zloty': { const t = k === 'zloty' ? GD : WD; C(-6, 0, 3, 0, 1.6, 1.6, k === 'zloty' ? GD : WD2); C(7, 0, 24, 0, 4, 4, t); C(27, 0, 31, 0, 1.6, 1.6, k === 'zloty' ? GD : WD2); if (k === 'zloty') L(9, -2, 20, -2, W); break; }
    case 'laska': { for (let i = -5; i < 26; i++) { const q = Math.floor((i + 5) / 4) % 2 ? RED : W; b.set(...P(i, 0), q); b.set(...P(i, 1), q); b.set(...P(i, -1), q); } for (let i = 0; i < 12; i++) { const z = -Math.PI / 2 + i / 11 * Math.PI, X = 26 + Math.cos(z) * 5, Y = 5 + Math.sin(z) * 5, q = Math.floor(i / 3) % 2 ? RED : W; b.set(...P(X, Y), q); b.set(...P(X - 1, Y), q); b.set(...P(X, Y + 1), q); } break; }
    case 'patelnia': C(-7, 0, 9, 0, 1.6, 1.4, WD2); C(17, 0, 17.1, 0, 8, 8, DK); C(17, 0, 17.1, 0, 5.4, 5.4, tones('#6a6072')); L(13, -4, 17, -5, ST[2]); break;
    case 'precel': { for (let i = 0; i < 40; i++) { const z = i / 40 * Math.PI * 2, X = 11 + Math.cos(z) * 7 * (1 - .25 * Math.sin(z)), Y = Math.sin(z) * 7; b.disc(...P(X, Y), 1.7, PR); } C(6, -4, 14, 4, 1.4, 1.4, PR); C(6, 4, 14, -4, 1.4, 1.4, PR); for (const [d, n] of [[5, -5], [17, -3], [14, 6], [7, 6], [11, 0], [18, 2]]) b.on(...P(d, n), W); break; }
    case 'wykalaczki': { const n = o.pick ? 1 : 3; if (o.pick) { L(-8, 0, 9, 0, WD[2]); b.set(...P(10, 0), W); L(-8, 1, 4, 1, WD[1]); } else for (const q of [-2, 0, 2]) { L(-2, q * .4, 15, q, q ? WD[1] : WD[2]); b.set(...P(16, q), W); } break; }
    case 'tluczek': C(-7, 0, 14, 0, 1.6, 1.6, WD); C(20, -3, 20, 3, 5.5, 5.5, ST); for (const n of [-6, -3, 0, 3, 6]) { L(25, n, 27, n, ST[2], 1); } break;
    case 'lopata': C(-9, 0, 30, 0, 1.3, 1.3, WD2); C(36, 0, 45, 0, 6, 5, WD); L(32, -4, 46, -4, WD[2]); break;
    case 'rekaw': C(-4, 0, 6, 0, 5.5, 4, CR); C(6, 0, 14, 0, 4, 1.8, CR); C(15, 0, 18, 0, 1.6, 1, ST); L(-5, -4, -8, -6, PINK[1], 1); L(-2, -4, 5, -3, PINK[2]); L(0, 3, 6, 2, PINK[1]); break;
    case 'chochla': C(-7, 0, 19, 0, 1.1, 1.1, ST); C(23, 2, 24, 2, 5, 5, ST); C(23, 0, 25, 0, 3, 3, tones('#e8274b')); break;
    default: break;
  }
}
export const WLEN = { rozen: 32, noz: 25, trzepaczka: 21, widelec: 37, lyzeczki: 19, walek: 30, zloty: 30, laska: 31, patelnia: 25, precel: 19, wykalaczki: 16, tluczek: 27, lopata: 48, rekaw: 18, chochla: 28 };
