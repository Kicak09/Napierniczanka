// Piernik: szkielet liczony z ruchu, ciało z ciasta, lukier i dodatki. Rysunek i postacie są nasze własne.
import { Buf, tones, col, mixHex, INK } from './pixel.js';
import { drawWeapon } from './weaponArt.js';
import { COLORS } from '../data/cosmetics.js';
const PI = Math.PI, S = Math.sin, C = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = k => 1 - (1 - k) ** 3, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ICE = col('#fff6e6'), ICED = col('#e6cfc4'), BLACK = INK, WHITE = col('#ffffff');
const DOUGH = { brak: '#c47a3a', czekolada: '#6b3a28', kapcie: '#c47a3a', posypka: '#d08a48', fartuch: '#c47a3a', marcepan: '#ecd3a0', mieta: '#8fc9a8', drozdze: '#dca35c' };
// Dwuczłonowa kończyna: zgina kolano lub łokieć w stronę bend.
function joint(x0, y0, x1, y1, len, bend) { const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), len * 1.98) || .01, h = Math.sqrt(Math.max(0, len * len - d * d / 4)); return [x0 + dx / 2 - dy / d * h * bend, y0 + dy / 2 + dx / d * h * bend]; }

// Poza: pozycje stawów względem stóp (x w stronę twarzy, y w dół). f to zawodnik z silnika, t czas.
export function pose(f, t) {
  const p = { hx: 0, hy: -13, cx: 1, cy: -21, nx: 2, ny: -31, f1: [5, 0], f2: [-5, 0], h1: [13, -21], h2: [-6, -18], a: 0, rot: 0, sx: 1, sy: 1, w: true, k: 1 }, T = f.t, G = f.ground, gy = [-31, -21, -11][f.guard ?? 1], br = S(t * 3.2 + (f.id || 0)) * .7;
  const crouch = f.guard === 2 && G && (f.act === 'free' || f.act === 'att' || f.act === 'parry');
  if (crouch) { p.hy = -8; p.cy = -14; p.ny = -22; p.cx = 2; p.nx = 4; p.f1 = [8, 0]; p.f2 = [-8, 0]; }
  switch (f.act) {
    case 'free': {
      const v = Math.abs(f.vx || 0);
      if (!G) { const u = cl((f.vy + 5) / 10); p.f1 = [lerp(7, 3, u), lerp(-7, -1, u)]; p.f2 = [lerp(-3, -7, u), lerp(-2, -5, u)]; p.h2 = [-9, lerp(-20, -30, u)]; p.h1 = [12, gy + 3]; p.a = lerp(-.35, .3, u); p.sy = f.vy < -4 ? 1.1 : 1; p.sx = f.vy < -4 ? .92 : 1; }
      else if (f.run && v > 1.2) { const q = (f.x || 0) / 7.4 * f.face, s = S(q), c = C(q); p.hx = 2; p.cx = 5; p.nx = 8; p.hy = -13 + Math.abs(c) * 1.6; p.cy = -21 + Math.abs(c) * 1.6; p.ny = -30 + Math.abs(c) * 1.6; p.f1 = [s * 10 + 1, -Math.max(0, c) * 7]; p.f2 = [-s * 10 + 1, -Math.max(0, -c) * 7]; p.h2 = [6 + s * 8, -17 - s * 2]; p.h1 = [-4 - s * 3, -20]; p.a = -2.5 + s * .12; }
      else { const q = (f.x || 0) / 5 * f.face, k = Math.min(1, v / 1.2), s = S(q) * k, c = C(q) * k; if (!crouch) { p.f1 = [6 + s * 4, -Math.max(0, c) * 3]; p.f2 = [-6 - s * 4, -Math.max(0, -c) * 3]; } p.ny += br * .8; p.cy += br * .5; p.h1 = [14 + br * .5, gy]; p.h2 = [-8, p.cy - 1 + br]; p.a = [-.12, 0, .06][f.guard]; if (f.gEff !== f.guard) p.a += .25; }
      break;
    }
    case 'att': {
      const A = f.A || { band: 1, s: 5, a: 3, r: 10 }, y = [-31, -21, -9][A.band], s = A.s, heavy = A.heavy; let k = T < s ? -ease(cl(T / s)) : T < s + A.a + 2 ? 1 : 1 - ease(cl((T - s - A.a - 2) / A.r));
      if (A.band === 2 && G) { p.hy = -9; p.cy = -15; p.ny = -23; } if (heavy) { const z = T < s ? lerp(0, -2.4, ease(cl(T / s))) : T < s + 4 ? lerp(-2.4, .25, cl((T - s + 1) / 3)) : lerp(.25, 0, cl((T - s - 4) / A.r)); p.a = z + (A.band === 0 ? -.25 : A.band === 2 ? .3 : 0); p.h1 = [6 + C(p.a) * 9, y - 1 + S(p.a) * 5]; p.h2 = [p.h1[0] - 5, p.h1[1] + 3]; } else { p.h1 = [k < 0 ? 13 + k * 13 : 13 + k * 8, y + (k < 0 ? 2 : 0)]; p.a = k < 0 ? .1 * -k : 0; p.h2 = [-10 - Math.max(0, k) * 3, p.cy + 2]; }
      const l = Math.max(0, k); p.cx += l * 5 - Math.max(0, -k) * 3; p.nx += l * 6 - Math.max(0, -k) * 3; p.f1 = [6 + l * 8, 0]; p.f2 = [-6 - l * 5, 0]; if (!G) { p.f1 = [6, -5]; p.f2 = [-8, -3]; } if (l && !f.w) p.h1[0] += 3; break;
    }
    case 'dive': p.rot = .5; p.f1 = [11, 2]; p.f2 = [-2, -8]; p.h1 = [6, -30]; p.h2 = [-8, -26]; p.a = -1.6; break;
    case 'toss': { const k = T < 6 ? -T / 6 : 1 - cl((T - 8) / 9); p.h1 = [k < 0 ? 4 + k * 14 : 16 * k + 4, gy - 4]; p.a = k < 0 ? -2.6 : 0; p.cx += k * 3; p.nx += k * 4; p.f1 = [6 + Math.max(0, k) * 4, 0]; break; }
    case 'parry': { const on = T <= (f.pw || 12); p.h1 = [11, -24]; p.a = on ? -1.45 + S(T * 1.2) * .08 : -.7; p.h2 = [7, -17]; p.cx = -1; p.nx = -1; p.f2 = [-8, 0]; p.glow = on; break; }
    case 'roll': { const u = T / 21; p.ball = true; p.rot = u * PI * 2 * (f.rd === f.face ? 1 : -1); p.w = false; break; }
    case 'slide': p.rot = -1.05; p.hy = -9; p.cy = -17; p.ny = -26; p.f1 = [6, 0]; p.f2 = [1, -3]; p.h1 = [6, -26]; p.a = -.6; p.h2 = [-8, -16]; p.dy = 3; p.dx = -9; break;
    case 'stun': { const s = S(T * .9); p.hx = -1; p.cx = -4 + s; p.nx = -7 + s * 2; p.h1 = [9, -27 + s * 2]; p.h2 = [6, -30 - s * 2]; p.a = -1.2 + s * .2; p.f1 = [6, 0]; p.f2 = [-4, G ? 0 : -3]; p.dizzy = f.stunT > 16; break; }
    case 'down': { const u = cl(T / 9); p.rot = -PI / 2 * u; p.dy = -4 * u; p.h1 = [10, -26]; p.h2 = [8, -14]; p.f1 = [4, 0]; p.f2 = [-3, -1]; p.w = false; p.dizzy = T < 30; break; }
    case 'win': { const s = S(t * 9), c = Math.abs(C(t * 9)); p.dy = -c * 6; p.h1 = [8 + s * 3, -40]; p.h2 = [-8 + s * 3, -39]; p.a = -1.57 + s * .3; p.f1 = [6 + s * 3, 0]; p.f2 = [-6 + s * 3, 0]; p.nx = s * 2; break; }
    case 'spec': special(p, f, T, gy, G); break;
  }
  if (f.sq > 0) { p.sy = .84; p.sx = 1.14; } if (f.hot || f.cakeUp) { p.h2 = [4, -43]; p.h1 = f.act === 'free' ? [9, -42] : p.h1; if (f.act === 'free') p.a = -2.2; } return p;
}
function special(p, f, T, gy, G) {
  const lunge = k => { p.cx += k * 5; p.nx += k * 6; p.f1 = [6 + k * 9, 0]; p.f2 = [-7 - k * 6, 0]; };
  switch (f.sw) {
    case 'rozen': if (T < 8) { p.hy = -9; p.cy = -15; p.ny = -23; p.h1 = [0, -18]; } else { lunge(T < 24 ? 1.2 : .4); p.h1 = [20, -21]; if (!G) { p.f1 = [10, -6]; p.f2 = [-12, -5]; p.rot = .18; } } break;
    case 'noz': p.a = T < 18 ? -1.9 - S(T * .8) * .06 : T < 24 ? lerp(-1.9, .75, cl((T - 17) / 4)) : .75; p.h1 = T < 18 ? [3, -40] : [16, -20 + cl((T - 18) / 4) * 8]; p.h2 = [p.h1[0] - 4, p.h1[1] + 2]; if (T >= 18) lunge(.8); break;
    case 'trzepaczka': { const q = T * .9; p.h1 = [9 + C(q) * 6, -23 + S(q) * 10]; p.a = q; p.h2 = [-7, -24]; break; }
    case 'widelec': { const k = T < 11 ? -T / 11 : T < 20 ? 1 : 1 - (T - 20) / 16; p.h1 = [13 + k * 9, gy]; lunge(Math.max(0, k)); break; }
    case 'lyzeczki': { const n = (T - 5) % 6, y = [-31, -21, -10][f.jab ?? 1]; p.h1 = [n < 3 ? 21 : 9, y]; p.h2 = [n < 3 ? 6 : 17, y + 4]; lunge(.4); break; }
    case 'walek': if (T < 8) { p.hy = -8; p.cy = -14; p.ny = -22; p.h1 = [6, -20]; p.a = -1; } else if (T < 40) { p.hy = -8; p.cy = -12; p.cx = 5; p.nx = 9; p.ny = -19; const s = S(T * .8); p.f1 = [-3 + s * 7, -Math.max(0, C(T * .8)) * 4]; p.f2 = [-3 - s * 7, -Math.max(0, -C(T * .8)) * 4]; p.h1 = [13, -6]; p.h2 = [11, -8]; p.pin = T * .7; } break;
    case 'laska': { const k = T < 11 ? -T / 11 : 1; p.h1 = [13 + k * 8, gy]; lunge(Math.max(0, k)); p.far = T >= 11 && T < 24 ? (T < 16 ? (T - 10) / 6 : 1 - (T - 16) / 8) : 0; break; }
    case 'patelnia': case 'lopata': { const s = f.sw === 'lopata' ? 12 : 9, z = T < s ? lerp(0, -2.6, ease(T / s)) : lerp(-2.6, f.sw === 'lopata' ? .5 : -.9, cl((T - s) / 6)); p.a = f.sw === 'lopata' ? (T < s ? lerp(0, 2.6, ease(T / s)) : lerp(2.6, .22, cl((T - s) / 6))) : -z - 2.2; if (f.sw === 'lopata') { p.hy = -10; p.cy = -16; p.ny = -25; p.h1 = [9 + C(p.a) * 5, -11]; } else p.h1 = [10 + C(p.a) * 6, -22 + S(p.a) * 7]; p.h2 = [p.h1[0] - 5, p.h1[1] + 2]; if (T >= s) lunge(.7); break; }
    case 'precel': case 'chochla': { const s = 11, k = T < s ? -ease(T / s) : 1 - cl((T - s - 4) / 14); p.h1 = [k < 0 ? 8 + k * 14 : 4 + k * 12, -32]; p.a = k < 0 ? -2.7 : -.4; p.cx += k * 3; p.nx += k * 3; break; }
    case 'wykalaczki': case 'rekaw': { const k = T < 10 ? -T / 10 : 1 - cl((T - 14) / 14); p.h1 = [13 + k * 7, f.sw === 'rekaw' ? gy : -21]; p.h2 = [p.h1[0] - 7, p.h1[1] + 2]; break; }
    case 'tluczek': if (f.fell || T < 7) { p.hy = -9; p.cy = -15; p.ny = -23; p.a = f.fell ? .7 : -1.8; p.h1 = f.fell ? [15, -8] : [0, -36]; p.f1 = [9, 0]; p.f2 = [-9, 0]; } else { p.a = -2.1; p.h1 = [1, -42]; p.f1 = [7, -6]; p.f2 = [-5, -8]; } p.h2 = [p.h1[0] - 4, p.h1[1] + 3]; break;
    default: { const k = T < 6 ? 0 : 1 - cl((T - 12) / 12); p.f1 = [6 + k * 14, -k * 15]; p.cx -= k * 4; p.nx -= k * 6; p.h1 = [6, -26]; p.h2 = [-10, -24]; }
  }
}

export const BW = 128, BH = 96, OX = 58, OY = 74;
const buf = () => new Buf(BW, BH); let B = null;
const colorOf = look => look.col || (COLORS[look.color] || COLORS[0])[0];
export function drawBody(b, look, f, t, o = {}) {
  const p = pose(f, t), jam = colorOf(look), J = tones(jam), ant = look.kind === 'mrowka', dough = tones(ant ? (f.scale > 1.3 ? '#7a2434' : '#5b2f3c') : f.mold ? '#8ea07a' : f.dark ? '#3b2a2c' : DOUGH[look.gear] || DOUGH.brak), back = tones(mixHex(dough.hex, '#4a1f2a', .28));
  const ice = f.goo > 0 ? tones('#ffd3e6')[1] : ant ? 0 : ICE, r = p.rot, cr = C(r), sr = S(r), mx = p.sx, my = p.sy, dy = p.dy || 0, dx = p.dx || 0, piv = p.ball ? -11 : p.rot && f.act === 'down' ? 0 : -8;
  const M = (x, y) => { x *= mx; y *= my; const Y = y - piv; return [OX + dx + x * cr - Y * sr, OY + dy + piv + x * sr + Y * cr]; };
  if (p.ball) { p.hx = -3; p.hy = -8; p.cx = 2; p.cy = -12; p.nx = 5; p.ny = -16; p.f1 = [5, -5]; p.f2 = [1, -3]; p.h1 = [8, -8]; p.h2 = [4, -5]; }
  const N = M(p.nx, p.ny), Q = M(p.cx, p.cy), H = M(p.hx, p.hy), fat = look.gear === 'drozdze' ? 1.6 : 0, limb = (a, c, z, len, bend, t0, t1, rr, cuff) => { const j = joint(a[0], a[1], c[0], c[1], len, bend); b.next(); b.cap(a[0], a[1], j[0], j[1], rr, rr - .3, t0); b.cap(j[0], j[1], c[0], c[1], rr - .3, rr + .2, t0); if (cuff && ice) { const ux = c[0] - j[0], uy = c[1] - j[1], u = Math.hypot(ux, uy) || 1, px = -uy / u, py = ux / u; for (let k = -3; k <= 3; k++) { const w = (k & 1) * 1.2; b.on(c[0] - ux / u * (2.6 + w) + px * k, c[1] - uy / u * (2.6 + w) + py * k, cuff); } } };
  const F1 = M(...p.f1), F2 = M(...p.f2), H1 = M(...p.h1), H2 = M(...p.h2), sh = M(p.cx, p.cy - 3), hip = M(p.hx, p.hy + 1), wob = S(t * 8) * .1;
  F1[1] -= 2.6 * my; F2[1] -= 2.6 * my; const rr = ant ? 1.7 : 3.4, len = ant ? 8.4 : 7.4;
  // broń za plecami podczas biegu
  const wa = p.a * 1 + r, armed = p.w && f.w && !o.noWeapon, behind = f.act === 'free' && f.run; const W = () => { if (!armed) return; if (p.pin != null) { b.next(); b.disc(H1[0] + 5, OY - 5, 5, tones(f.w === 'zloty' ? '#f3bd3a' : '#c98d4b')); b.set(H1[0] + 5 + C(p.pin) * 3, OY - 5 + S(p.pin) * 3, tones('#9a5f33')[0]); return; } drawWeapon(b, f.w, H1[0], H1[1], wa); if (f.w === 'lyzeczki') drawWeapon(b, f.w, H2[0], H2[1], wa + .25); };
  limb(sh, H2, 0, len, p.ball ? 1 : -1, back, back, rr - .2, ice && ICED); limb(hip, F2, 0, len, -1, back, back, rr, ice && ICED); if (ant) { const q = M(p.cx - 7, p.cy + 6); limb(M(p.cx, p.cy + 2), q, 0, 5, -1, back, back, 1.4); } if (behind) W();
  limb(hip, F1, 0, len, -1, dough, dough, rr, ice);
  // tułów
  b.next(); if (ant) { b.cap(H[0], H[1] + 1, H[0] - 3, H[1] - 1, 5.4, 6.4, dough); b.cap(Q[0], Q[1], Q[0], Q[1] + 3, 3.8, 3.2, dough); } else { b.cap(Q[0], Q[1], H[0], H[1], 6.6 + fat, 6.2 + fat, dough); torso(b, look, Q, H, r, J, ice); }
  gear(b, look, f, Q, H, M, p, J, t);
  // głowa
  b.next(); const R = (ant ? 6.6 : 8.6) + (o.big ? 2.6 : 0); b.disc(N[0], N[1], R, dough); head(b, look, f, N, R, r, J, ice, t, p, o);
  if (!behind) { limb(sh, H1, 0, len, p.h1[1] < -24 ? -1 : 1, dough, dough, rr - .2, ice); W(); b.next(); b.disc(H1[0], H1[1], rr - .3, dough); } else limb(sh, H1, 0, len, -1, dough, dough, rr - .2, ice);
  if (f.glaze > 0 || f.choco) { const c = col(f.glaze > 0 ? '#ffffff' : '#8a4a30'); for (let i = 0; i < 5; i++) b.on(N[0] - R + 2 + i * 4, N[1] - R + 3 + (i & 1) * 2, c); }
  return { p, hand: H1, wa, head: N, R };
}
function torso(b, look, Q, H, r, J, ice) {
  const dx = H[0] - Q[0], dy = H[1] - Q[1], P = (k, n) => [Q[0] + dx * k + C(r) * n, Q[1] + dy * k + S(r) * n], on = (k, n, c) => b.on(...P(k, n), c), dot = (k, n, c) => { on(k, n, c); on(k, n + 1, c); const [x, y] = P(k, n); b.on(x, y + 1, c); b.on(x + 1, y + 1, c); };
  switch (look.icing) {
    case 'muszka': for (let i = -3; i <= 3; i++) for (let j = -Math.abs(i); j <= Math.abs(i); j++) if (Math.abs(j) < 3) { const [x, y] = P(-.45, i + 1); b.on(x, y + j, J[1]); } dot(.35, 1, ice); dot(.95, 1, ice); break;
    case 'kratka': for (let k = -6; k < 15; k++) for (let n = -7; n < 8; n++) if ((k + n) % 5 === 0 || (k - n + 40) % 5 === 0) { const [x, y] = P(0, n); b.on(x, y + k, ice); } break;
    case 'serce': for (const [x, y] of [[-2, 0], [-1, -1], [0, 0], [1, -1], [2, 0], [2, 1], [1, 2], [0, 3], [-1, 2], [-2, 1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) { const q = P(.2, 1); b.on(q[0] + x, q[1] + y, J[1]); } break;
    case 'paski': for (const k of [-.3, .3, .9]) for (let n = -7; n < 8; n++) { const [x, y] = P(k, n); b.on(x, y, ice); b.on(x, y + 1, J[1]); } break;
    case 'zamek': for (let k = -5; k < 14; k++) { const [x, y] = P(0, 1.5); b.on(x, y + k, k & 1 ? J[1] : ice); b.on(x + 1, y + k, k & 1 ? ice : J[1]); } for (let n = -5; n < 0; n++) on(.6, n, J[1]); break;
    case 'szkielet': for (const k of [-.3, .1, .5]) for (let n = -4; n < 6; n++) on(k, n, ice); for (let k = -4; k < 12; k++) { const [x, y] = P(0, 1); b.on(x, y + k, ice); } break;
    case 'ludowy': for (let n = -6; n < 8; n++) { on(-.5, n, n % 2 ? J[1] : ice); on(1, n, n % 3 ? J[1] : col('#f5cf2e')); } dot(.2, 1, J[1]); on(.2, -1, col('#7ecb33')); on(.2, 3, col('#7ecb33')); on(-.05, 1, col('#f5cf2e')); break;
    default: dot(-.25, 1, J[1]); dot(.35, 1, J[1]); dot(.95, 1, J[1]);
  }
}
function gear(b, look, f, Q, H, M, p, J, t) {
  switch (look.gear) {
    case 'fartuch': { b.next(); const a = M(p.hx + 5, p.hy - 5), c = M(p.hx - 1, p.hy - 5), d = M(p.hx + 6, p.hy + 6); for (let i = 0; i < 11; i++) b.line(c[0] + (a[0] - c[0]) * 0 - 1 + i * .7, c[1] + 0, c[0] - 2 + i * .85, d[1], i % 9 === 0 ? ICED : ICE); b.on(d[0] - 3, d[1] - 6, J[1]); b.on(d[0] - 4, d[1] - 6, J[1]); break; }
    case 'marcepan': b.next(); b.cap(Q[0], Q[1] + 1, H[0], H[1] - 1, 7.4, 6.8, tones('#f5dfae')); for (let k = -3; k < 9; k += 3) for (let n = -6; n < 7; n++) b.on(Q[0] + n, Q[1] + k, col('#d9b873')); break;
    case 'drozdze': b.on(Q[0] - 3, Q[1] - 2, ICE); b.on(Q[0] + 4, Q[1] + 5, ICE); break;
    case 'posypka': { const cs = ['#e8274b', '#f5cf2e', '#23b9c9', '#7ecb33', '#e65bb8']; for (let i = 0; i < 14; i++) b.on(Q[0] - 6 + (i * 37 % 13), Q[1] - 5 + (i * 23 % 17), col(cs[i % 5])); break; }
    case 'kapcie': { for (const q of [p.f2, p.f1]) { const s = M(...q); b.next(); b.cap(s[0] - 1, s[1] - 2, s[0] + 3, s[1] - 2, 3.6, 3, tones('#ffd9e8')); } break; }
  }
}
function head(b, look, f, N, R, r, J, ice, t, p, o) {
  const c = C(r), s = S(r), P = (x, y) => [N[0] + x * c - y * s, N[1] + x * s + y * c], on = (x, y, q) => b.on(...P(x, y), q), set = (x, y, q) => b.set(...P(x, y), q), blink = Math.floor(t * 60 + (f.id || 0) * 37) % 190 < 6, dead = f.act === 'dead' || o.dead, hurt = f.act === 'stun' || f.act === 'down' || dead;
  if (look.kind === 'mrowka') { for (const [x, y] of [[3, -2], [4, -2], [3, -1], [4, -1]]) on(x, y, col('#ffe27a')); on(1, 3, BLACK); on(3, 4, BLACK); on(5, 3, BLACK); const w = S(t * 7 + (f.id || 0)) * 1.4; for (let i = 0; i < 7; i++) { set(1 + i * .5 + w * i / 7, -R - i + 1, tones('#5b2f3c')[0]); set(-2 - i * .4 + w * i / 7, -R - i + 1, tones('#5b2f3c')[0]); } if (f.scale > 1.3) hat(b, 'korona', set, on, R, J, t); return; }
  if (look.px) { const n = look.px.n, k = R * 1.72 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x - n / 2 + .5) * k, Y = (y - n / 2 + .5) * k; if (X * X + Y * Y < (R - 1.1) ** 2) { on(X, Y, look.px.d[y * n + x]); } } } else {
    // falisty lukier na brzegu głowy: znak rozpoznawczy
    for (let i = 0; i < 26; i++) { const a = PI + i / 25 * PI, q = R - 1.6 - (i % 4 < 2 ? 0 : 1.1); on(C(a) * q, S(a) * q, ice); }
    const e = look.face, eye = (x, y) => { if (hurt) { on(x - 1, y - 1, BLACK); on(x + 1, y - 1, BLACK); on(x, y, BLACK); on(x - 1, y + 1, BLACK); on(x + 1, y + 1, BLACK); } else if (blink) { on(x, y, BLACK); on(x + 1, y, BLACK); } else { on(x, y - 1, ice); on(x + 1, y - 1, ice); on(x, y, ice); on(x + 1, y, BLACK); on(x, y + 1, ice); on(x + 1, y + 1, BLACK); } };
    if (e === 'okulary') { for (let x = -2; x < 8; x++) on(x, -2, BLACK); for (const q of [-1, 4]) for (let x = 0; x < 4; x++) for (let y = -1; y < 2; y++) on(q + x, y, y === -1 && x === 1 ? WHITE : BLACK); } else if (e === 'zakochany' && !hurt) for (const x of [0, 5]) { on(x - 1, -1, J[1]); on(x + 1, -1, J[1]); on(x - 1, 0, J[1]); on(x, 0, J[1]); on(x + 1, 0, J[1]); on(x, 1, J[1]); } else { eye(0, -1); if (e === 'opaska') { for (let x = -7; x < 8; x++) on(x, -3 + x * .15, BLACK); for (let x = 3; x < 7; x++) for (let y = -2; y < 2; y++) on(x, y, BLACK); } else eye(5, -1); }
    if (e === 'zly' && !hurt) { on(-1, -4, BLACK); on(0, -3, BLACK); on(1, -3, BLACK); on(7, -4, BLACK); on(6, -3, BLACK); on(5, -3, BLACK); }
    const m = hurt ? 'o' : e; if (m === 'o') { on(2, 4, BLACK); on(3, 3, BLACK); on(3, 5, BLACK); on(4, 4, BLACK); } else if (m === 'zeby') { for (let x = -1; x < 7; x++) { on(x, 3, x & 1 ? ice : BLACK); on(x, 4, ice); on(x, 5, x & 1 ? BLACK : ice); } } else if (m === 'smutny') { on(0, 5, ice); on(1, 4, ice); on(2, 4, ice); on(3, 4, ice); on(4, 4, ice); on(5, 5, ice); } else if (m === 'zly') { for (let x = 0; x < 6; x++) on(x, 4, ice); } else { on(-1, 3, ice); on(0, 4, ice); on(1, 5, ice); on(2, 5, ice); on(3, 5, ice); on(4, 5, ice); on(5, 4, ice); on(6, 3, ice); if (m === 'jezyk') { on(3, 6, J[1]); on(4, 6, J[1]); on(4, 7, J[1]); } }
  }
  if (f.mold) for (const [x, y] of [[-5, -3], [-4, -4], [-3, 4], [6, 5], [-5, 2]]) { on(x, y, col('#dfe8c8')); on(x + 1, y, col('#5f7a58')); }
  if (p.dizzy) for (let i = 0; i < 3; i++) { const a = t * 8 + i * 2.1; b.next(); b.set(N[0] + C(a) * 10, N[1] - R - 3 + S(a) * 2.5, col('#f5cf2e')); b.set(N[0] + C(a) * 10 + 1, N[1] - R - 3 + S(a) * 2.5, col('#f5cf2e')); }
  hat(b, look.hat, set, on, R, J, t);
}
function hat(b, id, set, on, R, J, t) {
  const bar = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) set(x, y, c); }, W = ICE, G = tones('#f3bd3a'), D = tones('#4b2a24'), g = col('#4f9a3a'); if (!id || id === 'brak') return; b.next();
  switch (id) {
    case 'kucharz': for (let y = 0; y < 4; y++) bar(-6, 6, -R - y + 1, y ? W : ICED); for (let y = 4; y < 10; y++) bar(-7 + (y > 8 ? 2 : 0), 7 - (y > 8 ? 2 : 0), -R - y + 1, W); set(-3, -R - 5, ICED); set(-3, -R - 6, ICED); set(2, -R - 5, ICED); set(2, -R - 6, ICED); break;
    case 'wisienka': for (let y = -3; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 11) set(x, -R - 2 + y, x < 0 && y < 0 ? col('#ff8a98') : col('#c0142f')); for (let i = 0; i < 5; i++) set(1 + i * .6, -R - 5 - i, g); break;
    case 'swieczka': for (let y = 0; y < 8; y++) bar(-1, 1, -R - y + 1, y % 3 ? W : J[1]); { const f = S(t * 14) * .8; set(f, -R - 9, col('#fff2a8')); set(0, -R - 8, col('#ffb52e')); set(1, -R - 8, col('#ff7a1a')); set(f, -R - 10, col('#ffb52e')); } break;
    case 'garnek': for (let y = 0; y < 7; y++) bar(-7, 7, -R - y + 2, y > 5 ? tones('#8b97a3')[2] : tones('#8b97a3')[y < 2 ? 0 : 1]); bar(8, 11, -R - 1, D[1]); bar(-11, -8, -R - 1, D[1]); break;
    case 'korona': bar(-6, 6, -R + 1, G[0]); bar(-6, 6, -R, G[1]); bar(-6, 6, -R - 1, G[1]); for (const x of [-6, -2, 2, 6]) { set(x, -R - 2, G[2]); set(x, -R - 3, G[2]); set(x, -R - 4, x & 2 ? J[1] : W); } for (const x of [-5, -1, 3]) set(x, -R - 2, G[1]); break;
    case 'rogi': for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = s * (5 + i * .55 + (i > 4 ? -(i - 4) * .8 : 0)), y = -R + 3 - i; set(x, y, tones('#e0a050')[i & 1 ? 1 : 2]); set(x + s, y, tones('#e0a050')[0]); set(x + s * 2, y + 1, i < 4 ? tones('#e0a050')[1] : 0 || tones('#e0a050')[0]); } break;
    case 'babeczka': for (let y = 0; y < 4; y++) for (let x = -6 + (y ? 0 : 1); x <= 6 - (y ? 0 : 1); x++) set(x, -R + 2 - y, x & 1 ? J[1] : J[0]); for (let y = 4; y < 9; y++) bar(-7 + (y - 4) * 1.3, 7 - (y - 4) * 1.3, -R + 2 - y, y & 1 ? W : col('#ffd3e6')); set(0, -R - 7, col('#c0142f')); set(1, -R - 7, col('#c0142f')); break;
    case 'kapelusz': bar(-10, 10, -R + 2, D[0]); bar(-9, 9, -R + 1, D[1]); for (let y = 0; y < 5; y++) bar(-5, 5, -R - y, y === 0 ? W : D[1]); for (let i = 0; i < 6; i++) { set(-5 - i * .5, -R - 2 - i, W); set(-6 - i * .5, -R - 2 - i, ICED); } break;
    case 'wianek': for (let i = 0; i < 13; i++) { const a = PI + i / 12 * PI, x = C(a) * (R + .5), y = S(a) * (R - 1) + 1, q = [J[1], W, col('#f5cf2e'), g][i % 4]; set(x, y, q); set(x, y - 1, q); set(x + 1, y, g); } break;
    case 'durszlak': for (let y = 0; y < 7; y++) { const w = Math.sqrt(1 - (y / 7.4) ** 2) * (R + .6); for (let x = -Math.round(w); x <= w; x++) set(x, -R + 4 - y, (x + y * 2 + 40) % 4 === 0 ? D[0] : tones('#c3ccd5')[y > 4 ? 2 : 1]); } break;
    case 'irokez': for (let x = -6; x <= 6; x += 1) { const h = 5 + (x + 20) % 3 * 2 - Math.abs(x) * .3; for (let y = 0; y < h; y++) set(x, -R + 2 - y, y > h - 3 ? W : J[1]); } break;
    case 'cylinder': bar(-9, 9, -R + 1, D[0]); for (let y = 0; y < 11; y++) bar(-6, 6, -R - y, y === 1 || y === 2 ? J[1] : y > 9 ? D[2] : D[1]); break;
    case 'sombrero': for (let x = -14; x <= 14; x++) { const y = -R + 1 + Math.abs(x) * .12 + S(x * .9) * .8; set(x, y, tones('#f0c070')[1]); set(x, y + 1, tones('#f0c070')[0]); } bar(-5, 5, -R - 1, tones('#f0c070')[1]); bar(-4, 4, -R - 2, tones('#f0c070')[2]); set(2, -R - 1, col('#a0612a')); set(-8, -R + 1, col('#a0612a')); break;
    case 'kokarda': for (const s of [-1, 1]) for (let i = 1; i < 6; i++) for (let j = -i * .7; j <= i * .7; j++) set(-3 + s * i, -R + 1 + j, i > 4 ? J[0] : J[1]); set(-3, -R + 1, J[2]); break;
    case 'wąsy': for (let i = 0; i < 6; i++) { on(2.5 + i, 2.6 + S(i * .8) * 1.2, ICE); on(2.5 - i, 2.6 + S(i * .8) * 1.2, ICE); on(2.5 + i, 3.4, ICE); on(2.5 - i, 3.4, ICE); } break;
  }
}
// Gotowy obrazek zawodnika (jeden wspólny bufor, kopiowany od razu).
export function sprite(look, f, t, o = {}) { B = B || buf(); B.clear(); const info = drawBody(B, look, f, t, o); B.outline(o.ink || INK); if (o.flash) B.flash(o.flash); B.flush(); return { cv: B.cv, info }; }
export const idle = (over = {}) => ({ act: 'free', t: 0, guard: 1, gEff: 1, ground: true, vx: 0, vy: 0, x: 0, face: 1, id: 1, w: 'rozen', scale: 1, ...over });
// Portret do menu: piernik na płótnie g, wysokość ciała ok. h pikseli.
export function portrait(cv, look, over, t = 0, zoom) { const { cv: src } = sprite(look, idle(over), t), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); const k = zoom || Math.max(1, Math.floor(Math.min(cv.width / 74, cv.height / 60))); g.drawImage(src, Math.round(cv.width / 2 - (OX + 7) * k), Math.round(cv.height - (OY + 5) * k), BW * k, BH * k); }
// Zdjęcie gracza zamienione w kilkanaście pikseli.
export function photoPixels(img, n = 15) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, o = new Uint32Array(n * n); for (let i = 0; i < n * n; i++) { const q = v => Math.round(Math.min(255, (v - 128) * 1.15 + 134) / 17) * 17; o[i] = (255 << 24 | Math.max(0, q(d[i * 4 + 2])) << 16 | Math.max(0, q(d[i * 4 + 1])) << 8 | Math.max(0, q(d[i * 4]))) >>> 0; } return { n, d: o }; }
// Kawałki po efektownej śmierci.
export function chunk(look, kind, dark) {
  const jam = tones(colorOf(look)), ant = look.kind === 'mrowka', D = tones(dark ? '#3b2a2c' : ant ? '#5b2f3c' : DOUGH[look.gear] || DOUGH.brak), b = new Buf(44, 34), x = 22, y = 20, f = idle({ act: 'dead' }), p = {};
  if (kind === 'head') { b.disc(x, y, ant ? 6.6 : 8.6, D); head(b, look, f, [x, y], ant ? 6.6 : 8.6, 0, jam, ICE, 0, p, {}); }
  else if (kind === 'limb') { b.cap(x - 4, y, x + 4, y, 3.2, 3.4, D); b.next(); b.disc(x - 5, y, 2.4, jam); if (!ant) { b.on(x + 3, y - 2, ICE); b.on(x + 2, y - 1, ICE); b.on(x + 3, y, ICE); b.on(x + 2, y + 1, ICE); } }
  else if (kind === 'flat') { b.cap(x - 14, y + 8, x + 14, y + 8, 3, 3, D); b.cap(x - 10, y + 7, x + 6, y + 7, 1.4, 1.4, jam); for (let i = -13; i < 14; i += 3) b.on(x + i, y + 6 + (i & 1), ICE); b.on(x + 10, y + 7, BLACK); b.on(x + 13, y + 7, BLACK); }
  else { b.cap(x, y - 3, x, y + 2, 6.4, 6, D); b.next(); b.cap(x - 4, y + 5, x + 4, y + 5, 2, 2, jam); b.on(x, y - 3, jam[1]); b.on(x + 1, y - 3, jam[1]); b.on(x, y - 2, jam[1]); }
  b.outline(); b.flush(); return b.cv;
}
