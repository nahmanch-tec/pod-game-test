/* The towers, light when they are far: the same shape with few corners. Near ones keep every detail. Nothing is sent to the screen for towers behind you */
import * as THREE from 'three';
import { MeshoptSimplifier as MS } from '../v/addons/meshopt_simplifier.js';
const v = new THREE.Vector3();
function low(g, err) {
  const P = g.attributes.position, n = P.count, I = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i), N = g.attributes.normal, M = g.attributes.aM, F = g.attributes.uv, k = 6, A = new Float32Array(n * k), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos.set([P.getX(i), P.getY(i), P.getZ(i)], i * 3); A.set([N ? N.getX(i) : 0, N ? N.getY(i) : 0, N ? N.getZ(i) : 0, M ? M.getX(i) : 0, F ? F.getX(i) : 0, F ? F.getY(i) : 0], i * k); }
  const [out] = MS.simplifyWithAttributes(I, pos, 3, A, k, [0.6, 0.6, 0.6, 4, 0.02, 0.02], null, 0, err, ['ErrorAbsolute', 'Prune']);
  const q = new THREE.BufferGeometry(); for (const a in g.attributes) if (a !== 'aI') q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(n > 65535 ? out : Uint16Array.from(out), 1)); return q;
}
const MADE = new Map();
export const farReady = MS.ready;
/* L: the level, tw: the towers, cam: the camera */
export function farTowers(L, tw, cam) {
  const S = L.ti.map((l) => l.map((m) => { const g = m.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3; let q = null; if (t > 300) { const key = g.attributes.position; if (!MADE.has(key)) MADE.set(key, low(g, 0.9)); const s = MADE.get(key); if (s.index.count / 3 < t * 0.75) { const f = new THREE.BufferGeometry(); for (const a in s.attributes) f.setAttribute(a, s.attributes[a]); f.setIndex(s.index); q = new THREE.InstancedMesh(f, m.material, m.instanceMatrix.count); if (m.userData.A) { q.userData.A = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 4), 4); f.setAttribute('aI', q.userData.A); } q.frustumCulled = false; q.receiveShadow = m.receiveShadow; q.count = 0; L.root.add(q); } } return [m, q]; }));
  const put = (m, i, t) => { m.setMatrixAt(i, t.m); if (m.userData.A) m.userData.A.array.set(t.I, i * 4); }, end = (m, n) => { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.userData.A) m.userData.A.needsUpdate = true; };
  const go = () => { cam.getWorldDirection(v); const c = cam.position, h = Math.hypot(v.x, v.z), up = h < 0.35;
    S.forEach((l, k) => { const N = [], F = []; for (const o of tw) { if (o.t.k !== k) continue; const x = o.x - c.x, z = o.z - c.z, d = Math.hypot(x, z); if (d > 1100) continue; if (!up && (x * v.x + z * v.z) / h < -o.r - 45) continue; (d - o.r < 230 ? N : F).push(o.t); } for (const [m, q] of l) { let n = 0; for (const t of N) put(m, n++, t); if (q) { let f = 0; for (const t of F) put(q, f++, t); end(q, f); } else for (const t of F) put(m, n++, t); end(m, n); } }); };
  go.free = () => { for (const l of S) for (const [, q] of l) if (q) { q.removeFromParent(); q.geometry.dispose(); q.dispose(); } }; return go;
}
