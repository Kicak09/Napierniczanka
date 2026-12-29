// Piernik: szkielet liczony z ruchu i płaska sylwetka w jednym kolorze. Rysunek i postacie są nasze własne.
import { Buf, col, flat, mixHex, INK } from './pixel.js';
import { drawWeapon } from './weaponArt.js';
import { COLORS } from '../data/cosmetics.js';
const PI = Math.PI, S = Math.sin, C = Math.cos, lerp = (a, b, k) => a + (b - a) * k, ease = k => 1 - (1 - k) ** 3, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
// Dwuczłonowa kończyna: zgina kolano lub łokieć w stronę bend.
function joint(x0, y0, x1, y1, len, bend) { const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), len * 1.98) || .01, h = Math.sqrt(Math.max(0, len * len - d * d / 4)); return [x0 + dx / 2 - dy / d * h * bend, y0 + dy / 2 + dx / d * h * bend]; }

// Poza: pozycje stawów względem stóp (x w stronę twarzy, y w dół). f to zawodnik z silnika, t czas.
export function pose(f, t) {
  const p = { hx: 0, hy: -14, cx: 1, cy: -21, nx: 2, ny: -31, f1: [5, 0], f2: [-5, 0], h1: [13, -21], h2: [-6, -18], a: 0, rot: 0, sx: 1, sy: 1, w: true, k: 1 }, T = f.t, G = f.ground, gy = [-31, -21, -11][f.guard ?? 1], br = S(t * 3.2 + (f.id || 0)) * .7;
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
    case 'win': { const s = S(t * 9), c = Math.abs(C(t * 9)); p.dy = -c * 6; p.h1 = [14 + s * 2, -39]; p.h2 = [-12 + s * 2, -38]; p.a = -1.57 + s * .3; p.f1 = [6 + s * 3, 0]; p.f2 = [-6 + s * 3, 0]; p.nx = s * 2; break; }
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
const colorOf = look => look.col || (COLORS[look.color] || COLORS[0])[0], ANT = ['#b6d45a', '#8fae34'], MOLD = '#56704a', CREAM = col('#fff1dc'), CHOCO = col('#5a2e20'), MINT = col('#a8f0cf'), PINK = col('#ffc4da'), GLOW = col('#ffe27a');
// Postać to płaska sylwetka w jednym kolorze: okrągła głowa, tułów, cztery kończyny i dwie kropki oczu.
// Dalsza ręka i noga są o ton ciemniejsze, żeby było widać krok. Nic więcej tu nie dokładamy.
const HEAD = 6.8, BODY = 4.7, LIMB = 2.6;
export function drawBody(b, look, f, t, o = {}) {
  const p = pose(f, t), ant = look.kind === 'mrowka', hex = ant ? ANT[f.scale > 1.3 ? 1 : 0] : f.mold ? MOLD : f.dark ? '#3b2a2c' : colorOf(look), skin = flat(hex), back = flat(mixHex(hex, '#2a1218', .34)), r = p.rot, cr = C(r), sr = S(r), dy = p.dy || 0, dx = p.dx || 0, piv = p.ball ? -11 : p.rot && f.act === 'down' ? 0 : -8;
  const M = (x, y) => { x *= p.sx; y *= p.sy; const Y = y - piv; return [OX + dx + x * cr - Y * sr, OY + dy + piv + x * sr + Y * cr]; };
  if (p.ball) { p.hx = -3; p.hy = -8; p.cx = 2; p.cy = -12; p.nx = 5; p.ny = -16; p.f1 = [5, -5]; p.f2 = [1, -3]; p.h1 = [8, -8]; p.h2 = [4, -5]; }
  const rr = ant ? 1.6 : LIMB, len = 7.6, leg = ant ? 8.4 : 6.6, fat = look.gear === 'drozdze' ? 2.4 : 0, N = M(p.nx, p.ny), Q = M(p.cx, p.cy), H = M(p.hx, p.hy), F1 = M(...p.f1), F2 = M(...p.f2), H1 = M(...p.h1), H2 = M(...p.h2), sh = M(p.cx, p.cy - 3), hip = M(p.hx, p.hy + 1); F1[1] -= rr * p.sy; F2[1] -= rr * p.sy;
  const limb = (a, c, bend, tone, w = rr, n = len) => { const j = joint(a[0], a[1], c[0], c[1], n, bend); b.next(); b.cap(a[0], a[1], j[0], j[1], w, w, tone); b.cap(j[0], j[1], c[0], c[1], w, w, tone); };
  const wa = p.a + r, armed = p.w && f.w && !o.noWeapon, behind = f.act === 'free' && f.run;
  const W = () => { if (!armed) return; if (p.pin != null) { b.next(); b.disc(H1[0] + 5, OY - 5, 5, flat(f.w === 'zloty' ? '#f3bd3a' : '#e0a45e')); return; } drawWeapon(b, f.w, H1[0], H1[1], wa); if (f.w === 'lyzeczki') drawWeapon(b, f.w, H2[0], H2[1], wa + .25); };
  limb(sh, H2, p.ball ? 1 : -1, back); limb(hip, F2, -1, back, rr, leg); if (ant) limb(M(p.cx, p.cy + 2), M(p.cx - 7, p.cy + 6), -1, back, 1.3); if (behind) W();
  limb(hip, F1, -1, skin, rr, leg); b.next();
  if (ant) { b.cap(H[0], H[1] + 1, H[0] - 3, H[1] - 1, 5.4, 6.4, skin); b.cap(Q[0], Q[1], Q[0], Q[1] + 3, 3.4, 3, skin); } else b.cap(Q[0], Q[1], H[0], H[1], BODY + fat, BODY - .3 + fat, skin);
  if (!ant) gear(b, look.gear, Q, H, M, p);
  const front = () => { if (!behind) W(); limb(sh, H1, behind || p.h1[1] < -24 ? -1 : 1, skin); }, up = p.h1[1] < -35; if (up) front(); // ręka w górze idzie za głową, żeby było widać oczy
  b.next(); const R = (ant ? 6 : look.px ? 8.4 : HEAD) + (o.big ? 3.4 : 0); b.disc(N[0], N[1], R, skin); head(b, look, f, N, R, r, p, t);
  if (!up) front();
  return { p, hand: H1, wa, head: N, R };
}
// Strój to jeden płaski kształt, bo zmienia zasady i rywal musi go widzieć.
function gear(b, id, Q, H, M, p) {
  const band = (k0, k1, c, w = 9) => { for (let k = k0; k <= k1; k += .05) for (let n = -w; n <= w; n += .5) { const x = Q[0] + (H[0] - Q[0]) * k, y = Q[1] + (H[1] - Q[1]) * k, l = Math.hypot(H[0] - Q[0], H[1] - Q[1]) || 1; b.on(x - (H[1] - Q[1]) / l * n, y + (H[0] - Q[0]) / l * n, c); } };
  if (id === 'marcepan') band(-.1, .75, CREAM); else if (id === 'fartuch') band(.5, 1.6, CREAM); else if (id === 'posypka') { for (const k of [-.3, .5, 1.3]) { const x = Q[0] + (H[0] - Q[0]) * k, y = Q[1] + (H[1] - Q[1]) * k; b.on(x, y, CREAM); b.on(x + 1, y, CREAM); b.on(x, y + 1, CREAM); b.on(x + 1, y + 1, CREAM); } }
  else if (id === 'kapcie' || id === 'mieta') { const c = id === 'mieta' ? MINT : PINK, big = id === 'kapcie' ? 1 : 0; for (const q of [p.f2, p.f1]) { const s = M(...q); b.next(); b.cap(s[0] - 1, s[1] - 2, s[0] + 2 + big, s[1] - 2, 2.6 + big, 2.4 + big * .6, [c, c, c]); } }
}
function head(b, look, f, N, R, r, p, t) {
  const c = C(r), s = S(r), at = (x, y) => [N[0] + x * c - y * s, N[1] + x * s + y * c], on = (x, y, q) => b.on(...at(x, y), q), hurt = f.act === 'stun' || f.act === 'down' || f.act === 'dead', ant = look.kind === 'mrowka';
  if (look.gear === 'czekolada' && f.choco !== false) for (let y = -R - 1; y < -R * .15; y++) for (let x = -R - 1; x <= R + 1; x += .5) on(x, y, CHOCO);
  if (look.px) { const n = look.px.n, k = R * 1.8 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x - n / 2 + .5) * k, Y = (y - n / 2 + .5) * k; if (X * X + Y * Y < (R - .8) ** 2) on(X, Y, look.px.d[y * n + x]); } }
  else { const e = f.mold ? GLOW : INK; for (const x of [1, 5]) { on(x, 0, e); on(x + (hurt ? 1 : 0), hurt ? 0 : -1, e); } }
  if (ant) { const w = S(t * 7 + (f.id || 0)); for (let i = 0; i < 5; i++) { b.set(N[0] + 2 + i * .6 + w * i / 6, N[1] - R - i, flat(ANT[0])[0]); b.set(N[0] - 2 - i * .4 + w * i / 6, N[1] - R - i, flat(ANT[0])[0]); } if (f.scale > 1.3) hat(b, 'korona', at, R); return; }
  if (p.dizzy) for (let i = 0; i < 2; i++) { const a = t * 8 + i * PI; b.next(); b.rect(Math.round(N[0] + C(a) * 9), Math.round(N[1] - R - 4 + S(a) * 2), 2, 2, col('#f5cf2e')); }
  hat(b, look.hat, at, R);
}
// Czapki: mały kształt w jednym kolorze.
function hat(b, id, at, R) {
  if (!id || id === 'brak') return; b.next(); const y0 = -R + 1, bar = (x0, x1, y, h, c) => { for (let j = 0; j < h; j++) for (let x = x0; x <= x1; x += .5) b.set(...at(x, y0 - y - j), c); }, ball = (x, y, q, c) => b.disc(...at(x, y0 - y), q, [c, c, c]), W = CREAM, G = col('#f3bd3a'), S1 = col('#b9c4cf'), RD = col('#e8274b'), B1 = col('#e0a45e');
  switch (id) {
    case 'kucharz': bar(-4, 4, 0, 6, W); ball(-3, 6, 3.2, W); ball(3, 6, 3.2, W); ball(0, 7, 3.2, W); break;
    case 'wisienka': ball(0, 2, 3, RD); break;
    case 'swieczka': bar(-1, 1, 0, 6, W); ball(0, 7.5, 1.4, G); break;
    case 'garnek': bar(-6, 6, -1, 6, S1); bar(6, 10, 2, 2, S1); break;
    case 'korona': bar(-5, 5, 0, 3, G); for (const x of [-5, 0, 5]) bar(x - .5, x + .5, 3, 2, G); break;
    case 'rogi': for (const s of [-1, 1]) { ball(s * 5, 0, 2, W); ball(s * 6.5, 3, 1.4, W); ball(s * 6, 5, .9, W); } break;
    case 'babeczka': ball(0, 1, 5, col('#f3a0c0')); ball(0, 5, 3, col('#f3a0c0')); break;
    case 'kapelusz': bar(-9, 9, 0, 2, B1); bar(-4, 4, 2, 4, B1); break;
    case 'wianek': bar(-6, 6, -1, 2, col('#7ecb33')); break;
    case 'durszlak': ball(0, -2, R - .4, S1); break;
    case 'irokez': for (let x = -5; x <= 5; x++) bar(x, x, 0, 6 - Math.round(Math.abs(x) * .7), W); break;
    case 'cylinder': bar(-7, 7, 0, 2, W); bar(-4, 4, 2, 8, W); break;
    case 'sombrero': bar(-12, 12, 0, 2, G); bar(-4, 4, 2, 3, G); break;
    case 'kokarda': for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = -i * .7; j <= i * .7; j++) b.set(...at(s * (i + .5), y0 - 3 + j), RD); break;
  }
}
// Gotowy obrazek zawodnika (jeden wspólny bufor, kopiowany od razu).
export function sprite(look, f, t, o = {}) { B = B || buf(); B.clear(); const info = drawBody(B, look, f, t, o); if (f.glaze > 0) B.outline(CREAM, false); if (o.flash) B.flash(o.flash); B.flush(); return { cv: B.cv, info }; }
export const idle = (over = {}) => ({ act: 'free', t: 0, guard: 1, gEff: 1, ground: true, vx: 0, vy: 0, x: 0, face: 1, id: 1, w: 'rozen', scale: 1, ...over });
// Portret do menu: piernik na płótnie g, wysokość ciała ok. h pikseli.
export function portrait(cv, look, over, t = 0, zoom) { const { cv: src } = sprite(look, idle(over), t), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); const k = zoom || Math.max(1, Math.floor(Math.min(cv.width / 74, cv.height / 60))); g.drawImage(src, Math.round(cv.width / 2 - (OX + 7) * k), Math.round(cv.height - (OY + 5) * k), BW * k, BH * k); }
// Zdjęcie gracza zamienione w kilkanaście pikseli.
export function photoPixels(img, n = 15) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, o = new Uint32Array(n * n); for (let i = 0; i < n * n; i++) { const q = v => Math.round(Math.min(255, (v - 128) * 1.15 + 134) / 17) * 17; o[i] = (255 << 24 | Math.max(0, q(d[i * 4 + 2])) << 16 | Math.max(0, q(d[i * 4 + 1])) << 8 | Math.max(0, q(d[i * 4]))) >>> 0; } return { n, d: o }; }
// Kawałki po śmierci: te same płaskie kształty co postać.
export function chunk(look, kind, dark) {
  const ant = look.kind === 'mrowka', D = flat(dark ? '#3b2a2c' : ant ? ANT[0] : colorOf(look)), b = new Buf(44, 34), x = 22, y = 20, R = ant ? 6 : HEAD;
  if (kind === 'head') { b.disc(x, y, R, D); head(b, look, idle({ act: 'dead' }), [x, y], R, 0, {}, 0); } else if (kind === 'limb') b.cap(x - 4, y, x + 4, y, LIMB, LIMB, D); else if (kind === 'flat') b.cap(x - 14, y + 8, x + 14, y + 8, 2.4, 2.4, D); else b.cap(x, y - 3, x, y + 3, BODY, BODY, D);
  b.flush(); return b.cv;
}
