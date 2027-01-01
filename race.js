/* One multiplayer race: 6 pods, one world, robots in the empty places. The same rules run on the server, and on the phone when there is no internet line.
   In:  ['r'] ready  ['p',s,u,y,lane] where I am  ['f'] finished  ['h',seat] I hit (or ['h',seat,robot])  ['m',from,to] a missile flies  ['go'] the host starts
         ['g',seat,nr,what] I touched a bonus  ['c',seat,[nrs]] coins
   Out: ['hi',code,id,world,public] ['room',[[id,name]],host,seconds,phase] ['load',seats,mine,world] ['go',seconds] ['t',[[seat,s,u,y,lane]]] ['h',a,b] ['bot',seat] ['fin',seat,time] ['end',rows] ['gone'] */
export const SEATS = 6, ROBOTS = ['KAI', 'NOVA', 'ZED', 'MIRA', 'REX'], RATE = 0.1;
/* each world: length of the race, slow and fast speed, how strong the robots are */
export const WORLD = [[10646, 47, 58, -8], [10502, 45, 55, -10], [11270, 48, 58, -9], [10908, 48, 59, -10], [10914, 50, 60, -10]], GRID = (i) => 30 - ((i / 3) | 0) * 7;
const GIFTS = new Set(['coins', 'energy', 'rocket', 'bullet', 'shield', 'magnet', 'slow', 'life', 'bag', 'crystal', 'capsule']);
/* a PRO race: 15 % faster, and every pod has a power. falcon: turbo 2 times longer. titan: nobody can push him. phantom: flies through walls (his own phone does that) */
export const FAST = 1.15;
const KIND = ['falcon', 'titan', 'phantom'], BOTK = ['king.gold.m.storm.light', 'punk.tech.w.wing.light', 'disco.puffer.m.bass.light', 'cat.graffiti.w.storm.light', 'dragon.fire.m.dragon.light'], power = (q) => (q.k || '').split('.')[0];
const LEAD = [18, 4, 30, -10, 11, 0], END = [16, 9, 21, 5, 12, 10], num = (v, a, b) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : 0), r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const RUDE = /fuck|shit|bitch|cunt|nigg|fagg|dick|cock|penis|vagin|porn|sex|rape|nazi|hitler|whore|slut|asshole|bastard|pussy|putain|merde|salope|encul|connard|puta|mierda/;
export const clean = (n) => { const c = String(n || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 12), t = c.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/[^a-z]/g, ''); return !c || RUDE.test(t) || (c.match(/\d/g) || []).length > 4 ? 'Player' : c; };
/* the look of a player: short words with dots, nothing else */
const look = (t) => (/^[a-z]{1,10}(\.[a-z]{1,10}){5}$/.test(t || '') ? t : '');
export class Race {
  /* send(id, message). pub: open for everybody. changed(): somebody came or left, or the race began */
  constructor({ send, w = 0, pro = 0, pub = true, code = '', wait = 12, changed = () => {} }) { Object.assign(this, { send, w: clamp(w | 0, 0, 4), pro: pro ? 1 : 0, pub, code, wait, changed, pl: new Map(), nid: 1, t: 0, phase: 'wait', left: null, seats: [], order: [], acc: 0, host: 0 }); }
  open() { return this.phase === 'wait' && this.pl.size < SEATS; }
  all(m) { for (const id of this.pl.keys()) this.send(id, m); }
  room() { this.all(['room', [...this.pl].map(([id, p]) => [id, p.n, p.k]), this.host, this.left === null ? null : Math.max(0, Math.ceil(this.left)), this.phase]); this.changed(); }
  /* gives the number of the player, or 0 when there is no place. A public race never takes a late player; in a private room you wait for the next race */
  join(name, k) { if (this.pl.size >= SEATS || (this.pub && this.phase !== 'wait')) return 0; const id = this.nid++; let n = clean(name); const has = (q) => [...this.pl.values()].some((p) => p.n === q); if (has(n)) { const o = n.slice(0, 10); let k = 2; while (has(o + ' ' + k)) k++; n = o + ' ' + k; } this.pl.set(id, { n, k: look(k), at: this.t }); this.host ||= id; this.send(id, ['hi', this.code, id, this.w, this.pub ? 1 : 0, this.pro]); if (this.pub) this.left = this.pl.size >= SEATS ? Math.min(this.left, 2) : this.left === null ? this.wait : Math.max(this.left, 5); this.room(); return id; }
  leave(id) { if (!this.pl.delete(id)) return; if (this.host === id) this.host = this.pl.keys().next().value || 0; const s = this.seats.find((q) => q.id === id); if (s) this.robot(s); if (!this.pl.size) { this.left = null; if (this.phase !== 'wait') { this.phase = 'wait'; this.seats = []; } } this.room(); }
  /* a player who is gone: a robot flies on, so the race stays full */
  robot(s) { if (s.bot) return; s.bot = true; s.id = 0; s.off = s.s - this.ref; if (this.phase === 'load' || this.phase === 'run') this.all(['bot', this.seats.indexOf(s)]); }
  start() { if (this.phase !== 'wait' || !this.pl.size) return; const l = [...this.pl].map(([id, p]) => ({ id, n: p.n, k: p.k, bot: false })); for (let i = l.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } const used = l.map((q) => q.n.toUpperCase()); for (const n of ROBOTS) if (l.length < SEATS && !used.includes(n)) l.push({ id: 0, n, bot: true }); while (l.length < SEATS) l.push({ id: 0, n: 'BOT ' + l.length, bot: true });
    if (this.pro) l.forEach((q, i) => { if (q.bot) q.k = KIND[i % 3] + '.' + BOTK[Math.max(0, ROBOTS.indexOf(q.n))]; else if (!KIND.includes(power(q))) q.k = 'falcon.classic.hoodie.m.storm.light'; }); this.seats = l.map((q, i) => ({ ...q, s: GRID(i), u: 0, y: 1.4, l: 0, v: 28, time: null, safe: 0, hitAt: 0, slow: 0, off: 0, ph: i * 1.9, ready: false, at: this.t })); this.ref = 24; this.order = []; this.got = new Map(); this.phase = 'load'; this.left = null; this.t0 = this.t; this.first = null; this.changed(); this.seats.forEach((q, i) => { if (!q.bot) this.send(q.id, ['load', this.seats.map((e) => [e.n, e.bot ? 1 : 0, e.k || '']), i, this.w, this.pro]); }); }
  go() { this.phase = 'run'; this.t0 = this.t + 3.5; for (const q of this.seats) q.at = this.t + 3.5; this.all(['go', 3.5]); }
  msg(id, m) {
    if (!Array.isArray(m) || !this.pl.has(id)) return; if (m[0] === 'go') { if (!this.pub && id === this.host) this.start(); return; } if (m[0] === 'k') { const p = this.pl.get(id), k = look(m[1]); if (p.k !== k) { p.k = k; this.room(); } return; } const i = this.seats.findIndex((q) => q.id === id), q = this.seats[i]; if (!q) return; q.at = Math.max(q.at, this.t);
    if (m[0] === 'r') q.ready = true; if (this.phase !== 'run' || this.t < this.t0 || q.time !== null) return; const T = this.t - this.t0, len = WORLD[this.w][0];
    /* nobody can jump: the fastest pod does 80 in a second */
    if (m[0] === 'p') { const s = num(m[1], 0, len + 20), max = 60 + T * (this.pro ? 104 : 84); q.s = Math.max(q.s - 12, Math.min(s, max)); q.u = num(m[2], -9, 9); q.y = num(m[3], 0, 30); q.l = num(m[4], 0, 15) | 0; }
    /* the first who touches it gets it. The first player who still flies speaks for the robots */
    else if (m[0] === 'g' || m[0] === 'c') { const k = m[1] | 0, e = this.seats[k]; if (!e || (e !== q && !(e.bot && this.seats.find((p) => !p.bot && p.time === null) === q))) return; this.got ||= new Map(); const has = (c) => this.t - (this.got.get(c) ?? -9) < 4.4; /* it is back after 5 seconds */
      if (m[0] === 'c') { if (!Array.isArray(m[2])) return; const n = [...new Set(m[2].slice(0, 24))].filter((c) => Number.isInteger(c) && c >= 0 && c < 6000 && !has(c)); for (const c of n) this.got.set(c, this.t); if (n.length) this.all(['c', k, n]); return; }
      const i = m[2], w = String(m[3]); if (!Number.isInteger(i) || i < -1 || i > 999 || !GIFTS.has(w) || (i < 0 && !e.bot)) return; if (i >= 0) { if (has('i' + i)) return; this.got.set('i' + i, this.t); } if (e.bot) { if (w === 'energy') e.tb = this.t + (this.pro && power(e) === 'falcon' ? 5.2 : 2.6); if (w === 'shield') e.sh = Math.min(2, (e.sh || 0) + 1); } this.all(['g', k, i, w]); }
    else if (m[0] === 'f') { if (q.s > len - 160) this.finish(q, Array.isArray(m[1]) ? m[1].slice(0, SEATS) : null); }
    /* a missile: everybody sees it */ else if (m[0] === 'm') { const a = this.seats[m[1] | 0], e = this.seats[m[2] | 0]; if (!a || !e || a === e || (a !== q && !(a.bot && this.boss() === q)) || this.t < (a.mt || 0)) return; a.mt = this.t + 0.2; this.all(['m', m[1] | 0, m[2] | 0]); }
    else if (m[0] === 'h') { const e = this.seats[m[1] | 0]; let q = this.seats[i], i_ = i; /* a robot hit another robot */ if (m[2] !== undefined) { const b = this.seats[m[2] | 0]; if (!b?.bot || !e?.bot || this.boss() !== q) return; q = b; i_ = m[2] | 0; } if (!e || e === q || e.time !== null || this.t < q.hitAt || this.t < e.safe || Math.abs(e.s - q.s) > 170 || (this.pro && power(e) === 'titan')) return; q.hitAt = this.t + 0.6; e.safe = this.t + 7; /* not again and again */ if (e.bot) { if (e.sh > 0) e.sh--; else e.slow = this.t + 1.7; } this.all(['h', i_, this.seats.indexOf(e)]); }
  }
  /* the first player who still flies */ boss() { return this.seats.find((p) => !p.bot && p.time === null); }
  /* one judge for the places: the room. order = who came in, one after the other. ahead: the seats that the player saw in front of him on the line. Robots follow his picture, so what he sees is what the table says */
  finish(q, ahead) { if (q.time !== null) return; const O = this.order, T = r2(this.t - this.t0), at = (e) => this.seats.indexOf(e), late = [];
    if (ahead) { for (const e of this.seats.filter((e) => e.bot && e.time === null && ahead.includes(at(e)) && e.s > WORLD[this.w][0] - 90).sort((a, b) => b.s - a.s)) this.finish(e);
      /* robots that came in a moment ago, but were behind him on his phone. Never a robot in front of another player: his place is already told */ for (let i = O.length - 1; i >= 0 && O[i].bot && T - O[i].time < 0.8; i--) if (!ahead.includes(at(O[i]))) late.unshift(O.splice(i, 1)[0]); }
    q.time = T; this.first ??= this.t; O.push(q); this.tell(q); for (const e of late) { e.time = T; O.push(e); this.tell(e); } }
  tell(q) { this.all(['fin', this.seats.indexOf(q), q.time, this.order.indexOf(q) + 1]); }
  rows() { const pos = (r) => { const p = this.order.indexOf(this.seats[r[0]]); return p < 0 ? 99 : p; }; return this.seats.map((q, i) => [i, q.n, q.bot ? 1 : 0, q.time, q.s]).sort((a, b) => pos(a) - pos(b) || b[4] - a[4]).map((q) => q.slice(0, 4)); }
  end() { this.all(['end', this.rows()]); this.phase = this.pub ? 'end' : 'wait'; this.seats = []; this.room(); }
  tick(dt) {
    this.t += dt; if (this.phase === 'wait') { if (this.left !== null) { const o = Math.ceil(this.left); this.left -= dt; if (this.left <= 0) return this.start(); if (Math.ceil(this.left) !== o) this.room(); } return; }
    /* wait until every phone has built the world, but not longer than 25 seconds */
    if (this.phase === 'load') { if (this.seats.every((q) => q.bot || q.ready) || this.t - this.t0 > 25) this.go(); return; } if (this.phase !== 'run') return;
    const T = this.t - this.t0, [len, v0, v1, sk] = WORLD[this.w]; if (T > 0) {
      const vb = (v0 + (v1 - v0) * clamp(T / 70, 0, 1)) * (this.pro ? FAST : 1), H = this.seats.filter((q) => !q.bot && q.time === null).map((q) => q.s).sort((a, b) => a - b), me = H.length ? H[H.length >> 1] : this.ref + 10;
      this.ref += vb * (1 + clamp((me - this.ref) / 60, -0.12, 0.6)) * dt; const last = clamp((this.ref / len - 0.72) / 0.2, 0, 1);
      this.seats.forEach((q, i) => { if (!q.bot || q.time !== null) return; const fast = this.t < (q.tb || 0); q.plus = fast ? Math.min(60, (q.plus || 0) + 20 * dt) : Math.max(0, (q.plus || 0) - 1.2 * dt); const want = this.ref + q.plus + LEAD[(i * 7 + 2) % 6] + sk + last * 0.4 * END[(i * 7 + 2) % 6] + 7 * Math.sin(T * 0.5 + q.ph) - q.s; q.v += ((fast ? vb + 20 : vb + clamp(want * 0.8, -8, 26)) * (this.t < q.slow ? 0.3 : 1) - q.v) * (1 - Math.exp(-dt / 0.35)); q.s += q.v * dt; if (q.s >= len - 14) this.finish(q); });
      /* a phone that says nothing for 20 seconds */ for (const q of this.seats) if (!q.bot && q.time === null && this.t - q.at > 20) { const id = q.id; this.send(id, ['gone']); this.robot(q); }
      /* the end: everybody is there, or 5 seconds after the last player, or 60 seconds after the last one who came in */ const man = this.seats.filter((q) => !q.bot), done = man.filter((q) => q.time !== null), ago = done.length ? T - Math.max(...done.map((q) => q.time)) : 0; if (!man.length || this.seats.every((q) => q.time !== null) || (done.length === man.length && ago > 5) || ago > 60 || T > 600) return this.end();
    }
    this.acc += dt; if (this.acc >= RATE) { this.acc = 0; this.all(['t', this.seats.map((q, i) => [i, r1(q.s), r2(q.u), r2(q.y), q.l])]); }
  }
}
