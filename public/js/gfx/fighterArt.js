// Szermierz: szkielet liczony z ruchu i smukła, płaska sylwetka z dużych pikseli. Rysunek jest nasz własny.
import { Buf, col, flat, mixHex } from './pixel.js';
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
    case 'super': { const k = T < 9 ? ease(cl(T / 7)) : 1 - cl((T - 12) / 6); p.h1 = [8 + k * 2, -24 - k * 18]; p.h2 = [-8 - k * 4, -22 - k * 14]; p.a = -k * 1.57; p.f1 = [7, 0]; p.f2 = [-7, 0]; p.cast = k; break; }
    case 'dash': p.rot = .9; p.f1 = [2, -2]; p.f2 = [-5, -1]; p.h1 = [12, -26]; p.h2 = [-8, -20]; p.a = -.8; break;
    case 'spec': special(p, f, T, gy, G); break;
  }
  if (f.act === 'free' || f.act === 'att') hold(p, f, T, gy, G); if (f.sq > 0) { p.sy = .84; p.sx = 1.14; } if (f.hot || f.cakeUp) { p.h2 = [4, -43]; p.h1 = f.act === 'free' ? [9, -42] : p.h1; if (f.act === 'free') p.a = -2.2; } return p;
}
// Ułożenie rąk zależne od broni: łuk się napina, tarcza zasłania tułów, a katana czeka przy biodrze.
function hold(p, f, T, gy, G) {
  const at = f.act === 'att', A = f.A || { s: 9, band: 1 }; if (f.run && !at) return;
  if (f.w === 'luk' || f.w === 'kusza') { const y = at ? [-31, -21, -11][A.band] : f.guard === 0 ? -28 : f.guard === 2 ? -11 : -20; if (at && A.shoot) { const k = T < A.s ? cl(T / A.s) : 0; p.h1 = [14, y]; p.h2 = [10 - k * 9, y + 1]; p.a = [-.12, 0, .1][A.band]; p.draw = k; p.cx -= k * 2; } else if (!at) { p.h1 = [12, y]; p.h2 = [5, y + 2]; } }
  else if (f.w === 'katana' && !at && f.calm > 55 && G) { p.h1 = [3, -15]; p.h2 = [-3, -14]; p.a = 2.75; p.f1 = [9, 0]; p.f2 = [-8, 0]; p.hy += 2; p.cy += 2; p.ny += 2; }
  else if (f.w === 'bomba' && at && A.shoot) { const k = T < A.s ? -T / A.s : 1 - cl((T - A.s) / 8); p.h1 = [k < 0 ? 6 + k * 12 : 6 + k * 10, -30]; p.a = 0; p.thrown = T >= A.s; }
  else if (f.w === 'bomba' && !at) p.thrown = f.load > 20;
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
    case 'miecz': case 'kosa': { const s = f.sw === 'kosa' ? 13 : 9, q = T < s ? 0 : cl((T - s) / (f.sw === 'kosa' ? 6 : 21)); p.a = f.sw === 'kosa' ? lerp(2.8, -.2, q) : T < s ? -2.4 : -2.4 + q * PI * 4; p.h1 = [6 + C(p.a) * 9, (f.sw === 'kosa' ? -9 : -23) + S(p.a) * 5]; p.h2 = [p.h1[0] - 5, p.h1[1] + 2]; if (f.sw === 'kosa') { p.hy = -9; p.cy = -15; p.ny = -23; } break; }
    case 'sztylet': case 'katana': { const s = f.sw === 'katana' ? 12 : 6; if (T < s) { p.h1 = [2, -15]; p.a = 2.7; p.hy = -10; p.cy = -16; p.ny = -25; } else { p.rot = .35; lunge(1.3); p.h1 = [19, -18]; p.a = .1; } break; }
    case 'wlocznia': if (T < 9) { p.h1 = [2, -20]; } else { const c = S(T * .75); p.cx = 6; p.nx = 9; p.f1 = [c * 10 + 1, -Math.max(0, C(T * .75)) * 6]; p.f2 = [1 - c * 10, -Math.max(0, -C(T * .75)) * 6]; p.h1 = [10, -20]; } p.h2 = [p.h1[0] - 8, p.h1[1] + 2]; break;
    case 'tarcza': { const c = S(T * .8); p.cx = 5; p.nx = 6; p.hy = -11; p.cy = -18; p.ny = -27; p.f1 = [c * 9 + 1, 0]; p.f2 = [1 - c * 9, 0]; p.h1 = [13, -18]; break; }
    case 'topor': case 'bomba': case 'hak': { const k = T < 9 ? -T / 9 : 1 - cl((T - 13) / 12); p.h1 = [k < 0 ? 6 + k * 13 : 6 + k * 11, -31]; p.a = k < 0 ? -2.5 : -.2; p.cx += k * 3; p.nx += k * 3; p.thrown = f.sw === 'bomba' && T >= 5; break; }
    case 'pazury': p.rot = T > 5 && !G ? .55 : 0; if (T < 5) { p.hy = -8; p.cy = -14; p.ny = -22; } p.f1 = G ? p.f1 : [4, -3]; p.f2 = G ? p.f2 : [-9, -4]; p.h1 = [15, -26]; p.h2 = [12, -20]; break;
    case 'bicz': case 'wachlarz': { const s = f.sw === 'bicz' ? 12 : 9, k = T < s ? -ease(T / s) : 1 - cl((T - s - 6) / 12); p.h1 = [k < 0 ? 8 + k * 12 : 6 + k * 13, f.sw === 'bicz' ? (k < 0 ? -34 : -12) : -22]; p.a = k < 0 ? -2.4 : .05; p.ext = f.sw === 'bicz' && T >= s && T < s + 6 ? 84 : 0; break; }
    case 'parasol': p.h1 = [5, -38]; p.a = -1.57; p.f1 = [3, -1]; p.f2 = [-4, -3]; p.open = T > 3; break;
    case 'kiscien': p.h1 = [4, -38]; p.a = T * .8; p.h2 = [-8, -20]; break;
    case 'luk': p.h1 = [9, -31]; p.h2 = [4 - cl(T / 13) * 7, -27 + cl(T / 13) * 4]; p.a = -.95; p.draw = T < 14 ? cl(T / 13) : 0; p.cx -= 2; break;
    case 'kusza': p.h1 = [13, -21]; p.h2 = [6, -19]; if (T >= 14) p.a = -.5 * (1 - cl((T - 14) / 12)); break;
    default: { const k = T < 6 ? 0 : 1 - cl((T - 12) / 12); p.f1 = [6 + k * 14, -k * 15]; p.cx -= k * 4; p.nx -= k * 6; p.h1 = [6, -26]; p.h2 = [-10, -24]; }
  }
}

// Bufor w połowie rozdzielczości, potem każdy piksel razy dwa. Duże postacie dostają większy bufor, nie większe piksele.
export const BW = 128, BH = 96, OX = 58, OY = 74;
const bufs = {}, get = big => bufs[big] || (bufs[big] = { h: new Buf(BW >> 1 << big, BH >> 1 << big), f: new Buf(BW << big, BH << big) });
const colorOf = look => look.col || (COLORS[look.color] || COLORS[0])[0], ANT = ['#b6d45a', '#8fae34'], MOLD = '#56704a', DARK = '#2a1218', CREAM = col('#fff1dc'), CHOCO = col('#5a2e20'), MINT = col('#a8f0cf'), PINK = col('#ffc4da'), IRON = col('#c3ccd8'), IRON2 = col('#8d97a8'), LEAD = col('#6d7486'), RED = col('#e8274b'), GOLD = col('#f3bd3a'), SHADE = col('#4a3560');
// Postać to jeden płaski kolor: mała głowa bez twarzy, wąski tułów i cienkie kończyny.
// Dalsza ręka i noga są o ton ciemniejsze, żeby było widać krok. Tym samym tonem rysujemy znak klasy. Nic więcej tu nie dokładamy.
const HEAD = 2.3;
function limb2(b, x0, y0, x1, y1, c, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 1.5 | 0; for (let i = 0; i <= n; i++) { const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n); for (let a = 0; a < w; a++) for (let q = 0; q < w; q++) b.set(x + a, y + q, c); } }
export function drawBody(b, look, f, t, o = {}) {
  const p = pose(f, t), z = (f.scale || 1) * .5, bx = b.w * OX / BW, by = b.h * OY / BH, ant = look.kind === 'mrowka', base = ant ? ANT[f.scale > 1.3 ? 1 : 0] : f.mold ? MOLD : f.dark ? '#3b2a2c' : colorOf(look), hex = f.ice > 0 ? mixHex(base, '#c8f0ff', .7) : base, skin = col(hex), dim = mixHex(hex, DARK, .36), back = col(dim), r = p.rot, cr = C(r), sr = S(r), dy = p.dy || 0, dx = p.dx || 0, piv = p.ball ? -11 : p.rot && f.act === 'down' ? 0 : -8;
  if (p.ball) { p.hx = -3; p.hy = -8; p.cx = 2; p.cy = -12; p.nx = 6; p.ny = -16; p.f1 = [6, -5]; p.f2 = [1, -3]; p.h1 = [9, -8]; p.h2 = [4, -5]; } else { p.hy *= 1.16; p.cy *= 1.15; p.ny *= 1.1; }
  const M = (x, y) => { x *= p.sx; y *= p.sy; const Y = y - piv; return [bx + (dx + x * cr - Y * sr) * z, by + (dy + piv + x * sr + Y * cr) * z]; };
  const lw = Math.max(1, Math.round((ant ? 1.4 : 2) * z * 2)), len = 7.8 * z, leg = (ant ? 8.6 : 8.4) * z, fat = look.gear === 'drozdze' ? 1.6 : 0, N = M(p.nx, p.ny), Q = M(p.cx, p.cy), H = M(p.hx, p.hy), F1 = M(...p.f1), F2 = M(...p.f2), H1 = M(...p.h1), H2 = M(...p.h2), sh = M(p.cx, p.cy - 2), hip = M(p.hx, p.hy + 1); F1[1] -= lw; F2[1] -= lw;
  const limb = (a, c, bend, tone, n) => { const j = joint(a[0], a[1], c[0], c[1], n, bend); b.next(); limb2(b, a[0], a[1], j[0], j[1], tone, lw); limb2(b, j[0], j[1], c[0], c[1], tone, lw); return j; };
  const wa = p.a + r, armed = p.w && f.w && !o.noWeapon && !p.thrown, behind = f.act === 'free' && f.run, both = f.w === 'lyzeczki' || f.w === 'pazury', wo = { k: z, draw: p.draw, open: p.open || f.glid || f.batting && f.w === 'parasol', ext: p.ext || (f.w === 'bicz' && f.act === 'att' && f.A && f.t >= f.A.s - 1 && f.t < f.A.s + f.A.a + 3 ? 60 : 0), t };
  const W = () => { if (!armed) return; if (p.pin != null) { b.next(); b.disc(H1[0] + 5 * z, by - 5 * z, 5 * z, flat(f.w === 'zloty' ? '#f3bd3a' : '#e0a45e')); return; } drawWeapon(b, f.w, H1[0], H1[1], wa, wo); if (both) drawWeapon(b, f.w, H2[0], H2[1], wa + .25, wo); };
  const O = { b, z, M, N, Q, H, p, f, t, skin, back, lw, lean: Math.max(-1, Math.min(1, (f.vx || 0) * (f.face || 1) / 3)) };
  if (!ant) under(O, look);
  limb(sh, H2, p.ball ? 1 : -1, back, len); const k2 = limb(hip, F2, -1, back, leg); if (ant) limb(M(p.cx, p.cy + 2), M(p.cx - 7, p.cy + 6), -1, back, len); if (behind) W();
  const k1 = limb(hip, F1, -1, skin, leg); b.next(); const S3 = [skin, skin, skin];
  if (ant) { b.cap(H[0], H[1] + z, H[0] - 3 * z, H[1] - z, 5 * z, 6 * z, S3); b.cap(Q[0], Q[1], Q[0], Q[1] + 3 * z, 3.2 * z, 3 * z, S3); } else b.cap(Q[0], Q[1], H[0], H[1], (3.5 + fat) * z, (2.7 + fat * 1.3) * z, S3);
  O.legs = [[k2, F2], [k1, F1]]; O.hands = [H2, H1]; if (!ant) body(O, look);
  const front = () => { if (!behind) W(); limb(sh, H1, behind || p.h1[1] < -24 ? -1 : 1, skin, len); if (look.gear === 'rekawice' || look.gear === 'magnes') { b.next(); b.rect(H1[0], H1[1], lw + 1, lw + 1, look.gear === 'magnes' ? RED : CREAM); } }, up = p.h1[1] < -35; if (up) front();
  b.next(); const R = ((ant ? 5 : look.px ? 8 : HEAD * 2) + (o.big ? 3.4 : 0)) * z, n = look.px ? N : [Math.round(N[0]), Math.round(N[1])]; O.N = n; O.R = R; if (!ant) neck(O, look); b.next(); b.disc(n[0], n[1], R, S3); face(O, look);
  if (!up) front();
  return { p, hand: [H1[0] * 2, H1[1] * 2], wa, head: [n[0] * 2, n[1] * 2], R: R * 2, skin, rot: r };
}
// To, co wisi za plecami: peleryna, płaszcz, kolce i szalik.
function under({ b, z, M, p, t, lean, back }, look) {
  const cape = (c, n) => { b.next(); for (let i = 0; i <= n; i++) { const k = i / n, w = (2 + k * 4) * (1 - Math.abs(lean) * .3), x = p.cx - 3 - k * (3 + lean * 11) + S(t * 6 - k * 4) * k * 1.4; for (let j = 0; j <= w; j++) b.set(...M(x - j, p.cy - 4 + k * (19 - Math.abs(lean) * 8)), c); } }, g = look.gear;
  if (g === 'peleryna') cape(CREAM, 24); else if (g === 'plaszcz') cape(SHADE, 26); else if (look.cls === 'wampir') cape(back, 20);
  if (look.cls === 'cien') { b.next(); for (let i = 0; i < 15; i++) for (const n of [0, 1.8]) b.set(...M(p.nx - 3 - i, p.ny + 7 + n + S(t * 7 - i * .5) * i * .14 + (1 - lean) * i * .3), back); }
}
// Zbroja to jeden płaski kształt, bo zmienia zasady i rywal musi ją widzieć. Zużyta część znika.
function body({ b, z, M, Q, H, p, f, legs, lw, back }, look) {
  const id = look.gear, part = b.part, on = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < b.w && y < b.h && b.id[y * b.w + x] === part) b.set(x, y, c); }, band = (k0, k1, c, chk) => { for (let k = k0; k <= k1; k += .06) for (let n = -8; n <= 8; n += .5) { const l = Math.hypot(H[0] - Q[0], H[1] - Q[1]) || 1, x = Q[0] + (H[0] - Q[0]) * k - (H[1] - Q[1]) / l * n * z * 2, y = Q[1] + (H[1] - Q[1]) * k + (H[0] - Q[0]) / l * n * z * 2; if (!chk || Math.round(x) + Math.round(y) & 1) on(x, y, c); } }, shoes = (c, w = 0) => { for (const [, F] of legs) { b.next(); b.rect(Math.floor(F[0]) - (w ? 1 : 0), Math.floor(F[1]) - (w ? 1 : 0), lw + 1 + w, lw + (w ? 1 : 0), c); } };
  if (look.cls === 'miotacz') { for (let i = -1; i < 1.8; i += .1) on(Q[0] + (H[0] - Q[0]) * i * .7 + (i - .4) * 2, Q[1] + (H[1] - Q[1]) * i * .8, back); } else if (look.cls === 'olbrzym' || look.cls === 'alchemik') band(.7, .95, back);
  if (id === 'kolce') { b.next(); for (const i of [-.5, .4, 1.3]) for (let j = 0; j < 4; j++) for (let n = 0; n < (j < 2 ? 2 : 1); n++) { const s = M(p.cx + (p.hx - p.cx) * i - 4 - j * 2, p.cy + (p.hy - p.cy) * i - j); b.set(s[0], s[1] + n, IRON); } }
  if (id === 'marcepan') band(-.4, .75, CREAM); else if (id === 'plyta') { if (f.plate !== 0) band(-.6, 1.6, IRON); } else if (id === 'kolczuga') { band(-.6, 1.6, IRON2); band(-.6, 1.6, IRON, true); } else if (id === 'fartuch') band(.5, 1.6, CREAM); else if (id === 'posypka') band(-.6, 1.6, CREAM, true); else if (id === 'pas') { band(.55, 1, SHADE); b.rect(Math.round(H[0]) + 1, Math.round(H[1]) - 1, 2, 2, RED); }
  else if (id === 'nagolenniki') { if (f.shin !== 0) for (const [K, F] of legs) { b.next(); limb2(b, K[0], K[1], F[0], F[1], IRON, lw); } } else if (id === 'kapcie') shoes(PINK, 1); else if (id === 'mieta') shoes(MINT); else if (id === 'olow') shoes(LEAD, 1);
  else if (id === 'sandaly') for (const [, F] of legs) { b.next(); for (let i = 1; i < 4; i++) b.set(F[0] - i, F[1] - i + 1, CREAM); }
  if (look.cls === 'alchemik') { b.next(); b.rect(Math.round(H[0]) - 2, Math.round(H[1]), 2, 2, back); }
}
// Znak klasy przy głowie: jeden mały kształt w ciemniejszym tonie.
function neck({ b, z, N, R, p, t, lean, back }, look) {
  if (look.hat && look.hat !== 'brak') return; const c = C(p.rot), s = S(p.rot), at = (x, y) => [N[0] + (x * c - y * s) * z * 2, N[1] + (x * s + y * c) * z * 2], tail = (x, y, n, w, dn) => { for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) b.set(...at(x - i * (.6 + lean * .4), y + i * dn * (1 - lean * .6) + j + S(t * 7 - i) * i * .1), back); };
  switch (look.cls) {
    case 'lotrzyk': b.disc(...at(-1, -.6), R + .4, [back, back, back]); break;
    case 'rycerz': for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) b.set(...at(1 - i, -3 - j - (i < 3 ? 1 : 0) + Math.max(0, i - 3)), back); break;
    case 'berserk': for (const [x, y] of [[-2, -3], [0, -3], [2, -3], [-3, -4], [0, -4], [3, -4], [-3, -1]]) b.set(...at(x, y), back); break;
    case 'akrobata': tail(-2, -1, 6, 1, .25); break;
    case 'fechmistrz': tail(-2, -2, 5, 2, .7); break;
    case 'malec': b.rect(...at(-1, -4).map(Math.round), 2, 2, back); break;
  }
}
function face({ b, z, N, R, p, f, t, back }, look) {
  const c = C(p.rot), s = S(p.rot), at = (x, y) => [N[0] + (x * c - y * s), N[1] + (x * s + y * c)], cover = (y1, q) => { for (let y = -R - 1; y <= y1; y += .5) for (let x = -R - 1; x <= R + 1; x += .5) b.on(...at(x, y), q); }, bare = !look.hat || look.hat === 'brak';
  if (look.cls === 'akrobata' && bare) for (let x = -R; x <= R; x += .5) b.on(...at(x, -1), back);
  if (look.gear === 'czekolada' && f.choco !== false) cover(-.4, CHOCO); if (look.gear === 'helm' && f.helm !== 0) { cover(R < 3 ? 0 : -1, IRON); for (let x = -R - .5; x <= R + 1; x += .5) b.set(...at(x, 0), IRON2); }
  if (look.kind === 'mrowka') { const w = S(t * 7 + (f.id || 0)), a = col(ANT[0]); for (let i = 0; i < 4; i++) { b.set(N[0] + 1 + i * .6 + w * i / 6, N[1] - R - i, a); b.set(N[0] - 1 - i * .4 + w * i / 6, N[1] - R - i, a); } if (f.scale > 1.3) hat(b, 'korona', at, R); return; }
  if (p.dizzy) for (let i = 0; i < 2; i++) { const a = t * 8 + i * PI; b.set(N[0] + C(a) * 4, N[1] - R - 2 + S(a), GOLD); }
  hat(b, look.hat, at, R);
}
// Czapki: mały kształt w jednym kolorze.
function hat(b, id, at, R) {
  if (!id || id === 'brak') return; b.next(); const y0 = -Math.round(R), bar = (x0, x1, y, h, c) => { for (let j = 0; j < h; j++) for (let x = x0; x <= x1; x += .5) b.set(...at(x, y0 - y - j), c); }, ball = (x, y, q, c) => b.disc(...at(x, y0 - y), q, [c, c, c]), W = CREAM, G = GOLD, B1 = col('#e0a45e'), w = Math.round(R);
  switch (id) {
    case 'kucharz': bar(-w + 1, w - 1, 0, 2, W); ball(0, 3, w, W); break;
    case 'wisienka': ball(0, 1, 1.3, RED); break;
    case 'swieczka': bar(0, 0, 0, 3, W); bar(0, 0, 3, 1, G); break;
    case 'garnek': bar(-w, w, -1, 3, IRON); bar(w, w + 2, 0, 1, IRON); break;
    case 'korona': bar(-w, w, 0, 1, G); for (const x of [-w, 0, w]) bar(x, x, 1, 1, G); break;
    case 'rogi': for (const s of [-1, 1]) { bar(s * w, s * w, -1, 2, W); bar(s * (w + 1), s * (w + 1), 0, 3, W); } break;
    case 'babeczka': bar(-w, w, 0, 1, PINK); bar(-w + 1, w - 1, 1, 1, PINK); bar(0, 0, 2, 1, PINK); break;
    case 'kapelusz': bar(-w - 2, w + 2, 0, 1, B1); bar(-w + 1, w - 1, 1, 2, B1); break;
    case 'wianek': bar(-w, w, -1, 1, col('#7ecb33')); break;
    case 'durszlak': bar(-w, w, -1, 2, IRON); bar(-w + 1, w - 1, 1, 1, IRON); break;
    case 'irokez': for (let x = -w; x <= w; x++) bar(x, x, -1, 4 - Math.abs(x), W); break;
    case 'cylinder': bar(-w - 1, w + 1, 0, 1, W); bar(-w + 1, w - 1, 1, 4, W); break;
    case 'sombrero': bar(-w - 3, w + 3, 0, 1, G); bar(-1, 1, 1, 2, G); break;
    case 'kokarda': for (const s of [-1, 1]) { bar(s, s, 0, 1, RED); bar(s * 2, s * 2, -.5, 3, RED); } break;
  }
}
// Gotowy rysunek w pełnych pikselach (bez płótna, więc działa też w testach).
export function paint(look, f, t, o = {}) {
  const big = f.scale > 1.3 ? 1 : 0, { h, f: F } = get(big); h.clear(); const info = drawBody(h, look, f, t, o); if (f.glaze > 0) h.outline(CREAM, false); if (o.flash) h.flash(o.flash);
  const w = h.w, W = F.w, a = h.px, d = F.px; for (let y = 0; y < h.h; y++) for (let x = 0; x < w; x++) { const v = a[y * w + x], i = y * 2 * W + x * 2; d[i] = d[i + 1] = d[i + W] = d[i + W + 1] = v; }
  if (look.px && !o.flash) { const n = look.px.n, R = info.R, k = R * 1.9 / n, X = info.head[0] + 1, Y = info.head[1] + 1, c = C(-info.rot), s = S(-info.rot); for (let y = -Math.ceil(R); y <= R; y++) for (let x = -Math.ceil(R); x <= R; x++) { if (x * x + y * y > R * R) continue; const q = Math.floor((x * c - y * s) / k + n / 2), u = Math.floor((x * s + y * c) / k + n / 2), i = Math.round(Y + y) * W + Math.round(X + x); if (q >= 0 && u >= 0 && q < n && u < n && d[i] === info.skin) d[i] = look.px.d[u * n + q]; } }
  info.ox = OX << big; info.oy = OY << big; info.w = F.w; info.h = F.h; return { b: F, info };
}
// Gotowy obrazek zawodnika (wspólny bufor, kopiowany od razu).
export function sprite(look, f, t, o) { const { b, info } = paint(look, f, t, o); b.flush(); return { cv: b.cv, info }; }
export const idle = (over = {}) => ({ act: 'free', t: 0, guard: 1, gEff: 1, ground: true, vx: 0, vy: 0, x: 0, face: 1, id: 1, w: 'rozen', scale: 1, ...over });
// Portret do menu: piernik na płótnie g, wysokość ciała ok. h pikseli.
export function portrait(cv, look, over, t = 0, zoom) { const { cv: src } = sprite(look, idle(over), t), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); const k = zoom || Math.max(1, Math.floor(Math.min(cv.width / 74, cv.height / 60))); g.drawImage(src, Math.round(cv.width / 2 - (OX + 7) * k), Math.round(cv.height - (OY + 5) * k), BW * k, BH * k); }
// Zdjęcie gracza zamienione w kilkanaście pikseli.
export function photoPixels(img, n = 15) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, o = new Uint32Array(n * n); for (let i = 0; i < n * n; i++) { const q = v => Math.round(Math.min(255, (v - 128) * 1.15 + 134) / 17) * 17; o[i] = (255 << 24 | Math.max(0, q(d[i * 4 + 2])) << 16 | Math.max(0, q(d[i * 4 + 1])) << 8 | Math.max(0, q(d[i * 4]))) >>> 0; } return { n, d: o }; }
// Kawałki po śmierci: te same płaskie kształty co postać.
export function chunk(look, kind, dark) {
  const ant = look.kind === 'mrowka', c = col(dark ? '#3b2a2c' : ant ? ANT[0] : colorOf(look)), D = [c, c, c], b = new Buf(22, 17), x = 11, y = 10;
  if (kind === 'head') { const R = HEAD; b.disc(x, y, R, D); face({ b, z: .5, N: [x, y], R, p: { rot: 0 }, f: idle({ act: 'dead', helm: 0 }), t: 0, back: c }, look); } else if (kind === 'limb') limb2(b, x - 3, y, x + 2, y, c, 2); else if (kind === 'flat') b.rect(x - 7, y + 3, 14, 2, c); else b.rect(x - 1, y - 3, 3, 6, c);
  const o = document.createElement('canvas'); o.width = 44; o.height = 34; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(b.flush(), 0, 0, 44, 34); return o;
}
