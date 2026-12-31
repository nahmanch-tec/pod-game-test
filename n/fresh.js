// The newest dangers. Two new shapes, and every world has its own look:
// RIBS: a row of gates in a soft S. You swing with them, left to right, like a slalom. TILT: a giant beam that tips over. One side goes up: pass there.
// They take the place of an old danger, so a level never gets more traps than before.
import * as THREE from 'three';
import { mergeGeometries } from '../v/addons/BufferGeometryUtils.js';
import { NEW } from './more.js?v=1798680798';
import { fuse, clamp, lerp, smooth, rng } from './world.js?v=1798680798';
const PI = Math.PI, V3 = THREE.Vector3; let E;
const flat = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); return q; };
const join = (l) => mergeGeometries(l.map(flat)), bx = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (r, l, n = 14, r2 = r) => new THREE.CylinderGeometry(r, r2, l, n);
const G3 = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const age = (o, t) => (o.t0 === undefined ? -1 : t - o.t0);
/* materials of each world, with the common ones behind */ const W = (w, m) => (w === 1 ? E.M[m] : E.kit.mat('w' + w + 'x', m)) || E.M[m] || E.M.dark;
/** a bent horn: thick at the foot, sharp at the end. pts: the way it goes. bumps: rings along the bone */
function horn(pts, r0, r1, n = 7, bumps = 0, seed = 1) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), N = 16, g = new THREE.TubeGeometry(c, N, 1, n, false), P = g.attributes.position, v = new V3(), R = rng(seed), k = Array.from({ length: n + 1 }, () => 0.86 + 0.28 * R()); k[n] = k[0];
  for (let i = 0; i <= N; i++) { const t = i / N, o = c.getPointAt(t), r = lerp(r0, r1, t ** 1.25) * (1 + (bumps ? 0.13 * Math.max(0, Math.sin(t * PI * bumps * 2)) : 0)); for (let j = 0; j <= n; j++) { const q = i * (n + 1) + j; v.fromBufferAttribute(P, q).sub(o).multiplyScalar(r * k[j]).add(o); P.setXYZ(q, v.x, v.y, v.z); } } g.computeVertexNormals(); return flat(g);
}
const HALF = 2.7; /* the open part of a gate, from the middle */
/* one side of a gate. s: -1 or 1. x: from the edge of the opening to the outside. Gives [geometry, material] */
const SIDE = {
  1(s, i) { /* city: white and red blocks with a light on top, and a bent light mast */ const l = []; for (let k = 0; k < 4; k++) l.push(bx(1.72, 1.5, 0.9, s * (HALF + 0.95 + k * 1.8), 0.85, 0)); return [[join(l), 'white'], [join([0, 1, 2, 3].flatMap((k) => [bx(1.76, 0.34, 0.96, s * (HALF + 0.95 + k * 1.8), 0.62, 0), bx(1.76, 0.2, 0.96, s * (HALF + 0.95 + k * 1.8), 1.42, 0)])), 'red'], [join([bx(0.16, 1.7, 1.0, s * (HALF + 0.05), 0.9, 0), bx(7, 0.1, 0.12, s * (HALF + 3.6), 1.72, 0)]), 'beam'], [horn([[s * (HALF + 1.2), 1.4, 0], [s * (HALF + 1.7), 4.2, 0], [s * (HALF + 0.6), 6.8, 0], [s * 0.35, 7.7, 0]], 0.34, 0.16, 8), 'dark'], [horn([[s * (HALF + 0.95), 1.6, -0.3], [s * (HALF + 1.42), 4.2, -0.3], [s * (HALF + 0.4), 6.5, -0.3], [s * 0.3, 7.4, -0.3]], 0.09, 0.08, 6), 'beam']]; },
  2(s, i) { /* crystal ribs that lean over the road */ const l = [horn([[s * (HALF + 0.75), -0.3, 0], [s * (HALF + 1.5), 2.8, 0.1], [s * (HALF + 1.0), 5.6, 0], [s * 0.5, 7.6, -0.3]], 0.85, 0.05, 6, 0, i + 3)]; for (let k = 0; k < 4; k++) { const h = 3.4 - k * 0.35 + ((i * 7 + k * 3) % 4) * 0.3; l.push(new THREE.CylinderGeometry(0.06, 0.62, h, 5).rotateZ(-s * (0.16 + 0.1 * k)).translate(s * (HALF + 1.5 + k * 1.15), h / 2 - 0.25, (k % 2 ? 0.35 : -0.3))); } return [[join(l), 'red'], [join([0, 1, 2].map((k) => new THREE.DodecahedronGeometry(0.7 + 0.2 * (k % 2), 0).translate(s * (HALF + 1.1 + k * 1.7), 0.15, 0.4))), 'rock']]; },
  3(s, i) { /* power gate: a steel wall with coils */ const l = [bx(5.6, 4.6, 0.7, s * (HALF + 3.2), 2.3, 0.15), bx(0.7, 5.4, 1.1, s * (HALF + 0.4), 2.7, 0)], r = []; for (let y = 0; y < 5; y++) r.push(new THREE.TorusGeometry(0.56, 0.1, 6, 18).rotateX(PI / 2).translate(s * (HALF + 0.42), 0.8 + y * 0.95, 0)); for (let k = 0; k < 5; k++) l.push(bx(0.5, 4.2, 0.3, s * (HALF + 1.4 + k * 0.95), 2.3, -0.3)); return [[join(l), 'steel'], [join([...r, bx(5.4, 0.34, 0.2, s * (HALF + 3.3), 4.2, -0.5), bx(5.4, 0.34, 0.2, s * (HALF + 3.3), 0.5, -0.5)]), 'red'], [join([bx(0.14, 5.2, 0.16, s * (HALF + 0.08), 2.7, -0.5), ...[1.6, 2.4, 3.2].map((y) => bx(4.8, 0.07, 0.08, s * (HALF + 3.2), y, -0.52))]), 'beam'], [new THREE.SphereGeometry(0.42, 16, 12).translate(s * (HALF + 0.42), 5.75, 0), 'white']]; },
  4(s, i) { return bones(s, i, 'snow', 'ice', 'redI'); },
  5(s, i) { return bones(s, i, 'rock', 'crust', 'redI'); },
};
/* the ribs of something very big and very old */
function bones(s, i, bone, foot, tip) { const l = [horn([[s * (HALF + 0.62), -0.4, 0], [s * (HALF + 1.9), 2.6, 0.2], [s * (HALF + 1.6), 5.8, 0.1], [s * 0.7, 8.3, -0.4]], 0.62, 0.2, 8, 2.5, i + 5)]; const t = []; for (let k = 0; k < 3; k++) t.push(horn([[s * (HALF + 0.95 + k * 1.35), -0.2, 0.1], [s * (HALF + 0.75 + k * 1.45), 1.5, -0.1], [s * (HALF + 0.35 + k * 1.5), 2.9 - k * 0.25, -0.7]], 0.46, 0.03, 6, 0, i * 3 + k)); return [[join(l), bone], [join(t), tip], [join([0, 1, 2, 3].map((k) => new THREE.DodecahedronGeometry(0.85, 0).scale(1.2, 0.6, 1).translate(s * (HALF + 0.95 + k * 1.4), 0.05, 0.2))), foot]]; }
const cache = {}, gate = (w, v) => (cache[w + ',' + v] ||= (() => { const m = {}; for (const s of [-1, 1]) for (const [q, k] of SIDE[w](s, v)) (m[k] ||= []).push(flat(q)); return Object.entries(m).map(([k, l]) => [join(l), k]); })());
const RIB = (w, why) => ({ th: 0.75, solid: true, why, make(o, mk, g) { o.keep = true; for (const [q, m] of gate(w, o.i % 3)) mk(q, W(w, m), g, -o.c); }, shapes: (o) => [[-30, o.c - HALF, 0, 7], [o.c + HALF, 30, 0, 7]] });
/* the beam. In its own space it lies along x, and turns around the middle */
const BEAM = {
  1: () => { const l = [], r = []; for (const [y, z] of [[0.38, 0.38], [0.38, -0.38], [-0.38, 0.38], [-0.38, -0.38]]) l.push(bx(15, 0.16, 0.16, 0, y, z)); for (let i = 0; i < 15; i++) for (const z of [-0.38, 0.38]) l.push(bx(1.24, 0.11, 0.1).rotateZ(i % 2 ? 0.67 : -0.67).translate(-7 + i, 0, z)); for (let i = 0; i < 8; i++) r.push(bx(0.5, 0.92, 0.92, -7 + i * 2, 0, 0)); return [[join(l), 'white'], [join(r), 'red'], [join([-1, 1].map((s) => bx(0.2, 0.7, 1.0, s * 7.5, 0, 0))), 'beam']]; },
  2: () => [[join([horn([[0.2, 0, 0], [-3, 0.1, 0], [-7.6, 0, 0]], 0.75, 0.12, 6, 0, 4), horn([[-0.2, 0, 0], [3, -0.1, 0], [7.6, 0, 0]], 0.75, 0.12, 6, 0, 8), ...[-5, -3.2, -1.6, 1.4, 3, 5.2].map((x, i) => new THREE.ConeGeometry(0.26, 1.2, 5).rotateX(i % 2 ? 0.5 : -0.5).translate(x, 0.75, i % 2 ? 0.3 : -0.3))]), 'red']],
  3: () => [[join([bx(15, 0.9, 0.9), ...[-6, -3, 3, 6].map((x) => bx(0.7, 1.15, 1.15, x))]), 'steel'], [join([-4.5, -1.5, 1.5, 4.5].map((x) => bx(1.4, 0.94, 0.96, x))), 'red'], [join([bx(14.8, 0.12, 0.1, 0, 0.2, -0.5), bx(14.8, 0.12, 0.1, 0, -0.2, -0.5)]), 'beam']],
  4: () => [[join([horn([[0.3, 0, 0], [-4, 0.25, 0], [-7.8, 0.9, 0]], 0.8, 0.06, 8, 0, 3), horn([[-0.3, 0, 0], [4, 0.25, 0], [7.8, 0.9, 0]], 0.8, 0.06, 8, 0, 6)]), 'redI'], [join([-3, 0, 3].map((x) => cyl(0.86, 0.5, 12).rotateZ(PI / 2).translate(x, 0.1, 0))), 'steel']],
  5: () => [[join([horn([[0.4, 0, 0], [-4, 0.1, 0], [-7.6, 0, 0]], 0.82, 0.5, 7, 2, 3), horn([[-0.4, 0, 0], [4, -0.1, 0], [7.6, 0, 0]], 0.82, 0.5, 7, 2, 9)]), 'crust'], [join([-6, -3.6, -1.6, 1.6, 3.6, 6].map((x) => new THREE.ConeGeometry(0.3, 1.5, 6).translate(x, 0.95, 0))), 'redI']],
};
const POST = { 1: ['white', 'dark'], 2: ['rock', 'rock'], 3: ['steel', 'steel'], 4: ['steel', 'snow'], 5: ['rock', 'rock'] }, AX = 3.05, TILT_ = 0.5;
const TIP = (w, why) => ({ th: 1.0, lead: 1.5, land: 0.55, solid: true, why, hit: 'bump',
  make(o, mk, g) { for (const s of [-1, 1]) { mk(cyl(0.42, 9.6, w === 2 || w === 5 ? 6 : 14, 0.7).translate(s * 8.4, 3.6, 0.9), W(w, POST[w][0]), g); } mk(bx(17.4, 0.7, 0.8, 0, 8.5, 0.9), W(w, POST[w][1]), g); mk(join([bx(0.34, 5.2, 0.34, -0.45, 5.7, 0.9), bx(0.34, 5.2, 0.34, 0.45, 5.7, 0.9)]), W(w, POST[w][1]), g); const q = G3(g, 0, AX, 0); mk(cyl(0.6, 1.5, 18).rotateX(PI / 2).translate(0, 0, 0.3), E.M.brush, q); for (const [p, m] of (cache['b' + w] ||= BEAM[w]())) mk(p.clone(), W(w, m), q); const u = -o.side * 3.1; /* green light: this side goes up */ mk(new THREE.RingGeometry(1.0, 1.25, 4, 1).rotateX(-PI / 2), W(3, 'ok'), g, u, 0.09); mk(bx(2.9, 0.05, 0.16, -u, 0.08, -1.2), E.M.red, g); mk(bx(2.9, 0.05, 0.16, -u, 0.08, 1.2), E.M.red, g); o.mv = q; fuse(g, [q]); },
  at(o, t) { const a = age(o, t), f = (x) => 0.3 * Math.sin(x * 1.9 + o.s); /* it swings, then it tips to its side and shakes a little */ if (a < 0) return f(t); const k = smooth(a / 0.55); return lerp(f(o.t0), o.side * TILT_, k) + (a > 0.55 ? 0.05 * Math.exp(-(a - 0.55) * 7) * Math.sin((a - 0.55) * 26) : 0); },
  /* side 1: the right side goes up. On the screen x is turned around */ pose(o, t) { o.mv.rotation.z = -NEW[o.k].at(o, t); },
  shapes(o, t) { const a = NEW[o.k].at(o, t), x = Math.cos(a) * 7, y = Math.sin(a) * 7; return [[-x, AX - y, x, AX + y, 0.46]]; } });
export const RIBS = { 1: 'rib1', 2: 'rib2', 3: 'rib3', 4: 'rib4', 5: 'rib5' };
Object.assign(NEW, { rib1: RIB(1, 'CRASH'), rib2: RIB(2, 'CRYSTAL RIBS'), rib3: RIB(3, 'POWER GATE'), rib4: RIB(4, 'ICE BONES'), rib5: RIB(5, 'DRAGON BONES'), tip1: TIP(1, 'TILTING CRANE'), tip2: TIP(2, 'CRYSTAL BEAM'), tip3: TIP(3, 'STEEL BEAM'), tip4: TIP(4, 'ICE BEAM'), tip5: TIP(5, 'STONE BEAM') });
export const initFresh = (e) => { E = e; };
/** put them in the level, in the place of some old dangers. Odd levels get the slalom, even levels the beam, the last level of a world both */
export function freshen(L) {
  const d = L.def, w = d.world || 1, n = d.endless ? 5 : +String(d.id).split('.')[1] || 1, R = rng(d.seed + 77), OKR = ['deck', 'glass', 'hall'], out = []; let turn = 0, next = d.learn ? 560 : 300;
  const kinds = n === 5 ? ['rib', 'tip'] : n % 2 ? ['rib'] : ['tip'], room = (s) => L.rooms.find((r) => s < r.s1), special = L.obs.filter((o) => NEW[o.k] && !NEW[o.k].shapes || ['tower', 'giant', 'fin', 'split'].includes(o.k) || (NEW[o.k]?.th || 0) > 3);
  for (const o of L.obs) { if (o.L || o.s < next || o.s > L.len - 430 || special.includes(o)) continue; const k = kinds[turn % kinds.length], len = k === 'rib' ? 55 : 42, a = o.s - 6, b = o.s + len + 6, r = room(o.s); if (!r || !OKR.includes(r.t) || b > r.s1 - 8 || a < r.s0 + 4) continue;
    if (special.some((q) => q.s > a - 40 && q.s < b + 40) || L.forks.some((f) => b > f.s0 - 20 && a < f.s1 + 20) || L.warps.some((f) => b > f.s0 - 20 && a < f.s1 + 20) || L.rings.some((q) => !q.L && q.s > a - 10 && q.s < b + 10)) continue;
    const s0 = o.s, dir = R() < 0.5 ? -1 : 1, add = [], grp = 'g' + out.length + '_' + (s0 | 0); let coin;
    if (k === 'rib') { const A = 1.1 + 0.7 * clamp((n - 1) / 4, 0, 1); for (let i = 0; i < 4; i++) add.push({ k: 'rib' + w, s: s0 + i * 18, L: null, i, c: dir * A * Math.cos((i / 3) * PI), grp, id: 9e4 + out.length * 10 + i }); coin = (s) => dir * A * Math.cos(clamp((s - s0) / 54, 0, 1) * PI); }
    else { for (let i = 0; i < 2; i++) add.push({ k: 'tip' + w, s: s0 + i * 42, L: null, side: i ? -dir : dir, grp, id: 9e4 + out.length * 10 + i }); coin = (s) => lerp(dir, -dir, smooth((s - s0 - 4) / 34)) * 3.1; }
    out.push({ a: s0 - 14, b: s0 + len + 40, add }); /* the coins show the way */ L.coins = L.coins.filter((c) => c.L || c.s < s0 - 16 || c.s > s0 + len + 6); for (let s = s0 - 12; s <= s0 + len; s += 3.4) L.coins.push({ s, L: null, u: coin(s), y: 1.4 }); L.items = L.items.filter((q) => q.L || q.s < s0 - 10 || q.s > s0 + len + 4);
    turn++; next = s0 + (d.learn ? 1150 : 900) + R() * 200; }
  if (out.length) { L.obs = L.obs.filter((o) => o.L || !out.some((q) => o.s > q.a && o.s < q.b)); for (const q of out) L.obs.push(...q.add); L.obs.sort((p, q) => p.s - q.s); L.coins.sort((p, q) => p.s - q.s); }
  /* glass road: only a real hole is open */ L.holes = new Set(); for (const o of L.obs) if (o.k === 'hole') for (const l of o.lanes) L.holes.add(Math.round(o.s) + ',' + l); L.fresh = out.length;
}
