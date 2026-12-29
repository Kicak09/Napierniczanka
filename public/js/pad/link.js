// Połączenie telefonu z komputerem. Pilnuje się samo: gdy zapada cisza, otwiera drugie łącze obok,
// a stare trzyma, dopóki nowe się nie odezwie. Dzięki temu gra nie gubi nikogo przy słabym Wi-Fi.
export class Link {
  constructor(token, on) { this.token = token; this.on = on; this.ws = this.nx = null; this.nxAt = this.rx = this.tick = this.echoAt = 0; this.stopped = false; this.reT = 0; this.ping = 0; this.weak = false; this.retry = 300; this.tv = true; setInterval(() => this.watch(), 1000); addEventListener('online', () => this.wake()); addEventListener('pageshow', e => { if (e.persisted) this.wake(); }); }
  get ok() { return !!this.ws && this.ws.readyState === 1; } get busy() { return this.ws ? this.ws.bufferedAmount : 0; }
  send(m) { if (this.ok) this.ws.send(m instanceof Uint8Array ? m : JSON.stringify(m)); }
  kill(o) { if (o) { o.onmessage = o.onclose = o.onerror = null; try { o.close(); } catch { } } }
  drop() { clearTimeout(this.reT); this.reT = 0; this.kill(this.ws); this.kill(this.nx); this.ws = this.nx = null; }
  stop(s) { this.stopped = true; this.drop(); this.on.conn(s); } resume() { if (!this.stopped) return; this.stopped = false; this.retry = 300; this.drop(); this.open(); }
  later(ms, s) { if (this.stopped || this.reT) return; this.on.conn(s || 'Łączę ponownie'); this.reT = setTimeout(() => { this.reT = 0; this.open(); }, ms * (.7 + Math.random() * .6)); }
  lost(s) { if (s === this.nx) this.nx = null; else if (s === this.ws) this.ws = null; else return; if (!this.ws && !this.nx) { this.later(this.retry); this.retry = Math.min(3000, this.retry * 1.5); } }
  idle() { return this.tv ? '' : 'Czekam na ekran gry'; }
  watch() {
    const t = performance.now(); if (t - this.tick > 3500) this.rx = Math.max(this.rx, t - 3000); this.tick = t; if (this.stopped) return; if (!this.ws) { if (this.nx ? t - this.nxAt > 9000 : !this.reT) this.open(); return; }
    if (t - this.echoAt > 1900) { this.echoAt = t; if (!this.busy) this.send({ t: 'echo', at: t }); } if (t - this.rx > 3500 && !this.weak) { this.weak = true; this.on.conn('Słabe Wi-Fi, chwileczkę'); this.on.net(null); } if (t - this.rx > 4500 && (!this.nx || t - this.nxAt > 7000)) this.open();
  }
  wake() { if (document.hidden || this.stopped) return; this.retry = 300; if (!this.ws) { if (!this.nx) { clearTimeout(this.reT); this.reT = 0; this.open(); } return; } this.rx = Math.min(this.rx, performance.now() - 2500); this.echoAt = performance.now(); this.send({ t: 'echo', at: this.echoAt }); }
  open() {
    this.kill(this.nx); this.nxAt = performance.now(); const me = this.nx = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?role=pad&token=${encodeURIComponent(this.token)}`); me.binaryType = 'arraybuffer';
    me.onmessage = e => {
      if (me !== this.ws && me !== this.nx) return; const m = JSON.parse(e.data); if (me === this.ws && this.nx && m.t === 'elsewhere') return; if (me === this.nx) { this.kill(this.ws); this.ws = this.nx; this.nx = null; } this.rx = performance.now(); if (this.weak) { this.weak = false; this.on.conn(this.idle()); }
      switch (m.t) {
        case 'echo': { const ms = performance.now() - m.at; this.ping = this.ping ? this.ping * .6 + ms * .4 : ms; return this.on.net(this.ping); }
        case 'hi': this.retry = 300; this.tv = m.tv; this.on.conn(this.idle()); return this.on.msg(m); case 'tv': this.tv = m.on; this.on.conn(m.on ? '' : 'Ekran gry się rozłączył, czekam'); return this.on.msg(m);
        case 'full': this.drop(); return this.later(5000, 'Komplet: 16 graczy już gra. Czekam na miejsce.'); case 'kicked': this.on.msg(m); return this.stop('Gospodarz usunął Cię z gry. Dotknij tutaj, aby wrócić.'); case 'elsewhere': this.on.msg(m); return this.stop('Grasz teraz w innej karcie. Dotknij, aby grać tutaj.');
        default: this.on.msg(m);
      }
    };
    me.onclose = () => this.lost(me);
  }
}
