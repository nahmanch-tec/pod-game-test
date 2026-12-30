// RacePod online test server (Cloudflare). One Durable Object = one room of up to 20 players.
import { Room, MAX } from './room.js';
const CODE = /^[A-Z0-9]{3,6}$/, mk = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (v) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v % 32]).join('');
export default {
  async fetch(req, env) {
    const u = new URL(req.url); if (req.headers.get('Upgrade') !== 'websocket') return new Response('RacePod online is running.');
    const o = req.headers.get('Origin') || ''; if (env.ORIGINS && !env.ORIGINS.split(',').includes(o)) return new Response('no', { status: 403 });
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
