// Supermoce: DO to chwila użycia, stepPower to czas trwania. Każdą widać, zanim zadziała (postać unosi rękę na 9 klatek).
import { POWERS } from '../data/powers.js';
import { solid } from './level.js';
const sg = v => v > 0 ? 1 : v < 0 ? -1 : 0, foes = (w, f) => w.fighters.filter(e => w.live(e) && w.foe(f, e));
const lasts = (w, f, k) => { f.sK = k; f.sT = POWERS[k].dur; };
const free = (w, x, y) => x > 12 && x < w.L.w - 12 && !solid(w.L.px(x, y - 4)) && !solid(w.L.px(x, y - 30)) && w.L.floor(x, y - 20) != null;
export const DO = {
  blysk(w, f) {
    const e = w.near(f, 260, 80), d = e ? sg(e.x - f.x) || f.face : f.face, x0 = f.x, y0 = f.y; w.ev('puff', { x: x0, y: y0 - 18 });
    if (e && free(w, e.x + d * 26, e.y)) { f.x = e.x + d * 26; f.y = e.y; f.face = -d; } else for (let k = 110; k > 0; k -= 10) if (free(w, f.x + d * k, f.y)) { f.x += d * k; break; }
    f.vx = f.vy = 0; f.plat = null; f.ground = false; f.inv = 8; w.set(f, 'free'); w.ev('puff', { x: f.x, y: f.y - 18 });
  },
  czas(w, f) { w.slowT = POWERS.czas.dur; w.slowBy = f.team; lasts(w, f, 'czas'); },
  kula(w, f) { w.shoot(f, { k: 'kula', y: f.y - 21 * f.scale, band: 1, vx: f.face * 3.4, range: 190, r: 7 }); },
  sobowtor(w, f) { w.shoot(f, { k: 'cien', y: f.y, band: 1, vx: f.face * 3.7, range: 180, look: f.id }); },
  niewidka(w, f) { lasts(w, f, 'niewidka'); w.ev('puff', { x: f.x, y: f.y - 18 }); },
  fala(w, f) { w.ev('wave2', { x: f.x, y: f.y - 18 }); for (const e of foes(w, f)) if (Math.abs(e.x - f.x) < 100 && Math.abs(e.y - f.y) < 60) w.knock(e, f, sg(e.x - f.x) || 1, 5.5); for (const s of w.shots) if (s.team !== f.team && Math.hypot(s.x - f.x, s.y - f.y + 18) < 130) { s.vx = -s.vx * 1.1; s.by = f.id; s.team = f.team; s.dist = 0; } },
  skrzydla(w, f) { lasts(w, f, 'skrzydla'); f.vy = -6; f.ground = false; f.plat = null; },
  piorun(w, f) { const e = w.near(f, 320, 200), x = e ? e.x : f.x + f.face * 90; w.bolts.push({ x, y: w.L.floor(x) ?? f.y, t: 46, by: f.id, team: f.team, e: e ? e.id : 0 }); w.ev('mark', { x, y: w.L.floor(x) ?? f.y }); },
  magnes(w, f) { w.ev('wave2', { x: f.x, y: f.y - 18 }); for (const e of foes(w, f)) if (e.w && Math.abs(e.x - f.x) < 200 && Math.abs(e.y - f.y) < 90) { const d = sg(f.x - e.x) || 1; w.disarm(e, d); const q = w.items[w.items.length - 1]; if (q) q.vx = (f.x - e.x) / 26; w.stun(e, 14, d * 2); } },
  szal(w, f) { lasts(w, f, 'szal'); },
  mroz(w, f) { w.ev('frost', { x: f.x, y: f.y - 18, dir: f.face }); for (const e of foes(w, f)) if ((e.x - f.x) * f.face > -6 && Math.abs(e.x - f.x) < 110 && Math.abs(e.y - f.y) < 44 && e.inv <= 0 && e.act !== 'roll' && e.act !== 'parry') { w.stun(e, 36, 0); e.ice = 36; } },
  wzrost(w, f) { lasts(w, f, 'wzrost'); f.base = f.base || f.scale; f.scale = f.base * 1.35; f.glaze++; f.wasFirm = f.G.firm; f.G.firm = 1; },
};
export function stepPower(w, f, off) {
  if (f.sT > 0 && !off) return; if (f.sK === 'wzrost') { f.scale = f.base || f.scale; f.base = 0; f.G.firm = f.wasFirm; if (f.glaze > 0) f.glaze--; }
  if (f.sK) w.ev('powerEnd', { id: f.id, x: f.x, y: f.y - 24 }); f.sK = ''; f.sT = 0;
}
