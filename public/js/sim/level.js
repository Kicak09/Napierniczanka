// Budowa mapy: z krótkiego opisu powstaje siatka kafelków i lista ruchomych elementów.
import { MAPS, FINISH } from '../data/maps.js';
export const T = 16, H = 17, RW = 30;
export const EMPTY = 0, SOLID = 1, PLAT = 2, ICE = 3, HONEY = 4, CR = 5, CL = 6, LIQ = 7;
export const solid = t => t === 1 || (t >= 3 && t <= 6);
const parse = p => p.split(' ').map(q => { const [w, h] = q.split(':'); return { w: +w, h: h === '~' ? -1 : h === '_' ? 0 : parseInt(h), m: { i: ICE, h: HONEY, '>': CR, '<': CL }[h.slice(-1)] || SOLID }; });
const WIDE = { p: 3, b: 3, mv: 3, fall: 3, sink: 3, c: 2, crush: 2, flame: 2, hot: 2, saw: 2, cart: 2, grass: 2, spike: 2, fan: 2, blink: 3, spring: 0, geyser: 0, wall: 0, pend: 0 };
const mirror = ([prof, feats], W) => [prof.split(' ').reverse().map(q => q.replace(/[<>]/, c => c === '<' ? '>' : '<')).join(' '), feats.map(f => {
  const g = f.slice(), k = f[0], wi = WIDE[k], w = wi ? f[wi] : k === 'spring' ? 2 : k === 'geyser' ? 2 : k === 'pend' ? 0 : 1; g[1] = W - f[1] - w; if (k === 'port') { g[1] = W - f[1]; g[3] = W - f[3]; } if (k === 'mv') g[4] = -f[4]; if (k === 'cart') g[5] = 1; return g;
})];

export class Level {
  constructor(id, line, len = 9) {
    const M = this.map = MAPS[id]; this.id = id; this.line = line; this.obj = []; this.plats = []; this.grass = []; this.walls = [];
    const rooms = []; if (line) { const n = this.n = Math.min(len, M.rooms.length - 1); rooms.push(mirror(FINISH, RW)); for (let i = n; i > 0; i--) rooms.push(mirror(M.rooms[i], RW)); rooms.push(M.rooms[0]); for (let i = 1; i <= n; i++) rooms.push(M.rooms[i]); rooms.push(FINISH); this.rooms = rooms.length; this.cols = RW * rooms.length; }
    else { this.n = 0; rooms.push(M.arena); this.rooms = 1; this.cols = parse(M.arena[0]).reduce((s, q) => s + q.w, 0); }
    this.w = this.cols * T; this.h = H * T; this.g = new Uint8Array(this.cols * H); let x0 = 0;
    for (const [i, r] of rooms.entries()) { this.room(r, x0, line && (i === 0 || i === rooms.length - 1)); x0 += line ? RW : this.cols; }
    this.goal = line ? [this.w - 9 * T, 9 * T] : null; this.shrink = 0;
  }
  at(c, r) { if (c < 0 || c >= this.cols) return this.line ? SOLID : EMPTY; if (r < 0 || r >= H) return EMPTY; return this.g[r * this.cols + c]; }
  set(c, r, v) { if (c >= 0 && c < this.cols && r >= 0 && r < H) this.g[r * this.cols + c] = v; }
  px(x, y) { return this.at(Math.floor(x / T), Math.floor(y / T)); }
  // Wierzch podłogi w kolumnie (px) albo null, gdy pod spodem przepaść lub płyn.
  floor(x, from = 0) { const c = Math.floor(x / T); for (let r = Math.max(0, Math.floor(from / T)); r < H; r++) { const t = this.at(c, r); if (solid(t) && !solid(this.at(c, r - 1))) { if (r === 0) continue; return r * T; } if (t === LIQ) return null; } return null; }
  ground(x) { const c = Math.floor(x / T); for (let r = H - 1; r > 0; r--) { const t = this.at(c, r); if (t === LIQ) return null; if (!solid(t)) return r === H - 1 ? null : (r + 1) * T; } return null; }
  room([prof, feats], x0) {
    let x = x0; const top = [];
    for (const { w, h, m } of parse(prof)) for (let i = 0; i < w; i++, x++) { top[x - x0] = h; if (h < 0) { for (let r = H - 2; r < H; r++) this.set(x, r, LIQ); continue; } for (let r = H - h; r < H; r++) this.set(x, r, r === H - h ? m : SOLID); }
    const gy = q => { const h = top[Math.max(0, Math.min(top.length - 1, q))]; return (H - Math.max(0, h)) * T; };
    for (const f of feats) {
      const [k, fx] = f, X = (x0 + fx) * T, o = this.obj;
      if (k === 'p') for (let i = 0; i < f[3]; i++) this.set(x0 + fx + i, H - f[2], PLAT);
      else if (k === 'b') for (let i = 0; i < f[3]; i++) for (let j = 0; j < f[4]; j++) this.set(x0 + fx + i, H - 1 - f[2] - j, SOLID);
      else if (k === 'c') for (let i = 0; i < f[2]; i++) for (let r = 0; r < H - f[3]; r++) this.set(x0 + fx + i, r, SOLID);
      else if (k === 'mv') this.plats.push({ k, x0: X, y0: (H - f[2]) * T, w: f[3] * T, dx: f[4] * T, dy: -f[5] * T, per: f[6], ph: f[7] || 0 });
      else if (k === 'fall' || k === 'sink') this.plats.push({ k, x0: X, y0: (H - f[2]) * T, w: f[3] * T, t: 0, off: 0 });
      else if (k === 'blink') this.plats.push({ k, x0: X, y0: (H - f[2]) * T, w: f[3] * T, per: f[4], ph: f[5] || 0 });
      else if (k === 'spike') o.push({ k, x: X, w: f[2] * T, y: gy(fx), per: f[3], ph: f[4] || 0 });
      else if (k === 'fan') o.push({ k, x: X, w: f[2] * T, y: gy(fx), h: f[3] * T });
      else if (k === 'port') { const X2 = (x0 + f[3]) * T; o.push({ k, x: Math.min(X, X2), w: Math.abs(X2 - X), y: (H - f[2]) * T, p: [[X, (H - f[2]) * T], [X2, (H - f[4]) * T]] }); }
      else if (k === 'spring') o.push({ k, x: X + T, y: gy(fx), t: 0 });
      else if (k === 'crush') o.push({ k, x: X, w: f[2] * T, y: gy(fx + 1), per: f[3], ph: f[4] || 0 });
      else if (k === 'flame' || k === 'hot') o.push({ k, x: X, w: f[2] * T, y: gy(fx), per: f[3], ph: f[4] || 0 });
      else if (k === 'geyser') o.push({ k, x: X + T, y: gy(fx), per: f[2], ph: f[3] || 0 });
      else if (k === 'saw') o.push({ k, x: X, w: f[2] * T, y: gy(fx), per: f[3], px: X, py: gy(fx) });
      else if (k === 'pend') o.push({ k, x: X, y: (H - f[2]) * T, len: f[3] * T, per: f[4] });
      else if (k === 'cart') o.push({ k, x: X, w: f[2] * T, y: gy(fx), per: f[3], ph: f[4] || 0, dir: f[5] ? -1 : 1 });
      else if (k === 'grass') this.grass.push({ x: X, w: f[2] * T, y: gy(fx + 1) });
      else if (k === 'wall') { const y = gy(fx); this.walls.push({ x: X, y, h: f[2] * T, hp: 3, c: x0 + fx }); }
    }
    for (const W of this.walls) for (let j = 1; j <= W.h / T; j++) this.set(W.c, W.y / T - j, SOLID);
    for (const p of this.plats) { p.x = p.px = p.x0; p.y = p.py = p.y0; }
  }
  breakWall(W) { W.hp = 0; for (let j = 1; j <= W.h / T; j++) this.set(W.c, W.y / T - j, EMPTY); }
  fixWalls() { for (const W of this.walls) { W.hp = 3; for (let j = 1; j <= W.h / T; j++) this.set(W.c, W.y / T - j, SOLID); } }
  step(t, riders) {
    for (const p of this.plats) {
      p.px = p.x; p.py = p.y;
      if (p.k === 'mv') { const a = (t / p.per + p.ph) * Math.PI * 2, q = .5 - Math.cos(a) * .5; p.x = p.x0 + p.dx * q; p.y = p.y0 + p.dy * q; }
      else if (p.k === 'sink') { const on = riders.has(p); p.off = Math.max(0, Math.min(72, p.off + (on ? .42 : -.6))); p.y = p.y0 + p.off + Math.sin(t / 40 + p.x0) * 1.5; }
      else if (p.k === 'blink') { const q = ((t / p.per + p.ph) % 1 + 1) % 1; p.gone = q > .66; p.fade = q > .5 && q <= .66; }
      else { if (p.t > 0) { p.t++; if (p.t > 42) p.off += Math.min(7, (p.t - 42) * .3); if (p.t > 250) { p.t = 0; p.off = 0; } } else if (riders.has(p)) p.t = 1; p.y = p.y0 + p.off; p.gone = p.t > 48; }
    }
    for (const o of this.obj) {
      const q = o.per ? ((t / o.per + (o.ph || 0)) % 1 + 1) % 1 * o.per : 0;
      if (o.k === 'crush') { const top = o.y - 128, a = o.per - 100; o.warn = q > a && q < a + 60; o.fall = q >= a + 60 && q < a + 67; const d = q < a + 60 ? 0 : q < a + 67 ? (q - a - 60) / 7 : q < a + 82 ? 1 : 1 - (q - a - 82) / 18; o.yy = top + (o.y - top) * d; o.hot = q >= a + 60 && q < a + 72; o.slam = Math.floor(q) === a + 66; }
      else if (o.k === 'flame') { const a = o.per - 130; o.warn = q > a && q < a + 60; o.on = q >= a + 60 && q < a + 125; }
      else if (o.k === 'spike') { const a = o.per - 120; o.warn = q > a && q < a + 50; o.on = q >= a + 50; }
      else if (o.k === 'hot') { const a = o.per * .5; o.warn = q > a && q < a + 60; o.on = q >= a + 60; }
      else if (o.k === 'geyser') { const a = o.per - 100; o.warn = q > a && q < a + 60; o.on = q >= a + 60; }
      else if (o.k === 'saw') { const a = q / o.per * 2; const u = a < 1 ? a : 2 - a; o.px = o.x + 8 + (o.w - 16) * u; o.py = o.y - 7; o.dir = a < 1 ? 1 : -1; }
      else if (o.k === 'pend') { const a = Math.sin(t / o.per * Math.PI * 2) * 1.15; o.a = a; o.px = o.x + Math.sin(a) * o.len; o.py = o.y + Math.cos(a) * o.len; o.vx = Math.cos(t / o.per * Math.PI * 2); }
      else if (o.k === 'cart') { const a = o.per - 200; o.warn = q > a && q < a + 70; o.on = q >= a + 70; const u = (q - a - 70) / 130; o.px = o.dir > 0 ? o.x + o.w * u : o.x + o.w * (1 - u); }
      else if (o.k === 'spring' && o.t > 0) o.t--;
    }
  }
}
