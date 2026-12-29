// Przyciski kontrolera: ciastka z lukrem i gałka z trzema pasami gardy.
import { Buf, INK, col, tones } from '../gfx/pixel.js';
import { drawWeapon } from '../gfx/weaponArt.js';
const C1 = { a: '#e8274b', s: '#8a4fd8', j: '#3f8ad0', d: '#2f9a6a', u: '#d8862a' }, ICON = { j: ['....#....', '...###...', '..#####..', '.#######.', '...###...', '...###...', '...###...'], d: ['.#######.', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '....#....'], fist: ['.######..', '#########', '#########', '#########', '.#######.', '..#####..'] };
function disc(n, r, c, fill = 1) { const b = new Buf(n, n), m = n / 2, R = r - 1.6; b.next(); b.disc(m - .5, m + .4, r, tones('#c47a3a')); b.next(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - m + .5, y - m + 1.4); if (d < R + ((x * 7 + (y > m ? 3 : 0)) % 5) * .3) b.on(x, y, y / n > 1 - fill * .95 ? (d > R - 2.4 && y > m ? c[0] : d < R - 1.6 && d > R - 3 && y < m * .55 ? c[2] : c[1]) : col('#7a5c4c')); } b.outline(INK); return b; }
// fill: ile koloru wróciło (MOC odnawia się od dołu), w: broń w ręku albo nic
export function drawCookie(cv, k, fill = 1, w) {
  const b = disc(44, 20, tones(C1[k]), fill), ic = ICON[k] || (w ? null : ICON.fist); b.flush(); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 44, 44); g.drawImage(b.cv, 0, 0);
  if (ic) { g.fillStyle = '#fff6e6'; ic.forEach((r, y) => [...r].forEach((q, x) => q === '#' && g.fillRect(x * 2 + 13, y * 2 + 11, 2, 2))); return; }
  const t = new Buf(44, 44), long = { lopata: 9, widelec: 11 }[w] || 14; t.next(); drawWeapon(t, w, long, 27 + (14 - long) * .4, -.62, k === 'u' && w === 'wykalaczki' ? { pick: true } : {}); t.outline(INK); t.flush(); g.drawImage(t.cv, k === 'u' ? 2 : 0, -1); if (k === 'u') { g.fillStyle = '#fff6e6'; for (const [x, y, n] of [[7, 14, 7], [5, 19, 8], [7, 24, 5]]) g.fillRect(x, y, n, 1); }
}
// Trzy pasy to trzy wysokości gardy. Świeci ten, w którym trzymasz broń.
export function drawRing(cv, n, c) { const g = cv.getContext('2d'); g.clearRect(0, 0, 48, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5), z = Math.floor(y / 16); if (d > 23.6) continue; g.fillStyle = d > 21.6 ? '#fff6e6' : d > 20.4 ? '#2a1218' : (y === 16 || y === 32) ? '#2a1218' : z === n ? c : '#5a3240'; g.fillRect(x, y, 1, 1); } }
export function drawKnob(cv) { const b = disc(24, 10.6, tones('#fff1dc')); b.flush(); cv.getContext('2d').drawImage(b.cv, 0, 0); }
