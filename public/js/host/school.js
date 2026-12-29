// Rozgrzewka: jedenaście krótkich zadań. Każdy idzie własnym tempem.
export const LESSONS = [
  { s: 'Pobiegaj GAŁKĄ w lewo i w prawo', f: (f, q) => Math.abs(f.vx) > 1.2 && ++q.n > 40 }, { s: 'SKOK. Przytrzymaj, a skoczysz wyżej', e: 'jump' },
  { s: 'Trzymaj GAŁKĘ W GÓRĘ. To garda wysoka', f: (f, q) => f.guard === 0 && ++q.n > 24 }, { s: 'Trzymaj GAŁKĘ W DÓŁ. To garda niska', f: (f, q) => f.guard === 2 && ++q.n > 24 },
  { s: 'CIOS. Gałka wybiera wysokość', e: 'swing' }, { s: 'Traf manekina tam, gdzie nie trzyma broni', by: 1 }, { s: 'UNIK i gałka w bok: przewrót pod ostrzem', e: 'roll' }, { s: 'UNIK bez kierunku: parada', e: 'guard' },
  { s: 'RZUT. Broń leci na wysokości gardy', e: 'throw' }, { s: 'MOC. Każda broń ma własną', e: 'special' }, { s: 'Skocz, potem gałka w dół i CIOS: kopniak', f: f => f.act === 'dive' }];
export class School {
  constructor(ids) { this.q = new Map(ids.map(id => [id, { i: 0, n: 0 }])); this.fresh = []; }
  step(w) { for (const [id, q] of this.q) { const f = w.byId.get(id), l = LESSONS[q.i]; if (!f || !l) continue; if (l.f && w.live(f) && l.f(f, q)) this.pass(id, q); } }
  event(e) { for (const [id, q] of this.q) { const l = LESSONS[q.i]; if (l && (l.e === e.k && e.id === id || l.by && e.k === 'kill' && e.by === id)) this.pass(id, q); } }
  pass(id, q) { q.i++; q.n = 0; this.fresh.push(id); }
  text(id) { const q = this.q.get(id); return q && LESSONS[q.i] ? LESSONS[q.i].s : 'Umiesz już wszystko!'; }
  done(id) { const q = this.q.get(id); return !!q && q.i >= LESSONS.length; } get all() { return [...this.q.keys()].every(id => this.done(id)); }
}
