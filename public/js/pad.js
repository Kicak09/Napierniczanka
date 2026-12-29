// Telefon: zbrojownia i sklep, wygląd, panel kapitana, trybuna i kontroler.
import { WEAPONS, WEAPON_IDS, GEAR, GEAR_IDS } from './data/weapons.js';
import { COLORS, TEAMS, HATS, ICINGS, FACES, has } from './data/cosmetics.js';
import { MODES, MODE_IDS, PLANS, SPICES, SPICE_IDS, PERKS } from './data/modes.js';
import { MAPS, MAP_IDS } from './data/maps.js';
import { photoPixels, idle, sprite, OX, OY, BW, BH } from './gfx/fighterArt.js';
import { drawWeapon } from './gfx/weaponArt.js';
import { Buf, INK, col, tones } from './gfx/pixel.js';
import { Wallet, trials, priceOf } from './pad/wallet.js';
import { Link } from './pad/link.js';
import { Ctl } from './pad/ctl.js';

const $ = id => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, pick = a => a[Math.floor(Math.random() * a.length)];
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } }, json = k => { try { return JSON.parse(mem.get(k) || '{}') || {}; } catch { return {}; } };
const rid = () => Array.from({ length: 18 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
const token = (location.hash.match(/t=([\w-]{6,40})/) || [])[1] || mem.get('pierniki-t') || rid(); if (!location.hash.includes('t=')) { mem.set('pierniki-t', token); if (mem.get('pierniki-t') !== token) try { history.replaceState(null, '', '#t=' + token); } catch { } }
const free = l => l.filter(q => !q.price), me = { name: '', color: Math.floor(Math.random() * 16), hat: pick(free(HATS)).id, icing: pick(free(ICINGS)).id, face: pick(free(FACES)).id, weapon: 'rozen', gear: 'brak', cry: '', photo: null, ...json('pierniki-ja') };
if (!WEAPONS[me.weapon]) me.weapon = 'rozen'; if (!GEAR[me.gear]) me.gear = 'brak'; if (!has(HATS, me.hat)) me.hat = 'brak'; if (!has(ICINGS, me.icing)) me.icing = 'klasyk'; if (!has(FACES, me.face)) me.face = 'usmiech'; if (!COLORS[me.color]) me.color = 0;
const cfg = { size: 1, pos: {}, float: true, flip: false, vib: true, ...json('pierniki-cfg') }, wal = new Wallet(mem), saveCfg = () => mem.set('pierniki-cfg', JSON.stringify(cfg));
let pid = 0, L = null, tab = 'bron', ready = false, st = {}, teamCol = null, look = null, want = null, lesson = '', px = null, tip = null, tipped = null, cr = { p: 0, v: 0 }, voted = null, got = [], place = null, sheetK = '', perkPick = null, standOff = false, T0 = performance.now();
const vib = p => { if (cfg.vib && navigator.vibrate) try { navigator.vibrate(p); } catch { } }, playing = () => ctl.playing;
let toT; function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toT); toT = setTimeout(() => $('toast').classList.remove('on'), 2600); }

// ——— Rozmowa z ekranem ———
const link = new Link(token, { conn: s => { $('conn').hidden = !s; $('conn').textContent = s || ''; }, net: ms => { const n = $('net'); n.className = ms == null ? 'bad' : ms < 70 ? 'ok' : ms < 180 ? 'mid2' : 'bad'; if (ms != null) n.textContent = Math.round(ms) + ' ms'; }, msg: onMsg });
const cmd = (c, v) => link.send({ t: 'cmd', c, v }), ctl = new Ctl(cfg, link, { vib, save: saveCfg, guard: n => ring(n) });
$('conn').onclick = () => link.resume(); const isCap = () => !!L && L.cap === pid, inGame = () => !!L && (L.phase === 'intro' || L.phase === 'game'), inLobby = () => !L || L.phase === 'lobby' || L.phase === 'title';
// Do gry idzie tylko to, co naprawdę masz. Gdy gospodarz zamknie zbrojownię, wracasz do Rożna.
const eff = () => { const o = L && L.open, q = { ...me }; if (!wal.can('weapon', q.weapon, o)) q.weapon = 'rozen'; if (!wal.can('gear', q.gear, o)) q.gear = 'brak'; if (!wal.has('hat', q.hat)) q.hat = 'brak'; if (!wal.has('icing', q.icing)) q.icing = 'klasyk'; if (!wal.has('face', q.face)) q.face = 'usmiech'; return q; };
let photoAt = null, sent = ''; const ptag = p => p ? p.length + p.slice(-24) : '';
function sendProfile(again) { if (!link.ok || photoAt === null) return; const keep = ptag(me.photo) === photoAt, q = { ...eff(), name: me.name.trim() || 'Gracz ' + pid }; delete q.px; if (keep) delete q.photo; const j = JSON.stringify(q); if (!again && keep && j === sent) return; sent = j; photoAt = ptag(me.photo); link.send({ t: 'profile', profile: q, keep }); }
let pT; function profile(now) { mem.set('pierniki-ja', JSON.stringify(me)); clearTimeout(pT); pT = setTimeout(sendProfile, now ? 0 : 300); theme(); }
function onMsg(m) {
  switch (m.t) {
    case 'hi': pid = m.pid; photoAt = m.ph || ''; sendProfile(true); if (ready) cmd('ready', true); break;
    case 'lobby': onLobby(m); break;
    case 'you': teamCol = m.team != null ? TEAMS[m.team].color : null; st = {}; over(''); lesson = ''; standOff = false; closeSheet(); stand(false); ctl.play(true); turn(); theme(); buttons(); note(m.team != null ? 'Drużyna: ' + TEAMS[m.team].name : MODES[m.mode].name); break;
    case 'st': state(m); break;
    case 'v': if (m.won) { note(m.s > 1 ? `Trafiony! Seria ${m.s}` : 'Trafiony!'); vib([25, 25, 50]); } else if (m.par) { note('Parada! Teraz oddaj'); vib([12, 20, 40]); } else if (m.ko) { over(m.h); vib([110, 40, 160]); flash(); } break;
    case 'it': note(m.n); vib(m.hot ? [40, 40, 40] : 25); break; case 'nope': vib(8); break; case 'les': lesson = `${Math.min(m.i + 1, m.n)}/${m.n} ${m.s}`; $('note').textContent = lesson; vib(20); break;
    case 'place': place = m; if (L && L.phase === 'results') resultSheet(true); break;
    case 'pay': if (wal.pay(m.n, m.u)) { got.push(m); toast(`+${m.n} okruszków: ${m.why}`); cash(); if (sheetK === 'res') resultSheet(true); } break;
    case 'color': me.color = m.c; mem.set('pierniki-ja', JSON.stringify(me)); theme(); if (tab === 'wyglad') page(); break;
    case 'tip': if (!tip || JSON.stringify(tip.sides) !== JSON.stringify(m.sides)) tipped = null; tip = m; if (inGame() && !playing()) stand(true); drawStand(); break; case 'tipped': tipped = m.id; vib(15); drawStand(); break;
    case 'cr': if (m.v && !cr.v) { voted = null; vib([30, 30, 30]); } { const was = cr.v > 0; cr = m; if (was !== cr.v > 0) drawStand(); else meter(); } break;
    case 'trip': vib(m.won ? [60, 40, 160] : 60); break; case 'kicked': case 'elsewhere': ctl.play(false); stand(false); closeSheet(); break;
  }
}
function onLobby(m) {
  const old = L; L = m; const my = m.players.find(p => p.pid === pid), fresh = !old || old.phase !== m.phase; if (fresh && (m.phase === 'intro')) { got = []; place = null; perkPick = null; standOff = false; cr = { p: 0, v: 0 }; if (!m.players.some(p => p.pid === pid && p.play)) { tip = null; tipped = null; } }
  if (inLobby()) { if (my) ready = my.ready; teamCol = null; lesson = ''; ctl.play(false); stand(false); if (sheetK !== 'full') closeSheet(); }
  else if (m.phase === 'results') { ctl.play(false); stand(false); if (fresh) resultSheet(true); } else if (m.phase === 'trip') { ctl.play(false); stand(false); if (fresh || JSON.stringify(old.plan) !== JSON.stringify(m.plan)) tripSheet(true); }
  else { if (sheetK === 'res' || sheetK === 'trip') closeSheet(); if (my && !my.play) { ctl.play(false); if (m.phase === 'game' && !standOff) stand(true); } }
  if (fresh) { theme(); turn(); } pauseSheet(); if (!old || old.open !== m.open) sendProfile(); header(); if (tab === 'gra' && !document.activeElement.matches('select') || old && old.open !== m.open) page();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) ctl.release(); else link.wake(); });

// ——— Ekran nie gaśnie, a gest „wstecz” nie wyrzuca z gry ———
let awake = null; try { awake = new NoSleep(); } catch { }
function keepAwake() { if (awake && (!awake.isEnabled || awake.noSleepVideo && awake.noSleepVideo.paused)) try { const q = awake.enable(); if (q && q.catch) q.catch(() => { }); } catch { } }
let guarded = false, fsTry = false; function gesture(e) { keepAwake(); if (!guarded) { guarded = true; try { history.pushState({ g: 1 }, ''); } catch { } } const q = e && e.target; if (playing() || !fsTry && !(q && q.matches && q.matches('input,select'))) { fsTry = true; goFull(); } }
for (const t of ['touchend', 'click']) document.addEventListener(t, gesture, true); addEventListener('popstate', () => { try { history.pushState({ g: 1 }, ''); } catch { } });
const docEl = document.documentElement, fsReq = docEl.requestFullscreen || docEl.webkitRequestFullscreen, PHONE = 'ontouchstart' in window, isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement) || navigator.standalone || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches;
function goFull(force) { if (!fsReq || !force && !PHONE) return; if (isFull()) return turn(); try { const r = fsReq.call(docEl, { navigationUI: 'hide' }); if (r && r.then) r.then(turn).catch(() => { }); } catch { } }
function turn() { const o = screen.orientation; if (!o || !o.lock) return; try { if (playing()) { const q = o.lock('landscape'); if (q && q.catch) q.catch(() => { }); } else o.unlock(); } catch { } }
function fullBtn() { const b = $('full'); b.hidden = !PHONE || !!isFull(); b.textContent = fsReq ? 'Pełny ekran' : 'Ukryj paski'; }
$('full').onclick = () => { if (fsReq) return goFull(true); const s = sheet('full', 'Pełny ekran na iPhonie'); for (const t of ['1. Otwórz tę stronę w Safari.', '2. Dotknij przycisku Udostępnij (kwadrat ze strzałką w górę).', '3. Wybierz „Do ekranu początkowego” i „Dodaj”.', '4. Uruchom grę z nowej ikony. Pasków już nie będzie.']) s.append(el('p', '', t)); s.append(btn('Rozumiem', closeSheet, 'big')); };
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { fullBtn(); turn(); ctl.layout(); });

// ——— Obrazki ———
const btn = (s, f, c) => { const b = el('button', c, s); b.onclick = f; return b; };
if (me.photo) loadPhoto(); function loadPhoto() { px = null; if (!me.photo) return; const i = new Image(); i.onload = () => { px = photoPixels(i); mug(); if (tab === 'wyglad' && !crop) page(); }; i.src = me.photo; }
const looks = (over = {}) => ({ ...eff(), photo: null, px, ...over });
function wIcon(cv, id, dim) { const b = new Buf(56, 38); b.next(); const long = id === 'lopata', k = long ? .8 : .6; drawWeapon(b, id, long ? 10 : 15, long ? 28 : 27, -k * .8); b.outline(INK); b.flush(); cv.width = 56; cv.height = 38; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(b.cv, 0, 0); if (dim) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = dim; g.fillRect(0, 0, 56, 38); } }
function headIcon(cv, over) { cv.width = 58; cv.height = 38; const { cv: src } = sprite(looks(over), idle({ w: null }), 0), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, OX - 27, OY - 53, 58, 38, 0, 0, 58, 38); }
function bodyIcon(cv, over) { cv.width = 88; cv.height = 58; const { cv: src } = sprite(looks(over), idle({ w: null }), 0), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, OX - 42, OY - 53, 88, 58, 0, 0, 88, 58); }
const fig = (c, l, f, t, x, y) => { const { cv } = sprite(l, idle(f), t), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(cv, x - OX, y - OY, BW, BH); };
// Podgląd broni: na zmianę cios na losową wysokość i moc, dokładnie tymi klatkami, które widać w grze.
let demo = { t: 0, band: 1, k: 0, last: 0 }; function demoPose(id, dt) { const w = WEAPONS[id]; demo.t += dt * 60; const len = demo.k % 3 === 2 ? 48 : w.s + w.a + w.r, T = demo.t - 26; if (T > len) { demo.t = 0; demo.k++; demo.band = [1, 0, 2][demo.k % 3]; } if (T < 0) return { w: id }; if (demo.k % 3 === 2) return { w: id, act: 'spec', sw: id, t: T, guard: 1, gEff: 1, jab: [0, 1, 2][Math.max(0, Math.floor((T - 5) / 6)) % 3], ground: true }; return { w: id, act: 'att', t: T, guard: demo.band, A: { band: demo.band, s: w.s, a: w.a, r: w.r, heavy: w.heavy } }; }
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden || playing() || !$('menu') || now - demo.last < 40) return; const dt = Math.min(.1, (now - demo.last) / 1000); demo.last = now; if (!$('sheet').hidden || !$('stand').hidden) return; const over = want ? { [want.kind]: want.id } : {};
  const big = $('demo'), id = want && want.kind === 'weapon' ? want.id : eff().weapon, pose = big && tab === 'bron' ? demoPose(id, dt) : { w: id }; fig($('prev'), looks(over), { w: id, ...(ready ? { act: 'win' } : {}) }, now / 1000, 26, 63); if (big) fig(big, looks(over), pose, now / 1000, 40, 72);
}
const C1 = { a: '#e8274b', s: '#8a4fd8', j: '#3f8ad0', d: '#2f9a6a', u: '#d8862a' }, ICON = { j: ['....#....', '...###...', '..#####..', '.#######.', '...###...', '...###...', '...###...'], d: ['.#######.', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '....#....'], fist: ['.######..', '#########', '#########', '#########', '.#######.', '..#####..'] };
// Przycisk to ciastko z lukrem w swoim kolorze. MOC pokazuje, ile zostało do odnowienia.
function disc(n, r, c, fill = 1) { const b = new Buf(n, n), m = n / 2, R = r - 1.6; b.next(); b.disc(m - .5, m + .4, r, tones('#c47a3a')); b.next(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - m + .5, y - m + 1.4); if (d < R + ((x * 7 + (y > m ? 3 : 0)) % 5) * .3) b.on(x, y, y / n > 1 - fill * .95 ? (d > R - 2.4 && y > m ? c[0] : d < R - 1.6 && d > R - 3 && y < m * .55 ? c[2] : c[1]) : col('#7a5c4c')); } b.outline(INK); return b; }
function cookie(k, fill = 1, w) {
  const cv = $('b-' + k).querySelector('canvas'), b = disc(44, 20, tones(C1[k]), fill), ic = ICON[k] || (w ? null : ICON.fist); b.flush(); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 44, 44); g.drawImage(b.cv, 0, 0);
  if (ic) { g.fillStyle = '#fff6e6'; ic.forEach((r, y) => [...r].forEach((q, x) => q === '#' && g.fillRect(x * 2 + 13, y * 2 + 11, 2, 2))); return; }
  const t = new Buf(44, 44), long = { lopata: 9, widelec: 11 }[w] || 14; t.next(); drawWeapon(t, w, long, 27 + (14 - long) * .4, -.62, k === 'u' && w === 'wykalaczki' ? { pick: true } : {}); t.outline(INK); t.flush(); g.drawImage(t.cv, k === 'u' ? 2 : 0, -1); if (k === 'u') { g.fillStyle = '#fff6e6'; for (const [x, y, n] of [[7, 14, 7], [5, 19, 8], [7, 24, 5]]) g.fillRect(x, y, n, 1); }
}
// Gałka: trzy pasy to trzy wysokości gardy. Świeci ten, w którym trzymasz broń.
function ring(n) { const cv = $('ring'), g = cv.getContext('2d'), c = teamCol || COLORS[me.color][0]; g.clearRect(0, 0, 48, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5), z = Math.floor(y / 16); if (d > 23.6) continue; g.fillStyle = d > 21.6 ? '#fff6e6' : d > 20.4 ? '#2a1218' : (y === 16 || y === 32) ? '#2a1218' : z === n ? c : '#5a3240'; g.fillRect(x, y, 1, 1); } }
{ const b = disc(24, 10.6, tones('#fff1dc')); b.flush(); $('knob').getContext('2d').drawImage(b.cv, 0, 0); }
function buttons() { const w = st.w ?? eff().weapon, W = WEAPONS[w], key = [w, st.c, ctl.playing].join(); if (key === buttons.k) return; buttons.k = key; cookie('a', 1, w); cookie('u', w ? 1 : 0, w); cookie('j'); cookie('d'); cookie('s', 1 - (st.c || 0) / 6, w); $('wn').textContent = W ? `${W.name}. MOC: ${W.spec}` : 'Gołe ręce. Podnieś broń z ziemi'; }
function mug() { const c = $('mug'), g = c.getContext('2d'), { cv } = sprite(looks(teamCol ? { team: teamCol } : {}), idle({ w: null }), 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 44, 34); g.drawImage(cv, OX - 20, OY - 50, 44, 34, 0, 0, 44, 34); }
function theme() { docEl.style.setProperty('--c', teamCol || COLORS[me.color][0]); mug(); buttons(); ring(ctl.g ?? 1); cash(); }

// ——— Kontroler: komunikaty ———
let nT; function note(s) { $('note').textContent = s; clearTimeout(nT); nT = setTimeout(() => { $('note').textContent = lesson; }, 2400); } function over(s) { $('over').textContent = s || ''; }
function flash() { const h = $('hit'); if (h.animate) h.animate([{ opacity: .8 }, { opacity: 0 }], { duration: 420 }); }
function state(m) { const was = st.x; st = m; $('score').textContent = m.l != null ? '♥'.repeat(Math.min(5, m.l)) || '0' : m.s ?? ''; if (m.p != null) $('wn').textContent = `Wykałaczki: ${m.p}`; buttons.k = m.p != null ? '' : buttons.k; if (m.x !== was) { if (!m.x) { over(''); if (was != null) vib(30); } if (m.x === 3) over('Czekasz na swoją kolej'); const off = m.x >= 2; if (off && !standOff && !lesson) stand(true); else if (!off) stand(false); } if (m.p != null) { cookie('a', 1, m.w); cookie('s', 1 - m.c / 6, m.w); } else buttons(); }

// ——— Menu ———
const cash = () => { const c = $('cash'); c.textContent = `${wal.c} okruszków`; if (L && L.open) c.append(el('small', '', '  zbrojownia otwarta')); };
function header() {
  const b = $('ready'), P = L ? L.phase : 'lobby'; b.classList.toggle('ok', inLobby() && ready); b.textContent = inLobby() ? ready ? 'Gotowy ✓' : 'Gotowy!' : P === 'results' ? 'Wyniki' : P === 'trip' ? 'Wyprawa' : 'Trybuna';
  $('tabs').querySelectorAll('button').forEach(q => { const on = q.dataset.t === tab; q.classList.toggle('on', on); q.setAttribute('role', 'tab'); q.setAttribute('aria-selected', on); if (q.dataset.t === 'gra') q.textContent = isCap() ? 'Gra ★' : 'Gra'; }); cash();
}
$('ready').onclick = () => { if (inLobby()) { ready = !ready; vib(20); cmd('ready', ready); header(); if (ready) goFull(); } else if (L.phase === 'results') resultSheet(true); else if (L.phase === 'trip') tripSheet(true); else { standOff = false; stand(true); } };
$('tabs').onclick = e => { const t = e.target.dataset.t; if (t) { tab = t; crop = null; want = null; $('page').scrollTop = 0; header(); page(); } }; $('lay').onclick = () => { goFull(); ctl.edit(() => page()); };
$('name').value = me.name; $('name').oninput = () => { me.name = $('name').value; profile(); }; $('name').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
let q0 = []; const lazy = f => { q0.push(f); if (q0.length === 1) requestAnimationFrame(pump); }; function pump() { const t = performance.now(); while (q0.length && performance.now() - t < 9) q0.shift()(); if (q0.length) requestAnimationFrame(pump); }
const label = (kind, id) => { const o = L && L.open; return wal.has(kind, id) ? '' : (kind === 'weapon' || kind === 'gear') && o ? 'dziś otwarta' : kind === 'weapon' && trials().includes(id) ? 'dziś na próbę' : priceOf(kind, id) + ' okr.'; };
function choose(kind, id) { vib(10); if (wal.can(kind, id, L && L.open)) { me[kind] = id; want = null; profile(); } else want = { kind, id }; if (kind === 'weapon') demo = { t: 10, band: 1, k: 0, last: 0 }; page(); }
function buy() { if (!want) return; const { kind, id } = want; if (wal.buy(kind, id)) { vib([20, 30, 60]); toast('Kupione!'); me[kind] = id; want = null; profile(); page(); } else { vib(8); toast(`Brakuje ${priceOf(kind, id) - wal.c} okruszków. Zarobisz je w meczach.`); } }
function tiles(p, kind, list, draw) { const g = el('div', 'grid'), cur = eff()[kind]; for (const [id, name] of list) { const lock = !wal.can(kind, id, L && L.open), l = label(kind, id), b = el('button', 'tile' + (id === cur ? ' use' : '') + (lock ? ' lock' : '') + (want && want.kind === kind && want.id === id ? ' sel' : '')), c = el('canvas'); b.append(c, el('span', '', name)); if (l || id === cur) b.append(el('em', lock ? '' : 'free', id === cur ? 'masz na sobie' : l)); if (kind === 'weapon' && id === cur) b.lastChild.textContent = 'w ręku'; b.setAttribute('aria-pressed', id === cur); b.onclick = () => choose(kind, id); g.append(b); lazy(() => draw(c, id)); } p.append(g); }
const buyBtn = (kind, id) => { const n = priceOf(kind, id), b = btn(wal.c >= n ? `Kup za ${n} okruszków` : `Kosztuje ${n}, masz ${wal.c}`, buy, 'big'); return b; };
function page() {
  const p = $('page'), y = p.scrollTop; p.textContent = ''; q0 = []; const h = s => p.append(el('h3', '', s)), P = (s, c) => p.append(el('p', c, s));
  if (tab === 'bron') {
    const id = want && want.kind === 'weapon' ? want.id : eff().weapon, w = WEAPONS[id], d = el('div', 'info'), c = el('canvas'), r = el('div'); c.id = 'demo'; c.width = 105; c.height = 77; r.append(el('h3', '', w.name)); for (const [n, v] of [['Zasięg', w.reach / 50], ['Tempo', 11 / (w.s + w.r * .5)], ['Rzut', w.thr[1] / 260]]) { const s = el('div', 'stat', n), i = el('i'); i.style.setProperty('--w', Math.round(Math.min(1, v) * 100) + '%'); s.append(i); r.append(s); }
    const t = el('div', 'txt'), line = (a, b) => { const q = el('p'); q.append(el('b', '', a + ' '), b); t.append(q); }; t.append(el('p', '', w.desc)); line('Moc: ' + w.spec + '.', w.sd); line('Słabość:', w.weak); d.append(c, r, t); if (want && want.kind === 'weapon') d.append(buyBtn('weapon', id)); p.append(d);
    tiles(p, 'weapon', WEAPON_IDS.map(k => [k, WEAPONS[k].name]), (cv, k) => wIcon(cv, k)); h('Droższa nie znaczy lepsza'); P('Każda broń jest inna i ma słabość. Codziennie dwie płatne są na próbę za darmo. Okruszki dostajesz za każdy mecz, także przegrany.');
  } else if (tab === 'stroj') {
    const id = want && want.kind === 'gear' ? want.id : eff().gear, g = GEAR[id], d = el('div', 'info'), c = el('canvas'), r = el('div'); c.id = 'demo'; c.width = 105; c.height = 77; r.append(el('h3', '', g.name)); const a = el('p'), b = el('p'); a.append(el('b', '', 'Plus: '), g.plus); b.append(el('b', '', 'Minus: '), g.minus); r.append(a, b); d.append(c, r); if (want && want.kind === 'gear') d.append(buyBtn('gear', id)); p.append(d);
    tiles(p, 'gear', GEAR_IDS.map(k => [k, GEAR[k].name]), (cv, k) => bodyIcon(cv, { gear: k })); h('Coś za coś'); P('Żaden strój nie zatrzyma ciosu z ręki. Każdy coś daje i coś zabiera.');
  } else if (tab === 'wyglad') {
    if (crop) return photoPage(p); if (want) { const l = { hat: HATS, icing: ICINGS, face: FACES }[want.kind], b = el('div', 'buy'); b.append(el('span', '', l.find(q => q.id === want.id).name), buyBtn(want.kind, want.id)); p.append(b); }
    h('Kolor dżemu'); const c = el('div', 'cols'), used = new Set(L ? L.players.filter(q => q.pid !== pid).map(q => q.color) : []); COLORS.forEach(([q, n], i) => { const b = el('button', (i === me.color ? 'on' : '') + (used.has(i) ? ' no' : '')); b.style.setProperty('--q', q); b.setAttribute('aria-label', n); b.disabled = used.has(i); b.onclick = () => { me.color = i; vib(10); profile(); page(); }; c.append(b); }); p.append(c);
    const L3 = l => l.map(q => [q.id, q.name]); h('Czapka'); tiles(p, 'hat', L3(HATS), (cv, k) => headIcon(cv, { hat: k })); h('Lukier'); tiles(p, 'icing', L3(ICINGS), (cv, k) => bodyIcon(cv, { icing: k, gear: 'brak' })); h('Mina'); tiles(p, 'face', L3(FACES), (cv, k) => headIcon(cv, { face: k, hat: 'brak', px: null }));
    h('Okrzyk zwycięzcy'); const i = el('input', 'fld'); i.type = 'text'; i.maxLength = 28; i.placeholder = 'Na przykład: Kto następny?'; i.setAttribute('aria-label', 'Okrzyk zwycięzcy'); i.value = me.cry; i.oninput = () => { me.cry = i.value; profile(); }; p.append(i); h('Twarz ze zdjęcia'); photoPage(p);
  } else if (tab === 'gra') gamePage(p, h, P); else helpPage(p, h, P);
  p.scrollTop = y;
}
let crop = null;
function photoPage(p) {
  const f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.hidden = true; f.onchange = () => { const q = f.files[0]; if (!q) return; const i = new Image(), u = URL.createObjectURL(q); i.onload = () => { const k = Math.min(1, 1200 / Math.max(i.naturalWidth, i.naturalHeight)), c = el('canvas'); c.width = Math.max(1, i.naturalWidth * k); c.height = Math.max(1, i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); crop = { img: c, x: 0, y: 0, z: 1 }; page(); $('page').scrollTop = 0; }; i.onerror = () => { URL.revokeObjectURL(u); toast('Nie umiem otworzyć tego zdjęcia. Spróbuj JPG lub PNG.'); }; i.src = u; };
  if (!crop) { p.append(el('p', '', 'Twoje zdjęcie zamieni się w kilkanaście pikseli na głowie piernika. Zostaje w Waszej sieci, trafia tylko do ekranu z grą.'), btn(me.photo ? 'Zmień zdjęcie' : 'Zrób lub wybierz zdjęcie', () => f.click(), 'wide'), f); if (me.photo) p.append(btn('Usuń zdjęcie', () => { me.photo = null; px = null; profile(true); page(); }, 'wide')); return; }
  const c = el('canvas'); c.id = 'crop'; c.width = c.height = 360; const g = c.getContext('2d'), paint = (q, n) => { q.fillStyle = '#c98d4b'; q.fillRect(0, 0, n, n); const i = crop.img, b = n / Math.min(i.width, i.height) * crop.z, w = i.width * b, H = i.height * b, mx = (w - n) / 2, my = (H - n) / 2; crop.x = Math.max(-mx / n, Math.min(mx / n, crop.x)); crop.y = Math.max(-my / n, Math.min(my / n, crop.y)); q.drawImage(i, (n - w) / 2 + crop.x * n, (n - H) / 2 + crop.y * n, w, H); };
  paint(g, 360); const pts = new Map(), z = el('input'); let d0 = 0, z0 = 1; c.onpointerdown = e => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = crop.z; } }; c.onpointermove = e => { const o = pts.get(e.pointerId); if (!o) return; if (pts.size === 1) { const w = c.clientWidth; crop.x += (e.clientX - o[0]) / w; crop.y += (e.clientY - o[1]) / w; } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2 && d0) { const [a, b] = [...pts.values()]; z.value = crop.z = Math.max(1, Math.min(5, z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0)); } paint(g, 360); }; c.onpointerup = c.onpointercancel = e => pts.delete(e.pointerId);
  z.type = 'range'; z.min = 1; z.max = 5; z.step = .02; z.value = crop.z; z.setAttribute('aria-label', 'Przybliżenie'); z.oninput = () => { crop.z = +z.value; paint(g, 360); }; p.append(c, el('p', '', 'Przesuń i przybliż, aż twarz wypełni kwadrat.'), z, btn('Użyj zdjęcia', () => { const o = el('canvas'); o.width = o.height = 96; paint(o.getContext('2d'), 96); me.photo = o.toDataURL('image/jpeg', .8); crop = null; loadPhoto(); vib(20); profile(true); page(); }, 'wide big'), btn('Anuluj', () => { crop = null; page(); }, 'wide'));
}
const mmss = v => `${v / 60 | 0}:${String(v % 60).padStart(2, '0')}`, stars = d => '★'.repeat(d) + '☆'.repeat(5 - d);
function gamePage(p, h, P) {
  if (!L) return P('Łączę z ekranem gry.'); const o = L.opt, cap = isCap(), M = MODES[o.mode], one = o.plan === 'mecz', T = o.plan === 'turniej', D = o.plan === 'drabinka', W = o.plan === 'wyprawa', tn = one ? M.force || (M.teams && o.teams > 1 ? o.teams : 0) : 0;
  if (tn) { h('Twoja drużyna'); const t = el('div', 'teams'), my = L.players.find(q => q.pid === pid) || {}; for (let i = 0; i < tn; i++) { const b = btn(TEAMS[i].name, () => { vib(12); cmd('team', my.team === i ? null : i); }, my.team === i ? 'on' : ''); b.style.setProperty('--q', TEAMS[i].color); b.style.background = TEAMS[i].color; t.append(b); } p.append(t); }
  if (!cap) { const c = L.players.find(q => q.pid === L.cap); h('Ustawienia'); P(`Grę ustawia kapitan${c ? ': ' + c.name : ''}. Teraz: ${one ? M.name : PLANS[o.plan].name}.`); P(one ? M.desc : PLANS[o.plan].desc); return; }
  h('Jesteś kapitanem'); if (!inLobby()) return P('Trwa gra. Ustawienia zmienisz w poczekalni.');
  const sel = (n, k, list) => { const d = el('div', 'f'), s = el('select', 'fld'), l = el('label', '', n); s.id = 'o-' + k; l.htmlFor = s.id; for (const [v, t] of list) { const q = el('option', '', t); q.value = JSON.stringify(v); q.selected = o[k] === v; s.append(q); } s.onchange = () => { s.blur(); cmd('opt', { k, v: JSON.parse(s.value) }); }; d.append(l, s); p.append(d); }, num = (a, b, f = v => v, s = 1) => { const r = []; for (let i = a; i <= b; i += s) r.push([i, f(i)]); return r; }, yes = [[true, 'Tak'], [false, 'Nie']];
  sel('Rozgrywka', 'plan', Object.keys(PLANS).map(k => [k, PLANS[k].name])); if (one) { sel('Tryb', 'mode', MODE_IDS.map(m => [m, MODES[m].name])); P(M.desc); p.append(el('div', 'f')); sel('Mapa', 'map', [['losowa', 'Losowa'], ...MAP_IDS.map(a => [a, `${MAPS[a].diff}★ ${MAPS[a].name}`])]); if (MAPS[o.map]) { P(`Trudność ${stars(MAPS[o.map].diff)}. ${MAPS[o.map].desc}`); p.append(el('div', 'f')); } } else { P(PLANS[o.plan].desc); p.append(el('div', 'f')); }
  if (W && L.best) sel('Zacznij od etapu', 'etap', num(0, Math.floor(L.best / 4) * 4, v => v + 1, 4)); if (T) sel('Liczba rund', 'runda', num(3, 12)); if (one && M.line || D) sel('Gramy do', 'rounds', num(1, 5, v => v + (v === 1 ? ' tortu' : ' tortów'))); if (one && M.line) sel('Naraz w drużynie', 'active', num(0, 4, v => v || 'Automat')); if (T || one && M.lives) sel('Życia', 'lives', num(1, 9)); if (T || one && M.time) sel('Czas', 'time', num(60, 600, mmss, 30)); if (one && M.teams) sel('Drużyny', 'teams', [[0, 'Każdy za siebie'], [2, '2 drużyny'], [3, '3 drużyny'], [4, '4 drużyny']]);
  if (!W) { sel('Boty', 'bots', num(0, 10, v => v || 'Brak')); sel('Siła botów', 'botLevel', [[1, 'Okruszki'], [2, 'Czeladnicy'], [3, 'Mistrzowie'], [4, 'Babcie']]); } if (one || W) sel('Wszystko otwarte', 'open', yes); sel('Polewa po 3 porażkach', 'mercy', yes); sel('Trybuna psoci', 'crowd', yes);
  if (one) { h('Przyprawy'); const c = el('div', 'chips'); for (const m of SPICE_IDS) { const on = o.spices.includes(m), b = btn(SPICES[m].name, () => { vib(10); cmd('opt', { k: 'spices', v: on ? o.spices.filter(q => q !== m) : [...o.spices, m] }); }, on ? 'on' : ''); b.setAttribute('aria-pressed', on); c.append(b); } p.append(c); if (o.spices.length) P(o.spices.map(m => SPICES[m].desc).join(' ')); }
  const r = el('div', 'row2'); r.append(btn('Rozgrzewka', () => cmd('school')), btn('Do pieca!', () => cmd('start'), 'big')); p.append(el('div', 'f'), r); const wait = L.players.filter(q => q.on && !q.ready && q.pid !== pid && q.pid < 100).length; if (wait) P(`Jeszcze się szykują: ${wait}. Możesz zacząć mimo to.`);
}
function helpPage(p, h, P) {
  h('Na czym to polega'); P('Jeden cios kruszy piernika. Gałka w górę, na środku i w dół ustawia broń na trzech wysokościach. Uderzaj tam, gdzie przeciwnik nie trzyma swojej. W Biegu po tort zabójca przejmuje pęd i biegnie na swój koniec mapy.'); h('Przyciski'); const d = el('div', 'mv'); for (const [a, b] of [['Gałka', 'Chodzenie. Góra, środek i dół to garda. Dłużej w jedną stronę: bieg.'], ['CIOS', 'Pchnięcie na wysokości gardy. W powietrzu z gałką w dół: kopniak, który przewraca.'], ['UNIK', 'Bez kierunku to parada: zatrzymuje cios i odsłania przeciwnika. Z kierunkiem: przewrót. W dół i w bok: wślizg.'], ['RZUT', 'Broń leci na wysokości gardy. Potem walczysz pięściami, aż podniesiesz inną.'], ['MOC', 'Zagranie Twojej broni. Kolor wraca, gdy moc jest gotowa.'], ['SKOK', 'Krótko lub wysoko, zależnie od przytrzymania.']]) d.append(el('b', '', a), el('span', '', b)); p.append(d);
  h('Gdy coś nie działa'); P('Kwadrat u góry kontrolera pokazuje jakość połączenia. Gdy jest czerwony, podejdź bliżej routera. Po zerwaniu telefon wraca do gry sam. Wyłącz oszczędzanie baterii.'); h('Kontroler'); settings(p);
}
function settings(p) { const t = (n, k) => { const s = () => `${n}: ${cfg[k] ? 'tak' : 'nie'}`, b = btn(s(), () => { cfg[k] = !cfg[k]; saveCfg(); ctl.layout(); b.textContent = s(); if (k === 'vib') vib(30); }, 'wide'); p.append(b); }; p.append(btn('Ułóż przyciski i zmień ich wielkość', () => { const inSheet = p.id === 'sheet'; sheetK = ''; ctl.edit(inSheet ? pauseSheet : null); }, 'wide')); t('Dla leworęcznych', 'flip'); t('Gałka pojawia się pod palcem', 'float'); if (navigator.vibrate) t('Wibracje', 'vib'); }

// ——— Kartki na cały ekran: pauza, wyniki, wyprawa ———
function sheet(k, title) { const s = $('sheet'); sheetK = k; s.hidden = false; s.textContent = ''; if (title) s.append(el('h2', '', title)); return s; } function closeSheet() { sheetK = ''; $('sheet').hidden = true; }
$('opt').onclick = () => cmd('pause');
function pauseSheet() { if (!L) return; if (ctl.editing) { if (L.paused || !playing()) return; ctl.editEnd(true); } if (L.paused && playing()) { if (sheetK === 'pause') return; ctl.release(); const s = sheet('pause', 'Pauza'); s.append(btn('Gramy dalej', () => cmd(isCap() ? 'resume' : 'pause'), 'big')); if (isCap()) s.append(btn('Zakończ i wróć do poczekalni', () => cmd('quit'))); settings(s); } else if (sheetK === 'pause') closeSheet(); }
const wardrobe = s => btn(s, () => { closeSheet(); tab = 'bron'; header(); page(); });
function resultSheet(open) {
  if (!open || !L || L.phase !== 'results') return; const s = sheet('res', place ? place.place === 1 ? 'Wygrana!' : `${place.place}. miejsce na ${place.n}` : 'Koniec rundy'); { const c = el('canvas'), won = place && place.place === 1, low = place && place.n > 2 && place.place === place.n; c.width = 88; c.height = 66; fig(c, looks(), won ? { act: 'win', w: eff().weapon } : low ? { act: 'down', t: 40, w: null } : { w: eff().weapon }, 1.2, low ? 52 : 34, 62); s.prepend(c); } if (place && place.pts != null) s.append(el('p', '', `Masz ${place.pts} pkt w turnieju`)); if (got.length) { s.append(el('p', 'got', `+${got.reduce((a, q) => a + q.n, 0)} okruszków`), el('p', '', got.map(q => `${q.why} ${q.n}`).join(', '))); }
  if (isCap()) { s.append(btn(L.plan && !L.plan.done ? 'Dalej' : 'Do poczekalni', () => cmd('next'), 'big')); if (!L.plan) s.append(btn('Rewanż', () => cmd('again'))); } else s.append(el('p', '', 'Kapitan zaraz pójdzie dalej.')); s.append(wardrobe('Zmień broń albo strój'));
}
function tripSheet() {
  const P = L.plan; if (!P) return; const i = P.stage; const s = sheet('trip', `Etap ${Math.min(16, i + 1)} z 16`); if (P.say) s.append(el('p', '', P.say)); s.append(el('p', 'got', '♥'.repeat(P.hearts || 0)));
  if (P.offer) { s.append(el('p', '', 'Wybierzcie ulepszenie. Decyduje większość.')); for (const k of P.offer) { const q = PERKS[k] || { name: 'Dodatkowe serce', desc: 'Jedna pomyłka więcej.' }, b = btn(q.name, () => { perkPick = k; vib(15); cmd('perk', k); tripSheet(); }, perkPick === k ? 'on' : ''); b.append(el('em', '', q.desc)); s.append(b); } } else { perkPick = null; if (isCap()) s.append(btn('Dalej', () => cmd('next'), 'big')); else s.append(el('p', '', 'Kapitan zaraz ruszy dalej.')); }
  s.append(wardrobe('Zmień broń albo strój'));
}

// ——— Trybuna ———
let taps = 0; setInterval(() => { if (taps) { cmd('clap', Math.min(8, taps)); taps = 0; } }, 250);
function stand(on) { const s = $('stand'); if (on && !s.hidden) return; s.hidden = !on; if (on) drawStand(); } function meter() { const i = $('stand').querySelector('.pbar i'); if (i) i.style.width = cr.p * 100 + '%'; const c = $('clap'); if (c) c.textContent = cr.p >= 1 ? 'ZARAZ GŁOSOWANIE' : 'KLASZCZ'; const t = $('vt'); if (t) t.textContent = `Co ma się stać? Zostało ${cr.v} s`; }
function drawStand() {
  const s = $('stand'); if (s.hidden) return; s.textContent = ''; s.append(el('h2', '', 'Trybuna')); const mine = playing();
  if (tip && !mine) { if (tip.open) { s.append(el('p', '', 'Kto wygra? Trafisz: +15 okruszków. Nie trafisz: nic nie tracisz.')); const d = el('div', 'sides'); for (const q of tip.sides) { const b = btn(q.name, () => cmd('tip', q.id), tipped === q.id ? 'on' : ''); b.style.setProperty('--q', q.c); b.style.background = q.c; d.append(b); } s.append(d); } else if (tipped != null) { const q = tip.sides.find(z => z.id === tipped); if (q) s.append(el('p', '', 'Stawiasz na: ' + q.name)); } }
  if (L && L.opt.crowd) {
    if (cr.v) { const t = el('p', '', ''); t.id = 'vt'; s.append(t); const d = el('div', 'sides'); for (const [k, n, c] of [['maka', 'Mąka w oczy', '#a88a6a'], ['maslo', 'Masło na podłodze', '#c9971a'], ['galaretka', 'Skoczna galaretka', '#2f9a6a']]) { const b = btn(n, () => { voted = k; vib(15); cmd('vote', k); drawStand(); }, voted === k ? 'on' : ''); b.style.background = c; d.append(b); } s.append(d); }
    else { s.append(el('p', '', 'Klaszczcie razem. Gdy pasek się zapełni, zagłosujecie, co spadnie na kuchnię.')); const c = el('button', 'big', 'KLASZCZ'); c.id = 'clap'; c.onpointerdown = e => { e.preventDefault(); taps++; vib(8); }; s.append(c); } const b = el('div', 'pbar'); b.append(el('i')); s.append(b);
  } else s.append(el('p', '', 'Zagrasz od następnej rundy.'));
  if (!mine) s.append(btn('Do zbrojowni', () => { standOff = true; stand(false); header(); })); else s.append(btn('Pokaż kontroler', () => { standOff = true; stand(false); })); meter();
}

theme(); header(); page(); fullBtn(); ctl.layout(); requestAnimationFrame(frame); link.open();
window.__pad = { at: (x, y) => ctl.rot ? [innerWidth - y, x] : [x, y], get state() { return { pid, playing: playing(), ready, L, st, me, eff: eff(), c: wal.c, sheet: sheetK, stand: !$('stand').hidden, tip }; }, geo: () => ctl.geo, stick: () => ctl.stick, wal, link };
