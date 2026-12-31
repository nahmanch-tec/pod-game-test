/* The director of Ness Studio.
   1 eyes(): chooses the camera while the real game runs   2 look(): the picture check   3 scenes() and story(): from great moments to one short story
   4 learn(): what works, from the numbers the owner writes. It never changes the game and never posts. */
import { GAME } from './games.js?v=1798676376';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, T = window, SLOW = 0.34;
/* ---------- 1 the cameras. Everything that happens is the real race, only the view and the speed change */
export function eyes() {
  const A = new THREE.Vector3(), B = new THREE.Vector3(); let v = null, wait = 0, free = 3, last = new Map(), nextF = 9, nextL = 17, nextS = 8; const slo = [];
  const at = (s, u, y, o) => { const R = lv().room(s, G.lane)[0]; /* far enough from the edge: no pillar in front of the camera */ return spot(lv().path, G.lane, s, clamp(u, -R + 1.5, R - 1.5), y, o); }, clear = (n) => !lv().obs.some((o) => !o.gone && !o.done && !o.L && o.s > G.s - 2 && o.s - G.s < n);
  return { slo, get on() { return !!v; },
    /** before each picture: t = second of the recording. Returns the speed of the game */
    next(t, busy, mo) {
      /* the attack with a missile is a part of the game. Here it comes when somebody is behind us, so the camera can see it */ if (!v && !busy && t > nextS && G.mode === 'run' && !G.lane && !G.atk && G.inv <= 0 && !G.fast && clear(G.v * 1.5)) { const r = RV.l.filter((r) => !r.out && r.ko <= 0 && !r.lane && r.s < G.s - 9 && r.s > G.s - 60).sort((a, b) => b.s - a.s)[0]; if (r) { G.atk = { k: 'shot', r, t: 0 }; nextS = t + 14; free = Math.min(free, t); wait = t + 2.2; } }
      if (G.mode !== 'run' || G.lane || busy) { if (v) this.end(t, mo); } else if (!v) {
        const m = MS.find((m) => m.on && m.foe && m.t > 0.04 && m.t < 0.4 && !m.back); if (m && clear(6)) v = { k: 'lock', m, a: t, side: G.u > 0 ? -1 : 1 };
        for (const r of RV.l) { const was = last.get(r) || 0; if (!v && t > free && t > wait && r.ko > 2.4 && was <= 0 && !r.out && r.s > G.s + 5 && r.s < G.s + 46 && (r.lane || null) === null) v = { k: 'hit', r, a: t, ds: r.s - G.s, u: r.u, boom: t }; }
      }
      if (!v && t > free && t > wait && G.mode === 'run' && !G.lane && !busy) {
        /* somebody is last and has less than 2 seconds: look back at the monster */ const al = RV.l.filter((r) => !r.out), b_ = al.filter((r) => r.ko <= 0 && !r.lane && r.s < G.s - 3 && r.s > G.s - 80).sort((a, b) => a.s - b.s)[0]; if (G.outT < 1.7 && b_ && clear(4)) v = { k: 'eat', r: b_, a: t };
        else if (t > nextF && clear(G.v * 0.9)) { v = { k: 'front', a: t, d: 2.8, gap: G.gap, side: Math.random() < 0.5 ? -1 : 1 }; nextF = t + 16; } else if (t > nextL && RV.l.some((r) => !r.out && r.ko <= 0 && Math.abs(r.s - G.s - 8) < 9)) { v = { k: 'low', a: t, d: 2.4, side: G.u > 0 ? -1 : 1 }; nextL = t + 15; }
      }
      for (const r of RV.l) last.set(r, r.ko); if (!v) return 1; const x = t - v.a; /* nothing between the camera and the pod */ for (const c of [...lv().coins, ...lv().items]) if (c.s > G.s - 9 && c.s < G.s + 10) c.got = true;
      if (v.k === 'lock') { if (v.m.fl) v.fl = 1; if (!v.m.on && !v.boom) v.boom = t; if (v.boom && t - v.boom > 0.5) { this.end(t, mo); return 1; } if (x > 4) { this.end(t, mo); return 1; } return this.slow(t, v.m.lock !== null && (!v.boom || t - v.boom < 0.3)); }
      if (v.k === 'front' || v.k === 'low') { if (v.k === 'front') { G.gap = mix(24, 13, sm(x / 2.4)); for (const c of [...lv().coins, ...lv().items]) if (c.s > G.s - 1 && c.s < G.s + 9) c.got = true; } if (x > v.d || (v.k === 'front' && !clear(5) && x > 1.2)) { v.boom = v.a + x * 0.55; this.end(t, mo); } return 1; }
      if (v.k === 'eat') { if (!v.r.out) G.gap = Math.max(8, G.s - v.r.s + mix(9, 5, sm(x / 1.6))); if (v.r.out && !v.boom) v.boom = t; if (v.boom ? t - v.boom > 0.9 : x > 2.6) { this.end(t, mo); return 1; } return this.slow(t, !!v.boom); }
      if (x > 1.0) { this.end(t, mo); return 1; } return this.slow(t, true); },
    slow(t, y) { const l = slo.at(-1); if (y) { if (l && t - l[1] < 0.05) l[1] = t; else slo.push([t, t]); } return y ? SLOW : 1; },
    end(t, mo) { if (v.boom) mo.push({ t: v.boom, k: v.k, n: v.fl ? 'flares' : undefined, w: GAME.scenes[v.k].w, a: v.a, b: t }); free = t + 4; v = null; },
    apply(t) { if (!v) return false; const x = t - v.a, q = sm(x / 1.9);
      if (v.k === 'lock') { const d = v.side; at(G.s + mix(4.6, 3.2, q), G.u + d * mix(-2.6, -4.2, q), mix(1.2, 2.2, q), A); at(G.s - 1.6, G.u * 0.9 + d * 0.7, 1.9, B); cam.fov = 74; }
      else if (v.k === 'front') { const d = v.side, z = sm(x / v.d); at(G.s + mix(4.4, 5.0, z), G.u * 0.9 - d * 1.2, mix(1.15, 1.35, z), A); at(G.s - 8, G.u * 0.9 + d * 0.5, mix(2.4, 3.2, z), B); cam.fov = 74; }
      else if (v.k === 'low') { at(G.s - mix(5.6, 4.8, q), G.u + v.side * 1.2, 1.05, A); at(G.s + 10, G.u * 0.7, 1.4, B); cam.fov = 82; }
      else if (v.k === 'eat') { const z = v.r.s, w = Math.min(G.s - 1, z + 7.5); if (v.r.out && !v.hold) v.hold = [w - G.s, v.u ?? 0]; if (!v.hold) v.u = v.r.u; const s = v.hold ? G.s + v.hold[0] : w, u = v.hold ? v.hold[1] : v.r.u; at(s, u * 0.3 - (u > 0 ? 1.6 : -1.6), 1.6, A); at(s - 10, u * 0.8, 2.6, B); cam.fov = 72; }
      else { at(G.s + v.ds - mix(9, 7.5, q), v.u * 0.4 - (v.u > 0 ? 2.6 : -2.6), 1.5, A); B.copy(v.r.p); cam.fov = 60; }
      const z = 0.012 + Math.min(0.4, G.shake || 0) * 0.2; cam.position.copy(A); cam.position.x += Math.sin(t * 47) * z; cam.position.y += Math.sin(t * 39) * z; cam.lookAt(B); return true; } };
}
/* ---------- 2 the picture check: too dark, too bright, or something right in front of the camera */
const pc = document.createElement('canvas'); pc.width = 36; pc.height = 64; const px = pc.getContext('2d', { willReadFrequently: true, alpha: false });
export function look(src, SQ) { const w = (SQ * 9) / 16; px.drawImage(src, (SQ - w) / 2, 0, w, SQ, 0, 0, 36, 64); const d = px.getImageData(0, 0, 36, 64).data; let l = 0, e = 0, c = 0, n = 0; const Y = (i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; for (let y = 0; y < 63; y++) for (let x = 0; x < 35; x++) { const i = (y * 36 + x) * 4, a = Y(i), g = Math.abs(a - Y(i + 4)) + Math.abs(a - Y(i + 144)); l += a; e += g; if (x > 8 && x < 27 && y > 18 && y < 46) { c += g; n++; } } return [Math.round(l / 2205), +(e / 2205).toFixed(1), +(c / n).toFixed(1)]; }
export const badPic = (q) => q[1] < 12 || q[1] > 226 || q[2] < 3 || q[3] < 3.2;
const quality = (r, a, b) => { const L = (r.pq || []).filter((q) => q[0] >= a && q[0] < b); return L.length ? 1 - L.filter(badPic).length / L.length : 1; };
/* ---------- 3 whole scenes: what happens before, the action, the result */
export const outLen = (r, s) => { let t = s.a, n = 0; while (t < s.a + s.n) { t += (!s.slow && (r.slo || []).some((q) => t >= q[0] && t <= q[1]) ? 1 / SLOW : 1) / 60; n++; } return n / 60; };
export function scenes(r, hits, busy, W = {}) {
  const O = [], S = GAME.scenes; for (const m of r.mo) { const k = m.k === 'boom' || m.k === 'smash' || m.k === 'thunder' || m.k === 'boost' ? null : m.k, d = S[k]; if (!d) continue; const a = Math.max(0.1, (m.a ?? m.t) - d.pre), b = Math.min(r.sec - 0.1, (m.b ?? m.t) + d.post); if (b - a < 1) continue; O.push({ a, b, t: m.t, k, d: m.n, w: (d.w || m.w || 14) }); }
  O.sort((x, y) => y.w - x.w); const L = []; for (const s of O) { const o = L.find((q) => s.a < q.b - 0.15 && s.b > q.a + 0.15); if (o) { o.w += s.w * 0.18; continue; } L.push(s); }
  let dark = 0; const G_ = L.filter((s) => { if (hits(busy, s.a, s.b)) return false; s.q = quality(r, s.a, s.b); if (s.q < 0.8) { dark++; return false; } s.w *= W[s.k] || 1; return true; }); return { L: G_.sort((a, b) => b.w - a.w), dark };
}
/** one story from one race: the strongest scene first, then the others in order, and the monster again at the end, so it starts again without a stop */
export function story(r, style, hits, busy, W, opened = []) {
  const { L, dark } = scenes(r, hits, busy, W), /* every video opens in a different way */ main = L.filter((s) => s.k !== 'mon' && s.w >= 24).sort((a, b) => b.w * 0.55 ** opened.filter((x) => x === b.k).length - a.w * 0.55 ** opened.filter((x) => x === a.k).length)[0]; if (!main) return { stop: dark ? 'the picture was not good enough' : 'no strong scene was left' };
  const S = (s, x = {}) => ({ a: +s.a.toFixed(3), n: +(s.b - s.a).toFixed(3), k: s.k, d: s.d, t: s.t, w: Math.round(s.w), ...x }), out = [S(main, { main: 1, slow: 1 })], len = (o) => o.reduce((a, s) => a + outLen(r, s), 0), more = L.filter((s) => s !== main && s.k !== 'mon' && s.w >= 13), end = L.find((s) => s.k === 'mon');
  /* the owner wants 30 seconds and up: 34, 38 or 42, only with new action */ const over = (s) => s.k === 'lose' || s.k === 'win', lost = over(main) || more.some(over), max = more.length >= 8 && style % 3 === 2 ? 42 : more.length >= 5 && style % 3 !== 0 ? 38 : 34, room = max - (end ? 2.6 : 0); let mid = [], prev = main.k + (main.d || ''); for (const s of more) { const id = s.k + (s.d || ''); if (mid.filter((q) => q.k + (q.d || '') === id).length + (prev === id ? 1 : 0) >= 3) continue; const q = S(s); if (len([...out, ...mid, q]) > room) continue; mid.push(q); } mid.sort((a, b) => a.t - b.t); out.push(...mid); /* after game over there is nothing more */ if (lost) { const l = out.findIndex((s, i) => i && over(s)); if (l > 0) out.push(...out.splice(l, 1)); } if (end && !(lost && over(out.at(-1))) && len(out) + outLen(r, S(end)) <= max + 1) out.push(S(end, { end: 1 }));
  let T_ = len(out); if (T_ < 30.3) { const g = Math.min(30.6 - T_, 2.5, main.a - 0.2); if (g > 0 && !hits(busy, main.a - g, main.a)) { out[0].a = +(out[0].a - g).toFixed(3); out[0].n = +(out[0].n + g).toFixed(3); T_ = len(out); } } if (T_ < 30.2) return { stop: 'there was not enough new action for 30 seconds' };
  const n = out.length, D = GAME.scenes, notes = { why: D[main.k].why, len: `${n} strong scene${n > 1 ? 's' : ''}, so ${Math.round(T_)} seconds. Not longer.`, slow: (r.slo || []).some((q) => q[0] < main.b && q[1] > main.a) ? 'One slow moment, just before the result.' : 'No slow moment: the action is clear at full speed.', end: end && out.at(-1).end ? 'It ends on the monster, so it starts again without a stop.' : 'It ends in the action, so it starts again without a stop.', mark: main.k === 'lock' ? 'The red target is from the game itself. No other arrow or circle is needed.' : 'No arrow or circle: you see the action without it.', pic: 'Picture check: sharp, bright and nothing in front of the camera.' };
  return { segs: out, sec: T_, notes, power: Math.round(clamp(38 + (out.reduce((a, s) => a + s.w, 0) / T_) * 1.35 + main.w * 0.3, 20, 99)) };
}
/* ---------- 4 what works. Only videos that are 7 days old and have 500 views or more count */
export const FIELDS = [['views', 'Views'], ['left', 'Left in the first 3 seconds, %'], ['avg', 'Average seconds watched'], ['end', 'Watched to the end, %'], ['shares', 'Shares'], ['saves', 'Saves'], ['comments', 'Comments'], ['likes', 'Likes']];
export function learn(clips, viewsOf, groupOf) {
  const now = Date.now(), P = clips.filter((c) => c.status === 'posted' && viewsOf(c) >= 500 && now - (c.posted || now) >= 7 * 864e5), young = clips.filter((c) => c.status === 'posted' && now - (c.posted || now) < 7 * 864e5).length, small = clips.filter((c) => c.status === 'posted' && now - (c.posted || now) >= 7 * 864e5 && viewsOf(c) < 500).length;
  /* one fair number: views, plus the numbers that show that people really watched */ const score = (c) => { let s = Math.log10(viewsOf(c)), k = 0, x = 0; for (const n of Object.values(c.num || {})) { const v = +n.views || 0; if (!v) continue; k += v; x += v * (((+n.end || 0) / 100) * 0.8 - ((+n.left || 0) / 100) * 0.5 + Math.min(0.5, ((+n.shares || 0) * 12 + (+n.saves || 0) * 8 + (+n.comments || 0) * 4) / v)); } return s + (k ? x / k : 0); }, all = P.reduce((a, c) => a + score(c), 0) / Math.max(1, P.length), G_ = {};
  for (const c of P) (G_[groupOf(c)] ||= []).push(c); const rows = Object.entries(G_).map(([k, L]) => { const a = L.reduce((x, c) => x + score(c), 0) / L.length, lv_ = new Set(L.map((c) => c.level)).size, d = a - all; return { k, n: L.length, views: L.reduce((x, c) => x + viewsOf(c), 0) / L.length, d, says: L.length < 5 ? 'Too early' : L.length < 10 || lv_ < 2 ? 'Maybe' : d > 0.12 ? 'Works' : d < -0.12 ? 'Does not work' : 'Same as the others' }; }).sort((a, b) => b.d - a.d);
  return { rows, count: P.length, young, small, W: Object.fromEntries(rows.map((x) => [x.k, x.says === 'Works' ? 1.35 : x.says === 'Does not work' ? 0.7 : 1])) };
}
