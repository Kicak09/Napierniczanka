// Układ wieczoru: turniej, drabinka i wyprawa. Czysta logika bez ekranu, łatwa do sprawdzenia w testach.
import { MAPS, MAP_IDS } from './data/maps.js';
import { MODES, MODE_IDS, PERK_IDS, SPICE_IDS } from './data/modes.js';
import { TRIP } from './data/trip.js';
export const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const POINTS = [10, 7, 5, 4, 3, 2];
// Mapa o trudności najbliższej podanej, jeszcze niegrana.
export function mapFor(diff, used = [], r = Math.random) { let l = MAP_IDS.filter(m => !used.includes(m)); if (!l.length) l = MAP_IDS; const best = Math.min(...l.map(m => Math.abs(MAPS[m].diff - diff))); return shuffle(l.filter(m => Math.abs(MAPS[m].diff - diff) === best), r)[0]; }

export class Turniej {
  constructor(n, r = Math.random) { this.kind = 'turniej'; this.n = n; this.r = 0; this.rnd = r; this.used = []; this.bag = []; this.last = null; this.pts = new Map(); this.gain = new Map(); }
  get final() { return this.r === this.n; } get done() { return this.r >= this.n; }
  next(count) { // coraz trudniejsze mapy, każda runda inny tryb
    this.r++; const ok = m => count >= MODES[m].min && !MODES[m].coop; this.bag = this.bag.filter(ok); if (!this.bag.length) this.bag = shuffle(MODE_IDS.filter(ok), this.rnd); let i = this.bag.findIndex(m => m !== this.last); const mode = this.r === 1 ? 'lina' : this.final && this.last !== 'lina' ? 'lina' : this.bag.splice(Math.max(0, i), 1)[0]; this.bag = this.bag.filter(m => m !== mode); this.last = mode;
    const map = mapFor(1 + 4 * (this.r - 1) / Math.max(1, this.n - 1), this.used, this.rnd); this.used.push(map); return { mode, map, teams: MODES[mode].teams && count > 3 && this.rnd() < .35 ? 2 : 0, spices: this.r > 2 && this.rnd() < .35 ? [shuffle(SPICE_IDS, this.rnd)[0]] : [], double: this.final };
  }
  award(results, teams) { this.gain.clear(); for (const r of results) { const v = (teams ? (r.place === 1 ? 8 : 3) : POINTS[r.place - 1] || 1) * (this.final ? 2 : 1); this.gain.set(r.id, v); this.pts.set(r.id, (this.pts.get(r.id) || 0) + v); } }
  table() { const l = [...this.pts].map(([id, v]) => ({ id, v, add: this.gain.get(id) || 0 })).sort((a, b) => b.v - a.v); let p = 0, last = null; l.forEach((q, i) => { if (q.v !== last) { p = i + 1; last = q.v; } q.place = p; }); return l; }
}

export class Drabinka {
  constructor(ids, r = Math.random) { this.kind = 'drabinka'; this.rnd = r; let n = 2; while (n < ids.length) n *= 2; const s = shuffle(ids, r), first = Array.from({ length: n / 2 }, () => ({ a: 0, b: 0, win: 0 })); s.forEach((id, i) => { if (i < n / 2) first[i].a = id; else first[i - n / 2].b = id; }); this.rounds = [first]; for (let k = n / 4; k >= 1; k /= 2) this.rounds.push(Array.from({ length: k }, () => ({ a: 0, b: 0, win: 0 }))); for (const m of first) if (!m.b) this.set(0, first.indexOf(m), m.a); this.used = []; }
  set(r, i, id) { this.rounds[r][i].win = id; const up = this.rounds[r + 1]; if (up) up[i >> 1][i % 2 ? 'b' : 'a'] = id; }
  get done() { return !!this.rounds[this.rounds.length - 1][0].win; } get champion() { return this.rounds[this.rounds.length - 1][0].win; }
  get level() { for (let r = 0; r < this.rounds.length; r++) if (this.rounds[r].some(m => !m.win)) return r; return this.rounds.length - 1; }
  current() { for (let r = 0; r < this.rounds.length; r++) { const i = this.rounds[r].findIndex(m => !m.win && m.a && m.b); if (i >= 0) return { r, i, ...this.rounds[r][i] }; } return null; }
  report(id) { const c = this.current(); if (c) this.set(c.r, c.i, id); }
  map() { const c = this.current(), k = this.rounds.length, m = mapFor(k < 2 ? 3 : 1 + 4 * (c ? c.r : 0) / (k - 1), this.used, this.rnd); this.used.push(m); return m; }
  name(r = this.level) { return ['Finał', 'Półfinał', 'Ćwierćfinał', '1/8 finału'][this.rounds.length - 1 - r] || 'Runda ' + (r + 1); }
}

export class Wyprawa {
  constructor(start = 0, r = Math.random) { this.kind = 'wyprawa'; this.rnd = r; this.stage = start; this.hearts = 3; this.perks = shuffle(PERK_IDS, r).slice(0, start / 2); this.offer = null; this.done = false; this.won = false; }
  get now() { return TRIP[this.stage]; }
  report(won) { if (!won) { this.hearts--; if (this.hearts <= 0) this.done = true; return; } this.stage++; if (this.stage >= TRIP.length) { this.done = this.won = true; return; } this.offer = [...shuffle(PERK_IDS.filter(p => !this.perks.includes(p)), this.rnd).slice(0, 3), 'serce'].slice(-3); }
  choose(id) { if (!this.offer || !this.offer.includes(id)) return false; this.offer = null; if (id === 'serce') this.hearts = Math.min(5, this.hearts + 1); else this.perks.push(id); return true; }
  get checkpoint() { return Math.floor(this.stage / 4) * 4; }
}
