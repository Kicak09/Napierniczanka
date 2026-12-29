// Portfel w telefonie: okruszki, kupione rzeczy i dwie bronie dnia na próbę. Bez prawdziwych pieniędzy.
import { WEAPONS, WEAPON_IDS, GEAR } from '../data/weapons.js';
import { HATS } from '../data/cosmetics.js';
// Ozdoby, których już nie ma w sklepie: oddajemy za nie pełną cenę.
const GONE = { 'icing:muszka': 80, 'icing:kratka': 100, 'icing:serce': 120, 'icing:paski': 80, 'icing:zamek': 160, 'icing:szkielet': 240, 'icing:ludowy': 240, 'face:zeby': 80, 'face:jezyk': 80, 'face:okulary': 160, 'face:opaska': 120, 'face:zakochany': 120, 'hat:wąsy': 80 };
export const START = 150;
export const priceOf = (kind, id) => kind === 'weapon' ? (WEAPONS[id] || {}).price ?? 0 : kind === 'gear' ? (GEAR[id] || {}).price ?? 0 : kind === 'hat' ? (HATS.find(q => q.id === id) || {}).price ?? 0 : 0;
export function trials(day = new Date()) { let s = day.getFullYear() * 372 + day.getMonth() * 31 + day.getDate(); const l = WEAPON_IDS.filter(k => WEAPONS[k].price), out = []; while (out.length < 2) { s = (s * 16807 + 7) % 2147483647; const k = l[s % l.length]; if (!out.includes(k)) out.push(k); } return out; }
export class Wallet {
  constructor(store) { this.store = store; let d = {}; try { d = JSON.parse(store.get('pierniki-portfel') || '{}'); } catch { } this.c = Number.isFinite(d.c) ? d.c : START; this.own = Array.isArray(d.own) ? d.own : []; this.seen = Array.isArray(d.seen) ? d.seen : []; const back = this.own.filter(k => k in GONE); if (back.length) { this.own = this.own.filter(k => !(k in GONE)); this.c += back.reduce((a, k) => a + GONE[k], 0); this.save(); } }
  save() { this.store.set('pierniki-portfel', JSON.stringify({ c: this.c, own: this.own, seen: this.seen })); }
  has(kind, id) { return !priceOf(kind, id) || this.own.includes(kind + ':' + id); }
  // open: gospodarz otworzył wszystko (bronie i zbroje, ale nie ozdoby)
  can(kind, id, open) { return this.has(kind, id) || (kind === 'weapon' || kind === 'gear') && !!open || kind === 'weapon' && trials().includes(id); }
  buy(kind, id) { const p = priceOf(kind, id); if (this.has(kind, id) || this.c < p) return false; this.c -= p; this.own.push(kind + ':' + id); this.save(); return true; }
  // Wypłata liczy się raz, nawet gdy po zerwaniu przyjdzie drugi raz.
  pay(n, u) { if (u && this.seen.includes(u)) return false; if (u) { this.seen.push(u); this.seen = this.seen.slice(-40); } this.c += Math.max(0, Math.min(500, n | 0)); this.save(); return true; }
}
