/* The multiplayer race on the phone: joins a room, sends where you are, and moves the other pods.
   Without an internet line the same room runs here, with robots only. */
import { Race, WORLD, SEATS, FAST } from './race.js?v=100';
import { LEVELS, makeLevel } from './levels.js?v=100';
import { pack } from './looks.js?v=100';
const SERVER = 'wss://racepod-online.racepod.workers.dev/race', NAMES = ['Sky City', 'Crystal Canyon', 'Neon Reactor', 'Frozen Frontier', 'Lava Frontier'];
/** the 5 levels of a world, one behind the other, as one long road. The last one brings the big end */
/* the sky of a PRO race: night and storms */
const PSKY = [['night', 'storm', 'night'], ['tempest', 'heart', 'tempest'], ['dark', 'plasma', 'dark'], ['blizzard', 'polar', 'blizzard'], ['ash5', 'erupt5', 'final5']];
export function worldRace(w, pro = 0) {
  const L = [0, 1, 2, 3, 4].map((i) => LEVELS[w * 5 + i]), S = [], sky = []; let len = 0; L.forEach((d, i) => { const D = makeLevel({ ...d, learn: false, len: 2300, sky: 0, k0: 0.1 + 0.05 * i, k1: Math.min(0.75, d.k1), fin: i < 4 ? () => [] : d.fin }); sky.push(...d.sky.map(([s, n]) => [len + (s / d.len) * 2300, n])); for (const q of D.sections) { S.push(q); len += q.len; } });
  const m = L[2], q = WORLD[w], F = pro ? FAST : 1; if (pro) { sky.length = 0; PSKY[w].forEach((n, i) => sky.push([(len * i) / 3, n])); } return { ...L[0], tint: L[0].tint, id: w + 1 + '.M', multi: true, learn: false, name: NAMES[w], len, sky, sections: S, v0: q[1] * F, v1: q[2] * F, pro, ...(pro && w === 3 ? { storm: 1 } : pro && w === 4 ? { ash: 1 } : {}), out: 1e6, beam: 1e9, rage: [m.rage[0] + 4, (m.rage[1] || 20) + 6], gold: L[4].gold, heat: 1.6, seed: 700 + w };
}
export function initMulti(X) {
  const { G, RV, FOES, UI, save, snd, toast } = X, N = { on: false, ph: '', w: 0, id: 0, pro: 0, code: '', pub: true, list: [], host: 0, left: null, rows: [], times: {}, seats: [], me: 0, off: false }; let ws = null, loc = null, timer = 0, tries = 0, sendT = 0, count = 0, gen = 0, cq = {};
  const send = (m) => { if (loc) loc.msg(1, m); else if (ws?.readyState === 1) ws.send(JSON.stringify(m)); }, page = () => UI.cur, draw = () => { if (['mroom', 'mend'].includes(page())) UI.render(); };
  function close() { gen++; clearInterval(timer); timer = 0; loc = null; if (ws) { const w = ws; ws = null; try { w.close(); } catch {} } }
  /* the room on this phone: only robots */
  function alone(w) { close(); N.off = true; const l = (loc = new Race({ w, pro: N.pro, pub: true, wait: 4, send: (id, m) => { const g = gen; setTimeout(() => { if (g === gen) got(m); }, 0); } })); let last = performance.now(); l.join(save.name, mine()); if (!window.__TEST) timer = setInterval(() => { const t = performance.now(); l.tick(Math.min(0.5, (t - last) / 1000)); last = t; }, 50); }
  /* how: 'pub' (race now), 'new' (private room), or the code of a friend */
  const mine = () => pack(N.pro ? { ...save, pod: save.proPod || 'falcon' } : save);
  function join(how, w = N.w, pro = N.pro) { N.pro = pro ? 1 : 0;
    close(); Object.assign(N, { w, ph: 'join', off: false, list: [], left: null, code: '', pub: how === 'pub', how, err: '', host: 0, id: 0 }); X.show('mroom'); const base = window.__RACE || SERVER, u = `${base}?w=${w}&n=${encodeURIComponent(save.name || 'Player')}&look=${mine()}` + (N.pro ? '&pro=1' : '') + (how === 'pub' ? '' : how === 'new' ? '&new=1' : '&room=' + how), g = gen; let ok = false; let s;
    const bad = (c) => { if (g !== gen) return; if (ok) return lost(); if (c === 4001 && how === 'pub' && tries++ < 3) return join(how, w, N.pro); ws = null; if (how === 'pub') return alone(w); close(); N.ph = 'err'; N.err = c === 4004 ? 'This room is closed. Ask your friend for a new code.' : c === 4001 ? 'This room is full.' : 'No internet line. Please try again.'; draw(); };
    if (navigator.onLine === false && !window.__RACE) return bad(0); try { s = ws = new WebSocket(u); } catch { return bad(0); } const wait = setTimeout(() => { if (!ok && g === gen) { try { s.close(); } catch {} bad(0); } }, 7000);
    s.onmessage = (e) => { if (g !== gen) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (!ok) { ok = true; tries = 0; clearTimeout(wait); } got(m); }; s.onclose = (e) => { clearTimeout(wait); bad(e.code); }; s.onerror = () => {};
  }
  /* the line broke. In a race: go on with robots until the finish; the places are counted here */
  function lost() { const run = ['load', 'grid', 'run'].includes(N.ph) && N.on; ws = null; if (!run) { gen++; if (N.ph === 'end' || N.ph === 'fin') return; N.ph = 'err'; N.err = 'The line is gone. Please try again.'; draw(); return; }
    close(); N.off = true; toast('LINE LOST. YOU RACE ROBOTS NOW', 2.4); const l = (loc = new Race({ w: N.w, pro: N.pro, pub: true, send: (id, m) => { const g = gen; setTimeout(() => { if (g === gen) got(m); }, 0); } })); l.pl.set(1, { n: N.seats[N.me][0] }); l.nid = 2; l.phase = 'run'; l.t = 1000; l.t0 = 1000 - Math.max(0, G.t); l.first = null; l.ref = G.s - 10;
    l.seats = N.seats.map(([n], i) => { const r = RV.l.find((q) => q.sid === i), me = i === N.me; return { id: me ? 1 : 0, n, k: N.seats[i][2], bot: !me, s: me ? G.s : r.fin ? WORLD[N.w][0] : r.s, u: 0, y: 1.4, l: 0, v: 40, time: N.times[i] ?? null, safe: 0, hitAt: 0, slow: 0, ph: i * 1.9, at: 1000, ready: true }; }); l.order = l.seats.filter((q) => q.time !== null).sort((a, b) => N.pos[l.seats.indexOf(a)] - N.pos[l.seats.indexOf(b)]); for (const r of RV.l) r.net = false; if (N.ph !== 'run') begin(0); let last = performance.now(); if (!window.__TEST) timer = setInterval(() => { const t = performance.now(); l.tick(Math.min(0.5, (t - last) / 1000)); last = t; }, 50); }
  const seat = (i) => RV.l.find((r) => r.sid === i);
  function got(m) {
    const k = m[0];
    if (k === 'hi') { [, N.code, N.id, N.w] = m; N.pub = !!m[4]; N.pro = m[5] || 0; if (N.ph === 'join') N.ph = 'wait'; draw(); }
    else if (k === 'room') { const n = N.list.length; [, N.list, N.host, N.left] = m; N.busy = m[4] !== 'wait'; if (N.ph === 'wait' && N.list.length > n && n) snd.play.tap(); draw(); }
    else if (k === 'load') load_(m[1], m[2], m[3], m[4]);
    else if (k === 'go') begin(m[1]);
    else if (k === 't') { if (!N.on) return; for (const [i, s, u, y, l] of m[1]) { const r = seat(i); if (!r) continue; const d = Math.max(0.05, r.na || 0.1); r.nv = r.ns === undefined ? 40 : r.nv + (Math.min(95, Math.max(0, (s - r.ns) / d)) - r.nv) * 0.35; r.ns = s; r.nu = u; r.ny = y; r.nl = l & 3; if (r.net) { r.sh = l & 4 ? 1 : 0; if (l & 8) r.tb = 0.35; } r.na = 0; } }
    else if (k === 'g') { if (!N.on) return; const q = X.lvl().items[m[2]], r = seat(m[1]); if (q) q.got = true; const mine = wait.delete(m[2]); if (m[1] === N.me) { if (q && mine) X.take(q, m[3]); } else if (r && m[2] >= 0) X.gift(r, m[3]); }
    else if (k === 'm') { if (N.on && m[1] !== N.me) X.rocket(seat(m[1]), m[2] === N.me ? null : seat(m[2])); }
    else if (k === 'c') { if (!N.on) return; const C = X.lvl().coins; for (const i of m[2]) { const c = C[i]; if (!c) continue; if (c.mine && m[1] !== N.me) { c.mine = false; G.coins = Math.max(0, G.coins - 1); } c.got = true; } }
    else if (k === 'h') { if (!N.on) return; const a = m[1], b = m[2], r = seat(a), e = seat(b); if (b === N.me) X.hurt(N.seats[a][0], r); else if (e && a !== N.me) X.struck(e); }
    else if (k === 'bot') { const r = seat(m[1]); N.seats[m[1]] && (N.seats[m[1]][1] = 1); if (r) { r.net = false; if (N.ph === 'run') toast(r.n + ' LEFT. A ROBOT FLIES ON', 1.6); } }
    else if (k === 'fin') { N.times[m[1]] = m[2]; N.pos[m[1]] = m[3] || Object.keys(N.times).length; const r = seat(m[1]); if (r) r.fin = true; if (m[1] === N.me && N.on) X.placed(N.pos[N.me]); draw(); }
    else if (k === 'end') { N.rows = m[1]; if (N.on) { N.ph = 'end'; if (N.times[N.me] !== undefined) X.placed(1 + N.rows.findIndex((q) => q[0] === N.me)); } draw(); if (N.on && G.mode === 'run') X.over(); }
    else if (k === 'gone') { leave(); X.home('mp'); UI.note('You were away too long. A robot took your place.', 1); }
  }
  function load_(seats, me, w, pro) {
    N.pro = pro || 0; N.seats = seats; N.me = me; N.w = w; N.rows = []; N.times = {}; N.pos = {}; N.ph = 'load'; cq = {}; wait.clear(); N.bonus = N.pts = N.paid = 0; N.won = null; N.place = 0; X.loading(true); const g = gen;
    setTimeout(() => { if (g !== gen) return; N.on = true; /* a robot has his own pod, the players get the pods that are left */ const free = new Set(RV.l), put = (i, r) => { free.delete(r); Object.assign(r, { sid: i, n: seats[i][0], net: !seats[i][1], fin: false, ns: undefined, nv: 0, na: 0 }); X.look(r, seats[i][1] && !N.pro ? '' : seats[i][2] || 'classic'); X.untag(r); }, rest = []; seats.forEach((q, i) => { if (i === me) return; const r = q[1] && RV.l[FOES.findIndex((f) => f.n === q[0])]; if (r && free.has(r)) put(i, r); else rest.push(i); }); for (const i of rest) put(i, [...free][0]); X.build(w, me, N.pro && (save.proPod || 'falcon')).then(() => { if (g !== gen) return; X.loading(false); N.ph = 'grid'; send(['r']); }); }, 60);
  }
  function begin(s) { N.ph = 'run'; count = s; N.last = 9; if (s <= 0) X.go(); }
  /* where the others are: between two messages the pod flies on with its last speed */
  function drive(r, dt) { if (r.ns === undefined) { r.v = G.v; return; } r.na += dt; const t = r.ns + r.nv * Math.min(r.na + (loc ? 0 : 0.19), 1.2), d = t - r.s; r.v += (r.nv - r.v) * (1 - Math.exp(-dt / 0.2)); if (Math.abs(d) > 70) r.s = t; else r.s += r.v * dt + d * (1 - Math.exp(-dt / 0.25)); if (r.net) { r.tu = r.nu; r.ty = r.ny; const f = X.forkAt(r.s); r.lane = f && r.nl ? f.lanes[r.nl - 1] || f.lanes[0] : f ? f.lanes[0] : null; } }
  /* every picture, also before the start */
  function tick(dt) { if (loc && window.__TEST) loc.tick(dt); if (N.ph === 'run' && G.mode === 'grid') { count -= dt; const c = Math.ceil(count - 0.4); if (c !== N.last && c > 0 && c < 4) { N.last = c; X.big(String(c)); snd.play.tick(1); } if (count <= 0.02) X.go(); } if (G.mode === 'run' && (sendT += dt) > 0.095) { sendT = 0; const f = G.lane ? X.forkAt(G.s) : null; send(['p', +G.s.toFixed(1), +G.u.toFixed(2), +G.y.toFixed(2), (f ? 1 + f.lanes.indexOf(G.lane) : 0) + (G.sh > 0 ? 4 : 0) + (G.fast ? 8 : 0)]); } if (sendT === 0) for (const s in cq) if (cq[s].length) send(['c', +s, cq[s].splice(0, 24)]); }
  function finish() { send(['p', +G.s.toFixed(1), 0, 1.4, 0]); const A = RV.l.filter((r) => r.fin || r.s > G.s).map((r) => r.sid), g = gen, me = N.me; if (N.ph !== 'end') N.ph = 'fin'; send(['f', A]); /* the room says my place. No answer: then my own picture counts */ setTimeout(() => { if (g === gen && N.on && N.me === me && N.times[me] === undefined) { N.times[me] = G.t; N.pos[me] = 1 + A.length; X.placed(N.pos[me]); draw(); } }, 1500); }
  /* bonuses: the room says who was first. One phone looks after the robots: the first player who still flies */
  const wait = new Set(), take = (s, i, k) => { send(['g', s, i, k]); if (s !== N.me) return; /* no answer from the room: then it is mine */ wait.add(i); const g = gen; setTimeout(() => { if (g === gen && N.on && wait.delete(i)) X.take(X.lvl().items[i], k); }, 1200); }, coin = (s, i) => (cq[s] ||= []).push(i), master = () => N.seats.findIndex((q, i) => !q[1] && N.times[i] === undefined) === N.me;
  function leave() { close(); N.on = false; N.ph = ''; RV.l.forEach((r, i) => { r.n = FOES[i].n; r.net = r.fin = false; r.sid = undefined; X.look(r, ''); X.untag(r); }); }
  /* the finish list: who is there, and who still flies */
  function table() { if (N.rows.length) return N.rows.map(([i, n, b, t]) => ({ n, b, t, me: i === N.me })); return N.seats.map(([n, b], i) => ({ n, b, t: N.times[i] ?? null, p: N.times[i] === undefined ? 99 : N.pos[i], me: i === N.me, s: i === N.me ? 1e6 : seat(i)?.s || 0 })).sort((a, b) => a.p - b.p || b.s - a.s); }
  return { shot: (a, b) => send(['m', a, b]), hitBy: (a, b) => send(['h', b, a]), big: X.big, take, coin, master, N, join, leave, tick, drive, finish, send, table, hit: (r) => send(['h', r.sid]), start: () => send(['go']), again: () => { if (N.pub || !ws) return join('pub', N.w, N.pro); N.on = false; N.ph = 'wait'; send(['k', mine()]); X.show('mroom'); }, relook: () => send(['k', mine()]), link: () => location.origin + location.pathname + '?race=' + N.code, world: () => NAMES[N.w], test: { got, lost, loc: () => loc, ws: () => ws } };
}
