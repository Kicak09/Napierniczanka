// Serwer Napierniczanki: pliki gry + przekaźnik telefon <-> telewizor.
// Cała rozgrywka liczy się w przeglądarce na ekranie głównym; serwer tylko przekazuje wiadomości.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import os from 'node:os';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ws from './ws.cjs';
const { WebSocketServer } = ws;

// Pliki gry: z folderu public albo, w wersji .exe, z pamięci (patrz server/exe.js).
const ROOT = path.resolve(import.meta.url ? path.dirname(fileURLToPath(import.meta.url)) : '.', '../public');
let pack = null;
export const usePack = files => { pack = files; };
const read = (url, done) => {
  if (pack) return done(Object.hasOwn(pack, url) ? null : new Error('brak pliku'), pack[url]);
  const file = path.join(ROOT, url);
  file.startsWith(ROOT + path.sep) ? fs.readFile(file, done) : done(new Error('poza folderem'));
};
export const MAX_PLAYERS = 16;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.internal || (a.family !== 'IPv4' && a.family !== 4)) continue;
      let score = 0;
      if (a.address.startsWith('192.168.')) score += 30;
      else if (a.address.startsWith('10.')) score += 20;
      else if (/^172\.(1[6-9]|2\d|3[01])\./.test(a.address)) score += 10;
      if (/wi-?fi|wlan|wlp|^en\d|^eth|ethernet/i.test(name)) score += 15;
      if (/virtual|vethernet|vmware|vbox|docker|wsl|^br-|hyper-v|tailscale|zerotier|vpn|^tun|^utun/i.test(name)) score -= 50;
      if (a.address.startsWith('192.168.56.') || a.address.startsWith('169.254.')) score -= 40;
      out.push({ name, address: a.address, score });
    }
  }
  return out.sort((a, b) => b.score - a.score).map(({ name, address }) => ({ name, address }));
}

// Spakowany plik i jego odcisk: telefon pobiera grę raz, a po odświeżeniu tylko pyta, czy coś się zmieniło.
const packed = new Map();
function prepare(url, data) {
  const old = packed.get(url); if (old && old.data.equals(data)) return old;
  const zip = /\.(html|js|css|svg|webmanifest)$/.test(url) ? zlib.gzipSync(data) : null, f = { data, zip, tag: '"' + crypto.createHash('sha1').update(data).digest('hex').slice(0, 16) + '"' };
  packed.set(url, f); return f;
}
const photoTag = p => p ? p.length + p.slice(-24) : '';

function cleanProfile(p) {
  const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').slice(0, n);
  const photo = typeof p.photo === 'string' && p.photo.length < 150000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo) ? p.photo : null;
  return { name: s(p.name, 12).trim() || 'Gracz', color: Math.max(0, Math.min(15, p.color | 0)), hat: s(p.hat, 20), icing: s(p.icing, 20), face: s(p.face, 20), weapon: s(p.weapon, 20), gear: s(p.gear, 20), cry: s(p.cry, 28), photo };
}

export function createServer() {
  const server = http.createServer((req, res) => {
    let url;
    try { url = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
    const query = req.url.split('?')[1] || '';
    if (url === '/info') {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      return res.end(JSON.stringify({ addresses: lanAddresses(), port: server.address().port, max: MAX_PLAYERS }));
    }
    const mobile = /iPhone|iPod|Android.+Mobile|Mobile.+Firefox/i.test(req.headers['user-agent'] || '');
    if (url === '/') url = mobile && !/\btv\b/.test(query) ? '/pad.html' : '/index.html';
    if (url === '/p' || url === '/pad') url = '/pad.html';
    if (url === '/tv') url = '/index.html';
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(404); return res.end(); }
    read(url, (err, data) => {
      if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Nie ma takiej strony'); }
      const f = prepare(url, data), zip = f.zip && /\bgzip\b/.test(req.headers['accept-encoding'] || ''), head = { 'content-type': MIME[path.extname(url)] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', etag: f.tag, vary: 'accept-encoding' };
      if (req.headers['if-none-match'] === f.tag) { res.writeHead(304, head); return res.end(); }
      if (zip) head['content-encoding'] = 'gzip';
      res.writeHead(200, head);
      res.end(req.method === 'HEAD' ? undefined : zip ? f.zip : data);
    });
  });

  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 220 * 1024, perMessageDeflate: false });
  let host = null;
  const slots = new Map(); // pid -> {token, ws, profile, seen}
  const send = (ws, m) => { if (ws && ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };

  // Do telefonu ze słabym zasięgiem nie pchamy zaległości: stan gry czeka i idzie tylko najświeższy.
  const jam = ws => !ws || ws.bufferedAmount > 1200;
  function toPad(s, m) {
    if (m && m.t === 'st') { if (jam(s.ws)) { s.st = m; return; } s.st = null; }
    else if (m && m.t === 'v' && jam(s.ws)) return;
    send(s.ws, m);
  }
  function toAll(j, lobby) { for (const s of slots.values()) { if (!s.ws) continue; if (lobby) { if (s.ws.lob === j) continue; if (jam(s.ws)) { s.lob = j; continue; } s.lob = null; s.ws.lob = j; } send(s.ws, j); } }
  const flush = setInterval(() => { for (const s of slots.values()) { if (jam(s.ws)) continue; if (s.lob) { const j = s.lob; s.lob = null; s.ws.lob = j; send(s.ws, j); } if (s.st) { const m = s.st; s.st = null; send(s.ws, m); } } }, 200);

  function takeHost(ws) {
    if (host && host !== ws) { send(host, { t: 'replaced' }); host.close(); }
    host = ws;
    send(ws, { t: 'host', pads: [...slots].filter(([, s]) => s.profile).map(([pid, s]) => ({ pid, profile: s.profile, on: !!s.ws })) });
    for (const s of slots.values()) send(s.ws, { t: 'tv', on: true });
  }

  function allocate(token) {
    for (const [pid, s] of slots) if (s.token === token) return pid;
    for (let i = 1; i <= MAX_PLAYERS; i++) if (!slots.has(i)) return i;
    const off = [...slots].filter(([, s]) => !s.ws).sort((a, b) => a[1].seen - b[1].seen)[0];
    if (!off) return 0;
    slots.delete(off[0]);
    send(host, { t: 'gone', pid: off[0] });
    return off[0];
  }

  wss.on('connection', (ws, req) => {
    const q = new URL(req.url, 'http://x').searchParams;
    ws.misses = 0;
    ws.on('pong', () => { ws.misses = 0; });
    ws.on('message', () => { ws.misses = 0; });
    ws.on('error', () => {});
    if (req.socket.setNoDelay) req.socket.setNoDelay(true);

    if (q.get('role') === 'host') {
      if (host && host.readyState === 1 && !q.get('take')) { send(ws, { t: 'busy' }); return ws.close(); }
      takeHost(ws);
      ws.on('message', (data, bin) => {
        if (bin || ws !== host) return;
        let m; try { m = JSON.parse(data); } catch { return; }
        if (m.t === 'to') { const s = slots.get(m.pid); if (s) toPad(s, m.m); }
        else if (m.t === 'all') toAll(JSON.stringify(m.m), m.m && m.m.t === 'lobby');
        else if (m.t === 'kick') { const s = slots.get(m.pid); if (s) { slots.delete(m.pid); send(s.ws, { t: 'kicked' }); if (s.ws) s.ws.close(); send(host, { t: 'gone', pid: m.pid }); } }
      });
      ws.on('close', () => { if (host === ws) { host = null; for (const s of slots.values()) send(s.ws, { t: 'tv', on: false }); } });
      return;
    }

    const token = String(q.get('token') || '').slice(0, 40);
    if (token.length < 6) return ws.close();
    const pid = allocate(token);
    if (!pid) { send(ws, { t: 'full' }); return ws.close(); }
    let slot = slots.get(pid);
    if (!slot) slots.set(pid, slot = { token, profile: null });
    if (slot.ws) { const old = slot.ws; slot.ws = null; send(old, { t: 'elsewhere' }); old.close(); }
    slot.ws = ws; slot.seen = Date.now();
    slot.st = slot.lob = null;
    send(ws, { t: 'hi', pid, tv: !!host, ph: photoTag(slot.profile && slot.profile.photo) });
    if (slot.profile) send(host, { t: 'join', pid, profile: slot.profile, re: true }); // re: nowe połączenie, ekran ma odesłać stan gry
    ws.on('message', (data, bin) => {
      if (slot.ws !== ws) return;
      slot.seen = Date.now();
      if (bin) {
        if (data.length > 16 || !host || host.readyState !== 1) return;
        return host.send(Buffer.concat([Buffer.from([pid]), data]), { binary: true });
      }
      let m; try { m = JSON.parse(data); } catch { return; }
      if (!m || typeof m !== 'object') return;
      if (m.t === 'profile') { const old = slot.profile; slot.profile = cleanProfile(m.profile || {}); if (m.keep && old) slot.profile.photo = old.photo; return send(host, { t: 'join', pid, profile: slot.profile }); }
      if (m.t === 'echo') return send(ws, m);
      if (m.t === 'leave') { slots.delete(pid); send(host, { t: 'gone', pid }); return ws.close(); }
      if (m.t === 'cmd') send(host, { t: 'cmd', pid, c: String(m.c || '').slice(0, 30), v: m.v });
    });
    ws.on('close', () => { if (slot.ws === ws) { slot.ws = null; slot.seen = Date.now(); send(host, { t: 'off', pid }); } });
  });

  const beat = setInterval(() => {
    for (const ws of wss.clients) { if (ws.misses >= 9) { ws.terminate(); continue; } ws.misses++; ws.ping(); }
  }, 4000); // Wi-Fi w telefonach potrafi zamilknąć na kilka sekund: zrywamy dopiero po ok. 36 s ciszy
  server.on('close', () => { clearInterval(beat); clearInterval(flush); });
  server.shutdown = () => { for (const c of wss.clients) c.terminate(); server.close(); };
  wss.on('error', () => {});
  return server;
}

export function main(fail = () => process.exit(1)) {
  try { os.setPriority(os.constants.priority.PRIORITY_ABOVE_NORMAL); } catch { } // telefony mają pierwszeństwo przed rysowaniem gry
  let port = Number(process.env.PORT) || 3000, tries = 0;
  const server = createServer();
  server.on('error', e => {
    if (e.code === 'EADDRINUSE' && tries++ < 15) return server.listen(++port, '0.0.0.0');
    console.error('Nie udało się uruchomić serwera:', e.message); fail();
  });
  server.on('listening', () => {
    const ips = lanAddresses();
    console.log('\n  NAPIERNICZANKA działa\n');
    console.log(`  Ekran (TV / laptop):  http://localhost:${port}`);
    for (const a of ips.slice(0, 3)) console.log(`  Telefony:             http://${a.address}:${port}/p   (${a.name})`);
    if (!ips.length) console.log('  Brak sieci lokalnej: połącz komputer z tym samym Wi-Fi co telefony.');
    console.log('\n  Zostaw to okno otwarte. Aby zakończyć grę, zamknij je.\n');
    if (!process.env.NO_OPEN) {
      const url = `http://localhost:${port}`;
      const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
      exec(cmd, () => {});
    }
  });
  server.listen(port, '0.0.0.0');
}
if (import.meta.url && process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
