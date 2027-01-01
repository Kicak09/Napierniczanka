// Ekran główny: poczekalnia, pętla gry, turniej, drabinka, wyprawa, wyniki i rozmowa z telefonami.
import qrcode from '/vendor/qrcode.js';
import { World, noInput as newIdle } from './sim/world.js';
import { Level } from './sim/level.js';
import { Renderer } from './gfx/render.js';
import { paintLevel } from './gfx/levelArt.js';
import { scenery, drawBack } from './gfx/scenery.js';
import { sprite, idle, portrait, OX, OY, BW, BH } from './gfx/fighterArt.js';
import { logo } from './gfx/logo.js';
import { mixHex } from './gfx/pixel.js';
import { MAPS, MAP_IDS } from './data/maps.js';
import { MODES, MODE_IDS, PLANS, SPICES, SPICE_IDS, DEFAULTS, PERKS } from './data/modes.js';
import { WEAPONS, WEAPON_IDS, GEAR, GEAR_IDS } from './data/weapons.js';
import { CLASSES, CLASS_IDS } from './data/classes.js';
import { POWERS, POWER_IDS } from './data/powers.js';
import { COLORS, TEAMS, HATS } from './data/cosmetics.js';
import { BOT_NAMES, TITLES, deathHint } from './data/texts.js';
import { TRIP, LAST, levelOf, END } from './data/trip.js';
import { Turniej, Drabinka, Wyprawa, shuffle, mapFor } from './plans.js';
import { Sound } from './audio.js';
import { Net } from './host/net.js';
import { School, LESSONS } from './host/school.js';
import { Touch } from './host/touch.js';
import { newInput, press, packet, toSim, KB, kbDir, kbDown, padStep, readPad } from './host/input.js';

const $ = id => document.getElementById(id), pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
const mem = { get: k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const LIM = { active: [0, 4], teams: [0, 4], rounds: [1, 5], lives: [1, 9], time: [60, 600], bots: [0, 10], botLevel: [1, 4], runda: [3, 12], etap: [0, LAST], len: [2, 4] }, BOOL = ['open', 'mercy', 'crowd', 'moce', 'klasyk'], LEVELS = ['', 'Okruszki', 'Czeladnicy', 'Mistrzowie', 'Babcie'];
const opt = { ...DEFAULTS, etap: 0, ...mem.get('pierniki-opt') }; if (!MODES[opt.mode] || MODES[opt.mode].hidden) opt.mode = 'lina'; if (!PLANS[opt.plan]) opt.plan = 'mecz'; if (opt.map !== 'losowa' && !MAPS[opt.map]) opt.map = 'losowa'; if (!Array.isArray(opt.spices)) opt.spices = [];
const R = new Renderer($('cv')), S = new Sound(), players = new Map(); // pid -> {pid, kind, profile, on, team, ready, input, pts}
let phase = 'title', world = null, spec = null, paused = false, plan = null, introT = 0, countN = 9, endT = 0, autoNext = 0, school = null, lastMap = null, tip = null, best = null, uid = 1;
const saved = () => ({ best: 0, won: 0, ...mem.get('pierniki-wyprawa') });

const net = new Net({
  pad: b => { const p = players.get(b[0]); if (p && b[1] === 1) { p.inAt = performance.now(); packet(p.input, b); } },
  busy: t => { $('b-title').textContent = t === 'busy' ? 'Gra już działa na innym ekranie' : 'Gra przeszła na inny ekran'; $('b-text').textContent = t === 'busy' ? 'Możesz przenieść ją tutaj. Telefony połączą się same.' : 'Ta karta już nie steruje rozgrywką.'; $('b-btn').textContent = t === 'busy' ? 'Przenieś tutaj' : 'Wróć tutaj'; $('busy').classList.add('on'); },
  msg: m => {
    if (m.t === 'host') { $('busy').classList.remove('on'); for (const q of [...players.values()]) if (q.kind === 'pad' && !m.pads.some(z => z.pid === q.pid)) players.delete(q.pid); m.pads.forEach(q => join(q.pid, q.profile, q.on)); lobby(); }
    else if (m.t === 'join') join(m.pid, m.profile, true, m.re); else if (m.t === 'off') { const p = players.get(m.pid); if (p) { p.on = false; p.offAt = Date.now(); p.input = newInput(); lobby(); lostPad(p); } } else if (m.t === 'gone') { players.delete(m.pid); lobby(); if (waitFor === m.pid) pause(false); } else if (m.t === 'cmd') cmd(m.pid, m.c, m.v);
  },
});
$('b-btn').onclick = () => { $('busy').classList.remove('on'); net.open(true); };
let msgT; function msg(s) { $('msg').textContent = s; $('msg').classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => $('msg').classList.remove('on'), 3400); }
function show(p) { phase = p; for (const s of ['title', 'lobby', 'intro', 'results', 'trip']) $(s).classList.toggle('on', s === p); $('pause').classList.toggle('on', paused); }
const inMatch = () => phase === 'intro' || phase === 'game';

// ——— Gracze ———
const known = (o, k, d) => Object.hasOwn(o, k) ? k : d, inList = (l, k) => l.some(q => q.id === k) ? k : l[0].id;
function fix(p) { p.weapon = known(WEAPONS, p.weapon, 'rozen'); p.gear = known(GEAR, p.gear, 'brak'); p.hat = inList(HATS, p.hat); p.cls = known(CLASSES, p.cls, 'szermierz'); p.power = known(POWERS, p.power, 'blysk'); return p; }
const freeColor = not => { const used = new Set([...players.values()].filter(q => q !== not && q.kind !== 'bot').map(q => q.profile.color)); return [used, COLORS.findIndex((_, i) => !used.has(i))]; };
function join(pid, profile, on, re) {
  let p = players.get(pid); const fresh = !p; if (!p) players.set(pid, p = { pid, kind: 'pad', team: null, ready: false, input: newInput(), pts: 0 }); fix(profile); const [used, c] = freeColor(p); if (used.has(profile.color) && c >= 0) { profile.color = c; net.to(pid, { t: 'color', c }); }
  const was = p.on; p.profile = profile; p.on = on; if (!on && !p.offAt) p.offAt = Date.now(); if (fresh && on) { S.play({ k: 'joined' }); if (inMatch()) msg(`${profile.name} zagra od następnej rundy. Na razie siada na trybunie.`); }
  if (on && waitFor === pid) pause(false);
  if (inMatch() && on && (!was || re)) { const f = world.byId.get(pid); p.last = ''; p.input = newInput(); if (f) youAre(f); else if (tip) net.to(pid, tipMsg()); } looks(); lobby();
}
const youAre = f => net.to(f.id, { t: 'you', team: spec.teams ? f.team : null, w: f.own, mode: spec.mode, map: spec.map });
function addLocal(pid, kind, name) { const [, c] = freeColor(), wear = mem.get('pierniki-szafa')[pid] || {}; players.set(pid, { pid, kind, on: true, team: null, ready: true, input: newInput(), pts: 0, profile: fix({ name, color: Math.max(0, c), hat: 'brak', weapon: pick(WEAPON_IDS.slice(0, 3)), gear: 'brak', cry: '', ...wear, ...(c >= 0 ? { color: c } : {}) }) }); S.play({ k: 'joined' }); looks(); lobby(); }
const humans = () => [...players.values()].filter(p => p.kind !== 'bot'), captain = () => { const l = humans().filter(p => p.kind === 'pad' && p.on).sort((a, b) => a.pid - b.pid); return l[0] ? l[0].pid : 0; };
// W trakcie meczu wygląd jest zamrożony (kolory drużyn), zmiany wchodzą w następnej rundzie.
function looks() { if (inMatch()) return; for (const p of players.values()) R.looks.set(p.pid, { ...p.profile }); }

// ——— Klawiatura i pady ———
addEventListener('keydown', e => {
  if (e.repeat) return; if (e.code === 'Escape') { if ($('closet').classList.contains('on')) return $('c-ok').click(); if (phase === 'game') return pause(!paused); }
  if (phase === 'title' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); return begin(); } if (phase === 'trip' && /^Digit[1-3]$/.test(e.code) && plan && plan.offer) return perk(plan.offer[+e.code.slice(5) - 1]);
  if (phase === 'game' && !paused) { KB.forEach((k, n) => { const p = players.get(101 + n); if (p) kbDown(p.input, k, e.code); }); if (/Arrow|Space/.test(e.code)) e.preventDefault(); }
});
function locals() {
  KB.forEach((k, n) => { const p = players.get(101 + n); if (p && p.kind === 'kb') kbDir(p.input, k); });
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) { if (!g) continue; const pid = 111 + g.index, p = players.get(pid); if (p) p.prev = padStep(p.input, g, p.prev); else if (phase === 'lobby' && players.size < 16 && readPad(g).btn.some(Boolean)) addLocal(pid, 'gpad', 'Pad ' + (g.index + 1)); }
}
// Telefon odzywa się co najmniej co 0,6 s. Gdy zamilknie, postać staje i czeka. Nigdy nie przejmuje jej bot.
setInterval(() => { const t = performance.now(); for (const p of players.values()) if (p.kind === 'pad' && p.inAt && t - p.inAt > 1000) p.input.x = p.input.y = p.input.bits = 0; }, 200);
setInterval(() => { if (phase === 'lobby') for (const p of humans()) if (p.kind === 'pad' && !p.on && Date.now() - p.offAt > 180000) { net.kick(p.pid); players.delete(p.pid); lobby(); } }, 5000);

// ——— Poczekalnia ———
let lobT, cardT = 0; function lobby() { clearTimeout(lobT); lobT = setTimeout(sendLobby, 150); if (phase === 'lobby' && !cardT) cardT = setTimeout(() => { cardT = 0; if (phase === 'lobby') cards(); }, 120); }
const openAll = () => opt.open || opt.plan === 'turniej' || opt.plan === 'drabinka';
function sendLobby() {
  const cap = captain(), P = plan && { kind: plan.kind, r: plan.r, n: plan.n, stage: plan.stage, hearts: plan.hearts, perks: plan.perks, offer: plan.offer, say: plan.kind === 'wyprawa' && !plan.done ? plan.now.say : null };
  net.all({ t: 'lobby', phase, paused, cap, opt, open: openAll(), plan: P, best: saved().best, players: humans().map(p => ({ pid: p.pid, name: p.profile.name, color: p.profile.color, team: p.team, ready: p.ready, on: p.on, pts: p.pts, play: inMatch() && !!(world && world.byId.has(p.pid)) })) });
  const c = players.get(cap); $('caphint').textContent = c ? `Kapitan: ${c.profile.name} (ustawia grę telefonem)` : net.off ? '' : 'Pierwszy telefon zostaje kapitanem';
}
const plural = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? b : c, teamsOn = () => opt.plan === 'mecz' && (MODES[opt.mode].force || (MODES[opt.mode].teams && opt.teams > 1 ? opt.teams : 0));
function cards() {
  const l = humans().sort((a, b) => a.pid - b.pid), n = l.length, box = $('cards'), tot = Math.max(4, n + (n < 16 ? 1 : 0)), cols = tot <= 4 ? 2 : tot <= 9 ? 3 : 4; $('cnt').textContent = n; $('cntt').textContent = plural(n, 'gracz na blasze', 'graczy na blasze', 'graczy na blasze'); box.style.setProperty('--cols', cols); box.textContent = '';
  for (const p of l) {
    const c = el('div', 'card' + (p.on ? '' : ' off') + (p.kind === 'pad' ? '' : ' edit')), q = p.profile; c.style.setProperty('--c', teamsOn() && p.team != null ? TEAMS[p.team % 4].color : COLORS[q.color][0]); const cv = p.cv = el('canvas'); c.append(cv); const nm = el('div', 'nm', q.name); nm.append(el('i', '', p.on ? (q.cry || (opt.klasyk && opt.plan !== 'wyprawa' ? 'Szpada' : CLASSES[q.cls].name + ', ' + WEAPONS[q.weapon].name.toLowerCase())) : 'rozłączony, czekam')); c.append(nm);
    if (p.kind === 'pad') c.append(el('div', 'tag' + (p.ready ? ' ok' : ''), p.ready ? 'Gotowy' : 'Wybiera')); else { c.append(el('div', 'tag', 'Kliknij: szafa')); c.onclick = () => closet(p.pid); }
    const x = el('button', 'x', '✕'); x.title = 'Usuń gracza'; x.setAttribute('aria-label', 'Usuń gracza ' + q.name); x.onclick = e => { e.stopPropagation(); if (p.kind === 'pad') net.kick(p.pid); players.delete(p.pid); lobby(); }; c.append(x); box.append(c);
  }
  for (let i = n; i < tot; i++) box.append(el('div', 'empty', i === n ? touch ? 'Przeciwników ustawisz niżej, w polu Boty' : net.off ? 'Dodaj gracza na klawiaturze albo naciśnij przycisk na padzie' : 'Zeskanuj kod i dołącz' : ''));
  const kb = l.filter(p => p.kind === 'kb'); $('keys').hidden = !kb.length; $('keys').textContent = kb.map(p => `${p.profile.name}: ${KB[p.pid - 101].txt}.`).join(' ');
}
function setOpt(k, v) {
  if (!Object.hasOwn(opt, k)) return; if (k === 'mode' && !MODE_IDS.includes(v)) return; if (k === 'plan' && !PLANS[v]) return; if (k === 'map' && v !== 'losowa' && !MAPS[v]) return; if (k === 'spices') v = Array.isArray(v) ? v.filter(m => SPICES[m]).slice(0, 10) : [];
  if (LIM[k]) { v = cl(v | 0, ...LIM[k]); if (k === 'teams' && v === 1) v = opt.teams > 1 ? 0 : 2; if (k === 'etap') v = Math.min(saved().best, Math.floor(v / 4) * 4); } if (BOOL.includes(k)) v = !!v; opt[k] = v; mem.set('pierniki-opt', opt); S.play({ k: 'ui' }); drawOpts(); lobby();
}
const time = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, stars = d => '★'.repeat(d) + '☆'.repeat(5 - d);
const thumbs = new Map(); function thumb(id) { let c = thumbs.get(id); if (c) return c; const L = new Level(id, false); L.step(0, new Set()); const a = paintLevel(L); c = el('canvas'); c.width = 400; c.height = 176; const g = c.getContext('2d'), x = L.w / 2 - 200; g.imageSmoothingEnabled = false; drawBack(g, scenery(id), 240, 400, 272, 2); const t = el('canvas'); t.width = 400; t.height = 272; const q = t.getContext('2d'); drawBack(q, scenery(id), 240, 400, 272, 2); q.drawImage(a, -x, 0); g.drawImage(t, 0, -84); thumbs.set(id, c); return c; }
function mystery() { const c = el('canvas'); c.width = 400; c.height = 176; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; ['rynek', 'kopalnia', 'cyrk', 'wulkan'].forEach((id, i) => { g.save(); g.beginPath(); g.moveTo(i * 100 + 18, 0); g.lineTo(i * 100 + 118, 0); g.lineTo(i * 100 + 82, 176); g.lineTo(i * 100 - 18, 176); g.clip(); g.drawImage(thumb(id), 0, 0); g.restore(); }); return c; }
function drawOpts() {
  const o = $('opts'), M = MODES[opt.mode], top = o.scrollTop, W = opt.plan === 'wyprawa', D = opt.plan === 'drabinka', T = opt.plan === 'turniej', one = opt.plan === 'mecz'; o.textContent = ''; const btn = (s, f, l) => { const b = el('button', '', s); b.onclick = f; if (l) b.setAttribute('aria-label', l); return b; };
  const row = (n, val, dn, up) => { const r = el('div', 'row'), v = el('div', 'v'); r.append(el('label', '', n)); v.append(btn('◀', dn, n + ': mniej'), el('span', '', val), btn('▶', up, n + ': więcej')); r.append(v); o.append(r); }, cyc = (a, v, d) => a[(a.indexOf(v) + d + a.length) % a.length], num = (n, k, f = v => v, st = 1) => row(n, f(opt[k]), () => setOpt(k, opt[k] - st), () => setOpt(k, opt[k] + st)), yes = (n, k) => row(n, opt[k] ? 'Tak' : 'Nie', () => setOpt(k, !opt[k]), () => setOpt(k, !opt[k]));
  const tabs = el('div', 'tabs'); for (const k in PLANS) { const b = btn(PLANS[k].name, () => setOpt('plan', k)); b.className = k === opt.plan ? 'on' : ''; b.setAttribute('aria-pressed', k === opt.plan); tabs.append(b); } o.append(tabs); if (!one) { const b = el('div', 'pbox'); b.append(el('p', '', PLANS[opt.plan].desc)); o.append(b); }
  if (one) {
    const m = el('div', 'modebox'), v = el('div', 'v'); v.append(btn('◀', () => setOpt('mode', cyc(MODE_IDS, opt.mode, -1)), 'Poprzedni tryb'), el('h3', '', M.name), btn('▶', () => setOpt('mode', cyc(MODE_IDS, opt.mode, 1)), 'Następny tryb')); m.append(v, el('p', '', M.desc)); o.append(m);
    const a = el('div', 'arena'), ids = ['losowa', ...MAP_IDS], A = MAPS[opt.map], d = el('div'), h = el('h3', '', A ? A.name : 'Losowa mapa'); a.append(A ? thumb(opt.map) : mystery()); if (A) h.append(el('span', 'stars', stars(A.diff))); d.append(h, el('p', '', A ? A.desc : `Los wybierze jedną z ${MAP_IDS.length}.`)); const p = btn('◀', () => setOpt('map', cyc(ids, opt.map, -1)), 'Poprzednia mapa'), n = btn('▶', () => setOpt('map', cyc(ids, opt.map, 1)), 'Następna mapa'); p.className = 'p'; n.className = 'n'; a.append(d, p, n); o.append(a);
  }
  if (W && saved().best) row('Zacznij od etapu', opt.etap + 1, () => setOpt('etap', opt.etap - 4), () => setOpt('etap', opt.etap + 4)); if (T) num('Liczba rund', 'runda'); if (one && M.line || D) num('Gramy do', 'rounds', v => v + plural(v, ' tortu', ' tortów', ' tortów')); if (one && M.line) num('Naraz w drużynie', 'active', v => v || 'Automat'); if (one && M.line || D || W) num('Ekrany do tortu', 'len');
  if (!W) yes('Klasycznie (sama szpada)', 'klasyk'); if (W || !opt.klasyk) yes('Supermoce', 'moce');
  if (T || one && M.lives) num('Życia', 'lives'); if (T || one && M.time) num('Czas', 'time', time, 30); if (one && M.teams) row('Drużyny', opt.teams > 1 ? opt.teams : 'Każdy za siebie', () => setOpt('teams', opt.teams <= 2 ? (opt.teams ? 0 : 4) : opt.teams - 1), () => setOpt('teams', opt.teams < 2 ? 2 : opt.teams === 4 ? 0 : opt.teams + 1));
  if (!W) { num('Boty', 'bots', v => v || 'Brak'); if (!opt.bots) o.append(el('p', 'sub', 'Grają tylko ludzie.')); num('Siła botów', 'botLevel', v => LEVELS[v]); } if (W || one && !opt.klasyk) yes('Wszystko otwarte', 'open'); yes('Polewa po 3 porażkach', 'mercy'); yes('Trybuna psoci', 'crowd');
  if (one) { const c = el('div', 'chips'); for (const m of SPICE_IDS) { const on = opt.spices.includes(m), b = btn(SPICES[m].name, () => setOpt('spices', on ? opt.spices.filter(q => q !== m) : [...opt.spices, m])); b.className = on ? 'on' : ''; b.title = SPICES[m].desc; b.setAttribute('aria-pressed', on); c.append(b); } o.append(el('h3', '', 'Przyprawy'), c, el('p', '', opt.spices.length ? opt.spices.map(m => SPICES[m].desc).join(' ') : 'Dorzuć przyprawę, a zasady się zmienią.')); } o.scrollTop = top;
}

// ——— Szafa dla graczy przy ekranie ———
let clP = null; function closet(pid) { clP = players.get(pid); if (!clP) return; $('closet').classList.add('on'); clRows(); }
function clRows() {
  const q = clP.profile, box = $('c-rows'); box.textContent = ''; const ids = l => l.map(z => z.id), nm = l => k => l.find(z => z.id === k).name, taken = freeColor(clP)[0];
  for (const [n, k, list, name] of [['Kolor', 'color', COLORS.map((_, i) => i).filter(i => !taken.has(i)), i => COLORS[i][1]], ['Klasa', 'cls', CLASS_IDS, k => CLASSES[k].name], ['Broń', 'weapon', WEAPON_IDS, k => WEAPONS[k].name], ['Zbroja', 'gear', GEAR_IDS, k => GEAR[k].name], ['Supermoc', 'power', POWER_IDS, k => POWERS[k].name], ['Czapka', 'hat', ids(HATS), nm(HATS)]]) { const r = el('div', 'row'), v = el('div', 'v'), go = d => () => { q[k] = list[(list.indexOf(q[k]) + d + list.length) % list.length]; S.play({ k: 'ui' }); $('c-info').textContent = k === 'weapon' ? `${WEAPONS[q.weapon].desc} Moc: ${WEAPONS[q.weapon].spec}. ${WEAPONS[q.weapon].sd} Słabość: ${WEAPONS[q.weapon].weak}` : k === 'gear' ? `Plus: ${GEAR[q.gear].plus}. Minus: ${GEAR[q.gear].minus}.` : k === 'cls' ? `Plus: ${CLASSES[q.cls].plus}. Minus: ${CLASSES[q.cls].minus}.` : k === 'power' ? POWERS[q.power].desc + (opt.moce ? '' : ' Supermoce włączysz w przepisie na wieczór.') : ''; clRows(); looks(); }; const a = el('button', '', '◀'), b = el('button', '', '▶'); a.setAttribute('aria-label', n + ': poprzednie'); b.setAttribute('aria-label', n + ': następne'); a.onclick = go(-1); b.onclick = go(1); v.append(a, el('span', '', name(q[k])), b); r.append(el('label', '', n), v); box.append(r); }
}
$('c-ok').onclick = () => { if (clP) mem.set('pierniki-szafa', { ...mem.get('pierniki-szafa'), [clP.pid]: clP.profile }); clP = null; $('closet').classList.remove('on'); lobby(); };

// ——— Układanie meczu ———
// Boty wchodzą tylko wtedy, gdy ktoś je ustawi w polu Boty. Gdy brakuje ludzi, gra mówi o tym na ekranie i na telefonie kapitana.
const few = (n, name) => `${name}: ${plural(n, 'brakuje 1 osoby', `brakuje ${n} osób`, `brakuje ${n} osób`)}. Dołączcie kolejnym telefonem albo ustawcie pole Boty.`, say = s => { msg(s); const c = captain(); if (c) net.to(c, { t: 'msg', s }); };
function makeBots(n, level, over = {}) { // dorzuca boty do kompletu n, zachowując te, które już są
  const have = [...players.values()].filter(p => p.kind === 'bot'), names = shuffle(BOT_NAMES.filter(b => !have.some(h => h.profile.name === b))); while (have.length > n) players.delete(have.pop().pid); for (let i = have.length; i < n; i++) { let pid = 201; while (players.has(pid)) pid++; const used = new Set([...players.values()].map(p => p.profile.color)), cs = COLORS.map((_, q) => q).filter(q => !used.has(q)), p = { pid, kind: 'bot', on: true, pts: 0, input: newInput(), team: null, profile: { name: names[i] || 'Bot ' + i, color: cs.length ? pick(cs) : i % 16, hat: 'brak', weapon: pick(WEAPON_IDS), gear: Math.random() < .5 ? 'brak' : pick(GEAR_IDS), cls: pick(CLASS_IDS), power: pick(POWER_IDS), cry: '', ...over } }; players.set(pid, p); have.push(p); } for (const p of have) p.level = level; return have;
}
function split(list, teams) { const size = Array(teams).fill(0), cap = Math.ceil(list.length / teams), out = new Map(); for (const p of list) if (p.team != null && p.team < teams && size[p.team] < cap) { out.set(p.pid, p.team); size[p.team]++; } for (const p of shuffle(list)) if (!out.has(p.pid)) { const t = size.indexOf(Math.min(...size)); out.set(p.pid, t); size[t]++; } return out; }
function start() { // z poczekalni
  if (phase !== 'lobby' && phase !== 'results') return; const hum = humans().filter(p => p.on); if (phase === 'lobby' || !plan) { plan = null; for (const p of players.values()) p.pts = 0; for (const p of [...players.values()]) if (p.kind === 'bot') players.delete(p.pid); }
  const tot = hum.length + opt.bots; if (!hum.length && tot < 2) return say('Najpierw dołącz telefonem albo dodaj gracza na klawiaturze'); if ((opt.plan === 'turniej' || opt.plan === 'drabinka') && tot < 2) return say(few(2 - tot, PLANS[opt.plan].name));
  if (opt.plan === 'turniej') plan = new Turniej(opt.runda); else if (opt.plan === 'drabinka') { makeBots(Math.min(16 - hum.length, opt.bots), opt.botLevel); plan = new Drabinka([...players.values()].filter(p => p.on).map(p => p.pid)); } else if (opt.plan === 'wyprawa') { if (!hum.length) return msg('Na wyprawę musi iść choć jeden człowiek'); plan = new Wyprawa(Math.min(opt.etap, saved().best)); return trip(); }
  nextMatch();
}
function nextMatch() {
  const hum = humans().filter(p => p.on), o = { rounds: opt.rounds, lives: opt.lives, time: opt.time, active: opt.active, mercy: opt.mercy, spices: opt.spices.slice(), len: opt.len, supers: opt.moce && !opt.klasyk, classic: opt.klasyk };
  if (plan && plan.kind === 'drabinka') {
    let c = plan.current(); while (c && [c.a, c.b].every(id => (players.get(id) || { kind: 'bot' }).kind === 'bot' || !players.has(id))) { plan.report(Math.random() < .5 ? c.a : c.b); c = plan.current(); } if (!c) return finishPlan(); for (const id of [c.a, c.b]) if (!players.has(id)) { plan.report(id === c.a ? c.b : c.a); return nextMatch(); }
    return launch({ mode: 'lina', map: plan.map(), teams: 2, list: [c.a, c.b].map((id, i) => ({ p: players.get(id), team: i })), o: { ...o, spices: [], active: 1 }, round: plan.name(c.r), solo: true });
  }
  if (plan && plan.kind === 'wyprawa') {
    o.supers = opt.moce; o.classic = false; const s = plan.now, lv = levelOf(plan.stage), n = hum.length; for (const p of [...players.values()]) if (p.kind === 'bot') players.delete(p.pid); const merc = plan.perks.includes('najemnik') ? makeBots(1, 3, { name: 'Najemnik', hat: 'garnek' })[0] : null, us = [...hum, ...(merc ? [merc] : [])].map(p => ({ p, team: 0, perks: plan.perks }));
    if (s.boss) return launch({ mode: 'szef', map: s.map, teams: 0, list: us, o: { ...o, spices: [], boss: s.boss, lives: n === 1 ? 5 : n === 2 ? 4 : 3 }, round: `Etap ${plan.stage + 1}: ${s.boss.name}` });
    const foes = Array.from({ length: Math.max(1, us.length + (plan.stage > 14 && us.length < 3 ? 1 : 0)) }, (_, i) => ({ p: { pid: 241 + i, kind: 'gang', on: true, level: lv, profile: { name: s.gang + (i ? ' ' + (i + 1) : ''), color: 6, ...s.look, weapon: s.arms[i % s.arms.length], cls: s.cls, power: pick(POWER_IDS), gear: s.gear || 'brak' } }, team: 1 }));
    return launch({ mode: 'lina', map: s.map, teams: 2, list: [...us, ...foes], o: { ...o, spices: [], rounds: 1, active: Math.min(2, us.length) }, round: `Etap ${plan.stage + 1} z ${TRIP.length}` });
  }
  const n = Math.min(opt.bots, 16 - hum.length), tot = hum.length + n, min = plan ? 2 : MODES[opt.mode].min; if (tot < min) { const s = few(min - tot, plan ? PLANS[plan.kind].name : MODES[opt.mode].name); if (phase !== 'lobby') toLobby(); return say(s); }
  const R_ = plan ? plan.next(tot) : { mode: opt.mode, map: opt.map === 'losowa' ? mapFor(1 + Math.floor(Math.random() * 5), [lastMap]) : opt.map, teams: opt.teams > 1 ? opt.teams : 0, spices: o.spices }, M = MODES[R_.mode]; makeBots(n, opt.botLevel);
  const list = [...hum, ...[...players.values()].filter(p => p.kind === 'bot')], teams = M.force || (M.teams ? R_.teams : 0), sp = teams ? split(list, teams) : null; if (plan) for (const p of list) if (!plan.pts.has(p.pid)) plan.pts.set(p.pid, 0);
  launch({ mode: R_.mode, map: R_.map, teams, list: list.map(p => ({ p, team: sp ? sp.get(p.pid) : undefined })), o: { ...o, spices: R_.spices, rounds: plan ? 1 : o.rounds }, round: plan ? `Runda ${plan.r} z ${plan.n}${plan.final ? '. Finał, punkty × 2' : ''}` : '' });
}
function rehearse() { const hum = humans().filter(p => p.on); if (phase !== 'lobby') return; if (!hum.length) return msg('Najpierw dołącz telefonem albo dodaj gracza na klawiaturze'); plan = null; const foes = Array.from({ length: Math.max(2, Math.ceil(hum.length * .7)) }, (_, i) => ({ p: { pid: 241 + i, kind: 'gang', on: true, level: 1, dummy: true, profile: { name: 'Manekin', color: 14, hat: 'garnek', weapon: 'rozen', gear: 'brak' } }, team: 1 })); launch({ mode: 'rozgrzewka', map: 'rynek', teams: 0, list: [...hum.map(p => ({ p, team: 0 })), ...foes], o: { lives: 9, time: 180, spices: [], mercy: false }, round: '', school: true }); }
const lineView = n => n > 6 ? 560 : 480;
function launch(s) {
  spec = s; const M = MODES[s.mode]; lastMap = s.map; phase = 'lobby'; looks(); const mates = {}; for (const { p, team } of s.list) { p.input = newInput(); p.last = ''; p.kit = s.o.classic ? { weapon: 'rozen', gear: 'brak', cls: 'szermierz' } : {}; const n = mates[team] = (mates[team] ?? -1) + 1, q = [0, .34, -.28, .18, -.14][n % 5]; R.looks.set(p.pid, { ...p.profile, ...p.kit, ...(s.teams ? { col: mixHex(TEAMS[team].color, q < 0 ? '#2a1218' : '#fff6e6', Math.abs(q)) } : {}) }); } if (s.o.boss) R.looks.set(490, { ...s.o.boss.look, gear: s.o.boss.gear });
  const view = R.fit(M.line ? lineView(s.list.length) : 640); world = new World({ map: s.map, mode: s.mode, seed: 1 + Math.floor(Math.random() * 1e6), options: { ...s.o, view }, players: s.list.map(({ p, team, perks }) => ({ id: p.pid, name: p.profile.name, bot: p.kind === 'bot' || p.kind === 'gang' ? p.level || 2 : 0, team: team ?? undefined, weapon: p.profile.weapon, gear: p.profile.gear, cls: p.profile.cls, power: p.profile.power, ...p.kit, perks, dummy: p.dummy })) }); R.reset(world); reel.start(); best = null;
  school = s.school ? new School(s.list.filter(q => q.p.kind !== 'gang').map(q => q.p.pid)) : null; paused = false; endT = 0; acc = 0; introT = s.school ? 2.4 : 4.4; countN = 9; crowd.p = 0; crowd.vote = null; crowd.cool = 10; const A = MAPS[s.map]; document.title = 'Napierniczanka: ' + M.name;
  $('i-round').textContent = s.round || ''; $('i-mode').textContent = s.solo ? s.list.map(q => q.p.profile.name).join(' kontra ') : M.name + (s.teams && !M.force ? ' (drużyny)' : ''); $('i-desc').textContent = M.desc; $('i-map').textContent = A.name; $('i-stars').textContent = stars(A.diff); $('i-trick').textContent = A.trick; $('i-mut').textContent = s.o.spices.map(m => SPICES[m].name + ': ' + SPICES[m].desc.toLowerCase()).join(' '); $('i-key').textContent = s.school ? '' : 'Gałka góra, środek, dół to garda. Uderzaj tam, gdzie jej nie ma.'; $('count').textContent = ''; $('intro').querySelector('.box').style.visibility = '';
  tip = null; if (!s.school && !M.coop && !(plan && plan.kind === 'wyprawa')) { const sides = s.teams ? [...Array(s.teams).keys()].map(t => ({ id: t, name: s.solo ? s.list[t].p.profile.name : TEAMS[t].name, c: TEAMS[t].color })) : s.list.map(({ p }) => ({ id: p.pid, name: p.profile.name, c: COLORS[p.profile.color][0] })); tip = { open: true, sides, picks: new Map() }; }
  show('intro'); S.heat = 0; S.music(s.map, A.tempo); sendLobby(); for (const f of world.fighters) if (f.id < 100) youAre(f); if (tip) for (const p of watchers(true)) net.to(p.pid, tipMsg()); $('lessons').hidden = !school; if (school) drawLessons();
}

// ——— Trybuna: kto czeka, ten kibicuje, typuje i psoci ———
const crowd = { p: 0, vote: null, cool: 0, last: '' }, PRANK = { maka: 'Mąka', maslo: 'Masło', galaretka: 'Galaretka' };
const watchers = out => humans().filter(p => { if (p.kind !== 'pad' || !p.on) return false; const f = world && world.byId.get(p.pid); return !f || !out && (f.out || f.act === 'bench'); }), tipMsg = () => ({ t: 'tip', open: tip.open, sides: tip.sides });
function crowdStep(dt) {
  const w = watchers(), on = opt.crowd && phase === 'game' && w.length > 0 && !world.over && !school && world.mode !== 'szef'; $('crowd').hidden = !on; if (!on) { crowd.last = ''; return; } crowd.cool -= dt; crowd.p = Math.max(0, crowd.p - dt * .02);
  if (crowd.vote) { crowd.vote.t -= dt; if (crowd.vote.t <= 0) { const c = Object.fromEntries(Object.keys(PRANK).map(k => [k, 0])); for (const v of crowd.vote.by.values()) c[v]++; const m = Math.max(...Object.values(c)); world.mischief(pick(Object.keys(c).filter(k => c[k] === m))); crowd.vote = null; crowd.p = 0; crowd.cool = 14; } } else if (crowd.p >= 1 && crowd.cool <= 0) { crowd.vote = { t: 6, by: new Map() }; S.play({ k: 'soon' }); }
  const v = crowd.vote, s = { t: 'cr', p: Math.round(Math.min(1, crowd.p) * 20) / 20, v: v ? Math.ceil(v.t) : 0 }, j = JSON.stringify(s); $('crowd').querySelector('i').style.width = s.p * 100 + '%'; if (v) { const box = $('crowd').querySelector('.vote'); box.textContent = ''; for (const k in PRANK) { const q = el('span', '', PRANK[k] + ' '); q.append(el('b', '', [...v.by.values()].filter(z => z === k).length)); box.append(q); } box.append(el('span', '', s.v + ' s')); } else $('crowd').querySelector('.vote').textContent = '';
  if (j !== crowd.last) { crowd.last = j; for (const p of w) net.to(p.pid, s); }
}

// ——— Powtórka: ostatnie sekundy przed najlepszym zagraniem ———
const reel = { ring: [], n: 0, tick: 0, start() { this.n = this.tick = 0; }, grab() { if (++this.tick % 3) return; let c = this.ring[this.n % 44]; if (!c) c = this.ring[this.n % 44] = el('canvas'); if (c.width !== R.vw || c.height !== R.vh) { c.width = R.vw; c.height = R.vh; } c.getContext('2d').drawImage(R.lo, 0, 0); this.n++; }, take() { const l = this.ring.length, from = this.n >= l ? this.n % l : 0, out = Array.from({ length: Math.min(l, this.n) }, (_, i) => this.ring[(from + i) % l]); this.ring = []; this.n = 0; return out; } };
function moment(e) { if (e.k !== 'kill' && e.k !== 'goal' && e.k !== 'cake') return; const by = world.byId.get(e.k === 'kill' ? e.by : e.id); if (e.k === 'kill' && !by) return; const v = e.k === 'kill' ? 1 + (e.streak || 0) + (e.cause === 'rzut' ? 3 : 0) + (e.revenge ? 1 : 0) + (e.heavy ? 1 : 0) + (by.bot ? 0 : 2) : 6; if (best && v < best.v) return; const vic = world.byId.get(e.id); best = { v, wait: 26, s: e.k === 'kill' ? `${by.name} ${e.cause === 'rzut' ? 'trafia z daleka' : e.w === 'walek' ? 'rozwałkowuje' : 'kruszy'}: ${vic ? vic.name : ''}` : `${by.name} na torcie` }; }

// ——— Koniec meczu ———
let podium3 = [], podT = 0; const nameOf = id => (players.get(id) || { profile: { name: '?' } }).profile.name;
function pay(p, n, why) { if (p.pid < 100) net.to(p.pid, { t: 'pay', n, why, u: Date.now() + '-' + uid++ }); }
function finish() {
  const W = world, res = (W.results || []).filter(r => players.has(r.id)), M = MODES[W.mode]; $('lessons').hidden = true; if (school) { for (const [id] of school.q) if (school.done(id) && players.has(id) && !players.get(id).schooled) { players.get(id).schooled = true; pay(players.get(id), 30, 'Rozgrzewka zaliczona'); } school = null; return toLobby(); }
  for (const r of res) { const p = players.get(r.id); r.crumbs = 40 + (r.place === 1 && !M.coop ? 20 : 0) + Math.min(20, r.st.style); if (p.kind === 'pad') pay(p, r.crumbs, 'Za mecz'); } let hits = 0; if (tip) { const win = spec.teams ? (res.find(r => r.place === 1) || {}).team : (res.find(r => r.place === 1) || {}).id; for (const [pid, id] of tip.picks) if (id === win && players.has(pid)) { pay(players.get(pid), 15, 'Trafiony typ'); hits++; } }
  if (plan && plan.kind === 'wyprawa') { const won = W.mode === 'szef' ? W.won : W.wins[0] > W.wins[1]; for (const p of humans()) if (p.kind === 'pad') pay(p, won ? 30 : 5, won ? 'Etap zdobyty' : 'Za odwagę'); plan.report(won); const s = saved(); mem.set('pierniki-wyprawa', { best: Math.max(s.best, Math.min(LAST, plan.checkpoint)), won: s.won + (plan.won ? 1 : 0) }); return trip(won); }
  if (plan && plan.kind === 'turniej') plan.award(res, spec.teams); if (plan && plan.kind === 'drabinka') { const c = plan.current(), top = (W.results || []).find(r => r.place === 1); plan.report(top ? top.id : c.a); }
  results(res, hits);
}
function results(res, hits) {
  const W = world, first = res.filter(r => r.place === 1), T = $('r-table'), last = !plan || plan.done; let list = res, title;
  if (plan && plan.kind === 'turniej') { const tb = plan.table().filter(q => players.has(q.id)); list = tb.map(q => ({ ...(res.find(r => r.id === q.id) || { id: q.id, name: nameOf(q.id), st: null }), place: q.place, pts: q.v, add: q.add })); for (const q of tb) players.get(q.id).pts = q.v; title = plan.done ? `Turniej wygrywa ${(list[0] || { name: 'nikt' }).name}!` : `Po rundzie ${plan.r} z ${plan.n}`; }
  else if (plan && plan.kind === 'drabinka') title = plan.done ? `Mistrz drabinki: ${nameOf(plan.champion)}!` : `${(first[0] || (W.results || [])[0] || { name: 'Nikt' }).name} przechodzi dalej`;
  else if (W.mode === 'najazd') title = `Odparte fale: ${Math.max(0, W.wave - 1)}`; else if (W.mode === 'plesn') title = W.fighters.some(f => !f.mold) ? 'Ktoś przetrwał pleśń!' : 'Pleśń zjadła wszystkich'; else if (spec.teams && new Set(res.map(r => r.team)).size > 1) title = !first[0] || new Set(first.map(r => r.team)).size > 1 ? 'Remis!' : `Wygrywają ${TEAMS[first[0].team].name}!`; else title = first.length > 1 ? 'Remis!' : first[0] ? `Wygrywa ${first[0].name}!` : 'Koniec';
  $('r-title').textContent = title; T.textContent = ''; T.style.setProperty('--rows', Math.ceil(list.length / (list.length > 5 ? 2 : 1))); for (const r of list) { const d = el('div', 'rr'); d.style.setProperty('--c', R.color(r.id)); d.append(el('b', '', r.place + '.'), el('span', '', r.name), el('em', '', r.pts != null ? `${r.pts} pkt (+${r.add})` : `${r.st.kills} ${plural(r.st.kills, 'trafienie', 'trafienia', 'trafień')}, ${r.st.parries} ${plural(r.st.parries, 'parada', 'parady', 'parad')}`)); T.append(d); }
  const A = $('r-awards'), given = new Map(); A.textContent = ''; let k = 0; for (const [key, n, fmt, min] of TITLES) { if (k >= 5) break; const b = res.slice().sort((a, q) => q.st[key] - a.st[key] || (given.get(a.id) || 0) - (given.get(q.id) || 0))[0]; if (!b || b.st[key] < min || (given.get(b.id) || 0) > 1) continue; given.set(b.id, (given.get(b.id) || 0) + 1); k++; const d = el('div', 'aw'); d.append(el('b', '', n + ' '), `${b.name}, ${fmt(b.st[key])}`); A.append(d); } if (hits) A.append(el('div', 'aw', `Trafione typy z trybuny: ${hits}`));
  $('r-plan').textContent = ''; if (plan && plan.kind === 'drabinka') $('r-plan').append(tree()); podium3 = (plan && plan.kind === 'drabinka' && plan.done ? [{ id: plan.champion, place: 1 }] : list.slice(0, 3)).map(r => ({ look: R.look(r.id), id: r.id, place: r.place, w: (players.get(r.id) || { profile: {} }).profile.weapon, cry: (players.get(r.id) || { profile: {} }).profile.cry })); podT = 0;
  $('r-crumb').hidden = !(best && best.film && best.film.length > 8); if (best) $('r-cap').textContent = 'Kruszonka meczu. ' + best.s; $('again').hidden = !!plan; $('next').textContent = last ? 'Do poczekalni' : plan.kind === 'drabinka' ? 'Następny pojedynek' : 'Następna runda'; autoNext = last ? 0 : 18;
  show('results'); S.heat = 0; S.play({ k: 'end' }); S.music('wyniki', 92, true); for (const r of list) net.to(r.id, { t: 'place', place: r.place, n: list.length, pts: r.pts ?? null, last }); sendLobby();
}
function tree() { const t = el('div', 'tree'), cur = plan.current(); plan.rounds.forEach((l, r) => { const c = el('div'); c.append(el('h3', '', plan.name(r))); l.forEach((m, i) => { const d = el('div', 'duel' + (cur && cur.r === r && cur.i === i ? ' now' : '')); for (const id of [m.a, m.b]) { const p = el('p', m.win ? (m.win === id ? 'w' : 'l') : '', id ? nameOf(id) : r ? '...' : 'wolny los'); if (id && players.has(id)) p.style.setProperty('--c', COLORS[players.get(id).profile.color][0]); d.append(p); } c.append(d); }); t.append(c); }); return t; }
function finishPlan() { results([], 0); }
const rematch = () => { if (phase === 'results' && !plan) nextMatch(); };
function next() { if (phase === 'trip') { if (plan && plan.offer) return; if (plan && !plan.done) return nextMatch(); return toLobby(); } if (phase !== 'results') return; if (plan && !plan.done) nextMatch(); else toLobby(); }

// ——— Wyprawa: mapa, Babcia i ulepszenia ———
let votes = new Map();
function trip(won) {
  const P = $('t-path'), w = plan; P.textContent = ''; TRIP.forEach((s, i) => { const d = el('div', 'st' + (s.boss ? ' boss' : '') + (i < w.stage ? ' ok' : i === w.stage && !w.done ? ' now' : ''), i < w.stage ? '✓' : i + 1); d.title = MAPS[s.map].name; P.append(d); }); votes = new Map();
  const s = TRIP[Math.min(w.stage, TRIP.length - 1)]; $('t-title').textContent = w.won ? 'Wyprawa ukończona!' : w.done ? 'Koniec wyprawy' : `${w.stage + 1}. ${MAPS[s.map].name}`; $('t-say').textContent = w.won ? END : w.done ? `Doszliście do etapu ${w.stage + 1}. Następnym razem możecie ruszyć od etapu ${Math.min(LAST, Math.max(saved().best, 0)) + 1}.` : (won === false ? 'Nic straconego, próbujemy jeszcze raz. ' : '') + s.say; $('t-hearts').textContent = w.done ? '' : 'Serca: ' + '♥'.repeat(w.hearts) + (w.perks.length ? '  ' + w.perks.map(k => PERKS[k].name).join(', ') : ''); drawOffer(); autoNext = w.done ? 0 : w.offer ? 20 : 12; show('trip'); S.heat = 0; S.music('wyprawa', 90, true); if (won != null) S.play({ k: won ? 'end' : 'out' }); for (const p of humans()) net.to(p.pid, { t: 'trip', won: won ?? null }); sendLobby();
}
function drawOffer() { const o = $('t-offer'); o.textContent = ''; const list = plan.offer || []; list.forEach((id, i) => { const P = PERKS[id] || { name: 'Dodatkowe serce', desc: 'Jedna pomyłka więcej.' }, b = el('button'), n = [...votes.values()].filter(v => v === id).length; b.append(el('b', '', P.name), el('span', '', P.desc), el('em', '', n ? `Głosy: ${n}` : `Klawisz ${i + 1}`)); b.onclick = () => perk(id); o.append(b); }); $('t-go').textContent = plan.done ? 'Do poczekalni' : 'Ruszamy'; $('t-go').hidden = !!plan.offer; }
function perk(id) { if (phase !== 'trip' || !plan || !plan.choose(id)) return; S.play({ k: 'gold' }); msg((PERKS[id] || { name: 'Dodatkowe serce' }).name + ' w plecaku'); $('t-hearts').textContent = 'Serca: ' + '♥'.repeat(plan.hearts) + (plan.perks.length ? '  ' + plan.perks.map(k => PERKS[k].name).join(', ') : ''); drawOffer(); autoNext = 6; sendLobby(); }
function tally(end) { if (!plan || !plan.offer) return; const n = humans().filter(p => p.kind === 'pad' && p.on).length; if (!end && (votes.size < n || !n)) return drawOffer(); const c = plan.offer.map(id => [id, [...votes.values()].filter(v => v === id).length]), m = Math.max(...c.map(q => q[1])); perk(pick(c.filter(q => q[1] === m))[0]); }

function drawLessons() { const o = $('lessons'); o.textContent = ''; for (const [id, q] of school.q) { const p = players.get(id); if (!p) continue; const d = el('div', 'les'); d.style.setProperty('--c', COLORS[p.profile.color][0]); d.style.setProperty('--w', q.i / LESSONS.length * 100 + '%'); d.append(el('b', '', p.profile.name), school.text(id), el('i')); o.append(d); net.to(id, { t: 'les', i: q.i, n: LESSONS.length, s: school.text(id) }); } }
function toLobby() { plan = null; school = null; paused = false; tip = null; $('lessons').hidden = $('crowd').hidden = true; for (const p of [...players.values()]) if (p.kind === 'bot') players.delete(p.pid); else { p.ready = p.kind !== 'pad'; p.pts = 0; } phase = 'lobby'; attract(); show('lobby'); drawOpts(); cards(); looks(); sendLobby(); S.heat = 0; S.music('poczekalnia', 98, true); document.title = 'Napierniczanka'; }
// Gdy w małym meczu komuś zgaśnie telefon, gra czeka na niego i rusza sama, gdy wróci.
let waitFor = 0; function lostPad(p) { if (phase !== 'game' || paused || school || world.over || !world.byId.has(p.pid) || world.byId.get(p.pid).out || world.fighters.filter(f => f.id < 200).length > 4) return; pause(true); waitFor = p.pid; $('p-title').textContent = `Czekamy na: ${p.profile.name}`; $('p-text').textContent = 'Telefon stracił połączenie. Gra ruszy sama, gdy wróci.'; }
function pause(v) { if (phase !== 'game') return; paused = v; waitFor = 0; $('p-title').textContent = 'Pauza'; $('p-text').textContent = ''; $('pause').classList.toggle('on', v); sendLobby(); }
function attract() { const l = shuffle(WEAPON_IDS).slice(0, 6), map = pick(MAP_IDS.filter(m => MAPS[m].diff < 5 && !MAPS[m].dark)); l.forEach((_, i) => R.looks.set(300 + i, { color: i, hat: 'brak', gear: pick(GEAR_IDS), cls: pick(CLASS_IDS) })); world = new World({ map, mode: 'rzeznia', seed: 1 + Math.floor(Math.random() * 1e6), options: { time: 150, goal: 999, view: R.fit(640) }, players: l.map((weapon, i) => ({ id: 300 + i, name: '', bot: 3, weapon, gear: R.look(300 + i).gear, cls: R.look(300 + i).cls })) }); R.reset(world); }

function cmd(pid, c, v) {
  const p = players.get(pid); if (!p) return; const cap = pid === captain();
  if (c === 'ready') { p.ready = !!v; S.play({ k: 'ui' }); lobby(); } else if (c === 'team') { p.team = v == null ? null : cl(v | 0, 0, 3); lobby(); } else if (c === 'pause') pause(!paused);
  else if (c === 'clap' && opt.crowd && phase === 'game') { crowd.p += cl(v | 0, 0, 8) / (30 + 12 * watchers().length); S.play({ k: 'clap' }); } else if (c === 'vote' && crowd.vote && PRANK[v]) crowd.vote.by.set(pid, v);
  else if (c === 'tip' && tip && tip.open && !world.byId.has(pid) && tip.sides.some(s => s.id === v)) { tip.picks.set(pid, v); net.to(pid, { t: 'tipped', id: v }); } else if (c === 'perk' && phase === 'trip' && plan && plan.offer && plan.offer.includes(v)) { votes.set(pid, v); tally(); }
  if (!cap) return; if (c === 'opt' && phase === 'lobby' && v) setOpt(String(v.k), v.v); else if (c === 'start') { if (phase === 'title') begin(); if (phase === 'lobby') start(); } else if (c === 'school' && phase === 'lobby') rehearse(); else if (c === 'next') next(); else if (c === 'again') rematch(); else if (c === 'resume') pause(false); else if (c === 'quit' && paused) toLobby();
}

// ——— Pętla ———
// Wersja pokazowa na telefonie: kontroler leży na obrazie gry.
const touch = net.off && matchMedia('(pointer: coarse)').matches ? new Touch(b => { const p = players.get(101); if (p) packet(p.input, [101, ...b]); }, () => pause(!paused)) : null;
let cardI = 0, lobF = 0, prev = performance.now(), acc = 0, stT = 0; const inputs = new Map();
function step() { for (const f of world.fighters) { const p = players.get(f.id); if (f.bot) continue; f.away = !p || !p.on || p.kind === 'pad' && p.inAt && performance.now() - p.inAt > 3000; inputs.set(f.id, p ? toSim(p.input) : newIdle()); } world.step(inputs); if (school) school.step(world); }
function events(quiet) {
  for (const e of world.events) {
    R.event(e, world); if (quiet) continue; S.play(e); if (school) school.event(e); else moment(e); const f = e.id && world.byId.get(e.id);
    if (e.k === 'kill') { if (e.id < 100 && f && f.info) net.to(e.id, { t: 'v', ko: 1, h: deathHint(f.info), by: f.info.name }); if (e.by && e.by < 100) net.to(e.by, { t: 'v', won: 1, s: e.streak }); }
    else if (e.k === 'parry' || e.k === 'reflect') { if (e.id < 100) net.to(e.id, { t: 'v', par: 1 }); } else if (e.k === 'disarm' || e.k === 'glaze' || e.k === 'goo' || e.k === 'potato' || e.k === 'mold' || e.k === 'super' || e.k === 'clang' || e.k === 'feed' || e.k === 'ready') { if (e.id < 100) net.to(e.id, { t: 'it', n: { disarm: 'Straciłeś broń! Podnieś jakąś', glaze: 'Polewa Cię uratowała', goo: 'Lukier! Garda się klei', potato: 'MASZ ZAKALEC! Traf kogoś', mold: 'Jesteś pleśnią. Zarażaj!', super: 'Supermoc gotowa!', clang: 'Zbroja przyjęła cios', feed: 'Masz tarczę na jeden cios', ready: 'Katana gotowa do cięcia' }[e.k], hot: e.k === 'potato' ? 1 : 0 }); } else if (e.k === 'relay' && e.id < 100) net.to(e.id, { t: 'it', n: 'Twoja kolej!', hot: 1 }); else if (e.k === 'nope' && e.id < 100) net.to(e.id, { t: 'nope' }); else if (e.k === 'burn') S.heat = 1;
  } world.events.length = 0; if (school && school.fresh.length) { school.fresh.length = 0; S.play({ k: 'coin' }); drawLessons(); if (school.all && !world.over) { msg('Wszyscy umieją wszystko. Czas na prawdziwą bitwę!'); world.end([]); } }
}
function states() { // co 0,2 s, tylko gdy coś się zmieniło
  for (const f of world.fighters) { if (f.id >= 100) continue; const p = players.get(f.id); if (!p) continue; const w = f.w ? WEAPONS[f.w] : null, M = MODES[world.mode], m = { t: 'st', x: f.out ? 2 : f.act === 'dead' ? 1 : f.act === 'bench' ? 3 : 0, w: f.w || '', c: Math.ceil(f.cd / ((w && w.cd) || 180) * 6), p: f.w === 'wykalaczki' ? f.picks : null, u: world.o.supers ? f.sT > 0 ? -1 : Math.floor(f.sup / 10) : null, l: M.lives ? f.lives : null, s: world.wins ? world.wins.join(':') : world.pts ? world.pts.join(':') : f.score }, j = JSON.stringify(m); if (p.last !== j) { p.last = j; net.to(f.id, m); } }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.min(.1, (now - prev) / 1000); prev = now; if (!world) return; locals(); const quiet = !inMatch();
  if (phase === 'intro') { introT -= raw; const n = Math.ceil(introT - .6); if (n !== countN && n <= 3) { countN = n; $('count').textContent = n > 0 ? n : 'SIEKAĆ!'; S.play({ k: n > 0 ? 'count' : 'go' }); if (n === 1) $('intro').querySelector('.box').style.visibility = 'hidden'; } if (introT <= .6) { show('game'); $('intro').classList.add('on'); setTimeout(() => { if (phase === 'game') $('intro').classList.remove('on'); }, 550); for (const p of players.values()) p.input = { ...newInput(), c: p.input.c, x: p.input.x, y: p.input.y }; acc = 0; stT = 1; sendLobby(); setTimeout(() => { if (tip && tip.open) { tip.open = false; for (const p of watchers(true)) net.to(p.pid, tipMsg()); } }, 9000); } }
  const fast = world.sp.has('imbir') ? 1.25 : 1, slow = phase === 'game' && world.over && endT < .9 ? .3 : 1; if (!paused && phase !== 'intro') { acc += raw * fast * slow; let n = 0; while (acc >= 1 / 60 && n++ < 6) { acc -= 1 / 60; step(); events(quiet); } if (n >= 6) acc = 0; }
  if (phase === 'game' && !paused) { reel.grab(); if (best && best.wait > 0 && (best.wait -= raw * 60) <= 0) best.film = reel.take(); crowdStep(raw); if (world.over) { endT += raw; if (best && !best.film && endT > 1) best.film = reel.take(); if (endT > (school ? 1.4 : 3)) return finish(); } }
  if (quiet && world.over) attract(); if (phase !== 'lobby' && phase !== 'trip' || ++lobF % 2 === 0) R.draw(world, paused ? 0 : raw * slow, { plain: quiet });
  if (touch) { const p = players.get(101); touch.sync(inMatch() && !paused, world && world.byId.get(101), p && COLORS[p.profile.color][0], !!(world && world.o.supers)); }
  if (phase === 'lobby') { const l = [...players.values()].filter(p => p.cv && p.cv.isConnected); for (let i = 0; i < Math.min(l.length, 3); i++) stage(l[cardI++ % l.length], now / 1000); if (clP) face($('c-cv'), clP.profile, now / 1000, clP.profile.weapon); }
  if (phase === 'results') { podT += raw; podium(); film(); if (autoNext > 0) { autoNext -= raw; $('next').textContent = `${plan && plan.kind === 'drabinka' ? 'Następny pojedynek' : 'Następna runda'} (${Math.max(0, Math.ceil(autoNext))})`; if (autoNext <= 0) next(); } } if (phase === 'trip') { granny(now / 1000); if (autoNext > 0) { autoNext -= raw; if (!plan.offer) $('t-go').textContent = `Ruszamy (${Math.max(0, Math.ceil(autoNext))})`; if (autoNext <= 0) { if (plan.offer) tally(true); else next(); } } }
  if ((stT += raw) > .2 && phase === 'game') { stT = 0; states(); }
}
const face = (c, look, t, w, over = {}) => { if (c.width !== 96) { c.width = 96; c.height = 70; } portrait(c, look, { w, guard: [1, 1, 0, 2][Math.floor(t * .7) % 4], gEff: [1, 1, 0, 2][Math.floor(t * .7) % 4], ...over }, t, 1); };
function stage(p, t) { face(p.cv, R.look(p.pid), t + p.pid, p.profile.weapon, p.ready && p.kind === 'pad' ? { act: 'win', t: Math.floor(t * 60) % 600 } : {}); }
function podium() { const c = $('podium'), w = 300, h = 120; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); for (const [i, x] of [[1, 88], [2, 212], [0, 150]]) { const q = podium3[i]; if (!q) continue; const H = [40, 28, 18][Math.min(2, q.place - 1)]; const up = cl(podT * 2.4 - (2 - i) * .6, 0, 1), y = h - H * up; g.fillStyle = '#2a1218'; g.fillRect(x - 32, y - 1, 64, H + 2); g.fillStyle = ['#e58fa8', '#f0c88a', '#c47a3a'][Math.min(2, q.place - 1)]; g.fillRect(x - 31, y, 62, H); g.fillStyle = '#fff6e6'; g.fillRect(x - 31, y, 62, 4); for (let k = 0; k < 62; k += 6) g.fillRect(x - 31 + k, y + 4, k > 57 ? 2 : 4, 1 + (k * 7 % 5)); if (up <= 0) continue; const s = sprite(q.look, idle({ act: 'win', t: Math.floor(podT * 60) + i * 13, w: q.w || 'rozen' }), podT + i); g.drawImage(s.cv, x - OX, Math.round(y - OY), BW, BH); } g.fillStyle = '#2a1218'; g.textAlign = 'center'; g.font = '700 12px Tiny'; for (const [i, x, H] of [[1, 88, 26], [2, 212, 16], [0, 150, 40]]) if (podium3[i]) g.fillText(podium3[i].place, x, h - H * cl(podT * 2.4 - (2 - i) * .6, 0, 1) + 15); if (podium3[0] && podium3[0].cry && podT > 1.1) { const s = podium3[0].cry; g.font = '400 13px Jersey'; const tw = Math.ceil(g.measureText(s).width) + 10; g.fillStyle = '#2a1218'; g.fillRect(150 - tw / 2 - 1, 1, tw + 2, 17); g.fillStyle = '#fff6e6'; g.fillRect(150 - tw / 2, 2, tw, 15); g.fillStyle = '#2a1218'; g.fillText(s, 150, 14); } }
function film() { const f = best && best.film; if (!f || !f.length) return; const c = $('replay'), i = Math.floor(podT * 13) % (f.length + 10), q = f[Math.min(i, f.length - 1)]; if (c.width !== q.width) { c.width = q.width; c.height = q.height; } c.getContext('2d').drawImage(q, 0, 0); }
function granny(t) { const c = $('t-gran'), g = c.getContext('2d'); g.clearRect(0, 0, 24, 28); R.granny(g, 1, 3, 1, t % 6); }

// ——— Kod QR, start ———
let info = null, ipIdx = 0; function drawQR(url) { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), s = Math.floor(400 / (n + 4)), o = Math.floor((400 - n * s) / 2), g = $('qr').getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400); g.fillStyle = '#2a1218'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(o + x * s, o + y * s, s, s); }
async function address() { if (net.off) { $('join').hidden = true; return; } const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname); let base = location.origin; try { info = await (await fetch('/info')).json(); } catch { } if (local && info && info.addresses.length) { const a = info.addresses[ipIdx % info.addresses.length]; base = `http://${a.address}:${info.port}`; $('ip').hidden = info.addresses.length < 2; } $('url').textContent = base.replace('http://', '') + '/p'; drawQR(base + '/p'); if (local && info && !info.addresses.length) msg('Nie widzę sieci lokalnej. Połącz komputer z Wi-Fi i odśwież stronę.'); }
function begin() { if (phase !== 'title') return; S.start(); if (net.off && !players.has(101)) { addLocal(101, touch ? 'touch' : 'kb', 'Ty'); if (opt.plan === 'mecz' && !opt.bots) { setOpt('bots', 1); setOpt('botLevel', 1); } } show('lobby'); drawOpts(); cards(); sendLobby(); S.music('poczekalnia', 98, true); }
$('go').onclick = begin; $('start').onclick = start; $('school').onclick = rehearse; $('next').onclick = $('t-go').onclick = next; $('again').onclick = rematch; $('ip').onclick = () => { ipIdx++; address(); };
$('addkb').onclick = () => { const pid = !players.has(101) ? 101 : !players.has(102) ? 102 : 0; if (pid) addLocal(pid, 'kb', 'Klawisz ' + (pid - 100)); else msg('Na jednej klawiaturze mieszczą się dwie osoby'); $('addkb').blur(); };
$('full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => msg('Naciśnij F11, żeby włączyć pełny ekran')); };
$('snd').onclick = () => { const s = S.on ? (S.mus ? 1 : 2) : 0; S.volume(s === 0 ? .5 : 0, s !== 2); $('snd').textContent = ['Dźwięk: wł.', 'Dźwięk: bez muzyki', 'Dźwięk: wył.'][s]; };
$('pause').onclick = e => { const c = e.target.dataset.c; if (c === 'resume') pause(false); if (c === 'quit') { paused = false; toLobby(); } };
addEventListener('resize', () => { if (world) { const v = R.fit(R.want); world.view = v; } });
document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'game' && !world.over) pause(true); });
if (navigator.wakeLock) { const wl = () => navigator.wakeLock.request('screen').catch(() => { }); wl(); document.addEventListener('visibilitychange', () => { if (!document.hidden) wl(); }); }
window.__gra = { get world() { return world; }, get phase() { return phase; }, get plan() { return plan; }, get school() { return school; }, get tip() { return tip; }, crowd, players, opt, R, S, start, setOpt, toLobby, next, rehearse, finish };
Promise.all([document.fonts.load("20px Jersey", 'Aą'), document.fonts.load("700 20px Tiny", 'Aą')]).catch(() => { }).finally(() => { document.querySelectorAll('.logo').forEach(c => logo(c)); attract(); address(); net.open(); requestAnimationFrame(frame); });
