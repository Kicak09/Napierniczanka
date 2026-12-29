// Połączenie ekranu z serwerem. Bez serwera (wersja pokazowa) wszystko po cichu wpada w próżnię.
export class Net {
  constructor(on) { this.on = on; this.retry = 400; this.off = !!window.DEMO; }
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  to(pid, m) { if (pid < 100) this.send({ t: 'to', pid, m }); } all(m) { this.send({ t: 'all', m }); } kick(pid) { this.send({ t: 'kick', pid }); }
  open(take) {
    if (this.off) return; const ws = this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?role=host${take ? '&take=1' : ''}`); ws.binaryType = 'arraybuffer'; let stop = false;
    ws.onmessage = e => { if (typeof e.data !== 'string') return this.on.pad(new Uint8Array(e.data)); const m = JSON.parse(e.data); if (m.t === 'busy' || m.t === 'replaced') { stop = true; this.on.busy(m.t); } else { if (m.t === 'host') this.retry = 400; this.on.msg(m); } };
    ws.onclose = () => { if (!stop) { setTimeout(() => this.open(true), this.retry); this.retry = Math.min(4000, this.retry * 1.6); } };
  }
}
