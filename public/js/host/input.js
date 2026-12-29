// Wejście: telefon, klawiatura i pady trafiają do jednego kształtu, który rozumie silnik.
export const KEYS = ['j', 'a', 's', 'd', 'u', 'p'];
export const newInput = () => ({ x: 0, y: 0, bits: 0, c: null, hit: { j: 0, a: 0, s: 0, d: 0, u: 0, p: 0 }, at: {} });
export const press = (i, k) => { i.hit[k] = 1; i.at[k] = [i.x, i.y]; };
// Pakiet z telefonu: [pid, 1, x, y, trzymane, sześć liczników naciśnięć po 4 bity]. Liczniki sprawiają, że zgubiony pakiet nie zjada naciśnięcia.
export function packet(i, b) {
  i.x = Math.max(-1, Math.min(1, (b[2] - 127) / 120)); i.y = Math.max(-1, Math.min(1, (b[3] - 127) / 120)); i.bits = b[4]; const c = [b[5] & 15, b[5] >> 4, b[6] & 15, b[6] >> 4, b[7] & 15, b[7] >> 4];
  if (i.c) c.forEach((v, k) => { if (v !== i.c[k]) press(i, KEYS[k]); }); i.c = c;
}
// Jedna klatka dla silnika. Kierunek bierzemy z chwili naciśnięcia, resztę buforuje silnik.
export function toSim(i) {
  const o = { x: i.x, y: i.y, jump: i.bits & 1, pj: i.hit.j, pa: i.hit.a, ps: i.hit.s, pd: i.hit.d, pu: i.hit.u, pp: i.hit.p };
  for (const k of ['a', 'd', 'u', 'j']) if (i.hit[k] && i.at[k]) { [o.x, o.y] = i.at[k]; break; } for (const k of KEYS) i.hit[k] = 0; return o;
}
export const KB = [
  { l: 'KeyA', r: 'KeyD', u: 'KeyW', dn: 'KeyS', j: 'Space', a: 'KeyF', s: 'KeyG', d: 'KeyH', x: 'KeyR', p: 'KeyT', txt: 'ruch i garda WASD, skok Spacja, cios F, moc G, unik H, rzut R, supermoc T' },
  { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', dn: 'ArrowDown', j: 'ShiftRight', a: 'KeyK', s: 'KeyL', d: 'KeyJ', x: 'KeyO', p: 'KeyI', txt: 'ruch i garda strzałki, skok prawy Shift, cios K, moc L, unik J, rzut O, supermoc I' }];
const keys = new Set(), down = c => keys.has(c);
export const kbDir = (i, k) => { i.x = (down(k.r) ? 1 : 0) - (down(k.l) ? 1 : 0); i.y = (down(k.dn) ? 1 : 0) - (down(k.u) ? 1 : 0); i.bits = down(k.j) ? 1 : 0; };
export const kbDown = (i, k, code) => { kbDir(i, k); for (const [a, b] of [['j', 'j'], ['a', 'a'], ['s', 's'], ['d', 'd'], ['x', 'u'], ['p', 'p']]) if (code === k[a]) press(i, b); };
addEventListener('keydown', e => { if (!e.repeat) keys.add(e.code); }, true); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
// Pad: A skok, X cios, B moc, bumpery i lewy spust unik, Y rzut, prawy spust supermoc.
export function readPad(g) { const B = n => !!(g.buttons[n] && g.buttons[n].pressed), ax = g.axes[0] || 0, ay = g.axes[1] || 0; return { btn: [B(0), B(2), B(1), B(4) || B(5) || B(6), B(3), B(7)], x: B(14) ? -1 : B(15) ? 1 : Math.abs(ax) > .22 ? ax : 0, y: B(12) ? -1 : B(13) ? 1 : Math.abs(ay) > .3 ? ay : 0 }; }
export function padStep(i, g, prev) { const s = readPad(g); i.x = s.x; i.y = s.y; i.bits = s.btn[0] ? 1 : 0; if (prev) s.btn.forEach((v, k) => { if (v && !prev[k]) press(i, KEYS[k]); }); return s.btn; }
