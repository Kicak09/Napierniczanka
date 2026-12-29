// Logo z ciasta: litery w kolorze piernika, na nich lukier, który spływa.
import { rng } from './pixel.js';
export async function logo(cv, text = 'NAPIERNICZANKA', size = 27) {
  try { await document.fonts.load(`700 ${size}px Tiny`, text); } catch { }
  const t = document.createElement('canvas'), q = t.getContext('2d', { willReadFrequently: true }); q.font = `700 ${size}px Tiny, sans-serif`; const w = Math.ceil(q.measureText(text).width) + 12, h = Math.ceil(size * 1.25) + 8; t.width = w; t.height = h; q.font = `700 ${size}px Tiny, sans-serif`; q.textBaseline = 'top'; q.fillText(text, 6, 4); const d = q.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
  cv.width = w; cv.height = h; const g = cv.getContext('2d'), P = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); }, r = rng(41), cap = [];
  for (let x = 0, k = 3; x < w; x++) { if (x % 3 === 0) k = 3 + Math.floor(r() * r() * 9); cap.push(k); }
  for (let y = -2; y < h; y++) for (let x = -1; x < w; x++) if (!on(x, y)) { let near = 0; for (let a = -2; a <= 2 && !near; a++) for (let b = -2; b <= 1; b++) if (Math.abs(a) + Math.abs(b) < 4 && on(x - a, y - b)) { near = 1; break; } if (near) P(x, y, '#2a1218'); }
  for (let x = 0; x < w; x++) { let run = 0; for (let y = 0; y < h; y++) { if (!on(x, y)) { run = 0; continue; } run++; const ice = run <= cap[x] && y < size * .8, edge = !on(x, y + 1), dot = !ice && (x * 7 + y * 13) % 41 === 0; P(x, y, ice ? (run === cap[x] ? '#e6cfc4' : '#fff6e6') : edge ? '#8a4a22' : !on(x + 1, y) ? '#a45f2c' : dot ? '#8a4a22' : '#c47a3a'); } }
  for (let i = 0; i < w / 9; i++) { const x = Math.floor(r() * w), y = 4 + Math.floor(r() * 9); if (on(x, y) && on(x + 1, y)) { const c = ['#e8274b', '#23b9c9', '#f5cf2e', '#7ecb33'][i % 4]; P(x, y, c); P(x + 1, y, c); } }
}
