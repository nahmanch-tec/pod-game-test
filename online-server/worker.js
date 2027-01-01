// RacePod online test server (Cloudflare). One Durable Object = one room of up to 20 players.
import { Room, MAX } from './room.js';
import { Race, SEATS } from './race.js';
const CODE = /^[A-Z0-9]{3,6}$/, mk = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (v) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v % 32]).join('');
export default {
  async fetch(req, env) {
    const u = new URL(req.url); if (req.headers.get('Upgrade') !== 'websocket') return new Response('RacePod online is running.');
    const o = req.headers.get('Origin') || ''; if (env.ORIGINS && !env.ORIGINS.split(',').includes(o)) return new Response('no', { status: 403 });
    /* the multiplayer race: ?w=0..4 finds a public race, &new=1 opens a private room, ?room=CODE joins a friend */
    if (u.pathname === '/race') { const pro = u.searchParams.get('pro') ? 1 : 0, w = Math.min(4, Math.max(0, u.searchParams.get('w') | 0)); let c = (u.searchParams.get('room') || '').toUpperCase(), k = 'code'; if (!CODE.test(c)) { k = u.searchParams.get('new') ? 'new' : 'pub'; c = k === 'new' ? mk() : await (await env.RACELOBBY.get(env.RACELOBBY.idFromName('main')).fetch('https://l/find?w=' + (w + 10 * pro))).text(); } u.searchParams.set('room', c); u.searchParams.set('k', k); u.searchParams.set('w', w); return env.RACE.get(env.RACE.idFromName((k === 'pub' ? 'P-' : 'F-') + c)).fetch(new Request(u, req)); }
    let code = (u.searchParams.get('room') || '').toUpperCase();
    if (!CODE.test(code)) { const l = await env.LOBBY.get(env.LOBBY.idFromName('main')).fetch('https://l/find'); code = await l.text(); }
    u.searchParams.set('room', code); return env.ROOM.get(env.ROOM.idFromName(code)).fetch(new Request(u, req));
  },
};
/* finds a room with a free place */
export class Lobby {
  constructor(state) { this.r = new Map(); }
  async fetch(req) { const u = new URL(req.url); if (u.pathname === '/count') { const c = u.searchParams.get('c'), n = +u.searchParams.get('n'); n ? this.r.set(c, n) : this.r.delete(c); return new Response('ok'); } let best = null; for (const [c, n] of this.r) if (n < MAX - 2 && (!best || n > this.r.get(best))) best = c; if (!best) { best = mk(); this.r.set(best, 1); } return new Response(best); }
}
export class RoomDO {
  constructor(state, env) { this.env = env; this.ws = new Map(); this.room = null; this.timer = null; }
  count() { this.env.LOBBY.get(this.env.LOBBY.idFromName('main')).fetch(`https://l/count?c=${this.code}&n=${this.ws.size}`).catch(() => {}); }
  async fetch(req) {
    const u = new URL(req.url), [a, s] = Object.values(new WebSocketPair()); s.accept(); this.code = u.searchParams.get('room');
    this.room ||= new Room((id, m) => { const w = this.ws.get(id); if (!w) return; if (m[0] === 'you') m = [...m.slice(0, 4), this.code, m[4]]; try { w.send(JSON.stringify(m)); } catch {} });
    let id = 0; const join = () => { id = this.room.nid; this.ws.set(id, s); const g = this.room.join({ n: u.searchParams.get('n'), pod: u.searchParams.get('pod') }); if (!g) { this.ws.delete(id); s.close(4001, 'full'); return; } this.count(); }; join();
    const out = () => { if (!this.ws.delete(id)) return; this.room.leave(id); this.count(); if (!this.ws.size) { clearInterval(this.timer); this.timer = null; this.room = null; } };
    let n = 0, t0 = Date.now(); s.addEventListener('message', (e) => { if (typeof e.data !== 'string' || e.data.length > 300) return; const t = Date.now(); if (t - t0 > 1000) { t0 = t; n = 0; } if (++n > 60) return; try { this.room?.msg(id, JSON.parse(e.data)); } catch {} });
    s.addEventListener('close', out); s.addEventListener('error', out);
    if (!this.timer) { let last = Date.now(); this.timer = setInterval(() => { const t = Date.now(); this.room?.tick(Math.min(0.5, (t - last) / 1000)); last = t; }, 1000 / 12); }
    return new Response(null, { status: 101, webSocket: a });
  }
}

/* public races that wait for players, one list for each world. An entry that says nothing for 30 seconds is gone */
export class RaceLobby {
  constructor() { this.r = new Map(); }
  async fetch(req) { const u = new URL(req.url), w = +u.searchParams.get('w'), t = Date.now(); if (u.pathname === '/set') { const c = u.searchParams.get('c'), n = +u.searchParams.get('n'); n ? this.r.set(c, { w, n, t }) : this.r.delete(c); return new Response('ok'); }
    let best = null; for (const [c, q] of this.r) { if (t - q.t > 30000) this.r.delete(c); else if (q.w === w && q.n < SEATS && (!best || q.n > this.r.get(best).n)) best = c; } if (best) this.r.get(best).n++; else { best = mk(); this.r.set(best, { w, n: 1, t }); } return new Response(best); }
}
export class RaceDO {
  constructor(state, env) { this.env = env; this.ws = new Map(); this.race = null; this.timer = null; }
  tell() { const r = this.race; if (!this.pub) return; const n = r && r.open() ? this.ws.size : 0; this.env.RACELOBBY.get(this.env.RACELOBBY.idFromName('main')).fetch(`https://l/set?c=${this.code}&w=${this.w + 10 * this.pro}&n=${n}`).catch(() => {}); }
  async fetch(req) {
    const u = new URL(req.url), g = (k) => u.searchParams.get(k), [a, s] = Object.values(new WebSocketPair()), res = new Response(null, { status: 101, webSocket: a }); s.accept(); const k = g('k');
    if (k === 'code' && !this.race) { s.close(4004, 'no room'); return res; }
    if (!this.race) { this.code = g('room'); this.w = +g('w'); this.pro = g('pro') ? 1 : 0; this.pub = k === 'pub'; this.race = new Race({ w: this.w, pro: this.pro, pub: this.pub, code: this.code, changed: () => this.tell(), send: (id, m) => { try { this.ws.get(id)?.send(JSON.stringify(m)); } catch {} } }); }
    const r = this.race; let id = r.nid; this.ws.set(id, s); if (!r.join(g('n'), g('look'))) { this.ws.delete(id); s.close(4001, 'full'); return res; }
    const out = () => { if (!this.ws.delete(id)) return; r.leave(id); if (!this.ws.size) { clearInterval(this.timer); this.timer = null; this.race = null; this.tell(); } };
    let n = 0, t0 = Date.now(); s.addEventListener('message', (e) => { if (typeof e.data !== 'string' || e.data.length > 300) return; const t = Date.now(); if (t - t0 > 1000) { t0 = t; n = 0; } if (++n > 40) return; try { r.msg(id, JSON.parse(e.data)); } catch {} });
    s.addEventListener('close', out); s.addEventListener('error', out);
    if (!this.timer) { let last = Date.now(); this.timer = setInterval(() => { const t = Date.now(); this.race?.tick(Math.min(0.5, (t - last) / 1000)); last = t; }, 50); }
    return res;
  }
}
