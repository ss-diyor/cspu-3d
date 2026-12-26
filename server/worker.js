/* CSPU 3D: the server for playing together.
   It only passes messages between the players of one room and keeps nothing: no accounts, no log, no storage.
     wss://<address>/xona/ABC234      one room, up to 10 players
   player -> server                          server -> player
     j{"n":name,"c":figure,"k":key}  join      h{"id":..,"p":[..],"d":..}   you are in; who else is here
     s<numbers>                      where I am  s<id>:<numbers>            where a friend is
     m<text>                         chat        m<id>:<text>
     d<hour>,<runs>                  time of day d<id>:<hour>,<runs>
                                                 j{"id":..,"n":..,"c":..}   somebody came (or changed name)
                                                 l<id>                      somebody left */
import { DurableObject } from 'cloudflare:workers';

const MAX = 10, STATE = /^s[-0-9.,]{1,160}$/, TIME = /^d\d{1,2}(\.\d{1,3})?,[01]$/, CODE = /^\/xona\/([A-Z2-9]{4,10})$/;
/* pages that may use this server; an address of your own can be added here */
const PAGES = [/^https:\/\/ss-diyor\.github\.io$/, /^null$/, /^file:\/\//, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const clean = (s, n) => String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = CODE.exec(url.pathname);
    if (url.pathname === '/') return new Response('CSPU 3D server ishlayapti', { headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' } });
    if (!m) return new Response('Bunday xona yoʻq', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket kerak', { status: 426 });
    if (!PAGES.some(p => p.test(req.headers.get('Origin') || ''))) return new Response('Bu sahifaga ruxsat yoʻq', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.last = new Map(); this.day = null; this.pace = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));       // answered without waking the room
  }
  /* what is known about a socket survives a nap of the room */
  who() { const r = []; for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a && a.id && w.readyState === 1) r.push([w, a]); } return r; }
  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX + 4) return new Response('Xona toʻla', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ id: 0 });
    return new Response(null, { status: 101, webSocket: client });
  }
  say(text, but) { for (const [w] of this.who()) if (w !== but) try { w.send(text); } catch {} }
  /* at most 25 messages a second from one player, and 6 chat lines in 10 seconds */
  fast(w, chat) { const t = Date.now(); let p = this.pace.get(w); if (!p) this.pace.set(w, p = { n: 50, c: 6, t }); const dt = (t - p.t) / 1000; p.t = t; p.n = Math.min(50, p.n + dt * 25); p.c = Math.min(6, p.c + dt * .6); if ((p.n -= 1) < 0) { p.bad = (p.bad || 0) + 1; return true; } if (chat) { if (p.c < 1) return true; p.c -= 1; } return false; }
  webSocketMessage(w, msg) {
    if (typeof msg !== 'string' || msg.length > 400) return w.close(4002, 'notoʻgʻri xabar'); const a = w.deserializeAttachment() || { id: 0 }, k = msg[0];
    if (this.fast(w, k === 'm')) { if (this.pace.get(w).bad > 200) w.close(4003, 'juda koʻp xabar'); return; }
    if (k === 'j') return this.join(w, a, msg); if (!a.id) return w.close(4002, 'avval ism kerak');
    if (k === 's' && STATE.test(msg)) { const s = msg.slice(1); this.last.set(a.id, s); this.say(`s${a.id}:${s}`, w); }
    else if (k === 'm') { const t = clean(msg.slice(1), 120); if (t) this.say(`m${a.id}:${t}`); }
    else if (k === 'd' && TIME.test(msg) && parseFloat(msg.slice(1)) < 24) { this.day = [msg.slice(1), Date.now()]; for (const [o, b] of this.who()) o.serializeAttachment({ ...b, day: this.day }); this.say(`d${a.id}:${msg.slice(1)}`, w); }
  }
  join(w, a, msg) {
    let q; try { q = JSON.parse(msg.slice(1)); } catch { return w.close(4002, 'notoʻgʻri xabar'); } if (!q || typeof q !== 'object') return w.close(4002, 'notoʻgʻri xabar');
    const all = this.who(), key = clean(q.k, 24), n = clean(q.n, 16) || 'Mehmon', c = Math.max(0, Math.min(31, q.c | 0));
    if (a.id) { a = { ...a, n, c }; w.serializeAttachment(a); return this.say('j' + JSON.stringify({ id: a.id, n, c }), w); }
    for (const [o, b] of all) if (key && b.k === key) { o.serializeAttachment({ id: 0 }); this.last.delete(b.id); this.say('l' + b.id); try { o.close(4000, 'boshqa oynada ochildi'); } catch {} }    // the same player came back after a break
    const now = this.who(); if (now.length >= MAX) return w.close(4001, 'xona toʻla'); const used = new Set(now.map(([, b]) => b.id)); let id = 1; while (used.has(id)) id++;
    let d = null; if (!this.day) this.day = (now.map(([, b]) => b.day).filter(Boolean).sort((p, q) => q[1] - p[1])[0]) || null; if (this.day) { const [h, r] = this.day[0].split(','); d = [(parseFloat(h) + (r === '1' ? (Date.now() - this.day[1]) / 60000 : 0)) % 24, +r]; }
    w.serializeAttachment({ id, n, c, k: key, day: this.day }); w.send('h' + JSON.stringify({ id, d, p: now.map(([, b]) => ({ id: b.id, n: b.n, c: b.c, s: this.last.get(b.id) || '' })) })); this.say('j' + JSON.stringify({ id, n, c }), w);
  }
  gone(w) { const a = w.deserializeAttachment(); this.pace.delete(w); if (!a || !a.id) return; w.serializeAttachment({ id: 0 }); this.last.delete(a.id); this.say('l' + a.id, w); if (!this.who().length) this.day = null; }
  webSocketClose(w, code) { this.gone(w); try { w.close(code === 1005 || code === 1006 ? 1000 : code, ''); } catch {} }
  webSocketError(w) { this.gone(w); }
}
