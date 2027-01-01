// Sztuczny gracz do pomiaru balansu. W odróżnieniu od botów z gry pilnuje odległości tak jak człowiek:
// widzi ruch przeciwnika z opóźnieniem około ćwierć sekundy, wchodzi na swój zasięg i ucieka z cudzego.
import { noInput } from '../public/js/sim/world.js';
import { FIST } from '../public/js/data/weapons.js';
// style: napór (idzie i bije), dystans (kłuje z końca zasięgu), kontra (czeka na cudzy błąd)
export const STYLES = ['napor', 'dystans', 'kontra'];
const SEE = 14, POS = 5, sg = v => v > 0 ? 1 : v < 0 ? -1 : 0;
// z jakiej odległości moc broni ma sens
const SPEC = { rozen: [45, 105], miecz: [15, 42], sztylet: [18, 60], luk: [50, 400], noz: [18, 46], trzepaczka: [18, 46], widelec: [26, 50], lyzeczki: [14, 42], walek: [30, 105], laska: [45, 92], patelnia: [14, 36], precel: [50, 190], wykalaczki: [35, 180], wlocznia: [50, 130], tarcza: [22, 82], topor: [45, 190], pazury: [24, 48], bicz: [26, 88], hak: [46, 150], katana: [34, 86], tluczek: [30, 105], lopata: [20, 66], kosa: [18, 48], kiscien: [14, 42], wachlarz: [20, 90], kusza: [35, 180], bomba: [14, 56], rekaw: [30, 140], chochla: [30, 150], piesc: [12, 26] };
export const threat = W => W.shoot ? 32 : 14 + W.reach + (W.lunge || 0) * 1.3;
export class Gracz {
  constructor(style, rnd) { this.s = style; this.rnd = rnd; this.reset(); }
  reset() { this.h = []; this.gy = 0; this.gc = 0; this.plan = null; this.pt = 0; this.seen = -1; this.cool = 20; this.mood = 0; this.mt = 0; }
  look(w, e) { const A = e.act === 'att' ? e.A : e.act === 'spec' ? { s: 9, a: 8, band: 1 } : null; this.h.push({ x: e.x, y: e.y, act: e.act, t: e.t, g: e.gEff, band: A ? A.band : 1, s: A ? A.s : 0, a: A ? A.a : 0, w: e.w, run: e.run, id: w.t - e.t }); if (this.h.length > 40) this.h.shift(); }
  act(w, f, e) {
    this.look(w, e); const o = noInput(), r = this.rnd, H = this.h, n = H.length, z = H[Math.max(0, n - 1 - SEE)], p = H[Math.max(0, n - 1 - POS)], W = w.wp(f), V = z.w ? w.wp({ w: z.w }) : FIST, R = threat(W), Q = threat(V), dx = p.x - f.x, ad = Math.abs(dx), d = sg(dx) || 1, st = this.s;
    if (!w.live(e)) return o; if (f.act === 'down') { if (f.t > 15 + r() * 20) { if (r() < .6) { o.pd = 1; o.x = r() < .6 ? -d : d; } else o.pj = 1; } return o; }
    o.y = this.gy; if (f.act !== 'free') { if (f.act === 'att' && W.dual && !f.A.second && f.t > f.A.s + f.A.a && r() < .12 && ad < R + 8) o.pa = 1; if (f.act === 'spec') o.x = d * .8; return o; }
    if (--this.gc <= 0) { this.gc = 12 + r() * 26; this.gy = [-1, 0, 1][Math.floor(r() * 3)]; } if (this.cool > 0) this.cool--;
    // leci pocisk: garda, parada, przewrót albo skok
    const bm = w.shots.find(q => q.k === 'bomba' && q.t > SEE - 4 && Math.abs(q.x - f.x) < 64 && Math.abs(q.y - f.y) < 50); if (bm && f.ground) { o.x = sg(f.x - bm.x) || -d; if (f.x < 30 || f.x > w.L.w - 30) o.x = -o.x; if (Math.abs(bm.x - f.x) < 36 && r() < .12) o.pd = 1; return o; }
    const s = w.shots.find(q => q.team !== f.team && !q.sky && q.t > SEE - 2 && (f.x - q.x) * q.vx >= 0 && Math.abs(q.x - f.x) < 20 + Math.abs(q.vx) * 9 && Math.abs(q.y - f.y + 20) < 40 || q.team !== f.team && q.sky && q.t > 50 && Math.abs(q.x - f.x) < 20); if (s && !this.plan && this.ss !== s.id) { this.ss = s.id; const k = r(); if (k < .8) this.go(k < .3 && (!W.noGuard || W.shoot) ? { y: [-1, 0, 1][s.band], t: 20 } : k < .45 ? { pd: 1, t: 1 } : k < .7 ? { x: s.sky ? (r() < .5 ? 1 : -1) : -sg(s.vx), pd: 1, t: 1 } : { pj: 1, jump: 1, t: 12 }); }
    // widzi zamach: odpowiada tak, jak lubi jego styl
    if ((z.act === 'att' || z.act === 'spec') && z.id !== this.seen && ad < (V.shoot ? 260 : Q + 34)) { this.seen = z.id; const k = r(), can = st === 'kontra' ? .85 : st === 'dystans' ? .65 : .4; if (k < can && !this.plan) { const q = r(); this.go(z.act === 'att' && (!W.noGuard || W.shoot && V.shoot) && q < .5 ? { y: [-1, 0, 1][z.band], t: 12, then: 1 } : V.shoot && ad > 60 ? (q < .75 ? { x: d, pd: 1, t: 1 } : { pj: 1, jump: 1, x: d, t: 14 }) : q < .68 ? { pd: 1, t: 1 } : q < .86 ? { x: d, pd: 1, t: 1 } : { x: -d, t: 12 }); } }
    if (this.plan) { const q = this.plan; Object.assign(o, { x: q.x || 0, y: q.y ?? o.y, jump: q.jump || 0 }); if (this.pt === 0) { o.pd = q.pd || 0; o.pj = q.pj || 0; } if (++this.pt >= q.t) { this.plan = null; if (q.then) this.gy = q.y; } return o; }
    if (!f.w) { const it = w.items.filter(q => q.t > 10 && Math.abs(q.y - f.y) < 40).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; if (it && Math.abs(it.x - f.x) < Math.max(40, ad + 20)) o.x = sg(it.x - f.x); else if (ad < 30 && r() < .12) { o.pa = 1; } else if (ad < 70) { o.x = -d; if (f.x < 40 || f.x > w.L.w - 40) { o.x = d; o.pj = r() < .1 ? 1 : 0; o.jump = 1; } } return o; }
    const open = z.act === 'stun' || z.act === 'down' || z.act === 'parry' && z.t > 8 || (z.act === 'att' || z.act === 'spec' || z.act === 'toss') && z.t > z.s + z.a - 2, hit = () => { const g = z.act === 'free' && z.w && r() < .62 ? z.g : -1, c = z.act === 'down' ? [2] : g === 2 ? [1, 2].filter(() => 1).slice(0, 1) : [0, 1, 2].filter(b => b !== g); o.y = [-1, 0, 1][c[Math.floor(r() * c.length)]]; o.pa = 1; o.x = 0; this.cool = st === 'napor' ? 4 + r() * 10 : 8 + r() * 22; return o; };
    if (w.o.supers && f.sup >= 100 && ad < 130 && f.ground && r() < .03) { o.pp = 1; o.x = d * .3; return o; }
    const q = SPEC[f.w]; if (q && f.cd <= 0 && ad > q[0] && ad < q[1] && r() < .035) { o.ps = 1; o.x = 0; o.y = [-1, 0, 1][Math.floor(r() * 3)]; return o; }
    if (!W.bound && !W.shoot && ad > 85 && ad < 190 && r() < .003) { o.pu = 1; o.y = [-1, 0, 1][Math.floor(r() * 3)]; return o; }
    const back = f.x < 46 && d > 0 || f.x > w.L.w - 46 && d < 0;
    if (W.shoot) { const far = W.shoot.k === 'bomba' ? [72, 130] : [70, 220]; if (ad < 24 && r() < .2) return hit(); if (f.load > 0 || ad < far[0]) { if (!back) { o.x = -d; if (ad < 40 && r() < .05) o.pd = 1; if (ad > 34 && !f.load && this.cool <= 0 && f.face === d && r() < .2) return hit(); return o; } if (r() < .04) { o.x = d; o.pd = 1; return o; } } if (ad > far[1]) { o.x = d * .68; return o; } if (f.load <= 0 && this.cool <= 0 && f.face === d && r() < .25) return hit(); return o; }
    const D0 = W.dead || 0, slack = 4; if (D0 && ad < D0 + 6) { if (r() < .12) { o.x = r() < .5 ? d : -d; o.pd = 1; } else o.x = -d; return o; }
    if (ad < R - slack && (open ? r() < .7 : this.cool <= 0 && r() < (st === 'napor' ? .5 : st === 'dystans' ? .3 : .1))) return hit();
    if (open && ad < R + 46) { o.x = d; return o; }
    if (--this.mt <= 0) { this.mt = 20 + r() * 50; this.mood = r(); }
    if (st === 'napor') { o.x = ad > R - slack ? d * (this.mood < .45 ? 1 : .68) : 0; if (ad < Q + 22 && ad > R && this.mood > .8 && r() < .06) { o.x = d; o.pd = 1; } return o; }
    // dystans i kontra: krążą tuż za cudzym zasięgiem, wchodzą na swój
    const long = R >= Q - 2, want = st === 'dystans' ? (long ? R - slack - 1 : this.mood < .5 ? R - slack : Q + 7) : Q + (this.mood < .35 ? -8 : 6); if (ad > want + 3) { o.x = d * (ad > want + 60 ? 1 : .68); if (!long && ad < Q + 10 && this.mood < .5 && r() < .05) { o.x = d; o.pd = 1; } } else if (ad < want - 5) { if (!back) o.x = -d * .68; else if (r() < .05) { o.x = d; o.pd = 1; } }
    return o;
  }
  go(p) { this.plan = p; this.pt = 0; }
}
