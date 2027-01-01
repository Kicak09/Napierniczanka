// Zasady trybów. Silnik woła: init, step, kill (po śmierci) i touch (zamiast zabicia, gdy tryb tak chce).
import { T, RW } from './level.js';
import { MODES } from '../data/modes.js';
import { WEAPON_IDS, FREE_WEAPONS } from '../data/weapons.js';
const live = (w, t) => w.fighters.filter(f => w.live(f) && (t == null || f.team === t)), avg = a => a.reduce((s, q) => s + q, 0) / (a.length || 1), cl = (v, a, b) => Math.max(a, Math.min(b, v));
const teamsOf = w => [...new Set(w.fighters.filter(f => f.kind !== 'mrowka').map(f => f.team))];
function rank(w, val, teams) { // wyniki: większa wartość wyżej, remisy mają to samo miejsce
  const list = w.fighters.filter(f => f.kind !== 'mrowka' && f.kind !== 'szef').map(f => ({ id: f.id, name: f.name, team: f.team, bot: f.bot, score: f.score, st: f.st, v: val(f) })).sort((a, b) => b.v - a.v); let p = 0, last = null; list.forEach((r, i) => { if (r.v !== last) { p = i + 1; last = r.v; } r.place = p; }); if (teams) { const vs = [...new Set(list.map(r => r.v))]; list.forEach(r => { r.place = vs.indexOf(r.v) + 1; }); } return list;
}
function camera(w, x, k = .09) { const h = w.view / 2, a = h, b = Math.max(h, w.L.w - h); w.cam += cl((cl(x, a, b) - w.cam) * k, -7, 7); if (w.L.w <= w.view) w.cam = w.L.w / 2; }
const crowdCam = w => { const l = live(w).filter(f => !f.kind); if (l.length) { const xs = l.map(f => f.x); camera(w, (Math.min(...xs) + Math.max(...xs)) / 2, .06); } };
// Miejsce powrotu na arenie: jak najdalej od wrogów.
function arenaSpot(w, f) { let b = w.L.w / 2, bd = -1; const m = (w.oven || 0) + 40; for (let i = 0; i < 9; i++) { const x = w.safeX(m + (w.L.w - 2 * m) * (i + .5) / 9, i < 4 ? 1 : -1), d = Math.min(...live(w).filter(e => w.foe(f, e)).map(e => Math.abs(e.x - x)), 400) + w.rnd() * 60; if (x > m - 30 && x < w.L.w - m + 30 && d > bd) { bd = d; b = x; } } return b; }
const toArena = (w, f) => { const x = arenaSpot(w, f); w.spawn(f, x, null, x < w.L.w / 2 ? 1 : -1); };
const startArena = w => { const n = w.fighters.length; w.fighters.forEach((f, i) => { const x = w.safeX(w.L.w * (.08 + .84 * (n < 2 ? .3 : i / (n - 1))), 1); w.spawn(f, x, null, x < w.L.w / 2 ? 1 : -1); f.inv = 10; }); w.cam = w.L.w / 2; };
const back = (w, go = toArena) => { for (const f of w.fighters) if (f.act === 'dead' && !f.out && !f.kind && --f.wait <= 0) go(w, f); };
const clock = w => { w.left = Math.max(0, w.o.time * 60 - w.t); return w.left === 0; };
const total = (w, t) => w.fighters.reduce((s, f) => s + (f.team === t ? f.score : 0), 0), best = w => Math.max(...teamsOf(w).map(t => total(w, t)));
const byTeam = w => rank(w, f => total(w, f.team), teamsOf(w).length < w.fighters.length);

export const RULES = {
  lina: {
    line: true,
    init(w) {
      w.wins = [0, 0]; w.lead = null; w.mom = 0; w.queue = [[], []]; w.pause = 0; const size = [0, 1].map(t => w.fighters.filter(f => f.team === t).length), auto = size[0] !== size[1] && Math.min(...size) > 0 ? Math.min(2, ...size) : Math.max(...size) <= 2 ? 9 : 2; w.act = w.o.active || auto; w.dir = t => t === 0 ? 1 : -1; w.burn = (w.o.burn || 150) * 60; w.roundT = 0; this.kick(w);
    },
    kick(w) { // początek starcia na środku
      const mid = w.L.w / 2; w.cam = mid; w.lead = null; w.mom = 0; w.pause = 0; w.roundT = 0; w.shots.length = w.items.length = w.puddles.length = 0; w.L.fixWalls(); this.goals(w, 0);
      for (const t of [0, 1]) { const all = w.fighters.filter(f => f.team === t), k = w.wins[0] + w.wins[1]; const ord = all.map((_, i) => all[(i + k) % all.length]); w.queue[t] = ord.slice(w.act).map(f => f.id); ord.forEach((f, i) => { if (i < w.act) { w.spawn(f, w.safeX(mid - w.dir(t) * (92 + i * 22), 1), null, w.dir(t)); f.inv = 8; } else { w.set(f, 'bench'); } }); }
    },
    goals(w, k) { const L = w.L; w.shrink = k; w.goal = k ? [(L.rooms - 1 - k) * RW * T, (1 + k) * RW * T] : L.goal.slice(); },
    room(w, x) { return cl(Math.floor(x / (RW * T)) - (w.L.n + 1), -w.L.n - 1, w.L.n + 1); },
    step(w) {
      if (w.over) return; if (w.pause) { if (--w.pause <= 0) { if (Math.max(...w.wins) >= w.o.rounds) return w.end(rank(w, f => w.wins[f.team], true)); this.kick(w); } return; }
      w.roundT++; const over = w.roundT - w.burn; if (over >= 0 && over % 1500 === 0 && w.shrink < w.L.n) { this.goals(w, w.shrink + 1); w.ev('burn', { k: w.shrink }); }
      const A = live(w), lead = w.lead == null ? [] : A.filter(f => f.team === w.lead), d = w.lead == null ? 0 : w.dir(w.lead), front = lead.length ? lead.reduce((a, f) => f.x * d > a.x * d ? f : a) : null, h = w.view / 2;
      if (front) camera(w, front.x + d * 46); else if (A.length) { const xs = A.map(f => f.x); camera(w, (Math.min(...xs) + Math.max(...xs)) / 2); }
      w.front = front ? front.id : 0; const inEnd = front && Math.abs(this.room(w, front.x)) > w.L.n;
      for (const f of A) { const off = f.x - w.cam, side = f.team === w.lead ? d : 0; if (Math.abs(off) > h + 46 && f !== front) { // zgubiony poza ekranem: wraca bliżej akcji
          if (front && f.team !== w.lead && inEnd) { continue; } w.set(f, 'dead'); f.wait = 26; f.lost = true; f.info = null; continue; }
        if (f !== front && Math.abs(off) > h - 9) { if (!(front && off * d < 0)) { f.x = w.cam + Math.sign(off) * (h - 9); if (f.vx * off > 0) f.vx = 0; } } }
      for (const f of w.fighters) if (f.act === 'dead' && --f.wait <= 0) {
        if (inEnd && f.team !== w.lead) { f.wait = 10; continue; } let g = f; const q = w.queue[f.team]; if (!f.lost && q.length) { q.push(f.id); w.set(f, 'bench'); g = w.byId.get(q.shift()); w.ev('relay', { id: g.id, off: f.id }); } f.lost = false;
        const D = w.dir(g.team), ahead = w.lead != null && g.team !== w.lead; let x = w.lead == null ? w.cam - D * (h - 40) : ahead ? w.cam + d * (h - 34) : w.cam - d * (h - 60); x = w.safeX(x, ahead ? -d : 1); w.spawn(g, x, null, Math.sign(w.cam - x) || D); }
      if (front) { const t = w.lead; if (d > 0 ? front.x >= w.goal[0] : front.x <= w.goal[1]) { w.wins[t]++; front.score++; front.st.style += 5; w.pause = Math.max(...w.wins) >= w.o.rounds ? 200 : 150; front.vx = 0; w.ev('goal', { id: front.id, team: t, x: front.x, y: front.y }); for (const f of A) { if (f.team === t) w.set(f, 'win'); } } }
    },
    kill(w, e, by) { if (w.pause) return; const t = by ? by.team : 1 - e.team, n = live(w, e.team).length; if (by) by.score = by.st.kills; if (w.lead === t) return; w.mom++; if (w.lead == null || n === 0 || w.mom >= Math.ceil(Math.min(w.act, w.fighters.filter(f => f.team === e.team).length) / 2)) { w.lead = t; w.mom = 0; w.ev('lead', { team: t, id: by ? by.id : 0 }); } },
    want(w, f) { if (w.lead === f.team) return { x: w.goal[f.team] + w.dir(f.team) * 30, run: true }; const g = w.front && w.byId.get(w.front); return g ? { x: g.x } : null; },
  },
  rzeznia: {
    init(w) { startArena(w); w.goalN = w.o.goal || MODES.rzeznia.goal; }, step(w) { crowdCam(w); if (w.over) return; back(w); if (clock(w) || best(w) >= w.goalN) w.end(byTeam(w)); },
    kill(w, e, by) { if (by) by.score++; else e.score = Math.max(0, e.score - 1); },
  },
  ostatni: {
    init(w) { startArena(w); w.oven = 0; w.order = 0; }, kill(w, e) { if (--e.lives <= 0) { e.out = true; e.score = ++w.order; w.ev('out', { id: e.id }); } },
    step(w) { crowdCam(w); if (w.over) return; const at = Math.min(40, w.o.time * .35) * 60; if (w.t === at - 180) w.ev('ovenSoon', {}); if (w.t > at) w.oven = Math.min(w.L.w / 2 - 90, w.oven + .085); if (w.oven > 0) for (const f of live(w)) if (f.x < w.oven || f.x > w.L.w - w.oven) w.kill(f, null, 'piec'); back(w); const l = w.fighters.filter(f => !f.out); if (new Set(l.map(f => f.team)).size <= 1) { l.forEach(f => { f.score = w.order + 1; }); const tm = teamsOf(w), team = tm.length < w.fighters.length; w.end(rank(w, f => team ? Math.max(...w.fighters.filter(q => q.team === f.team).map(q => q.score)) : f.score, team)); } },
  },
  krol: {
    init(w) { w.goalN = w.o.goal || MODES.krol.goal; w.cam = w.L.w / 2; w.line = w.fighters.map(f => f.id); w.king = 0; w.crown = 0; for (const f of w.fighters) w.set(f, 'bench'); this.next(w, 0); this.next(w, 1); },
    next(w, side) { const f = w.byId.get(w.line.shift()); if (!f) return; const mid = w.L.w / 2, foe = live(w)[0], s = foe ? (foe.x < mid ? 1 : -1) : side ? 1 : -1; w.spawn(f, w.safeX(mid + s * 130, 1), null, -s); w.ev('relay', { id: f.id }); },
    step(w) { crowdCam(w); if (w.over) return; for (const f of w.fighters) if (f.act === 'dead' && --f.wait <= 0) { w.set(f, 'bench'); w.line.push(f.id); this.next(w); } if (clock(w) || Math.max(...w.fighters.map(f => f.score)) >= w.goalN) w.end(rank(w, f => f.score)); },
    kill(w, e) { const v = w.fighters.find(f => w.live(f) && f !== e); e.wait = 70; if (!v) return; if (w.king === e.id) { v.score += Math.max(1, w.crown); w.ev('dethrone', { id: v.id, off: e.id, n: w.crown }); w.crown = 1; } else { v.score++; w.crown = w.king === v.id ? w.crown + 1 : 1; } w.king = v.id; },
  },
  walek: {
    init(w) { startArena(w); w.goalN = w.o.goal || MODES.walek.goal; this.put(w); }, put(w) { const x = w.safeX(w.L.w / 2); w.items.push({ id: w.uid++, w: 'zloty', x, y: (w.L.floor(x) || 100) - 40, vx: 0, vy: 0, t: 0 }); },
    dropGold(w, f) { w.items.push({ id: w.uid++, w: 'zloty', x: f.x, y: Math.min(f.y - 20, 200), vx: 0, vy: -4, t: 0 }); },
    step(w) { crowdCam(w); if (w.over) return; back(w); let h = null; for (const f of live(w)) { if (f.w === 'zloty') h = f; else { const i = w.items.findIndex(q => q.w === 'zloty' && Math.abs(q.x - f.x) < 13 && Math.abs(q.y - f.y) < 26 && q.t > 16); if (i >= 0 && f.act !== 'down') { const q = w.items[i]; w.items.splice(i, 1); if (f.w) w.drop(f, f.w); f.w = 'zloty'; w.ev('gold', { id: f.id, x: q.x, y: q.y }); h = f; } } } w.gold = h ? h.id : 0; const it = w.items.find(q => q.w === 'zloty'); if (it) it.t = Math.min(it.t, 100); if (!h && (!it || it.y > w.L.h - 6)) { w.items = w.items.filter(q => q.w !== 'zloty'); this.put(w); } if (h && w.t % 60 === 0) { h.score++; w.ev('tick', { id: h.id }); } if (clock(w) || best(w) >= w.goalN) w.end(byTeam(w)); },
    kill() { }, want(w, f) { if (f.w === 'zloty') { const e = w.near(f, 170, 90); return e ? { x: cl(f.x - Math.sign(e.x - f.x) * 160, 40, w.L.w - 40) } : { x: w.L.w / 2 }; } const h = w.gold && w.byId.get(w.gold); if (h) return w.foe(f, h) ? { x: h.x, y: h.y, only: h.id } : null; const it = w.items.find(q => q.w === 'zloty'); return it ? { x: it.x, y: it.y, run: true } : null; },
  },
  zakalec: {
    init(w) { startArena(w); w.order = 0; w.hot = 0; w.fuse = 0; w.gap = 90; },
    give(w, f) { const o = w.byId.get(w.hot); if (o) o.speed = 1; w.hot = f.id; f.speed = 1.12; w.ev('potato', { id: f.id, x: f.x, y: f.y - 40 }); },
    touch(w, f, e) { const d = Math.sign(e.x - f.x) || 1; if (f.id === w.hot && w.fuse > 0) { this.give(w, e); f.inv = 45; w.fuse = Math.max(w.fuse, 100); } w.knock(e, f, d, 3); return true; },
    step(w) { crowdCam(w); if (w.over) return; back(w); const l = w.fighters.filter(f => !f.out); if (l.length <= 1) { l.forEach(f => { f.score = w.order + 1; }); return w.end(rank(w, f => f.score)); } const h = w.byId.get(w.hot); if (!h || h.out) { if (--w.gap <= 0) { const c = l.filter(f => w.live(f)); if (c.length) { w.fuse = Math.max(420, 780 - w.order * 60); this.give(w, w.pick(c)); } } return; } w.fuse--; if (w.fuse % 60 === 0 && w.fuse < 300 || w.fuse < 120 && w.fuse % 15 === 0) w.ev('tick', { id: h.id }); if (w.fuse <= 0) { h.out = true; h.score = ++w.order; h.speed = 1; w.hot = 0; w.gap = 110; w.blastBy = 1; w.ev('boom', { x: h.x, y: h.y - 18, r: 40 }); if (w.live(h)) { h.inv = 0; h.glaze = 0; h.hp = 0; w.kill(h, null, 'wybuch'); } w.ev('out', { id: h.id }); } },
    kill(w, e) { e.wait = 50; }, want(w, f) { const h = w.byId.get(w.hot); if (!h) return null; if (h === f) return null; const d = f.x - h.x; if (Math.abs(d) < 170) { let x = f.x + Math.sign(d || 1) * 120; if (x < 30 || x > w.L.w - 30) x = h.x - Math.sign(d) * 120; return { x, run: true }; } return { x: f.x }; },
  },
  plesn: {
    init(w) { w.o.time = Math.min(w.o.time, 100); const n = Math.max(1, Math.round(w.fighters.length / 7)); for (const f of w.fighters) f.team = 1; for (let i = 0; i < n; i++) w.pick(w.fighters.filter(f => f.team === 1)).team = 2; for (const f of w.fighters) f.mold = f.team === 2; startArena(w); w.order = 0; },
    step(w) { crowdCam(w); if (w.over) return; back(w); for (const f of w.fighters) f.speed = f.mold ? 1.08 : 1; const ok = w.fighters.filter(f => !f.mold); if (!ok.length || clock(w)) { ok.forEach(f => { f.score = 100 + f.st.kills; }); w.end(rank(w, f => f.mold ? f.first ? -1 : f.score : 1000)); } },
    kill(w, e, by) { if (e.mold) { e.wait = 110; return; } e.mold = true; e.team = 2; e.score = ++w.order; if (by && by.mold) by.score += 1; w.ev('mold', { id: e.id, x: e.x, y: e.y }); },
  },
  kradziez: {
    init(w) { w.goalN = w.o.goal || MODES.kradziez.goal; w.pts = [0, 0]; const L = w.L; w.base = [w.safeX(44, -1), w.safeX(L.w - 44, 1)]; w.cake = [0, 1].map(t => ({ x: w.base[t], y: L.floor(w.base[t]), home: true, by: 0, t: 0 })); for (const f of w.fighters) this.go(w, f); w.cam = L.w / 2; },
    go(w, f) { const s = f.team ? -1 : 1; w.spawn(f, w.safeX(w.base[f.team] + s * (20 + w.rnd() * 60), 1), null, s); },
    step(w) { crowdCam(w); if (w.over) return; back(w, this.go); w.cake.forEach((c, t) => { const h = c.by && w.byId.get(c.by); if (h) { if (!w.live(h)) { c.by = 0; h.speed = 1; c.t = 0; c.x = w.safeX(h.x); c.y = w.L.floor(c.x) || h.y; } else { c.x = h.x; c.y = h.y - 42; h.speed = .86; if (Math.abs(h.x - w.base[h.team]) < 24 && Math.abs(h.y - w.L.floor(w.base[h.team])) < 20) { w.pts[h.team]++; h.score++; h.st.style += 5; h.speed = 1; w.ev('cake', { id: h.id, team: h.team, x: h.x, y: h.y - 30 }); this.home(w, t); } } return; } if (!c.home && ++c.t > 540) this.home(w, t); for (const f of live(w)) if (Math.abs(f.x - c.x) < 14 && Math.abs(f.y - c.y) < 26) { if (f.team !== t) { c.by = f.id; c.home = false; w.ev('steal', { id: f.id, team: t }); break; } else if (!c.home) { this.home(w, t); w.ev('saved', { id: f.id, team: t }); break; } } }); if (clock(w) || Math.max(...w.pts) >= w.goalN) w.end(rank(w, f => w.pts[f.team], true)); },
    home(w, t) { w.cake[t] = { x: w.base[t], y: w.L.floor(w.base[t]), home: true, by: 0, t: 0 }; }, kill() { },
    want(w, f) { const mine = w.cake[f.team], their = w.cake[1 - f.team]; if (their.by === f.id) return { x: w.base[f.team], run: true }; if (mine.by && (f.idx % 2 || !their.home)) { const h = w.byId.get(mine.by); return { x: h.x, y: h.y }; } return their.by ? null : { x: their.x, y: their.y, run: f.idx % 3 !== 0 }; },
  },
  najazd: {
    init(w) { for (const f of w.fighters) f.team = 1; startArena(w); w.wave = 0; w.todo = 0; w.rest = 150; w.nid = 500; },
    step(w) {
      crowdCam(w); if (w.over) return; const P = w.fighters.filter(f => f.team === 1), ants = w.fighters.filter(f => f.team === 2); back(w); if (P.every(f => f.out)) { P.forEach(f => { f.score = w.wave; }); return w.end(rank(w, f => f.st.kills)); }
      w.fighters = w.fighters.filter(f => !(f.team === 2 && f.act === 'dead' && (f.wait = Math.min(f.wait, 60)) && --f.wait < 1 && w.byId.delete(f.id)));
      if (w.rest > 0) { if (--w.rest === 0) { w.wave++; w.boss = w.wave % 5 === 0; w.todo = Math.round((2 + w.wave * .9) * (.6 + P.length * .4)); w.ev('wave', { n: w.wave, boss: w.boss }); if (w.boss) { const q = w.add({ id: w.nid++, name: 'Królowa', team: 2, bot: 3, weapon: 'tluczek', kind: 'mrowka', scale: 1.7, hp: 3 + P.length + Math.floor(w.wave / 5) }); this.enter(w, q); } } return; }
      if (w.todo > 0 && w.t % 34 === 0 && ants.filter(f => w.live(f)).length < Math.min(9, 2 + P.length + w.wave / 3)) { w.todo--; const pool = w.wave < 4 ? FREE_WEAPONS : WEAPON_IDS; this.enter(w, w.add({ id: w.nid++, name: 'Mrówka', team: 2, bot: Math.min(3, 1 + Math.floor((w.wave + w.rnd() * 3) / 5)), weapon: w.pick(pool), kind: 'mrowka', scale: .85 })); }
      if (!w.todo && !ants.some(f => w.live(f))) { w.rest = 200; for (const f of P) { f.score = w.wave; if (f.out) { f.out = false; f.lives = 1; f.wait = 60; } } w.ev('cleared', { n: w.wave }); }
    },
    enter(w, q) { const s = w.rnd() < .5; w.spawn(q, w.safeX(s ? 24 : w.L.w - 24, s ? -1 : 1), null, s ? 1 : -1); }, kill(w, e) { if (e.team === 1 && --e.lives <= 0) { e.out = true; w.ev('out', { id: e.id }); } },
  },
  // Walka z szefem na wyprawie: szef ma kilka żyć, a co jakiś czas woła mrówki.
  szef: {
    init(w) { for (const f of w.fighters) f.team = 1; const n = w.fighters.length; startArena(w); w.nid = 500; w.won = false; const b = w.o.boss || {}; const q = w.add({ id: 490, name: b.name || 'Szef', team: 2, bot: b.bot || 3, weapon: b.weapon || 'tluczek', gear: b.gear, cls: b.cls, kind: 'szef', scale: 1.55, hp: (b.hp || 4) + (n - 1) * 2 }); q.maxHp = q.hp; w.boss = q.id; const x = w.safeX(w.L.w * .84, -1); w.spawn(q, x, null, -1); q.inv = 60; w.call = 600; },
    step(w) {
      crowdCam(w); if (w.over) return; back(w); const P = w.fighters.filter(f => f.team === 1), q = w.byId.get(w.boss), fin = won => { w.won = won; P.forEach(f => { f.score = f.st.kills; }); w.end(rank(w, f => f.st.kills)); };
      if (P.every(f => f.out)) return fin(false); if (q.act === 'dead') { if (!q.fallen) return fin(true); if (--q.wait <= 0) { q.fallen = false; w.spawn(q, w.safeX(w.L.w / 2, 1), null, -1); q.inv = 60; } }
      w.fighters = w.fighters.filter(f => !(f.kind === 'mrowka' && f.act === 'dead' && (f.wait = Math.min(f.wait, 60)) && --f.wait < 1 && w.byId.delete(f.id)));
      if (--w.call <= 0) { w.call = 660 - Math.min(240, (q.maxHp - q.hp) * 30); if (w.fighters.filter(f => f.kind === 'mrowka').length < 1 + P.length) { w.ev('call', { id: q.id, x: q.x, y: q.y }); const s = w.rnd() < .5, m = w.add({ id: w.nid++, name: 'Mrówka', team: 2, bot: 2, weapon: w.pick(FREE_WEAPONS), kind: 'mrowka', scale: .85 }); w.spawn(m, w.safeX(s ? 24 : w.L.w - 24, s ? -1 : 1), null, s ? 1 : -1); } }
    },
    kill(w, e, by, cause) { if (e.kind === 'szef') { if ((cause === 'przepasc' || cause === 'plyn') && e.hp > 1) { e.hp--; e.fallen = true; e.wait = 90; } } else if (e.team === 1 && --e.lives <= 0) { e.out = true; w.ev('out', { id: e.id }); } },
  },
  // Rozgrzewka: bez punktów i bez przegranych.
  rozgrzewka: { init(w) { startArena(w); }, step(w) { crowdCam(w); if (w.over) return; back(w); if (clock(w)) w.end(rank(w, () => 0)); }, kill(w, e) { e.wait = 40; } },
};
