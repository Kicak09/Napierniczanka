// Boty. Grają tymi samymi przyciskami co ludzie i nie widzą niczego przed człowiekiem: mają czas reakcji i mylą się.
import { T, H, solid, LIQ, PLAT } from './level.js';
import { WEAPONS } from '../data/weapons.js';
// slow: tyle klatek najsłabszy bot się waha, zanim uderzy albo dobije leżącego
const SK = [null, { every: 46, react: 24, read: .2, parry: .05, agg: .42, slow: 42 }, { every: 19, react: 14, read: .48, parry: .2, agg: .62 }, { every: 11, react: 9, read: .76, parry: .42, agg: .72 }, { every: 8, react: 7, read: .86, parry: .55, agg: .8 }];
const sg = v => v > 0 ? 1 : v < 0 ? -1 : 0;
// Czy pod punktem jest na czym stanąć (nie głębiej niż max px)?
function support(w, x, y, max = 100, ahead = 0) { const L = w.L; if (x < 4 || x > L.w - 4) return y; for (const p of L.plats) { if (p.gone) continue; let px = p.x, py = p.y; if (p.k === 'mv') { const a = ((w.t + ahead) / p.per + p.ph) * Math.PI * 2, q = .5 - Math.cos(a) * .5; px = p.x0 + p.dx * q; py = p.y0 + p.dy * q; } if (x > px + 3 && x < px + p.w - 3 && py > y - 6 && py < y + max) return py; } for (let r = Math.floor((y + 2) / T); r <= Math.min(H - 1, Math.floor((y + max) / T)); r++) { const t = L.px(x, r * T + 1); if (t === LIQ) return null; if (solid(t) || t === PLAT) return r * T; } return null; }
function nav(w, f, d, o) { // biegnij w stronę d, omijając przeszkody
  const a = f.ai, L = w.L; o.x = d;
  if (f.ground) {
    a.fly = 0; if (solid(L.px(f.x + d * 15, f.y - T - 6)) || solid(L.px(f.x + d * 10, f.y - T - 20))) { const W = L.walls.find(q => q.hp > 0 && Math.abs(q.x + 8 - f.x) < 34 && (q.x + 8 - f.x) * d > 0); if (W) { if (f.act === 'free' && w.t % 8 === 0) o.pa = 1; o.x = Math.abs(W.x + 8 - f.x) > 22 ? d : d * .3; return; } if (solid(L.px(f.x + d * 15, f.y - 40)) && solid(L.px(f.x + d * 15, f.y - 56)) && solid(L.px(f.x + d * 15, f.y - 72))) { o.blocked = true; } o.pj = o.jump = 1; return; }
    for (const q of L.obj) { const near = q.w ? d > 0 ? q.x - f.x : f.x - (q.x + q.w) : 0, inside = q.w && f.x > q.x - 6 && f.x < q.x + q.w + 6; if (Math.abs(q.y - f.y) > 60) continue;
      if ((q.k === 'crush' || q.k === 'flame' || q.k === 'spike') && !inside && near > 0 && near < 30 && (q.warn || q.on || q.fall || q.hot)) { if ((a.wait = (a.wait || 0) + 1) < 260) { o.x = 0; return; } }
      if (q.k === 'port') { const z = q.p.findIndex(m => (m[0] - f.x) * d > -8 && (m[0] - f.x) * d < 34 && Math.abs(m[1] - f.y) < 20); if (z >= 0 && !f.pc && (q.p[1 - z][0] - q.p[z][0]) * d < 0) { o.pj = o.jump = 1; return; } continue; }
      if (q.k === 'saw' && Math.abs(q.px - f.x) < 58 && (q.px - f.x) * (q.dir - d * .7) < 0 && Math.abs(q.px - f.x) > 14) { o.pj = o.jump = 1; return; } if (q.k === 'cart' && q.on && (q.px - f.x) * q.dir < 0 && Math.abs(q.px - f.x) < 62) { o.pj = o.jump = 1; return; } if (q.k === 'pend' && Math.abs(q.px - f.x) < 34 && !f.ddl && w.rnd() < .3) { o.pd = 1; o.x = d; return; } }
    if (support(w, f.x + d * 13, f.y) == null) { // krawędź: czy jest gdzie wylądować?
      let ok = 0; for (let k = 34; k < (w.grav < .3 ? 150 : 100); k += 7) { const s = support(w, f.x + d * k, f.y - 44, 130, 26); if (s != null && support(w, f.x + d * (k + 7), f.y - 44, 130, 28) != null) { ok = k; break; } }
      if (ok || (a.wait = (a.wait || 0) + 1) > 400) { a.wait = 0; o.pj = o.jump = 1; a.fly = d; } else { o.x = support(w, f.x + d * 6, f.y) == null ? -d * .5 : 0; if (f.plat && f.plat.k === 'sink' && f.plat.off > 30) o.pj = o.jump = 1; } return;
    }
    if (f.plat && f.plat.k === 'sink' && f.plat.off > 40) { o.pj = o.jump = 1; }
  } else { o.jump = f.vy < 0 ? 1 : 0; const here = support(w, f.x, f.y, 150), ah = support(w, f.x + d * 26, f.y, 150, 6); if (f.vy > 0 && here != null && ah == null) o.x = Math.abs(f.vx) > 1 ? -d * .4 : 0; if (f.vy > 3 && here == null && !f.dbl) o.pj = 1; }
}
export function think(w, f) {
  if (f.dummy) { // manekin na rozgrzewce: stoi, zmienia gardę i co kilka sekund wolno uderza
    const o = { x: 0, y: [0, -1, 0, 1][Math.floor((w.t + f.id * 60) / 110) % 4], jump: 0, pj: 0, pa: 0, ps: 0, pd: 0, pu: 0 }, e = w.near(f, 60, 30); if (e) o.x = Math.sign(e.x - f.x) * .1; if (e && (w.t + f.id * 90) % 240 === 0) o.pa = 1; if (f.act === 'down' && f.t > 40) o.pj = 1; return o;
  }
  const o = { x: 0, y: 0, jump: 0, pj: 0, pa: 0, ps: 0, pd: 0, pu: 0 }, a = f.ai, S = SK[Math.min(4, f.bot)], W = w.wp(f), far = !!W.shoot, R = far ? W.shoot.k === 'bomba' ? 110 : 190 : W.reach + 13 + (f.G.reach || 0); if (f.act === 'down') { if (f.t > 15 + S.react) { o.pd = 1; const e = w.near(f, 90, 50); o.x = e && w.rnd() < .7 ? -sg(e.x - f.x) : f.face; } return o; }
  if (f.act !== 'free' && !(f.act === 'att' && W.dual)) { o.y = a.gy || 0; o.jump = 1; if (f.act === 'att' && W.dual && w.rnd() < .12) o.pa = 1; if (f.act === 'spec') o.x = f.face * .6; return o; }
  // supermoc: słabsze boty zwlekają, mocne używają jej w dobrej chwili
  if (f.sup >= 100 && w.o.supers && f.ground) { const e = w.near(f, 170, 50); if (e && w.rnd() < .012 * f.bot || !e && ['skrzydla', 'szal'].includes(f.power) && w.rnd() < .002) { o.pp = 1; o.x = e ? sg(e.x - f.x) * .3 : 0; return o; } }
  // bomba pod nogami: w nogi
  const bm = w.shots.find(q => q.k === 'bomba' && Math.abs(q.x - f.x) < 58 && Math.abs(q.y - f.y) < 50 && q.t > S.react * (q.team === f.team ? .3 : 1.6)); if (bm && f.ground) { o.x = sg(f.x - bm.x) || 1; if (support(w, f.x + o.x * 14, f.y) == null) o.x = -o.x; if (Math.abs(bm.x - f.x) < 40 && !f.ddl && w.rnd() < .2) o.pd = 1; return o; }
  const bz = w.bolts.find(q => q.t > 0 && Math.abs(q.x - f.x) < 20 && q.t < 50 - S.react); if (bz && f.ground) { o.x = sg(f.x - bz.x) || 1; if (support(w, f.x + o.x * 14, f.y) == null) o.x = -o.x; return o; }
  // stoi w pułapce, która zaraz zadziała: ucieka w bliższą stronę
  if (f.ground) for (const q of w.L.obj) if ((q.k === 'crush' || q.k === 'flame' || q.k === 'spike') && (q.warn || q.on || q.fall) && Math.abs(q.y - f.y) < 40 && f.x > q.x - 12 && f.x < q.x + q.w + 12) { a.esc = a.esc || (f.x < q.x + q.w / 2 ? -1 : 1); o.x = a.esc; if (q.warn && f.x > q.x - 4 && f.x < q.x + q.w + 4 && !f.ddl && f.bot > 1) o.pd = 1; return o; } a.esc = 0;
  const want = w.rules.want ? w.rules.want(w, f) : null; let e = want && want.only ? w.byId.get(want.only) : w.near(f, 420, 170); const dx = e ? e.x - f.x : 0, ad = Math.abs(dx), dy = e ? e.y - f.y : 0, close = e && ad < 100 && Math.abs(dy) < 34 && f.ground;
  // nadlatujący rzut
  const s = w.shots.find(q => q.team !== f.team && q.k !== 'bomba' && Math.abs(q.x - f.x) < 34 + S.react * 4 && (f.x - q.x) * q.vx > 0 && q.y < f.y + 4 && q.y > f.y - 46); if (s && f.ground) { if (a.shot !== s.id) { a.shot = s.id; a.sPlan = w.rnd() < S.read ? (w.rnd() < S.parry ? 3 : 1) : 0; } if (a.sPlan === 3 && Math.abs(s.x - f.x) < 48) { o.pd = 1; return o; } if (a.sPlan === 1) { o.y = s.band === 0 ? -1 : s.band === 2 ? 1 : 0; o.x = -sg(s.vx) * .3; return o; } }
  if (close && !(want && want.run && dx * (want.x - f.x) < 0 && ad > 26)) {
    const face = sg(dx) || 1; a.think = (a.think || 0) - 1;
    // stoi naprzeciw wroga i od dawna nic się nie dzieje (stopień, dziura, pułapka): idzie normalną drogą, ze skokiem
    if (a.k0 !== w.fighters.length + e.st.deaths + f.st.deaths || Math.abs(f.x - (a.sx ?? 1e9)) > 26) { a.k0 = w.fighters.length + e.st.deaths + f.st.deaths; a.sx = f.x; a.still = 0; } if (++a.still > 200) { if (a.still > 290) { a.still = 0; a.sx = f.x; } nav(w, f, face, o); if (!far || ad > 60) return o; o.x = o.jump = o.pj = 0; } else a.wait = 0;
    if (e.act === 'att' && e.t < e.A.s + e.A.a && ad < e.A.reach + 40) { if (a.saw !== e.st.alive - e.t) { a.saw = e.st.alive - e.t; a.def = w.rnd() < S.parry ? 2 : w.rnd() < S.read ? 1 : 0; } if (e.t >= Math.min(S.react, e.A.s - 1) || S.react <= e.A.s) { if (a.def === 2 && e.t >= e.A.s - 6) { o.pd = 1; a.gy = 0; return o; } if (a.def === 1) { a.gy = [-1, 0, 1][e.A.band]; a.hold = 14; } } }
    if (e.act === 'spec' && !f.ddl && e.t > S.react && w.rnd() < S.parry * .25) { o.pd = 1; if (w.rnd() < .5) o.x = -face; return o; }
    if (a.hold > 0) { a.hold--; o.y = a.gy; o.x = 0; return o; }
    if ((e.act === 'down' || e.act === 'stun') && e.inv <= 0) { if (S.slow && e.act === 'down' && e.t < S.slow) return o; if (ad > R - 6) o.x = face; else if (W.dead && ad < W.dead) o.x = -face; else { o.x = face * .3; o.y = e.act === 'down' ? 1 : 0; o.pa = 1; } return o; }
    if (a.think <= 0) { a.think = S.every * (.6 + w.rnd() * .8); const r = w.rnd(), leadRun = want && want.run; a.plan = !f.w ? (r < .55 ? 'hit' : r < .75 ? 'over' : 'near') : leadRun && r < .3 ? 'over' : r < S.agg ? 'hit' : r < S.agg + .1 ? 'spec' : r < S.agg + .15 ? 'throw' : r < S.agg + .2 ? 'roll' : 'feint'; const g = e.act === 'free' && e.w ? e.gEff : -1, know = w.rnd() < S.read + .2, c = [0, 1, 2].filter(b => !know || b !== g && !(b === 0 && e.guard === 2)); a.band = c[Math.floor(w.rnd() * c.length)] ?? 1; a.gy = [-1, 0, 1][Math.floor(w.rnd() * 3)]; a.lag = Math.round(S.react * w.rnd()) + (S.slow || 0); }
    if (far) { // łuk, kusza i bomby: trzymaj dystans, strzelaj, a z bliska kop
      o.y = a.gy; const back = ad < 64 && support(w, f.x - face * 20, f.y) != null; if (ad < 24) { o.pa = 1; o.y = 0; return o; } if (f.load > 0 || back && w.rnd() < .6) { o.x = -face; if (ad < 44 && !f.ddl && w.rnd() < .05 * f.bot) o.pd = 1; return o; }
      if (W.shoot.k === 'bomba' && (ad < 66 || ad > 140)) { o.x = ad < 66 ? -face : face * .6; return o; } o.x = face * .1; if (f.face === face && a.lag-- <= 0) { o.y = [-1, 0, 1][a.band]; o.pa = 1; a.think = 0; } return o; }
    if (W.dead && ad < W.dead + 8) { o.x = -face; if (w.rnd() < .08) o.pd = 1; return o; }
    o.y = a.gy; const by = [-1, 0, 1][a.band];
    switch (a.plan) {
      case 'hit': if (ad > R - 3) { o.x = face * (ad > 70 ? 1 : .6); } else if (a.lag-- <= 0) { o.y = by; o.pa = 1; a.think = Math.min(a.think, 6); a.plan = 'near'; } break;
      case 'spec': if (f.cd <= 0 && ad < (f.w === 'laska' || f.w === 'bicz' || f.w === 'wachlarz' ? 90 : f.w === 'hak' || f.w === 'topor' || f.w === 'wlocznia' ? 130 : f.w === 'rekaw' || f.w === 'chochla' || f.w === 'wykalaczki' || f.w === 'precel' ? 130 : R + 22)) { o.ps = 1; a.plan = 'hit'; } else a.plan = 'hit'; break;
      case 'throw': if (f.w && f.w !== 'zloty' && ad > 46) { o.y = by; o.pu = 1; } a.plan = 'near'; break;
      case 'roll': if (!f.ddl) { o.x = face; o.pd = 1; } a.plan = 'hit'; break;
      case 'over': o.x = face; if (ad < 46) { o.pj = o.jump = 1; a.plan = 'hit'; } break;
      case 'feint': o.x = ad < R + 8 ? -face * .6 : face * .5; if (w.t % 14 === 0) a.gy = [-1, 0, 1][Math.floor(w.rnd() * 3)]; break;
      default: o.x = ad < R - 8 ? -face * .6 : ad > R + 10 ? face * .6 : 0;
    }
    if (o.x && support(w, f.x + sg(o.x) * 12, f.y) == null) o.x = 0; for (const q of w.L.obj) if ((q.k === 'crush' || q.k === 'flame') && Math.abs(q.y - f.y) < 40 && o.x) { const n = f.x + sg(o.x) * 16; if (n > q.x - 8 && n < q.x + q.w + 8 && (q.warn || q.on)) { o.x = 0; o.pd = 0; } } return o;
  }
  // strzelcy widzą cel z daleka
  if (far && e && f.ground && !f.load && ad > 60 && ad < R + 40 && Math.abs(dy) < 14 && dx * f.face > 0 && !(want && want.run) && w.rnd() < .03 + .02 * f.bot) { o.pa = 1; o.y = [-1, 0, 1][Math.floor(w.rnd() * 3)]; return o; }
  // w powietrzu nad kimś: kopniak z góry
  if (e && !f.ground && f.vy > 0 && dy > 14 && dy < 60 && ad < 26 && w.rnd() < S.agg * .2) { o.y = 1; o.pa = 1; o.x = sg(dx); return o; }
  const tx = want ? want.x : e ? e.x : w.L.w / 2, ty = want ? want.y : e ? e.y : null, gap = tx - f.x; if (Math.abs(gap) > 12) nav(w, f, sg(gap), o); if (o.blocked) { a.flip = 40; }
  if (a.flip > 0) { a.flip--; o.x = -sg(gap); }
  if (f.ground && ty != null && ty < f.y - 40 && Math.abs(gap) < 90 && w.rnd() < .06) { o.pj = 1; o.jump = 1; } if (f.ground && ty != null && ty > f.y + 30 && Math.abs(gap) < 60) { if (w.rnd() < .1) { o.y = 1; o.pj = 1; } }
  if (f.w && !far && f.w !== 'zloty' && e && f.ground && ad > 90 && ad < 210 && Math.abs(dy) < 14 && dx * f.face > 0 && w.rnd() < .004 * f.bot) { o.pu = 1; o.y = [-1, 0, 1][Math.floor(w.rnd() * 3)]; }
  if (f.stuck === undefined) f.stuck = 0; if (Math.abs(f.x - (a.px || 0)) < .4 && o.x) { if (++f.stuck > 30) { o.pj = o.jump = 1; f.stuck = 0; } } else f.stuck = 0; a.px = f.x; return o;
}
