// Builds the world of a level: the path, the bridges bent along it, towers, coins and obstacles.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../v/addons/RoundedBoxGeometry.js';
import { mergeGeometries } from '../v/addons/BufferGeometryUtils.js';
import { NEW } from './more.js?v=1798704066';
import { CITY } from './w1.js?v=1798704066';
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/* each world can have its own roads, walls and scenery */
export const SKIN = {};
const V3 = THREE.Vector3;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* the path: one point per metre, made from sections with a turn and a climb */
export class Path {
  constructor(sections) {
    const cur = [], up = []; let n = 0;
    for (const q of sections) { q.s0 = n; const L = q.len; for (let i = 0; i < L; i++) { cur.push(((q.turn || 0) * Math.PI) / 180 / L); up.push((q.dy || 0) / L); } n += L; q.s1 = n; }
    this.len = n; const ext = 340; for (let i = 0; i < ext; i++) { cur.push(0); up.push(0); }
    const blur = (a, r) => { const o = new Float32Array(a.length); for (let p = 0; p < 2; p++) { let s = 0; const b = p ? Float32Array.from(o) : a; for (let i = -r; i < a.length; i++) { s += (b[i + r] || 0) - (b[i - r - 1] || 0); if (i >= 0) o[i] = s / (2 * r + 1); } } return o; };
    const c = blur(cur, 9), u = blur(up, 11); let x = 0, y = 0, z = 0, h = 0; const N = c.length, m = 60; this.m = m;
    this.p = new Float32Array((N + m) * 3); this.h = new Float32Array(N + m);
    for (let i = 0; i < m; i++) { this.p[i * 3 + 2] = i - m; }
    for (let i = 0; i < N; i++) { this.p.set([x, y, z], (i + m) * 3); this.h[i + m] = h; h += c[i]; x += Math.sin(h); z += Math.cos(h); y += u[i]; }
    this.n = N + m;
  }
  at(s, o = {}) { const f = clamp(s + this.m, 0, this.n - 1.001), i = f | 0, t = f - i, a = i * 3, p = this.p; o.x = p[a] + (p[a + 3] - p[a]) * t; o.y = p[a + 1] + (p[a + 4] - p[a + 1]) * t; o.z = p[a + 2] + (p[a + 5] - p[a + 2]) * t; o.h = this.h[i] + (this.h[i + 1] - this.h[i]) * t; return o; }
}
const T1 = {}, T2 = {};
/* a lane is the middle of the path, or one arm of a fork. u: metres to the right of the path, on the screen */
export const laneU = (L, s) => { if (!L) return 0; const t = (s - L.s0) / (L.s1 - L.s0); return L.D * smooth(t / 0.24) * (1 - smooth((t - 0.76) / 0.24)); };
export const laneY = (L, s) => { if (!L || !L.Y) return 0; const t = (s - L.s0) / (L.s1 - L.s0); return L.Y * smooth(t / 0.26) * (1 - smooth((t - 0.74) / 0.26)); };
export function spot(path, L, s, u, y, out) { const a = path.at(s, T1), w = laneU(L, s) + u, c = Math.cos(a.h), n = Math.sin(a.h); return out.set(a.x - c * w, a.y + laneY(L, s) + y, a.z + n * w); }
const A = new V3(), B = new V3();
export function heading(path, L, s) { if (!L) return path.at(s, T2).h; spot(path, L, s - 0.5, 0, 0, A); spot(path, L, s + 0.5, 0, 0, B); return Math.atan2(B.x - A.x, B.z - A.z); }
export function stretch(path, L, s) { spot(path, L, s - 0.5, 0, 0, A); spot(path, L, s + 0.5, 0, 0, B); return A.distanceTo(B); }

/* bend a straight piece along a lane, so that bridges have no gaps in the turns */
function bend(geo, path, L, s0) {
  const g = new THREE.BufferGeometry(), P = geo.attributes.position, N = geo.attributes.normal, p = new Float32Array(P.count * 3), q = new Float32Array(P.count * 3), cache = new Map(), v = new V3();
  for (let i = 0; i < P.count; i++) { const z = P.getZ(i), k = Math.round(z * 50); let f = cache.get(k); if (!f) { spot(path, L, s0 + z, 0, 0, v); const h = heading(path, L, s0 + z); f = [v.x, v.y, v.z, Math.sin(h), Math.cos(h)]; cache.set(k, f); } const x = P.getX(i), nx = N.getX(i), nz = N.getZ(i); p[i * 3] = f[0] + x * f[4]; p[i * 3 + 1] = f[1] + P.getY(i); p[i * 3 + 2] = f[2] - x * f[3]; q[i * 3] = nx * f[4] + nz * f[3]; q[i * 3 + 1] = N.getY(i); q[i * 3 + 2] = -nx * f[3] + nz * f[4]; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); for (const k of ['uv', 'uv1']) if (geo.attributes[k]) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.computeBoundingSphere(); return g;
}
const LEN = { deck: 24, colon: 24, hall: 24, gdeck: 12, tube: 12, glass: 15, frame: 1, plat: 0 };
export const ROOM = { deck: [4.7, 4.9, 9], colon: [3.7, 4.4, 5.6], hall: [4.7, 4.3, 5.7], gdeck: [2.7, 4.4, 9], glass: [3.8, 4.6, 9], tube: [2.9, 3.7, 5.9], air: [6.2, 5.2, 9], cloud: [4.7, 5.2, 9], high: [3.4, 4.4, 9], warp: [4.6, 4.8, 9] };

export function makeKit(glb, tex, mats) {
  const K = {}; glb.updateMatrixWorld(true);
  glb.traverse((o) => { if (!o.isMesh) return; let n = o.name, p = o.parent; while (p && p.name && p !== glb && !/^(Scene|sky)$/i.test(p.name)) { n = p.name; p = p.parent; } n = n.replace(/_t$|_t_\d+$/, '').replace(/_\d+$/, ''); const g = o.geometry; g.applyMatrix4(o.matrixWorld); (K[n] ||= []).push({ g, m: o.material.name }); });
  /* the open ends of bridges: take the light of the open floor, not the dark of the hidden joint */
  for (const n of ['deck', 'colon', 'hall', 'gdeck', 'tube']) { let best = 0, uv = [0.5, 0.5]; const E = (g, i) => (g.index ? g.index.getX(i) : i); for (const { g } of K[n]) { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv1; if (!U) continue; for (let i = 0; i < (g.index ? g.index.count : P.count); i += 3) { const a = E(g, i), b = E(g, i + 1), c = E(g, i + 2); if (N.getY(a) < 0.9) continue; const A = Math.abs((P.getX(b) - P.getX(a)) * (P.getZ(c) - P.getZ(a)) - (P.getX(c) - P.getX(a)) * (P.getZ(b) - P.getZ(a))); if (A > best) { best = A; uv = [(U.getX(a) + U.getX(b) + U.getX(c)) / 3, (U.getY(a) + U.getY(b) + U.getY(c)) / 3]; } } } for (const { g } of K[n]) { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv1; if (U) for (let i = 0; i < P.count; i++) if (Math.abs(N.getZ(i)) > 0.8 && (P.getZ(i) < 0.12 || P.getZ(i) > LEN[n] - 0.12)) U.setXY(i, uv[0], uv[1]); } }
  return { K, mat: (mod, m) => mats(mod, m) };
}

/* join all still parts that share a material: fewer things for the phone to draw */
export function fuse(g, keep = []) {
  g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), by = new Map(), X = new THREE.Matrix4(), walk = (o) => { for (const c of [...o.children]) { if (keep.includes(c)) continue; walk(c); if (c.isMesh) { const k = by.get(c.material) || []; let q = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); q.applyMatrix4(X.multiplyMatrices(inv, c.matrixWorld)); k.push([q, c]); by.set(c.material, k); } } }; walk(g);
  for (const c of [...g.children]) if (!keep.includes(c)) g.remove(c); for (const [m, l] of by) { const o = new THREE.Mesh(mergeGeometries(l.map((q) => q[0])), m); o.castShadow = l.some((q) => q[1].castShadow); o.renderOrder = l[0][1].renderOrder; g.add(o); } for (const k of keep) if (!k.isMesh) fuse(k); return g;
}
const box = (x, y, z, r = 0.05) => new RoundedBoxGeometry(x, y, z, 2, Math.min(r, x / 2.1, y / 2.1, z / 2.1));
let COIN; const coinGeo = () => (COIN ||= (() => { const R = 0.5, g = new THREE.LatheGeometry([[0, -0.028], [R * 0.7, -0.028], [R * 0.75, -0.046], [R * 0.95, -0.048], [R, -0.03], [R, 0.03], [R * 0.95, 0.048], [R * 0.75, 0.046], [R * 0.7, 0.028], [0, 0.028]].map((a) => new THREE.Vector2(...a)), 28); g.rotateX(Math.PI / 2); return g; })());

export class Level {
  constructor(def, kit, M, scene) {
    this.def = def; this.skin = SKIN[def.world]; this.M = M; this.kit = kit; this.root = new THREE.Group(); scene.add(this.root); this.path = new Path(def.sections); this.len = this.path.len; this.chunks = []; this.obs = []; this.coins = []; this.items = []; this.rings = []; this.forks = []; this.rooms = []; this.plants = []; this.warps = []; this.holes = new Set(); this.todo = []; this.R = rng(def.seed);
    for (const q of def.sections) this.section(q);
    this.finishS = this.len - 14; this.obs.sort((a, b) => a.s - b.s); Level.prep?.(this); this.ammo(); this.pick(); this.build(); this.towers(); this.addCoins();
  }
  section(q) {
    const s0 = q.s0;
    if (q.fork) { const F = { s0, s1: q.s1, lanes: q.fork.map((l) => ({ ...l, s0, s1: q.s1 })) }; this.forks.push(F); for (const L of F.lanes) { const a = s0 + q.len * 0.13, b = q.s1 - q.len * 0.13; let s = a; const step = LEN[L.t]; if (step) { const n = Math.floor((b - a) / step); s = a + (b - a - n * step) / 2; for (let i = 0; i < n; i++) this.piece(L.t, L, s + i * step); } else for (let k = 0; k < 4; k++) { const z = lerp(a, b, (k + 0.5) / 4); this.piece('plat', L, z, (k % 2 ? 1 : -1) * 11, -2.2 - (k % 3)); } for (const e of L.put || []) this.put(e, L, s0); } }
    else if (q.t === 'warp') this.warps.push(q);
    else if (q.t !== 'air' && q.t !== 'cloud') { const st = LEN[q.t]; for (let s = s0; s < q.s1 - 0.5; s += st) this.piece(q.t, null, s); }
    else for (let s = s0 + 16; s < q.s1 - 8; s += 34) this.piece('plat', null, s, ((((s - s0) / 34) | 0) % 2 ? 1 : -1) * (14 + this.R() * 4), -1.5 - this.R() * 3);
    this.rooms.push({ s0, s1: q.s1, t: q.t || 'air' }); if (q.frame) this.piece('frame', null, s0); for (const e of q.put || []) this.put(e, null, s0);
  }
  room(s, L) { if (L) return ROOM[L.room || L.t] || ROOM.air; for (const r of this.rooms) if (s < r.s1) return ROOM[r.t]; return ROOM.deck; }
  piece(t, L, s, u, y) { if (u !== undefined) { this.todo.push({ t, L, s: s - 9, e: s + 9, c: s, u, y, r: this.R() * 9 }); return; } const n = { colon: 1, hall: 1, frame: 1, deck: 2, gdeck: 3, tube: 2, glass: 2 }[t], j = this.join; if (j && j.t === t && j.L === L && Math.abs(j.e - s) < 0.01 && j.at.length < n) { j.at.push(s); j.e += LEN[t]; } else { this.join = { t, L, at: [s], s, e: s + LEN[t], r: this.R() * 9 }; this.todo.push(this.join); } }
  pick() { this.todo.sort((a, b) => a.s - b.s); }
  make(j) {
    const gr = new THREE.Group(), md = this.skin?.map[j.t] || j.t, list = this.kit.K[md], c = new V3(), pl = [];
    if (j.at) { for (const q of list) { const l = j.at.map((s) => bend(q.g, this.path, j.L, s)), g = l.length > 1 ? mergeGeometries(l) : l[0]; g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.kit.mat(md, q.m)); m.own = true; this.flags(m, q.m); gr.add(m); } if (j.t === 'glass') { const l = []; for (const s of j.at) for (let i = 0; i < 3; i++) for (const n of [-1, 0, 1]) if (!this.holes.has(Math.round(s + i * 5 + 2.5) + ',' + n)) l.push(bend(this.kit.K.pane[i][n + 1], this.path, j.L, s)); const g = mergeGeometries(l), m = new THREE.Mesh(g, this.skin?.tile || this.kit.tile); g.computeBoundingSphere(); m.own = true; m.renderOrder = 3; gr.add(m); } if (j.t === 'colon' && !this.skin) for (const s of j.at) for (const [x, z] of [[4.7, 6], [4.7, 18], [-4.7, 12]]) { const p = spot(this.path, j.L, s + z, -x, 0.5, new V3()); pl.push([p.x, p.y, p.z, 1.1, j.r + x + z]); } }
    else { spot(this.path, j.L, j.c, j.u, j.y, c); const h = heading(this.path, j.L, j.c); for (const q of list) { const m = new THREE.Mesh(q.g, this.kit.mat(md, q.m)); m.position.copy(c); m.rotation.y = h; gr.add(m); this.flags(m, q.m); } if (!this.skin) for (let i = 0; i < 6; i++) { const a = i < 5 ? (Math.PI * 2 * i) / 5 + 0.3 : 0, r = i < 5 ? 5.6 : 0, x = r * Math.cos(a), z = -r * Math.sin(a); pl.push([c.x + x * Math.cos(h) + z * Math.sin(h), c.y + 0.5, c.z - x * Math.sin(h) + z * Math.cos(h), 1.2, j.r + i]); } }
    if (pl.length) { const q = this.kit.K.plant[0], X = new THREE.Object3D(), m = new THREE.InstancedMesh(q.g, this.kit.mat('plant', 'leaf'), pl.length); pl.forEach((p, i) => { X.position.set(p[0], p[1], p[2]); X.rotation.y = p[4]; X.scale.setScalar(p[3]); X.updateMatrix(); m.setMatrixAt(i, X.matrix); }); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; gr.add(m); }
    this.root.add(gr); j.g = gr; return j;
  }
  lay(s, lane, all) { let n = all ? 99 : 1; for (const j of this.todo) { if (j.s > s + 430) break; if (j.g || j.e < s - 24 || (!j.at && j.s > s + 290)) continue; if (j.L && lane && j.L.name !== lane && j.L.s0 < s) continue; this.chunks.push(this.make(j)); if (--n <= 0) break; } for (let i = this.chunks.length - 1; i >= 0; i--) { const j = this.chunks[i]; if (j.e < s - 24 || j.s > s + 520) { j.g.traverse((o) => { if (o.own) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); j.g.removeFromParent(); j.g = null; j.near = undefined; this.chunks.splice(i, 1); } } }
  flags(m, n) { const t = n === 'pane' || n === 'turq' || n === 'edge' || n === 'lamp' || n === 'na' || n === 'nb' || n === 'ga' || n === 'gb'; m.castShadow = !t; m.receiveShadow = !t; if (n === 'pane') m.renderOrder = 3; }
  put(e, L, base) {
    const [k, d, a = {}] = e, s = base + d;
    if (k === 'coins') { const n = a.n || 8, st = a.st || 2.6; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; this.coins.push({ s: s + i * st * 0.88, L, u: lerp(a.u0 ?? a.u ?? 0, a.u1 ?? a.u ?? 0, a.w ? 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * a.w) : t), y: lerp(a.y0 ?? a.y ?? 1.4, a.y1 ?? a.y ?? 1.4, t) + (a.arc || 0) * Math.sin(t * Math.PI) }); } return; }
    if (k === 'hole') for (const l of a.lanes) this.holes.add(Math.round(s) + ',' + l);
    if (k === 'ring' || k === 'boost' || k === 'giant') { this.rings.push({ k, t: a.t, s, L, u: a.u || 0, y: a.y ?? 1.9, R: k === 'giant' ? 9 : k === 'boost' ? 2.1 : 1.85 }); return; }
    if (['shield', 'magnet', 'crystal', 'capsule', 'rocket', 'energy', 'slow', 'box', 'life', 'lift'].includes(k)) { this.items.push({ k, s, L, u: a.u || 0, y: a.y ?? 1.5 }); return; }
    this.obs.push({ k, s, L, ...a, id: this.obs.length });
  }
  frameAt(o, s, L, u, y) { spot(this.path, L, s, u, y, o.position); o.rotation.y = heading(this.path, L, s); return o; }
  /* boxes of bullets, where the road is free */
  ammo() { let q = 0; for (let s = 150; s < this.finishS - 60; s += 4) { if (this.forks.some((f) => s > f.s0 - 14 && s < f.s1 + 14) || this.warps.some((f) => s > f.s0 - 10 && s < f.s1 + 10) || this.obs.some((o) => !o.L && Math.abs(o.s - s) < 13) || this.items.some((i) => !i.L && Math.abs(i.s - s) < 14) || this.rings.some((r) => !r.L && Math.abs(r.s - s) < 9)) continue; this.items.push({ k: 'bullet', s, L: null, u: [-2.4, 2.4, 0][q++ % 3], y: 1.5 }); s += 210; } }
  build() {
    const { M, root } = this, mk = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = m !== M.red; p.add(o); return o; };
    for (const r of this.rings) { const g = new THREE.Group(); r.o = g; if (r.k === 'boost') { mk(new THREE.TorusGeometry(r.R, 0.09, 12, 72), M.whiteGlow, g); mk(new THREE.TorusGeometry(r.R * 1.14, 0.025, 8, 72), M.whiteGlow, g); for (let i = 0; i < 3; i++) { const c = mk(new THREE.TorusGeometry(r.R * (0.42 + i * 0.17), 0.018, 6, 48), M.whiteGlow, g); c.position.z = 0.35 * i; } } else if (r.k === 'giant') { mk(new THREE.TorusGeometry(r.R, 0.55, 20, 140), M.brush, g); mk(new THREE.TorusGeometry(r.R - 0.62, 0.09, 8, 140), M.goldGlow, g); mk(new THREE.TorusGeometry(r.R + 0.9, 0.12, 8, 140), M.brush, g); } else { mk(new THREE.TorusGeometry(r.R, 0.085, 14, 80), M.gold, g); mk(new THREE.TorusGeometry(r.R - 0.13, 0.02, 6, 80), M.goldGlow, g); } fuse(g); this.frameAt(g, r.s, r.L, r.u, r.y); root.add(g); }
    this.mk = mk;
    for (const it of this.items) { const g = new THREE.Group(); it.o = g;
      if (it.k === 'rocket') { mk(new THREE.CapsuleGeometry(0.2, 0.62, 8, 20).rotateX(Math.PI / 2), M.shellPlain, g); mk(new THREE.ConeGeometry(0.2, 0.36, 20).rotateX(Math.PI / 2), M.gold, g, 0, 0, 0.62); g.children.forEach((c) => { c.position.applyAxisAngle(new V3(1, 0, 0), -1.5708); c.rotation.x = -1.5708; c.scale.setScalar(0.8); c.position.y *= 0.8; c.position.y -= 0.08; }); for (const x of [-1, 1]) mk(box(0.14, 0.3, 0.14, 0.03), M.gold, g, x * 0.2, -0.4); }
      const orb = (c) => { for (const c of g.children) c.scale.z *= 1.5; mk(new THREE.CylinderGeometry(0.84, 0.84, 0.1, 44).rotateX(Math.PI / 2), M.medal, g); mk(new THREE.TorusGeometry(0.86, 0.1, 12, 56), M.coin, g); g.scale.setScalar(1.18); }, ex = (pts, m, d = 0.14) => { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), q = new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2 }); q.translate(0, 0, -d / 2); mk(q, m, g); };
      if (it.k === 'energy') { orb(); ex([[0.10, 0.56], [-0.34, -0.10], [-0.03, -0.10], [-0.12, -0.56], [0.34, 0.12], [0.04, 0.12]], M.whiteGlow); }
      if (it.k === 'slow') { orb(); mk(new THREE.TorusGeometry(0.4, 0.11, 10, 40), M.shellPlain, g); mk(box(0.09, 0.3, 0.24, 0.02), M.shellPlain, g, 0, 0.13); mk(box(0.24, 0.09, 0.24, 0.02), M.shellPlain, g, 0.09, 0); }
      if (it.k === 'life') { orb(); const s = new THREE.Shape(); s.moveTo(0, -0.42); s.bezierCurveTo(-0.62, 0.0, -0.46, 0.46, -0.2, 0.42); s.quadraticCurveTo(-0.03, 0.4, 0, 0.2); s.quadraticCurveTo(0.03, 0.4, 0.2, 0.42); s.bezierCurveTo(0.46, 0.46, 0.62, 0.0, 0, -0.42); const q = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); q.translate(0, 0, -0.08); mk(q, M.whiteGlow, g); }
      if (it.k === 'box') { mk(box(0.95, 0.95, 0.95, 0.14), M.medal, g); g.scale.setScalar(1.3); for (const [x, y, z] of [[1.0, 0.17, 1.0], [0.17, 1.0, 1.0], [1.0, 1.0, 0.17]]) mk(box(x, y, z, 0.05), M.gold, g); for (const a of [0, 1, 2, 3]) { const c = mk(new THREE.TorusGeometry(0.17, 0.05, 8, 24), M.gold, g, Math.cos(a * 1.5708) * 0.17, 0.62, Math.sin(a * 1.5708) * 0.17); c.rotation.y = -a * 1.5708; } }
      if (it.k === 'rocket') orb();
      if (it.k === 'bullet') { for (const x of [-0.27, 0, 0.27]) { mk(new THREE.CylinderGeometry(0.105, 0.105, 0.5, 14), M.gold, g, x, -0.13); mk(new THREE.SphereGeometry(0.105, 14, 10).scale(1, 2.1, 1), M.brush, g, x, 0.12); mk(new THREE.CylinderGeometry(0.125, 0.125, 0.06, 14), M.gold, g, x, -0.4); } orb(); }
      if (it.k === 'lift') { ex([[0, 0.62], [-0.5, 0.06], [-0.2, 0.06], [-0.2, -0.5], [0.2, -0.5], [0.2, 0.06], [0.5, 0.06]], M.whiteGlow); orb(); g.scale.setScalar(1.45); }
      if (it.k === 'crystal') { const c = mk(new THREE.OctahedronGeometry(0.42), M.crystal, g); c.scale.set(0.72, 1.3, 0.72); }
      if (it.k === 'shield') { const s = new THREE.Shape(); s.moveTo(0, -0.34); s.quadraticCurveTo(0.27, -0.16, 0.27, 0.2); s.lineTo(0, 0.31); s.lineTo(-0.27, 0.2); s.quadraticCurveTo(-0.27, -0.16, 0, -0.34); const q = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); q.translate(0, 0, -0.1); q.scale(1.45, 1.45, 1); mk(q, M.shellPlain, g); orb(); }
      if (it.k === 'magnet') { const c = new THREE.CatmullRomCurve3([[-0.3, 0.42], [-0.3, 0.1], [-0.21, -0.12], [0, -0.21], [0.21, -0.12], [0.3, 0.1], [0.3, 0.42]].map((p) => new V3(p[0], p[1], 0))); mk(new THREE.TubeGeometry(c, 40, 0.13, 14), M.shellPlain, g); for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.137, 0.137, 0.2, 20), M.gold, g, s * 0.3, 0.5); for (const c of g.children) c.position.y -= 0.12; orb(); }
      if (it.k === 'capsule') { mk(new THREE.CapsuleGeometry(0.36, 0.5, 10, 28), M.bubble, g); for (const s of [-1, 1]) { const c = mk(new THREE.SphereGeometry(0.385, 28, 12, 0, 6.3, 0, 1.45), M.gold, g, 0, s * 0.27); if (s < 0) c.rotation.x = Math.PI; } mk(new THREE.TorusGeometry(0.17, 0.02, 8, 32), M.turq, g); g.scale.setScalar(1.35); }
      if (it.k === 'check') { for (const s of [-1, 1]) { mk(box(0.4, 6.4, 0.4), M.white, g, s * 5.2, 3.1); mk(box(0.06, 5.9, 0.06, 0.01), M.turq, g, s * 4.95, 3.1); } mk(box(10.8, 0.4, 0.4), M.white, g, 0, 6.4); mk(box(9.8, 0.06, 0.06, 0.01), M.turq, g, 0, 6.17); it.y = 0; it.u = 0; }
      fuse(g); this.frameAt(g, it.s, it.L, it.u, it.y); it.ry = g.rotation.y; root.add(g); }
    { const g = new THREE.Group(); this.portal = g; mk(new THREE.TorusGeometry(5.1, 0.42, 20, 120), M.brush, g, 0, 3.6); mk(new THREE.TorusGeometry(4.55, 0.1, 10, 120), M.goldGlow, g, 0, 3.6); mk(new THREE.TorusGeometry(5.75, 0.09, 8, 120), M.goldGlow, g, 0, 3.6); mk(new THREE.CircleGeometry(4.5, 64), M.veil, g, 0, 3.6); fuse(g); this.frameAt(g, this.finishS, null, 0, 0); root.add(g); if (this.def.gold) { g.children.forEach((c) => (c.visible = false)); } this.piece('plat', null, this.len + 6, 0, -0.35); }
  }
  makeObs(o, mk) {
    const { M, root } = this, g = new THREE.Group(); o.o = g; const w = o.w ?? this.room(o.s, o.L)[0] + 1.25; o.w = w; if (NEW[o.k]) { NEW[o.k].make(o, mk, g); this.frameAt(g, o.s, o.L, 0, 0); g.updateMatrixWorld(true); root.add(g); return; }
    if (o.k === 'wall') { /* a still wall with one opening */ const [a, b] = o.open, h = o.h || 5.6; for (const [x0, x1] of [[-w, a], [b, w]]) if (x1 - x0 > 0.3) { mk(box(x1 - x0, h, 0.5, 0.07), M.white, g, -(x0 + x1) / 2, h / 2); for (const y of [0.3, 0.55, 0.8]) mk(box(x1 - x0 + 0.03, 0.2, 0.56, 0.02), M.red, g, -(x0 + x1) / 2, h * y); } for (const x of o.open) mk(box(0.24, h + 0.03, 0.6, 0.03), M.red, g, -x, h / 2); mk(box(w * 2, 0.35, 0.62, 0.06), M.dark, g, 0, h + 0.1); }
    if (o.k === 'low') { const h = o.h || 1.9; mk(box(w * 2, h, 0.7, 0.08), M.white, g, 0, h / 2); mk(box(w * 2 + 0.03, 0.2, 0.78, 0.05), M.red, g, 0, h - 0.08); mk(box(w * 2 + 0.02, 0.16, 0.74, 0.02), M.red, g, 0, h * 0.5); }
    if (o.k === 'high') { mk(box(w * 2, 3.4, 0.7, 0.08), M.white, g, 0, 4.4); for (const y of [2.82, 3.7]) mk(box(w * 2 + 0.03, 0.22, 0.78, 0.05), M.red, g, 0, y); for (const x of [-1, 1]) mk(box(0.4, 6.1, 0.8, 0.08), M.dark, g, x * w, 3.05); }
    if (o.k === 'laser') { for (const x of [-1, 1]) mk(box(0.42, 5.6, 0.5, 0.08), M.dark, g, x * w, 2.8); const p = new THREE.Group(); o.mv = p; g.add(p); mk(new THREE.CylinderGeometry(0.07, 0.07, w * 2, 10).rotateZ(Math.PI / 2), M.beam, p); mk(new THREE.CylinderGeometry(0.2, 0.2, w * 2, 10).rotateZ(Math.PI / 2), M.beamSoft, p); for (const x of [-1, 1]) mk(box(0.6, 0.6, 0.7, 0.1), M.red, p, x * w); }
    if (o.k === 'bar') { /* part of the road is closed: a red and white block, or a laser fence */ const a = Math.max(o.a, -w), b = Math.min(o.b, w), l = b - a, x = -(a + b) / 2; mk(box(l, 0.07, 1.5, 0.02), M.red, g, x, 0.05); if (o.solid) { mk(box(l, 2.5, 0.8, 0.09), M.white, g, x, 1.25); for (const y of [0.62, 1.3, 2.4]) mk(box(l + 0.04, 0.24, 0.88, 0.04), M.red, g, x, y); for (const e of [a, b]) mk(box(0.24, 2.62, 0.92, 0.05), M.red, g, -e, 1.3); } else { for (const e of [a + 0.1, b - 0.1]) { mk(box(0.4, 3.1, 0.5, 0.08), M.dark, g, -e, 1.55); mk(box(0.46, 0.22, 0.56, 0.04), M.red, g, -e, 3.0); } for (const y of [0.6, 1.3, 2.0, 2.7]) { mk(new THREE.CylinderGeometry(0.06, 0.06, l, 10).rotateZ(Math.PI / 2), M.beam, g, x, y); mk(new THREE.CylinderGeometry(0.19, 0.19, l, 10).rotateZ(Math.PI / 2), M.beamSoft, g, x, y); } } }
    if (o.k === 'post') { mk(box(w * 2, 0.12, 0.6, 0.04), M.dark, g, 0, 0.07); mk(box(w * 2, 0.24, 0.6, 0.05), M.dark, g, 0, 6.1); for (const e of [-1, 1]) mk(box(0.4, 6.2, 0.7, 0.08), M.dark, g, e * w, 3.1); const p = new THREE.Group(); o.mv = p; g.add(p); mk(new THREE.CylinderGeometry(0.13, 0.13, 5, 12), M.beam, p, 0, 2.5); mk(new THREE.CylinderGeometry(0.36, 0.36, 5, 16), M.beamSoft, p, 0, 2.5); for (const y of [0.3, 4.75]) mk(box(1.0, 0.5, 0.8, 0.1), M.red, p, 0, y); }
    if (o.k === 'mine') { const p = new THREE.Group(); o.mv = p; g.add(p); o.r ||= 0.8; mk(new THREE.IcosahedronGeometry(o.r * 0.78, 2), M.dark, p); for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.6, 0.6, 0.55], [-0.6, -0.6, 0.55], [0.6, -0.6, -0.55], [-0.6, 0.6, -0.55]]) { const c = mk(new THREE.ConeGeometry(0.15, 0.5, 10), M.red, p, x * o.r * 0.9, y * o.r * 0.9, z * o.r * 0.9); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3(x, y, z).normalize()); } mk(new THREE.TorusGeometry(o.r * 0.8, 0.05, 8, 40), M.red, p); }
    if (o.k === 'tower') { const p = new THREE.Group(); o.mv = p; g.add(p); p.position.set(-o.side * 33, -1.2, 0); for (const q of this.kit.K.tower1) { const m = new THREE.Mesh(q.g, this.kit.mat('tower1', q.m)); m.scale.set(0.34, 0.5, 0.34); m.castShadow = true; p.add(m); } o.keep = true; mk(box(w * 2.1, 0.12, 0.3, 0.03), M.red, g, 0, 0.07); }
    if (o.k === 'slide') { o.bw ||= w * 0.95; o.h ||= 5; o.A ||= w - o.bw / 2; o.sp ||= 1.1; mk(box(w * 2, 0.16, 0.7, 0.04), M.dark, g, 0, 0.09); mk(box(w * 2, 0.24, 0.7, 0.05), M.dark, g, 0, o.h + 1.1); const p = new THREE.Group(); o.mv = p; g.add(p); mk(box(o.bw, o.h - 0.1, 0.42, 0.09), M.white, p, 0, o.h / 2 + 0.1); for (const y of [0.24, 0.5, 0.76]) mk(box(o.bw + 0.04, 0.2, 0.48, 0.02), M.red, p, 0, o.h * y); for (const x of [-1, 1]) mk(box(0.2, o.h - 0.1, 0.5, 0.05), M.red, p, (x * o.bw) / 2, o.h / 2 + 0.1); }
    if (o.k === 'arm') { o.r ||= 3.5; o.cy ??= 2.4; o.cx ??= 0; o.n ||= 3; o.sp ||= 0.9; const h = new THREE.Group(); o.mv = h; h.position.set(-o.cx, o.cy, 0); g.add(h); mk(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 36).rotateX(Math.PI / 2), M.dark, h); mk(new THREE.TorusGeometry(0.31, 0.035, 8, 40), M.red, h, 0, 0, -0.31); for (let i = 0; i < o.n; i++) { const a = new THREE.Group(); a.rotation.z = (i * Math.PI * 2) / o.n; h.add(a); mk(box(0.34, o.r - 0.5, 0.3, 0.06), M.grey, a, 0, o.r / 2); mk(box(0.16, o.r - 1.3, 0.35, 0.02), M.red, a, 0, o.r / 2 - 0.1); mk(box(0.44, 0.42, 0.4, 0.07), M.red, a, 0, o.r - 0.18); } if (o.cy > 0.3) mk(box(0.3, o.cy + 1, 0.3, 0.05), M.dark, g, -o.cx, o.cy / 2 - 0.5, 0.45); }
    if (o.k === 'gate') { o.h ||= 5.6; o.min ||= 1.55; const p = [-1, 1].map((x) => { const q = new THREE.Group(); g.add(q); mk(box(w, o.h, 0.55, 0.08), M.white, q, (x * w) / 2, o.h / 2); mk(box(0.34, o.h, 0.64, 0.06), M.red, q, x * 0.17, o.h / 2); for (const y of [0.3, 0.7]) mk(box(w + 0.03, 0.2, 0.6, 0.02), M.red, q, (x * w) / 2, o.h * y); return q; }); o.pn = p; for (const x of [-1, 1]) mk(box(0.8, o.h + 0.9, 1.3, 0.1), M.white, g, x * (w * 2 - 0.1), o.h / 2 + 0.2); mk(box(w * 4 + 0.6, 0.8, 1.3, 0.1), M.white, g, 0, o.h + 0.55); mk(box(w * 2.2, 0.08, 1.36, 0.02), M.red, g, 0, o.h + 0.28); }
    if (o.k === 'fall') { o.r ||= 0.85; o.h ||= 15; const geo = new THREE.IcosahedronGeometry(o.r, 3), P = geo.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 1 + 0.10 * Math.sin(v.x * 5 + o.s) + 0.09 * Math.sin(v.y * 6.1 + 2) + 0.07 * Math.sin(v.z * 7.3); v.multiplyScalar(k); P.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); o.mv = mk(geo, M.rock, g, -(o.u || 0), o.h); o.tg = mk(new THREE.TorusGeometry(o.r + 0.35, 0.05, 8, 56).rotateX(Math.PI / 2), M.red, g, -(o.u || 0), 0.06); o.tg2 = mk(new THREE.TorusGeometry(o.r * 0.55, 0.035, 8, 40).rotateX(Math.PI / 2), M.red, g, -(o.u || 0), 0.06); }
    if (!o.keep) fuse(g, [o.mv, o.tg, o.tg2, ...(o.pn || [])].filter(Boolean)); this.frameAt(g, o.s, o.L, 0, 0); root.add(g);
  }
  /* where everything dangerous is at time t. Same rule for the picture, the hit test and the test pilot */
  state(o, t) {
    if (o.k === 'post') return { x: o.A * Math.sin(t * o.sp + (o.ph || 0)) };
    if (o.k === 'slide') return { x: o.A * Math.sin(t * o.sp + (o.ph || 0)) };
    if (o.k === 'laser') return { y: o.y0 + 0.07 * Math.sin(t * 9) };
    if (o.k === 'mine') return { x: (o.u || 0) + (o.A || 0) * Math.sin(t * 1.5 + (o.ph || 0)), y: o.y0 + 0.08 * Math.sin(t * 3 + o.s) };
    if (o.k === 'tower') { const k = o.t0 === undefined ? 0 : clamp((t - o.t0) / 1.5, 0, 1); return { f: k * k * (1.55 - 0.55 * k) }; }
    if (o.k === 'arm') return { a: t * o.sp * (o.dir || 1) + (o.ph || 0) };
    if (o.k === 'gate') { const T = o.T || 4.4, k = o.t0 === undefined ? 0 : clamp((t - o.t0) / T, 0, 1.6); return { gap: k <= 1 ? lerp(o.w - 0.4, o.min, smooth(k)) : Math.max(0.05, lerp(o.min, 0.05, (k - 1) / 0.6)) }; }
    if (o.k === 'fall') { const d = o.t0 === undefined ? 0 : Math.max(0, t - o.t0 - 0.25); return { y: Math.max(o.r * 0.8, o.h - 0.5 * 34 * d * d) }; }
    return {};
  }
  shapes(o, t) {
    if (NEW[o.k]) return NEW[o.k].shapes ? NEW[o.k].shapes(o, t) : [];
    const w = o.w, q = this.state(o, t);
    switch (o.k) {
      case 'wall': return [[-w - 3, o.open[0], 0, o.h || 5.6], [o.open[1], w + 3, 0, o.h || 5.6]];
      case 'low': return [[-w - 3, w + 3, 0, o.h || 1.9]];
      case 'high': return [[-w - 3, w + 3, 2.7, 6.2]];
      case 'bar': return [[Math.max(o.a, -w - 3), Math.min(o.b, w + 3), 0, 3]];
      case 'post': return [[-q.x, 0, -q.x, 5, 0.22]];
      case 'laser': return [[-w, q.y, w, q.y, 0.1]];
      case 'mine': return [[q.x, q.y, q.x, q.y, o.r]];
      case 'tower': return q.f > 0.93 ? [[-40, 40, 2.75, 7]] : [];
      case 'slide': return [[-q.x - o.bw / 2, -q.x + o.bw / 2, 0, o.h]];
      case 'gate': return [[-w - 3, -q.gap, 0, o.h], [q.gap, w + 3, 0, o.h]];
      case 'fall': return [[(o.u || 0), q.y, (o.u || 0), q.y, o.r]];
      case 'arm': return Array.from({ length: o.n }, (_, i) => { const a = q.a + (i * Math.PI * 2) / o.n; return [o.cx, o.cy, o.cx + Math.sin(a) * o.r, o.cy + Math.cos(a) * o.r, 0.24]; });
    }
    return [];
  }
  /* distance from the pod (three circles) to the danger. Below 0 is a touch */
  dist(o, t, x, y) {
    let m = 9; for (const [px, py, r] of [[x - 0.34, y, 0.46], [x + 0.34, y, 0.46], [x, y + 0.82, 0.3]]) for (const q of this.shapes(o, t)) { let d; if (q.length === 4) { const dx = Math.max(q[0] - px, px - q[1]), dy = Math.max(q[2] - py, py - q[3]); d = (dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy)) - r; } else { const vx = q[2] - q[0], vy = q[3] - q[1], l = vx * vx + vy * vy, k = l ? clamp(((px - q[0]) * vx + (py - q[1]) * vy) / l, 0, 1) : 0; d = Math.hypot(px - q[0] - vx * k, py - q[1] - vy * k) - r - q[4]; } if (d < m) m = d; } return m;
  }
  tick(t, s, lane) {
    this.lay(s, lane); let nw = 2;
    for (const o of this.obs) { const N = NEW[o.k], bk = N?.back || 14, v = o.s - s < 340 && o.s - s > (o.k === 'tower' ? -4.7 : -bk) && !o.gone; if (!o.o) { if (!v || nw-- <= 0) continue; this.makeObs(o, this.mk); } o.o.visible = v; if (!v) { if (o.s < s - bk) { this.drop(o); } continue; } if (N) { N.pose?.(o, t, s, this); continue; } const q = this.state(o, t); if (o.k === 'slide' || o.k === 'post') o.mv.position.x = q.x; else if (o.k === 'arm') o.mv.rotation.z = q.a; else if (o.k === 'laser') o.mv.position.y = q.y; else if (o.k === 'mine') { o.mv.position.set(-q.x, q.y, 0); o.mv.rotation.set(t * 1.1, t * 1.7, 0); } else if (o.k === 'tower') { o.mv.rotation.z = -o.side * -1.5708 * q.f * -1; o.mv.position.y = -1.2 + 8.5 * q.f; } else if (o.k === 'gate') { o.pn[0].position.x = -q.gap; o.pn[1].position.x = q.gap; } else if (o.k === 'fall') { o.mv.position.y = q.y; const a = o.t0 !== undefined; o.tg.scale.setScalar(a && q.y > o.r ? 1 + 0.12 * Math.sin(t * 14) : 1); if (q.y > o.r) o.mv.rotation.set(t * 1.3, t * 0.7, 0); } }
    for (const c of this.chunks) { const near = c.s - s < 72; if (near !== c.near) { c.near = near; for (const m of c.g.children) m.castShadow = near && m.receiveShadow; } c.g.visible = c.s - s < 430 && c.e - s > -20; } this.towerTick(s); this.warpTick(t, s); if (this.skin) this.skin.tick(this, t, s); for (const r of this.rings) { r.o.visible = r.s - s < 420 && r.s - s > -20 && !r.gone; } this.portal.visible = this.finishS - s < 420;
    for (const i of this.items) { i.o.visible = !i.got && i.s - s < 260 && i.s - s > -12; i.o.children.length && (i.o.rotation.y = i.ry + (i.k === 'crystal' || i.k === 'capsule' ? t * 1.4 : 0.55 * Math.sin(t * 2.4 + i.s))); }
  }
  addCoins() { const n = this.coins.length, m = (this.cm = new THREE.InstancedMesh(coinGeo(), this.M.coin, n)); m.frustumCulled = false; m.castShadow = true; this.root.add(m); for (const c of this.coins) { c.p = spot(this.path, c.L, c.s, c.u, c.y, new V3()); c.h = heading(this.path, c.L, c.s); } this.X = new THREE.Object3D(); }
  coinTick(t, s) { const X = this.X; let k = 0; for (const c of this.coins) { if (c.got || c.s - s > 230 || c.s - s < -14) continue; X.position.copy(c.p); X.rotation.set(0, c.h + t * 2.2 + c.s * 0.16, 0); X.scale.setScalar(c.k ?? 1); X.updateMatrix(); this.cm.setMatrixAt(k++, X.matrix); } this.cm.count = k; this.cm.instanceMatrix.needsUpdate = true; }
  drop(o) { if (!o.o) return; if (!o.keep) o.o.traverse((m) => m.isMesh && m.geometry.dispose()); o.o.removeFromParent(); o.o = o.mv = o.tg = o.tg2 = o.pn = o.list = o.wn = o.ir = o.wh = null; }
  /* warp: a tube of light, outside of the normal world */
  warpTick(t, s) {
    const w = this.warps.find((q) => q.s1 > s - 30 && q.s0 < s + 420); if (this.wp && this.wp.q !== w) { this.wp.g.traverse((m) => m.isMesh && m.geometry.dispose()); this.wp.g.removeFromParent(); this.wp = null; } if (!w) return;
    if (!this.wp) { const g = new THREE.Group(), L = w.len - 8, tube = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, L, 40, 1, true).rotateX(Math.PI / 2).translate(0, 2.6, L / 2), this.M.warp); g.add(tube); const sh = new THREE.Mesh(new THREE.CylinderGeometry(10.7, 10.7, L, 40, 1, true).rotateX(Math.PI / 2).translate(0, 2.6, L / 2), this.M.warpOut); g.add(sh); for (const z of [0, L]) { const r = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.5, 14, 90), this.M.whiteGlow); r.position.set(0, 2.6, z); g.add(r); } const n = Math.floor(L / 13), m = new THREE.InstancedMesh(new THREE.TorusGeometry(7.4, 0.13, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), n), X = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { X.position.set(0, 2.6, 8 + i * 13); X.rotation.z = i * 0.21; X.updateMatrix(); m.setMatrixAt(i, X.matrix); m.setColorAt(i, c.setHSL(0.48 + 0.32 * (0.5 + 0.5 * Math.sin(i * 0.7)), 1, 0.62).multiplyScalar(1.7)); } m.frustumCulled = false; g.add(m); this.frameAt(g, w.s0 + 4, null, 0, 0); this.root.add(g); this.wp = { g, q: w }; }
    this.M.warp.uniforms.t.value = t; this.M.warp.uniforms.z.value = s - w.s0;
  }
  towers() {
    if (this.skin) return this.skin.towers(this); if (CITY.on) return CITY.towers(this);
    this.tw = []; const R = this.R, p = this.path, v = new V3(), all = []; for (let s = -40; s < this.len + 330; s += 6) { p.at(s, T1); all.push([T1.x, T1.z, T1.y]); } for (const F of this.forks) for (const L of F.lanes) for (let s = F.s0; s < F.s1; s += 6) { spot(p, L, s, 0, 0, v); all.push([v.x, v.z, v.y]); }
    const put = []; let tries = 0; const want = Math.round((this.len / 27) * (this.def.city || 1)); while (put.length < want && tries++ < 4000) { const s = -20 + R() * (this.len + 300), side = R() < 0.5 ? -1 : 1, d = 36 + R() * R() * 210; spot(p, null, s, side * d, 0, v); if (all.some((a) => Math.hypot(a[0] - v.x, a[1] - v.z) < 33) || put.some((a) => Math.hypot(a[0] - v.x, a[1] - v.z) < 48)) continue; put.push([v.x, v.z]); const k = 1 + ((R() * 3) | 0), H = [0, 150, 176, 128][k], top = v.y + (R() < 0.3 ? -14 + R() * 10 : 14 + R() * 62); this.tw.push({ k, s, m: new THREE.Matrix4().makeRotationY(R() * 3).setPosition(v.x, top - H, v.z) }); }
    this.ti = [1, 2, 3].map((k) => this.kit.K['tower' + k].map((q) => { const m = new THREE.InstancedMesh(q.g, this.kit.mat('tower' + k, q.m), this.tw.length); m.frustumCulled = false; this.root.add(m); return m; })); this.tn = -99;
  }
  towerTick(s) { if (this.scr) return CITY.tick(this, s); if (Math.abs(s - this.tn) < 12) return; this.tn = s; this.ti.forEach((l, i) => { let n = 0; for (const t of this.tw) if (t.k === i + 1 && t.s - s < 460 && t.s - s > -30) { for (const m of l) m.setMatrixAt(n, t.m); n++; } for (const m of l) { m.count = n; m.instanceMatrix.needsUpdate = true; } }); }
  dispose() { this.skin?.off(); for (const o of this.obs) this.drop(o); this.lay(-9999, null, true); this.root.removeFromParent(); this.root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !Object.values(this.kit.K).some((l) => l.some((q) => q.g === o.geometry)) && o.geometry !== COIN) o.geometry.dispose(); }); }
}
