// Silnik walki. Stały krok 1/60 s, bez przeglądarki: działa tak samo w testach.
import { Level, T, H, solid, PLAT, ICE, HONEY, CR, CL, LIQ } from './level.js';
import { WEAPONS, WEAPON_IDS, FIST, GEAR } from '../data/weapons.js';
import { PERKS } from '../data/modes.js';
import { SPECS } from './specs.js';
import { RULES } from './modes.js';
import { think } from './bots.js';

export const BAND = [33, 21, 7]; // wysokość ciosu nad stopami: góra, środek, dół
export const GRAV = .42, RUN = 2.75, WALK = 1.6, KEYS = ['j', 'a', 's', 'd', 'u'];
export const noInput = () => ({ x: 0, y: 0, jump: 0, pj: 0, pa: 0, ps: 0, pd: 0, pu: 0 });
const GOLD = { ...WEAPONS.walek, name: 'Złoty wałek', s: 9, r: 17 }, NONE = noInput(), sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class World {
  constructor({ map, mode = 'lina', players, options = {}, seed = 1 }) {
    this.o = { lives: 3, time: 150, rounds: 1, active: 0, spices: [], mercy: true, perks: [], view: 480, ...options }; this.mode = mode; this.seed = seed * 7919 + 13; this.t = 0; this.events = []; this.over = false; this.results = null;
    this.rules = RULES[mode]; this.L = new Level(map, !!this.rules.line); this.map = map; this.sp = new Set(this.o.spices); this.view = this.o.view; this.grav = GRAV * (this.L.map.grav || 1) * (this.sp.has('anyz') ? .5 : 1); this.fx = { maka: 0, maslo: 0, galaretka: 0 }; this.soon = null;
    this.shots = []; this.items = []; this.puddles = []; this.fighters = []; this.byId = new Map(); this.riders = new Set(); this.cam = this.L.w / 2; this.uid = 1;
    players.forEach((p, i) => this.add(p, i)); this.rules.init(this); this.L.step(0, this.riders);
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  ev(k, d) { this.events.push({ k, ...d }); }
  add(p, i = this.fighters.length) {
    const g = Object.assign({}, GEAR[p.gear] || GEAR.brak, ...(p.perks || []).map(k => (PERKS[k] || {}).G)), f = {
      id: p.id, name: p.name, bot: p.bot || 0, team: p.team ?? 100 + p.id, own: WEAPONS[p.weapon] ? p.weapon : 'rozen', gear: p.gear || 'brak', G: g, kind: p.kind || '', dummy: p.dummy, scale: p.scale || 1, hp: p.hp || 0, perks: p.perks ? new Set(p.perks) : new Set(),
      x: 0, y: 0, vx: 0, vy: 0, face: 1, ground: false, act: 'bench', t: 0, guard: 1, gEff: 1, gT: 9, w: null, cd: 0, ddl: 0, buf: { j: 0, a: 0, s: 0, d: 0, u: 0 }, by: 0, hold: 0, run: false, coyote: 0, inv: 0, hs: 0, goo: 0, heat: 0, stunT: 0, wait: 0, glaze: 0, noKill: 0, step: 0, air: 0, picks: 5, unarmed: 0, lives: this.o.lives, score: 0, streak: 0, ai: {}, last: null,
      st: { kills: 0, deaths: 0, parries: 0, throwKills: 0, streak: 0, trips: 0, drown: 0, falls: 0, burn: 0, crushed: 0, disarmed: 0, style: 0, alive: 0 }, out: false, idx: i };
    this.fighters.push(f); this.byId.set(f.id, f); return f;
  }
  wp(f) { return f.w ? WEAPONS[f.w] || GOLD : FIST; }
  live(f) { return f.act !== 'dead' && f.act !== 'bench'; }
  foe(a, b) { return a !== b && a.team !== b.team; }
  tall(f) { const h = f.act === 'roll' || f.act === 'slide' ? 17 : f.act === 'down' ? 12 : f.act === 'spec' && f.low ? 20 : f.ground && f.guard === 2 && (f.act === 'free' || f.act === 'att' || f.act === 'parry') ? 28 : 40; return (h + (this.sp.has('galka') && h > 20 ? 7 : 0)) * f.scale; }
  wide(f) { return (14 + (f.G.fat || 0)) * f.scale; }
  near(f, dx = 1e9, dy = 1e9) { let b = null, bd = 1e9; for (const e of this.fighters) if (this.live(e) && this.foe(f, e)) { const x = Math.abs(e.x - f.x), y = Math.abs(e.y - f.y); if (x < dx && y < dy && x + y < bd) { bd = x + y; b = e; } } return b; }
  set(f, act) { f.act = act; f.t = 0; f.low = false; f.whirl = false; }

  // ——— Pojawianie się i śmierć ———
  spawn(f, x, y, face) {
    this.set(f, 'free'); x = clamp(x, 14, this.L.w - 14); const fl = y ?? this.L.floor(x) ?? 100; f.x = x; f.y = fl; f.vx = f.vy = 0; f.face = face || 1; f.ground = true; f.w = this.sp.has('kardamon') ? null : this.sp.has('cynamon') ? this.pick(WEAPON_IDS) : f.own; f.cd = 30; f.inv = f.kind === 'mrowka' ? 6 : 36; f.goo = f.heat = f.hs = f.stunT = f.unarmed = 0; f.picks = 5; f.guard = f.gEff = 1; f.run = false; f.hold = 0; f.last = null; f.used = false; f.choco = !!f.G.noThrow; for (const k of KEYS) f.buf[k] = 0; f.ai = {};
    f.glaze = (this.o.mercy && f.noKill >= 3 && !f.kind ? 1 : 0) + (f.perks.has('polewa') ? 1 : 0); this.ev('spawn', { id: f.id, x: f.x, y: f.y });
  }
  // Szuka bezpiecznej podłogi najbliżej x (przesuwa się w stronę dir, gdy trafi na przepaść).
  safeX(x, dir = 1) { const ok = q => { if (q < 16 || q > this.L.w - 16) return false; const y = this.L.floor(q); if (y == null || this.L.floor(q - 9) !== y || this.L.floor(q + 9) !== y || y < 40) return false; for (const o of this.L.obj) if (o.w && o.k !== 'cart' && q > o.x - 14 && q < o.x + o.w + 14 && Math.abs(o.y - y) < 20) return false; for (const o of this.L.obj) if ((o.k === 'spring' || o.k === 'geyser') && Math.abs(o.x - q) < 20) return false; return true; }; for (let d = 0; d < this.L.w; d += 8) { if (ok(x - dir * d)) return x - dir * d; if (d < 120 && ok(x + dir * d)) return x + dir * d; } for (let d = 0; d < this.L.w; d += 8) for (const q of [x - d, x + d]) if (q > 16 && q < this.L.w - 16 && this.L.ground(q) != null) return q; return this.L.w / 2; }
  kill(e, by, cause, d = {}) {
    if (!this.live(e) || e.inv > 0 && (cause === 'cios' || cause === 'rzut' || cause === 'moc')) return false;
    if (!by && e.last && this.t - e.last.t < 150) by = this.byId.get(e.last.by) || null; if (by && !this.foe(by, e)) by = null;
    if (e.hp > 1 && !['przepasc', 'plyn'].includes(cause)) { e.hp--; e.inv = 40; e.hs = 6; e.vx = (d.dir || 1) * 2.5; e.vy = -2; this.set(e, 'stun'); e.stunT = 16; this.ev('hurt', { id: e.id, x: e.x, y: e.y - 24 * e.scale, dir: d.dir || 1, hp: e.hp }); return false; }
    if (e.glaze > 0 && ['cios', 'rzut', 'moc', 'dobicie'].includes(cause)) { e.glaze--; e.inv = 34; e.vx = (d.dir || 1) * 4; e.vy = -2.5; this.set(e, 'stun'); e.stunT = 12; this.ev('glaze', { id: e.id, x: e.x, y: e.y - 22, dir: d.dir || 1 }); return false; }
    this.set(e, 'dead'); if (e.w && cause !== 'plyn' && cause !== 'przepasc') this.drop(e, e.w); e.st.deaths++; e.noKill++; const was = e.streak; e.streak = 0; e.wait = Math.round(84 * (e.G.resp || 1) * (e.perks.has('zakwas') ? .5 : 1)); e.info = { cause, band: d.band ?? 1, spec: d.spec, by: by ? by.id : 0, name: by ? by.name : '' };
    if (cause === 'plyn') e.st.drown++; if (cause === 'przepasc') e.st.falls++; if (cause === 'ogien' || cause === 'piec') e.st.burn++; if (cause === 'prasa' || cause === 'wozek') e.st.crushed++;
    const revenge = by && by.nemesis === e.id; e.nemesis = by ? by.id : 0;
    if (by) { by.st.kills++; by.streak++; by.st.streak = Math.max(by.st.streak, by.streak); by.noKill = 0; if (revenge) by.nemesis = 0; if (cause === 'rzut') { by.st.throwKills++; by.st.style += 3; } if (cause === 'dobicie') by.st.style += 1; if (this.live(by)) by.hs = Math.max(by.hs, d.heavy ? 9 : 6); }
    this.ev('kill', { id: e.id, by: by ? by.id : 0, x: e.x, y: e.y, dir: d.dir || sgn(e.vx) || 1, cause, band: d.band ?? 1, w: d.w || (by && by.w) || null, streak: by ? by.streak : 0, revenge, was, heavy: !!d.heavy });
    if (this.sp.has('pieprz') && cause !== 'wybuch') this.blast(e.x, e.y - 18, 46, by || e, e); this.rules.kill(this, e, by, cause); return true;
  }
  blast(x, y, r, by, skip) { this.ev('boom', { x, y, r }); for (const q of this.fighters) if (q !== skip && this.live(q) && Math.hypot(q.x - x, q.y - 18 - y) < r) this.kill(q, by === q ? null : by, 'wybuch', { dir: sgn(q.x - x) || 1 }); }
  drop(f, w, vx = 0) { if (!w || w === 'zloty') { if (w === 'zloty') this.rules.dropGold && this.rules.dropGold(this, f); return; } if (this.items.length > 26) this.items.shift(); this.items.push({ id: this.uid++, w, x: f.x, y: f.y - 20, vx: vx || -f.face * 1.2, vy: -2.6, t: 0, ground: false }); }
  disarm(e, dir = 1, keep) { if (!e.w || e.w === 'zloty') return; const w = e.w; e.w = null; e.unarmed = 0; e.st.disarmed++; if (!keep) this.drop(e, w, dir * 2.4); this.ev('disarm', { id: e.id, x: e.x, y: e.y - 24 }); }
  knock(e, by, dir, v = 3) { if (!this.live(e) || e.inv > 0) return; if (e.G.firm || e.scale > 1.3) { e.vx = dir * v; this.set(e, 'stun'); e.stunT = 9; return; } this.set(e, 'down'); e.vx = dir * v; e.vy = -2.6; e.ground = false; if (by) { e.last = { by: by.id, t: this.t }; by.st.trips++; by.st.style++; } this.ev('trip', { id: e.id, x: e.x, y: e.y }); }
  stun(e, n, vx = 0) { if (!this.live(e)) return; this.set(e, 'stun'); e.stunT = n; e.vx = vx; }

  // ——— Sterowanie ———
  control(f, i) {
    const w = this.wp(f), b = f.buf; for (const k of KEYS) { if (i['p' + k]) { b[k] = 8; if (k === 'a' || k === 'd') { f.bx = i.x; f.byy = i.y; } } else if (b[k] > 0) b[k]--; }
    if (f.inv > 0) f.inv--; if (f.cd > 0) f.cd -= f.perks.has('palnik') ? 2 : 1; if (f.ddl > 0) f.ddl--; if (f.goo > 0) f.goo--; f.st.alive++;
    if (f.w === 'wykalaczki' && f.picks < 5 && this.t % 110 === 0) f.picks++;
    if (!f.w) { f.unarmed++; if (!this.sp.has('kardamon') && (f.G.spare && !f.used && f.unarmed > 50 || this.sp.has('gozdzik') && f.unarmed > 45 || f.unarmed > 480)) { if (f.G.spare) f.used = true; f.w = f.own; f.picks = 5; this.ev('rearm', { id: f.id, x: f.x, y: f.y - 24 }); } }
    // garda: trzymasz gałkę w górę, na środku albo w dół
    const g = i.y < -.42 ? 0 : i.y > .42 ? 2 : 1; if (g !== f.guard) { f.guard = g; f.gT = 0; } else f.gT++; const lag = !f.G.grip && (f.goo > 0 || f.ground && this.tile(f) === HONEY) ? 22 : 3; if (f.gT >= lag) f.gEff = g;
    const dx = Math.abs(i.x) > .22 ? sgn(i.x) : 0, foe = this.near(f, 150, 70), mv = this.move(f);
    switch (f.act) {
      case 'free': {
        if (dx && Math.abs(i.x) > .7 && g !== 2) { f.hold = dx === f.hd ? f.hold + 1 : 0; f.hd = dx; } else { f.hold = 0; } f.run = f.hold > (foe ? 15 : 4);
        if (f.ground) { if (dx && (f.run || !foe)) f.face = dx; else if (foe && Math.abs(foe.x - f.x) > 4) f.face = sgn(foe.x - f.x); } else if (dx && f.air > 4 && !foe) f.face = dx;
        const top = (f.run ? RUN * (f.G.run || 1) * (f.w ? 1 : 1.1) * (f.perks.has('nogi') ? 1.12 : 1) : f.ground && g === 2 ? .95 : WALK * (f.G.walk || 1)) * mv.slow * (f.speed || 1) * Math.min(1, Math.abs(i.x) * 1.25);
        const want = dx * top; if (f.ground) f.vx += clamp(want - f.vx, -mv.acc, mv.acc); else f.vx += clamp((dx ? dx * Math.max(top, 2.4 * mv.slow) : f.vx * .98) - f.vx, -.2, .2);
        if (b.j && (f.ground || f.coyote > 0)) this.jump(f, 1); else if (b.j && !f.ground && !f.dbl && (this.sp.has('wanilia') || f.perks.has('sprezyna'))) { f.dbl = true; this.jump(f, .9); }
        else if (b.d && !f.ddl) this.dodge(f, i); else if (b.a) this.attack(f, i); else if (b.s && f.cd <= 0) this.special(f); else if (b.u && f.w && f.w !== 'zloty') this.toss(f);
        break;
      }
      case 'att': {
        const A = f.A; f.vx *= f.ground ? .86 : .99; if (f.t === A.s) { f.vx += f.face * A.lunge; this.ev('swing', { id: f.id, x: f.x, y: f.y - BAND[A.band], heavy: w.heavy }); }
        if (w.dual && !A.second && b.a && f.t > A.s + A.a) { b.a = 0; f.A = { ...A, second: true, s: 3, r: 14, band: (A.band + 1) % 3, bands: [(A.band + 1) % 3], hit: new Set() }; f.t = 0; } else if (f.t >= A.s + A.a + A.r) this.set(f, 'free'); break;
      }
      case 'dive': f.vx = f.face * 3.1; if (f.vy < 5.2) f.vy = Math.min(5.6, f.vy + .5); if (f.ground) { this.set(f, 'stun'); f.stunT = 11; f.vx *= .3; } break;
      case 'toss': f.vx *= f.ground ? .8 : 1; if (f.t === 6) this.release(f); if (f.t >= 17) this.set(f, 'free'); break;
      case 'parry': f.vx *= .8; if (f.t >= f.pw + 11) this.set(f, 'free'); break;
      case 'roll': { const v = 3.6 * (f.G.roll || 1) * mv.slow; f.vx = f.rd * (f.t < 16 ? v : v * .55); if (f.t >= 21) { this.set(f, 'free'); f.ddl = 16; } break; }
      case 'slide': f.vx *= .955; if (f.t >= 24) { this.set(f, 'free'); f.ddl = 14; } break;
      case 'spec': SPECS[f.sw].step(this, f, i, mv); break;
      case 'stun': f.vx *= f.ground ? mv.fr : .99; if (f.t >= f.stunT) this.set(f, 'free'); break;
      case 'down': f.vx *= f.ground ? .88 : .99; if (f.ground && f.t > 14 && b.d) { b.d = 0; f.rd = dx || f.face; this.set(f, 'roll'); f.inv = 8; } else if (f.ground && (f.t > 22 && b.j || f.t > 48)) { b.j = 0; this.set(f, 'free'); f.inv = 10; } break;
    }
  }
  tile(f) { return this.L.px(f.x, f.y + 2); }
  move(f) { const t = f.ground && !f.plat ? this.tile(f) : 0, grip = f.G.grip, slip = !grip && (t === ICE || this.sp.has('maslo') || this.fx.maslo > 0 || this.puddles.some(p => p.t < p.life && Math.abs(p.x - f.x) < p.r && Math.abs(p.y - f.y) < 6)); return { slow: (!grip && t === HONEY ? .62 : 1) * (f.goo > 0 && !grip ? .6 : 1), acc: slip ? .07 : .42, fr: slip ? .985 : .82, slip }; }
  jump(f, k) { f.vy = -7.35 * (f.G.jump || 1) * k * (this.grav < .3 ? .78 : 1); f.ground = false; f.coyote = 0; f.buf.j = 0; f.cut = true; f.plat = null; this.ev('jump', { id: f.id, x: f.x, y: f.y }); }
  attack(f, i) {
    const w = this.wp(f), y = f.byy ?? i.y; f.buf.a = 0; if (!f.ground && y > .4) { this.set(f, 'dive'); f.vy = Math.max(f.vy, 1); this.ev('swing', { id: f.id, x: f.x, y: f.y }); return; }
    let band = f.ground ? y < -.42 ? 0 : y > .42 ? 2 : 1 : 1; const lying = f.ground && this.fighters.some(e => this.foe(f, e) && e.act === 'down' && e.ground && (e.x - f.x) * f.face > -8 && Math.abs(e.x - f.x) < w.reach + 26 && Math.abs(e.y - f.y) < 14); if (lying) band = 2;
    const run = f.run; f.run = false; f.hold = 0; this.set(f, 'att'); f.A = { band, bands: w.wide ? [band, band === 0 ? 1 : band === 1 ? 0 : 1] : [band], s: w.s + (run ? 1 : 0), a: w.a, r: w.r + (f.G.rec || 0), lunge: w.lunge + (run ? 1.6 : 0), reach: w.reach + (f.perks.has('dluga') ? 5 : 0), dead: w.dead || 0, heavy: w.heavy, fist: w.fist, hit: new Set(), cause: lying ? 'dobicie' : 'cios' };
  }
  dodge(f, i) {
    const y = f.byy ?? i.y, x = f.bx ?? i.x, dx = Math.abs(x) > .3 ? sgn(x) : 0; f.buf.d = 0; f.run = false; f.hold = 0;
    if (dx && y > .4 && f.ground) { this.set(f, 'slide'); f.face = dx; f.vx = dx * 4.7; f.hitS = new Set(); this.ev('slide', { id: f.id, x: f.x, y: f.y }); } else if (dx && f.ground) { this.set(f, 'roll'); f.rd = dx; this.ev('roll', { id: f.id, x: f.x, y: f.y }); }
    else { const w = this.wp(f); this.set(f, 'parry'); f.pw = Math.round((11 + (w.parry || 0) + (f.G.parry || 0)) * (f.perks.has('przytulnie') ? 1.5 : 1)); f.ddl = 22; this.ev('guard', { id: f.id, x: f.x, y: f.y - 22 }); }
  }
  special(f) { f.buf.s = 0; const k = f.w && SPECS[f.w] ? f.w : f.w === 'zloty' ? 'walek' : 'piesc', w = this.wp(f); if (SPECS[k].can && !SPECS[k].can(f)) return; f.sw = k; this.set(f, 'spec'); f.act = 'spec'; f.run = false; f.hold = 0; f.cd = w.cd || 180; f.shit = new Set(); this.ev('special', { id: f.id, x: f.x, y: f.y - 22, w: k }); }
  toss(f) { f.buf.u = 0; if (f.w === 'wykalaczki' && f.picks < 1) return this.ev('nope', { id: f.id }); this.set(f, 'toss'); f.tb = f.guard; }
  release(f) {
    if (!f.w) return; const w = this.wp(f), y = f.y - BAND[f.tb] * f.scale; this.ev('throw', { id: f.id, x: f.x, y });
    if (f.w === 'wykalaczki') { f.picks--; this.shoot(f, { w: 'wykalaczki', pick: true, y, band: f.tb, vx: f.face * w.thr[0], range: w.thr[1] }); return; }
    this.shoot(f, { w: f.w, y, band: f.tb, vx: f.face * w.thr[0], range: w.thr[1], boom: w.boom }); f.w = null; f.unarmed = 0;
  }
  shoot(f, o) { this.shots.push({ id: this.uid++, by: f.id, team: f.team, x: f.x + f.face * 14, vy: 0, t: 0, dist: 0, k: 'w', ...o }); }

  // ——— Ruch i kolizje ———
  physics(f) {
    const L = this.L, w2 = this.wide(f) / 2; f.air = f.ground ? 0 : f.air + 1; if (f.coyote > 0) f.coyote--;
    if (f.plat) { const p = f.plat; if (p.gone || f.x + w2 < p.x || f.x - w2 > p.x + p.w) { f.plat = null; f.ground = false; f.coyote = 6; } else { f.x += p.x - p.px; f.y = p.y; } }
    let g = this.grav * (this.fx.galaretka > 0 ? .5 : 1); if (f.cut && f.vy < -2.5 && !f.jh) { f.vy *= .72; if (f.vy > -2.6) f.cut = false; } if (!f.plat) f.vy = Math.min(9, f.vy + g);
    const t0 = f.ground && !f.plat ? this.tile(f) : 0; let vx = f.vx + (t0 === CR ? 1.05 : t0 === CL ? -1.05 : 0) + (this.gust && !f.G.grip ? this.gust * (f.ground ? 3 : 9) : 0);
    // w bok, ze wspinaniem na jeden stopień
    if (vx) { const nx = f.x + vx, side = nx + sgn(vx) * w2, h = Math.min(this.tall(f), 40); let hit = 0; for (let y = f.y - 1; y > f.y - h; y -= 8) if (solid(L.px(side, y))) { hit = 1; break; } if (!hit && solid(L.px(side, f.y - h + 1))) hit = 1;
      if (hit && (f.ground || f.vy > -1)) { const r = Math.floor((f.y - 1) / T), c = Math.floor(side / T), up = r * T; if (solid(L.at(c, r)) && !solid(L.at(c, r - 1)) && f.y - up <= T + 1) { let ok = 1; for (let y = up - 1; y > up - h; y -= 8) if (solid(L.px(side, y)) || solid(L.px(f.x, y))) { ok = 0; break; } if (ok) { f.step += f.y - up; f.y = up; if (!f.ground) { f.vy = 0; } hit = 0; } } }
      if (hit) { f.x = vx > 0 ? Math.floor(side / T) * T - w2 - .01 : (Math.floor(side / T) + 1) * T + w2 + .01; const W = L.walls.find(q => q.hp > 0 && Math.abs(q.x + 8 - side) < 12 && f.y > q.y - q.h - 2); f.wall = W || true; if (Math.abs(f.vx) > 1) f.vx *= .2; } else { f.x = nx; f.wall = null; } }
    f.x = clamp(f.x, w2, L.w - w2);
    // w pionie
    if (!f.plat) {
      const oy = f.y, ny = f.y + f.vy; let land = null, plat = null;
      if (f.vy >= 0) { const drop = f.act === 'free' && f.guard === 2 && f.buf.j; for (const q of [f.x - w2 + 2, f.x, f.x + w2 - 2]) { for (let r = Math.floor((oy - .01) / T); r <= Math.floor(ny / T); r++) { const t = L.px(q, r * T + 1), top = r * T; if (top < oy - .01 - (solid(t) ? 0 : 0)) continue; if (solid(t) || t === PLAT && !drop && !(f.dropT > 0)) { if (land == null || top < land) land = top; break; } } }
        for (const p of L.plats) if (!p.gone && f.x + w2 - 2 > p.x && f.x - w2 + 2 < p.x + p.w && oy <= p.py + 3 && ny >= p.y - 1 && (land == null || p.y <= land)) { land = p.y; plat = p; }
        if (land != null && ny >= land - .01) { const v = f.vy; f.y = land; f.vy = 0; if (!f.ground && v > 2.5) { this.ev('land', { id: f.id, x: f.x, y: land, v }); f.sq = 6; } f.ground = true; f.plat = plat; f.dbl = false; f.cut = false; f.fallV = v; } else { if (f.ground) { f.coyote = 6; f.ground = false; } f.y = ny; } }
      else { f.ground = false; const h = this.tall(f); f.y = ny; for (const q of [f.x - w2 + 2, f.x + w2 - 2]) if (solid(L.px(q, ny - h))) { f.y = (Math.floor((ny - h) / T) + 1) * T + h; f.vy = 0; break; } }
    } else { f.vy = 0; f.ground = true; }
    if (f.vy > 0) f.fv = f.vy; if (f.step > 0) f.step = Math.max(0, f.step - 3); if (f.sq > 0) f.sq--; if (f.dropT > 0) f.dropT--;
  }

  // ——— Trafienia ———
  reach(f, A, e) { const r0 = f.x + f.face * (A.dead || 0), r1 = f.x + f.face * (7 * f.scale + A.reach * f.scale), a = Math.min(r0, r1), b = Math.max(r0, r1), w2 = this.wide(e) / 2; if (e.x + w2 < a || e.x - w2 > b) return false; const top = e.y - this.tall(e); return A.bands.some(q => { const y = f.y - BAND[q] * f.scale; return y >= top && y <= e.y + 1; }); }
  faces(e, f) { return (f.x - e.x) * e.face > 0; }
  blocks(e, f, band) { return e.act === 'free' && e.w && !e.run && this.faces(e, f) && e.gEff === band; }
  strikes() {
    const out = [];
    for (const f of this.fighters) {
      if (!this.live(f) || f.hs > 0) continue;
      if (f.act === 'att') { const A = f.A; if (f.t >= A.s && f.t < A.s + A.a) { for (const e of this.fighters) if (this.live(e) && this.foe(f, e) && !A.hit.has(e.id) && this.reach(f, A, e)) out.push([f, e, A]); this.chop(f, A); } }
      else if (f.act === 'dive' || f.act === 'slide') { for (const e of this.fighters) if (this.live(e) && this.foe(f, e) && e.act !== 'down' && e.inv <= 0 && Math.abs(e.x - f.x) < 15 * e.scale && f.y > e.y - this.tall(e) - 2 && f.y - this.tall(f) < e.y) { if (e.act === 'roll' && e.t < 15) continue; if (f.act === 'slide' && f.hitS.has(e.id)) continue; const d = sgn(f.vx) || 1; if (f.act === 'dive') { if (e.act === 'parry' && e.t <= e.pw) { this.parried(f, e); break; } this.disarm(e, d); this.knock(e, f, d, 3.4); f.vy = -4.2; f.vx = -d; this.set(f, 'free'); break; } f.hitS.add(e.id); this.knock(e, f, d, 1.4); } }
      else if (f.act === 'spec' && f.S) { const A = f.S; for (const e of this.fighters) if (this.live(e) && this.foe(f, e) && !f.shit.has(e.id) && this.reach(f, A, e)) out.push([f, e, A]); this.chop(f, A); f.S = null; }
    }
    for (const [f, e, A] of out) this.resolve(f, e, A);
  }
  chop(f, A) { for (const W of this.L.walls) if (W.hp > 0 && !A.cut && Math.abs(W.x + 8 - f.x) < A.reach + 18 && (W.x + 8 - f.x) * f.face > 0 && f.y > W.y - W.h - 4 && f.y < W.y + 20) { A.cut = true; W.hp -= A.heavy ? 3 : 1; this.ev('wall', { x: W.x + 8, y: f.y - 20, hp: W.hp }); if (W.hp <= 0) { this.L.breakWall(W); } } }
  parried(f, e) { e.st.parries++; e.st.style += 3; e.hs = f.hs = 5; this.disarm(f, -f.face); this.stun(f, f.w || f.scale > 1.3 ? 18 : 30, -f.face * 2.6 * (f.G.recoil || 1)); f.vy = -1.5; f.last = { by: e.id, t: this.t }; this.set(e, 'free'); e.cd = Math.max(0, e.cd - 60); this.ev('parry', { id: e.id, by: f.id, x: (f.x + e.x) / 2, y: e.y - 24 }); }
  resolve(f, e, A) {
    if (!this.live(e) || e.inv > 0 || !(f.act === 'att' || f.act === 'spec')) return; const hit = f.act === 'att' ? A.hit : f.shit, dir = f.face, slip = f.act === 'spec' && this.move(f).slip; if (e.act === 'roll' && e.t < 15 + (e.G.roll ? 4 : 0)) return; hit.add(e.id);
    const back = v => -dir * v * (f.G.recoil || 1) * (this.move(f).slip ? 1.7 : 1);
    if (e.act === 'parry' && e.t <= e.pw && !A.noParry) return this.parried(f, e);
    if (e.whirl) { this.stun(f, 22, back(3.4)); this.ev('block', { x: (f.x + e.x) / 2, y: f.y - BAND[A.bands[0]] }); return; }
    // dwa ciosy na tej samej wysokości: zderzenie
    if (!A.sure && e.act === 'att' && f.act === 'att' && this.faces(e, f) && e.A.band === A.bands[0] && e.t < e.A.s + e.A.a + 1 && e.t > e.A.s - 4 && e.w && f.w) { this.ev('clash', { x: (f.x + e.x) / 2, y: f.y - BAND[A.bands[0]] }); if (A.heavy !== e.A.heavy) { const q = A.heavy ? e : f, z = A.heavy ? f : e; this.stun(q, 22, (q.x > z.x ? 1 : -1) * 4); return; } this.stun(f, 10, back(3)); this.stun(e, 10, dir * 3 * (e.G.recoil || 1)); f.hs = e.hs = 3; return; }
    if (!A.sure && this.blocks(e, f, A.bands[0])) {
      if (A.lock) { this.disarm(e, dir); this.stun(e, 12, dir * 2); f.st.style += 2; return; }
      if (A.heavy) { this.stun(e, 24, dir * 4.2); e.last = { by: f.id, t: this.t }; this.ev('break', { x: (f.x + e.x) / 2, y: f.y - BAND[A.bands[0]] }); return; }
      const w = this.wp(f); this.stun(f, A.fist ? 20 : w.dual ? 17 : 13, back(w.dual ? 3.6 : 2.7)); e.vx = dir * 1.5 * (this.move(e).slip ? 2 : 1); f.hs = e.hs = 3; f.last = { by: e.id, t: this.t }; this.ev('block', { x: (f.x + e.x) / 2, y: f.y - BAND[A.bands[0]] }); return;
    }
    e.last = { by: f.id, t: this.t };
    if (A.hook) { e.vx = 0; this.stun(e, 24, -dir * Math.min(9, Math.abs(e.x - f.x) / 9)); e.vy = -1.5; f.t = Math.max(f.t, 22); this.ev('hook', { x: e.x, y: e.y - 20, id: f.id }); return; }
    if (A.fling) { this.disarm(e, dir); this.knock(e, f, dir, 6.5); e.vy = -5.5; this.ev('bonk', { x: e.x, y: e.y - 24 }); return; }
    if (A.trip) { if (e.act === 'down') { if (A.flat) this.kill(e, f, 'dobicie', { dir, w: 'walek', heavy: true }); return; } this.knock(e, f, dir, 2.6); return; }
    if (this.rules.touch && this.rules.touch(this, f, e)) return;
    if (this.sp.has('gozdzik') && e.act !== 'down') { this.knock(e, f, dir, 3); return; }
    if (A.fist && e.act !== 'down') { this.disarm(e, dir); this.knock(e, f, dir, 2.8); this.ev('bonk', { x: e.x, y: e.y - 24 }); return; }
    this.kill(e, f, e.act === 'down' ? 'dobicie' : A.cause || 'moc', { dir, band: A.bands[0], heavy: A.heavy, spec: A.spec });
  }
  flyers() {
    for (const s of this.shots) {
      if (s.dead) continue; s.t++; if (s.k === 'kisiel') { s.vy += .2; } else if (s.boom) { s.back = s.back || s.dist > s.range; const o = this.byId.get(s.by); if (s.back && o) { const ty = o.y - 18, d = Math.hypot(o.x - s.x, ty - s.y) || 1; const v = 6.4; s.vx += ((o.x - s.x) / d * v - s.vx) * .13; s.vy += ((ty - s.y) / d * v - s.vy) * .13; if (d < 15 && this.live(o)) { s.dead = true; if (!o.w && s.w) { o.w = s.w; this.ev('catch', { id: o.id, x: o.x, y: o.y - 24 }); } continue; } if (s.t > 260 || !this.live(o)) { s.dead = true; this.drop({ x: s.x, y: s.y + 20, face: 1 }, s.w); continue; } } else if (s.arc) s.vy += s.arc; } else if (s.dist > s.range * .55) s.vy += this.grav * .45;
      if (this.gust) s.vy += this.gust > 0 ? .06 : -.03; const n = Math.ceil(Math.max(Math.abs(s.vx), Math.abs(s.vy)) / 6) || 1;
      for (let q = 0; q < n && !s.dead; q++) {
        s.x += s.vx / n; s.y += s.vy / n; s.dist += Math.abs(s.vx) / n; if (this.L.map.wrap && !s.wr) { const a = this.cam - this.view / 2, b = this.cam + this.view / 2; if (s.x < a || s.x > b) { s.x = s.x < a ? b - 2 : a + 2; s.wr = 1; s.own = 1; } }
        const t = this.L.px(s.x, s.y); if (s.y > this.L.h + 20 || s.x < 0 || s.x > this.L.w) { s.dead = true; break; }
        if (solid(t) || t === LIQ) { if (s.boom && !s.back && t !== LIQ) { s.back = true; s.x -= s.vx; s.y -= s.vy; s.vx *= -.4; break; } if (s.boom && s.back && t !== LIQ) continue; s.dead = true; if (s.k === 'kisiel' && t !== LIQ) { const y = Math.floor(s.y / T) * T; this.puddles.push({ x: s.x, y, r: 28, t: 0, life: 380 }); if (this.puddles.length > 10) this.puddles.shift(); this.ev('splat', { x: s.x, y }); } else if (s.k === 'w' && !s.pick && t !== LIQ) this.drop({ x: s.x - s.vx, y: s.y + 14, face: sgn(s.vx) }, s.w); this.ev('stick', { x: s.x, y: s.y, k: s.k }); break; }
        for (const e of this.fighters) { if (!this.live(e) || e.inv > 0 || (e.team === s.team && !(s.own && e.id === s.by)) || s.hit === e.id) continue; const w2 = this.wide(e) / 2 + 3; if (Math.abs(e.x - s.x) > w2 || s.y > e.y + 2 || s.y < e.y - this.tall(e) - 1) continue; if (e.act === 'roll' && e.t < 15) continue; this.shotHit(s, e); break; }
      }
    }
    // rzuty mogą się zderzyć w locie
    for (let i = 0; i < this.shots.length; i++) for (let j = i + 1; j < this.shots.length; j++) { const a = this.shots[i], b = this.shots[j]; if (!a.dead && !b.dead && a.team !== b.team && a.k === 'w' && b.k === 'w' && Math.abs(a.x - b.x) < 9 && Math.abs(a.y - b.y) < 9) { for (const s of [a, b]) { s.dead = true; if (!s.pick) this.drop({ x: s.x, y: s.y + 20, face: sgn(s.vx) }, s.w); } this.ev('clash', { x: a.x, y: a.y }); } }
    this.shots = this.shots.filter(s => !s.dead);
    for (const q of this.items) { q.t++; if (!q.ground) { q.vy = Math.min(7, q.vy + .35); q.x += q.vx; q.y += q.vy; q.vx *= .97; if (solid(this.L.px(q.x, q.y))) { if (q.vy > 0) { q.y = Math.floor(q.y / T) * T; if (q.vy > 3) { q.vy *= -.35; q.y -= 1; q.vx *= .5; } else q.ground = true; } else { q.x -= q.vx; q.vx *= -.4; } } if (q.y > this.L.h + 30 || this.L.px(q.x, q.y) === LIQ) q.t = 9999; } else if (!solid(this.L.px(q.x, q.y + 2)) && this.L.px(q.x, q.y + 2) !== PLAT) { q.ground = false; q.vy = 0; } }
    this.items = this.items.filter(q => q.t < 900);
    if (!this.sp.has('kardamon')) for (const f of this.fighters) if (!f.w && f.act === 'free' && f.unarmed > 12 && f.kind !== 'mrowka') { const i = this.items.findIndex(q => Math.abs(q.x - f.x) < 13 && Math.abs(q.y - f.y) < 22 && q.t > 14); if (i >= 0) { f.w = this.items[i].w; f.picks = 5; this.items.splice(i, 1); this.ev('take', { id: f.id, x: f.x, y: f.y - 20 }); } }
    for (const p of this.puddles) p.t++; this.puddles = this.puddles.filter(p => p.t < p.life);
  }
  shotHit(s, e) {
    const by = this.byId.get(s.by), dir = sgn(s.vx) || 1, facing = dir * e.face < 0, turn = () => { s.vx = -s.vx * 1.12; s.vy = -.4; s.by = e.id; s.team = e.team; s.dist = 0; s.back = false; s.own = 0; s.hit = 0; e.st.style += 2; this.ev('reflect', { x: s.x, y: s.y, id: e.id }); };
    if (e.whirl || e.batting || e.act === 'parry' && e.t <= e.pw) { if (e.act === 'parry') { e.st.parries++; e.st.style += 2; e.hs = 3; } return turn(); }
    if (e.act === 'free' && e.w === 'patelnia' && !e.run && facing) return turn();
    if (e.act === 'free' && e.w && !e.run && facing && (e.gEff === s.band || s.boom && s.back)) { s.dead = true; if (!s.pick && s.k === 'w') this.drop({ x: s.x - dir * 6, y: s.y + 18, face: dir }, s.w, -dir * 2); this.ev('block', { x: s.x, y: s.y }); return; }
    if (s.k === 'lukier' || s.k === 'kisiel') { s.dead = true; if (!e.G.grip) e.goo = 125; e.last = { by: s.by, t: this.t }; this.ev('goo', { x: e.x, y: e.y - 22, id: e.id }); return; }
    if (s.big || s.boom) s.hit = e.id; else { s.dead = true; if (!s.pick) this.drop({ x: s.x, y: s.y + 18, face: dir }, s.w, dir * .8); }
    if (e.choco) { e.choco = false; e.inv = 24; e.vx = dir * 3; this.ev('glaze', { id: e.id, x: e.x, y: e.y - 22, dir }); return; }
    if (this.rules.touch && by && this.rules.touch(this, by, e)) return; if (this.sp.has('kardamon')) { this.knock(e, by, dir); return; }
    this.kill(e, by && by !== e ? by : null, 'rzut', { dir, band: s.band ?? 1, w: s.w });
  }
  hazards() {
    const L = this.L;
    for (const o of L.obj) { if (o.slam) this.ev('slam', { x: o.x + o.w / 2, y: o.y }); if (o.warn && !o.wn) { o.wn = 1; this.ev('warn', { x: o.k === 'cart' ? this.cam : (o.px || o.x) + (o.w || 0) / 2, y: o.y, o: o.k }); } else if (!o.warn) o.wn = 0; }
    for (const f of this.fighters) {
      if (!this.live(f)) continue; const h = this.tall(f), top = f.y - h;
      if (f.y > L.h + 26) { this.kill(f, null, 'przepasc'); continue; } if (L.px(f.x, f.y - 5) === LIQ && f.y > (H - 2) * T + 10) { this.ev('splash', { x: f.x, y: (H - 2) * T }); this.kill(f, null, 'plyn'); continue; }
      let warm = false; if (f.inv > 20 && f.st.alive > 1) { /* świeżo po powrocie */ }
      for (const o of L.obj) {
        if (o.k === 'crush') { if (o.fall || o.hot) { if (f.x > o.x - 3 && f.x < o.x + o.w + 3 && f.y > o.yy - 4 && top < o.yy && f.y <= o.y + 4) this.kill(f, null, 'prasa'); } }
        else if (o.k === 'flame') { if (o.on && f.x > o.x - 2 && f.x < o.x + o.w + 2 && f.y > o.y - 50 && f.y < o.y + 6) this.kill(f, null, 'ogien'); }
        else if (o.k === 'hot') { if (o.on && f.ground && !f.G.grip && f.x > o.x && f.x < o.x + o.w && Math.abs(f.y - o.y) < 3) { warm = true; if (++f.heat > 42) { f.heat = 0; this.disarm(f, f.face); f.vy = -4.5; f.ground = false; this.ev('sizzle', { x: f.x, y: f.y, id: f.id }); } } }
        else if (o.k === 'geyser') { if (o.on && Math.abs(f.x - o.x) < 15 && f.y > o.y - 120 && f.y <= o.y + 3) { f.vy = Math.min(f.vy - 1.4, -5.5); f.ground = false; f.cut = false; if (f.act === 'down') this.set(f, 'free'); } }
        else if (o.k === 'saw') { if (Math.abs(f.x - o.px) < 13 && o.py > top - 6 && o.py < f.y + 8) this.kill(f, null, 'krazek', { dir: o.dir }); }
        else if (o.k === 'pend') { if (Math.abs(f.x - o.px) < 17 && o.py > top - 11 && o.py < f.y + 8 && f.inv <= 0 && f.act !== 'down' && Math.abs(o.vx) > .25 && !(f.act === 'roll')) { const d = sgn(o.vx); this.knock(f, null, d, 5); f.vy = -3.4; this.ev('bonk', { x: f.x, y: f.y - 28 }); } }
        else if (o.k === 'cart') { if (o.on && Math.abs(f.x - o.px) < 19 && f.y > o.y - 22 && f.y < o.y + 6) this.kill(f, null, 'wozek', { dir: o.dir }); }
        else if (o.k === 'spring') { if (f.ground && !f.plat && Math.abs(f.x - o.x) < 15 && Math.abs(f.y - o.y) < 3 && f.act !== 'att' && f.act !== 'spec' && (f.sq > 3 || f.run || f.buf.j)) { f.vy = -clamp((f.fallV || 0) * 1.32, 8.6, 11.2) * (this.grav < .3 ? .8 : 1); f.ground = false; f.cut = false; f.sq = 0; o.t = 12; this.ev('spring', { x: o.x, y: o.y }); } }
      }
      if (!warm && f.heat > 0) f.heat--;
      // tunel: na dachu pociągu nie da się skakać
      if (this.tun === 2 && top < 128) { const lim = 128 + h; if (f.y < lim && f.act !== 'dead') { f.vy = Math.max(f.vy, 3); if (top < 96 && f.act !== 'down') { this.knock(f, null, -1, 4); f.vy = 3; } } }
    }
  }
  bodies() { // pierniki nie przechodzą przez siebie, chyba że turlają się lub skaczą
    const a = this.fighters; for (let i = 0; i < a.length; i++) { const f = a[i]; if (!this.live(f) || f.act === 'roll' || f.act === 'down') continue; for (let j = i + 1; j < a.length; j++) { const e = a[j]; if (!this.live(e) || e.act === 'roll' || e.act === 'down' || f.act === 'slide' || e.act === 'slide' || Math.abs(e.y - f.y) > 24 || f.act === 'dive' || e.act === 'dive') continue; const foe = this.foe(f, e), min = foe ? 13 * Math.max(f.scale, e.scale) : 7, d = e.x - f.x, o = min - Math.abs(d); if (o <= 0) continue; const s = d > 0 || d === 0 && e.id > f.id ? 1 : -1, q = o * (foe ? .5 : .08); if (!solid(this.L.px(f.x - s * (q + 7), f.y - 4))) f.x -= s * q; if (!solid(this.L.px(e.x + s * (q + 7), e.y - 4))) e.x += s * q; if (foe) { if (f.vx * s > 0) f.vx *= .5; if (e.vx * s < 0) e.vx *= .5; } } }
  }
  // Psoty widowni: zawsze zapowiedziane i nigdy nie zabijają same.
  mischief(k) { if (this.soon || !(k in this.fx)) return false; this.soon = { k, t: 180 }; this.ev('soon', { fx: k }); return true; }

  step(inputs) {
    if (this.over) this.endT = (this.endT || 0) + 1; this.t++; const M = this.L.map;
    if (this.soon && --this.soon.t <= 0) { this.fx[this.soon.k] = { maka: 330, maslo: 420, galaretka: 420 }[this.soon.k]; this.ev('fx', { fx: this.soon.k }); this.soon = null; } for (const k in this.fx) if (this.fx[k] > 0) this.fx[k]--;
    if (M.wind) { const q = this.t % M.wind.per, a = M.wind.per - M.wind.len; this.windW = q > a - 60 && q <= a; const on = q > a; if (on && !this.gustOn) { this.gustDir = Math.floor(this.t / M.wind.per) % 2 ? 1 : -1; this.ev('wind', {}); } this.gustOn = on; this.gust = on ? this.gustDir * M.wind.f : 0; }
    if (M.tunnel) { const q = this.t % M.tunnel.per, a = M.tunnel.per - M.tunnel.warn - M.tunnel.len, z = q < a ? 0 : q < a + M.tunnel.warn ? 1 : 2; if (z !== this.tun) { this.tun = z; if (z) this.ev(z === 1 ? 'horn' : 'tunnel', {}); } }
    this.riders.clear(); for (const f of this.fighters) if (this.live(f) && f.plat) this.riders.add(f.plat); this.L.step(this.t, this.riders);
    for (const f of this.fighters) {
      if (!this.live(f)) continue; if (f.hs > 0) { f.hs--; const i = inputs.get(f.id); if (i) for (const k of KEYS) if (i['p' + k]) { f.buf[k] = 8; if (k === 'a' || k === 'd') { f.bx = i.x; f.byy = i.y; } } continue; }
      const i = this.over ? NONE : f.bot ? think(this, f) : inputs.get(f.id) || NONE; f.t++; f.jh = i.jump; if (i.y > .6 && i.pj && f.ground && this.tile(f) === PLAT) { f.dropT = 12; f.y += 2; f.ground = false; f.vy = 1; i.pj = 0; } this.control(f, i); if (this.live(f)) this.physics(f);
    }
    this.bodies(); this.strikes(); this.flyers(); this.hazards(); this.rules.step(this);
  }
  end(results) { if (this.over) return; this.over = true; this.results = results; this.ev('over', {}); }
}
