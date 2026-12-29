// Mały rasteryzator: kształty z cieniem i automatycznym obrysem, piksel po pikselu, bez rozmyć.
export const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const pack = (r, g, b) => (255 << 24 | Math.max(0, Math.min(255, b)) << 16 | Math.max(0, Math.min(255, g)) << 8 | Math.max(0, Math.min(255, r))) >>> 0;
const cache = new Map();
// Trzy tony z jednego koloru: światło ciepłe, cień wpada w śliwkę.
export function tones(h) { let t = cache.get(h); if (t) return t; const [r, g, b] = rgb(h); t = [pack(r * .62 + 14, g * .52 + 4, b * .62 + 22), pack(r, g, b), pack(r * .78 + 62, g * .8 + 54, b * .8 + 34)]; t.hex = h; cache.set(h, t); return t; }
export const col = h => tones(h)[1];
export const mixHex = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const INK = pack(42, 18, 24);
// Jeden płaski kolor bez cieni: tak rysujemy postacie i bronie.
export const flat = h => { const c = col(h); return [c, c, c]; };

export class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.cv = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (this.cv) { this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d'); this.img = this.g.createImageData(w, h); this.px = new Uint32Array(this.img.data.buffer); } else this.px = new Uint32Array(w * h); this.id = new Uint8Array(w * h); this.part = 1; this.flip = false; }
  clear() { this.px.fill(0); this.id.fill(0); this.part = 1; }
  next() { this.part++; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.px[i] = c; this.id[i] = this.part; }
  // Maluje tylko po już narysowanym (lukier na cieście).
  on(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (this.px[i]) this.px[i] = c; }
  // Kapsuła o zmiennej grubości z trzema tonami cienia.
  cap(x0, y0, x1, y1, r0, r1, t, light = 1) {
    const m = Math.max(r0, r1) + 1, ax = Math.max(0, Math.floor(Math.min(x0, x1) - m)), bx = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1) + m)), ay = Math.max(0, Math.floor(Math.min(y0, y1) - m)), by = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1) + m)), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { let k = ((x - x0) * dx + (y - y0) * dy) / L; k = k < 0 ? 0 : k > 1 ? 1 : k; const ex = x - x0 - dx * k, ey = y - y0 - dy * k, r = r0 + (r1 - r0) * k, d = ex * ex + ey * ey; if (d > r * r) continue; const s = (ex * -.5 + ey * -.86) / (r || 1) * light, i = y * this.w + x; this.px[i] = s > .52 ? t[2] : s < -.46 ? t[0] : t[1]; this.id[i] = this.part; }
  }
  disc(x, y, r, t) { this.cap(x, y, x, y, r, r, t); }
  line(x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; this.set(x, y, c); if (w > 1) { this.set(x + 1, y, c); this.set(x, y + 1, c); this.set(x + 1, y + 1, c); } if (w > 2) { this.set(x - 1, y, c); this.set(x, y - 1, c); } } }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  // Obrys na zewnątrz, a z inner także ciemniejsza krawędź między częściami.
  outline(c = INK, inner = true) {
    const { w, h, px, id } = this, o = this.tmp || (this.tmp = new Uint32Array(w * h)); o.set(px);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!px[i]) { if (px[i - 1] || px[i + 1] || px[i - w] || px[i + w]) o[i] = c; } else if (inner) { const p = id[i]; if (id[i - 1] > p || id[i + 1] > p || id[i - w] > p || id[i + w] > p) o[i] = dim(px[i]); } }
    px.set(o);
  }
  flash(c) { for (let i = 0; i < this.px.length; i++) if (this.px[i]) this.px[i] = c; }
  flush() { this.g.putImageData(this.img, 0, 0); return this.cv; }
}
const dim = c => pack((c & 255) * .5 + 12, (c >> 8 & 255) * .42 + 4, (c >> 16 & 255) * .5 + 14);
export const canvas = (w, h, read) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', read ? { willReadFrequently: true } : undefined); g.imageSmoothingEnabled = false; return [c, g]; };
// Duże piksele: każdy kwadrat 2×2 dostaje jeden kolor, a cienkie linie grubieją zamiast znikać.
export function chunky(cv) { const g = cv.getContext('2d'), { width: w, height: h } = cv, im = g.getImageData(0, 0, w, h), u = new Uint32Array(im.data.buffer); for (let y = 0; y < h - 1; y += 2) for (let x = 0; x < w - 1; x += 2) { const i = y * w + x; u[i] = u[i + 1] = u[i + w] = u[i + w + 1] = u[i + w + 1] || u[i] || u[i + 1] || u[i + w]; } g.putImageData(im, 0, 0); return cv; }
// Mało kolorów: jasność rysunku trafia na kilka stopni jednej palety. Dzięki temu tło jest płaskie, a postacie z niego wychodzą.
export function poster(cv, pal, cuts) { const g = cv.getContext('2d'), im = g.getImageData(0, 0, cv.width, cv.height), u = new Uint32Array(im.data.buffer), P = pal.map(col); for (let i = 0; i < u.length; i++) { const c = u[i]; if (c >>> 24 < 90) { u[i] = 0; continue; } const l = ((c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11) / 255; let k = 0; while (k < cuts.length && l > cuts[k]) k++; u[i] = P[k]; } g.putImageData(im, 0, 0); return cv; }
export const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
