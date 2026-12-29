// Sprawdza gotowy plik: uruchamia go w pustym folderze i odpytuje jak przeglądarka i telefon.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const src = path.resolve(process.argv[2]), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pierniki-')), exe = path.join(dir, path.basename(src)); fs.copyFileSync(src, exe); fs.chmodSync(exe, 0o755);
const p = spawn(exe, [], { cwd: dir, env: { ...process.env, NO_OPEN: '1', PORT: '3977', PATH: '' }, stdio: ['ignore', 'inherit', 'inherit'] }), U = 'http://127.0.0.1:3977'; let ok = false;
try {
  for (let i = 0; i < 80; i++) { try { await fetch(U + '/info'); break; } catch { await new Promise(r => setTimeout(r, 250)); } }
  for (const u of ['/', '/p', '/js/host.js', '/js/pad.js', '/css/host.css', '/vendor/qrcode.js', '/icon.svg']) { const r = await fetch(U + u), n = (await r.arrayBuffer()).byteLength; if (r.status !== 200 || n < 200) throw new Error(u + ' ' + r.status + ' ' + n); }
  for (const u of ['/nie-ma', '/../server.js', '/constructor']) if ((await fetch(U + u)).status !== 404) throw new Error('powinno być 404: ' + u);
  const open = q => new Promise((y, n) => { const w = new WebSocket(`ws://127.0.0.1:3977/ws?${q}`); w.m = []; w.onmessage = e => w.m.push(JSON.parse(e.data)); w.onopen = () => y(w); w.onerror = () => n(new Error('ws')); });
  const h = await open('role=host'), t = await open('role=pad&token=test-12345'); t.send(JSON.stringify({ t: 'profile', profile: { name: 'Ola', weapon: 'rozen' } }));
  for (let i = 0; i < 40 && !h.m.some(m => m.t === 'join'); i++) await new Promise(r => setTimeout(r, 50)); if (!h.m.some(m => m.t === 'join' && m.profile.name === 'Ola')) throw new Error('telefon nie dotarł do ekranu');
  ok = true; console.log('Plik działa samodzielnie');
} catch (e) { console.error('BŁĄD', e); } finally { p.kill(); setTimeout(() => process.exit(ok ? 0 : 1), 300); }
