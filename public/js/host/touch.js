// Gra solo na jednym ekranie dotykowym (wersja pokazowa): ten sam kontroler co w telefonie, położony na obrazie gry.
import { Ctl } from '../pad/ctl.js';
import { drawCookie, drawRing, drawKnob } from '../pad/art.js';
import { WEAPONS } from '../data/weapons.js';
import { COLORS } from '../data/cosmetics.js';
const B = k => `<div class="b" id="b-${k}"><canvas width="44" height="44"></canvas><em>${{ a: 'CIOS', s: 'MOC', j: 'SKOK', d: 'UNIK', u: 'RZUT', p: 'SUPER' }[k]}</em></div>`;
export class Touch {
  constructor(onPacket, onPause) {
    const s = document.createElement('div'); s.id = 'touch'; s.innerHTML = `<div id="menu" hidden></div><div id="sheet" hidden></div><section id="ctl" hidden><button id="opt" aria-label="Pauza">II</button><div id="stick"><canvas id="ring" width="48" height="48"></canvas><canvas id="knob" width="24" height="24"></canvas></div>${['p', 'u', 'd', 's', 'j', 'a'].map(B).join('')}<div id="ed" hidden><button id="ed-m"></button><b id="ed-n"></b><button id="ed-p"></button><button id="ed-r"></button><button id="ed-ok"></button></div></section><div id="safe"></div>`; document.body.append(s); document.body.classList.add('touch');
    this.color = COLORS[0][0]; drawKnob(document.getElementById('knob')); const ring = n => drawRing(document.getElementById('ring'), n, this.color); ring(1); document.getElementById('opt').onclick = onPause;
    this.ctl = new Ctl({ size: 1.06, pos: {}, float: true, flip: false, embed: true }, { ok: true, busy: 0, ping: 0, send: onPacket }, { vib: n => { try { if (navigator.vibrate) navigator.vibrate(n); } catch { } }, save() { }, guard: ring }); this.key = '';
  }
  sync(on, f, color, sup) { if (this.ctl.sup !== sup) { this.ctl.sup = sup; this.ctl.layout(); } if (on !== this.ctl.playing) { this.ctl.play(on); this.color = color || this.color; this.ctl.g = null; this.ctl.guard(); } if (!on || !f) return; const w = f.w, c = Math.ceil(f.cd / ((WEAPONS[w] || {}).cd || 180) * 6), u = sup ? f.sT > 0 ? 0 : Math.floor(f.sup / 10) : 0, k = w + '/' + c + '/' + u; if (k === this.key) return; this.key = k; for (const q of ['a', 's', 'j', 'd', 'u']) drawCookie(document.querySelector(`#b-${q} canvas`), q, q === 's' ? 1 - c / 6 : q === 'u' && !w ? 0 : 1, WEAPONS[w] ? w : w ? 'walek' : null); drawCookie(document.querySelector('#b-p canvas'), 'p', u / 10, f.power); document.getElementById('b-p').classList.toggle('full', u === 10); }
}
