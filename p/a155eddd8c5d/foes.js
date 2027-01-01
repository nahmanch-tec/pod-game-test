/* The five rivals: each one has an own pod, helmet, clothes and weapon, and they fight each other and you */
import * as THREE from 'three';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (k) => (Math.random() - 0.5) * 2 * k;
/* body color, ring color, helmet, clothes, weapon */
export const FOES = [
  { n: 'KAI', pod: 'elite', c: '#2f6bff', a: '#1644d0', l: '#ffb62e', hel: 'king', out: 'gold', sex: 5, w: 'storm' },
  { n: 'NOVA', pod: 'shadow', c: '#f0a818', a: '#14161c', l: '#ffb01a', hel: 'punk', out: 'tech', sex: 8, w: 'wing' },
  { n: 'ZED', pod: 'crystal', c: '#9a5cff', a: '#5f2fd0', l: '#3fe0d6', hel: 'disco', out: 'puffer', sex: 5, w: 'bass' },
  { n: 'MIRA', pod: 'neon', c: '#17c8be', a: '#0fa8a2', l: '#ff4fa3', hel: 'cat', out: 'graffiti', sex: 8, w: 'rail' },
  { n: 'REX', pod: 'fire', c: '#f0301a', a: '#b81408', l: '#ffc02e', hel: 'dragon', out: 'fire', sex: 5, w: 'dragon' }];
/* how each weapon shoots: how many, how fast, how long the bullet flies, its size, its color */
const GUN = { storm: { n: 14, gap: 0.075, T: 0.2, r: 1, L: 4.5, c: '#ffb01a', s: 'gun' }, wing: { n: 5, gap: 0.24, T: 0.42, r: 2.6, L: 1.5, c: '#ff8a20', s: 'fire', smoke: 1 }, bass: { n: 4, gap: 0.3, T: 0.36, r: 5.5, L: 0.7, c: '#9a5cff', s: 'bass' }, rail: { n: 3, gap: 0.36, T: 0.1, r: 1.7, L: 26, c: '#ff3fa0', s: 'zap' }, dragon: { n: 12, gap: 0.085, T: 0.28, r: 2.1, L: 2.6, c: '#ff4a10', s: 'gun', smoke: 1 } };

export function initFoes(X) {
  const { scene, RV, G, GN, WR, puff, burst, explode, snd, spot, heading, knockFoe, hitMe, pos, lvl, def } = X, N = 80;
  const Z0 = new THREE.Matrix4().makeScale(0, 0, 0), inst = (g, m) => { const o = new THREE.InstancedMesh(g, m, N); o.frustumCulled = false; for (let i = 0; i < N; i++) { o.setMatrixAt(i, Z0); o.setColorAt(i, new THREE.Color('#fff')); } scene.add(o); return o; }, beam = (r) => new THREE.CapsuleGeometry(r, 1, 4, 8).rotateX(Math.PI / 2);
  const core = inst(beam(0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.3) })), glow = inst(beam(0.14), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending })); core.renderOrder = 7; glow.renderOrder = 6;
  const BL = Array.from({ length: N }, () => ({ t: 0 })), o = new THREE.Object3D(), a = new V3(), b = new V3(), d = new V3(), col = new THREE.Color(); let bi = 0;
  /* ---------- the fifth weapon: two light rails */
  function rails(l) {
    const g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: '#dfe6f2', metalness: 0.7, roughness: 0.25, envMapIntensity: 1.4 }), D = new THREE.MeshStandardMaterial({ color: '#20242e', metalness: 0.7, roughness: 0.3 }), L = new THREE.MeshBasicMaterial({ color: new THREE.Color(l).multiplyScalar(1.25) });
    for (const s of [-1, 1]) { const q = new THREE.Group(), t = new THREE.Group(), add = (geo, m, x, y, z, p = t) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); p.add(e); return e; }; q.add(t); t.position.set(s * 1.22, -0.02, 0.1); const box = (w, h, len) => new THREE.BoxGeometry(w, h, len); add(box(0.1, 0.13, 1.5), M, 0, 0.13, 0.25); add(box(0.1, 0.13, 1.5), M, 0, -0.13, 0.25); add(box(0.045, 0.09, 1.42), L, 0, 0, 0.27); add(new THREE.CylinderGeometry(0.21, 0.25, 0.5, 16).rotateX(Math.PI / 2), D, 0, 0, -0.42); for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.215, 0.026, 8, 24), i === 2 ? L : M, 0, 0, -0.1 + i * 0.36); add(box(0.4, 0.09, 0.26), D, s * 0.96, -0.04, -0.2, q); g.add(q); }
    return g;
  }
  /* ---------- put the rider and the weapon on the pod */
  function dress(r, f) {
    if (r.hi) { scene.remove(r.hi); r.near = false; r.ok = false; } const g = (r.hi = new THREE.Group()), head = new THREE.Group(); g.visible = false; g.rotation.order = 'YXZ'; scene.add(g); r.w = f.w; r.f = f; r.arms = new THREE.Group(); g.add(r.arms); r.spn = [];
    const flat = (q) => { q.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.frustumCulled = false; } }); return q; };
    r.load = Promise.all([WR.load(`r_${f.out}_${f.sex}`), WR.load('h_classic'), WR.load('h_' + f.hel), f.w === 'rail' ? null : GN.load(f.w)]).then(([B, C, H, K]) => { if (r.hi !== g) return; /* he changed his clothes meanwhile */
      const body = flat(B.g.clone()), w = [0.55, 0, 0]; for (const m of body.children) { m.morphTargetInfluences = [...w]; m.updateMorphTargets && 0; } g.add(body); head.matrixAutoUpdate = false; const e = head.matrix.elements; for (let i = 0; i < 16; i++) e[i] = B.hm[0][i] + (B.hm[1][i] - B.hm[0][i]) * w[0]; const c = flat(C.g.clone()); c.traverse((m) => { if (m.name === 'shell') m.visible = false; }); head.add(c, flat(H.g.clone())); g.add(head);
      if (!K) r.arms.add(rails(f.l)); else { const q = flat(K.g.clone()), acc = GN.mat.acc.clone(), gl = GN.mat.glow.clone(); acc.color.set(f.l); gl.color.set(f.l).multiplyScalar(1.6); q.traverse((m) => { if (m.material === GN.mat.acc) m.material = acc; if (m.material === GN.mat.glow) m.material = gl; }); q.children.forEach((s, i) => { r.spn.push(s.children[0]); if (f.w === 'wing') { s.rotation.z = (i ? 1 : -1) * 0.3; } }); r.arms.add(q); } r.ok = true;
    }).catch((e) => console.warn('foe', e.message));
  }
  /* ---------- shooting */
  const same = (p, q) => (p.lane || null) === (q.lane || null), alive = (r) => !r.out && r.ko <= 0 && !(r.inv > G.clock);
  function shot(r) { r.bul--;
    const W = GUN[r.w], q = r.gun, s = (r.sd = -(r.sd || 1)); const B = BL[bi++ % N]; Object.assign(B, { t: W.T * (0.8 + clamp(Math.abs((q.me ? G.s : q.t.s) - r.s) / 60, 0, 1.2)), W, r, s, q, me: q.me, tr: q.t, off: rnd(0.35), u: q.u, fl: 0 }); if (q.me && q.i === 0) X.danger(r); B.T = B.t; const near = r.p.distanceTo(pos); if (near < 55) snd.play[W.s]?.(); r.kick = 1;
    muzzle(r, s, a); puff(a, d.set(Math.sin(r.h || 0) * r.v, 1, Math.cos(r.h || 0) * r.v), 0.12, 0.9 * Math.sqrt(W.r), 0.3, [1, 0.9, 0.6], cc(W.c), 0.9, 1);
  }
  const cc = (h) => { col.set(h).convertLinearToSRGB(); return [col.r, col.g, col.b]; }, muzzle = (r, s, v) => r.hi ? v.set(s * 1.2, 0, 1.05).applyQuaternion(r.arms.quaternion).applyMatrix4(r.hi.matrixWorld) : v.copy(r.p);
  function bullets(dt) {
    for (let i = 0; i < N; i++) { const B = BL[i]; if (B.t <= 0) continue; B.t -= dt; const k = 1 - Math.max(0, B.t) / B.T, W = B.W; muzzle(B.r, B.s, a); if (B.me) { if (G.fl > 0 && !B.fl) { B.fl = 1; B.u += (B.s || 1) * (3 + Math.random() * 2); } spot(lvl().path, G.lane, G.s + 0.3, B.u + B.off, 1.55, b); } else { b.copy(B.tr.p); b.x += B.off; b.y += 0.15; }
      d.subVectors(b, a); const far = d.length() || 1; o.position.copy(a).addScaledVector(d, W.L > 20 ? 0.5 : k); o.lookAt(b); const L = W.L > 20 ? far / 1.1 : Math.min(W.L, far * 0.6); o.scale.set(W.r, W.r, L); if (B.t <= 0) o.scale.set(0, 0, 0); o.updateMatrix(); core.setMatrixAt(i, o.matrix); glow.setMatrixAt(i, o.matrix); glow.setColorAt(i, col.set(W.c)); if (W.smoke && Math.random() < 0.6) puff(o.position, d.multiplyScalar(0.1), 0.3, 0.35, 0.8, cc(W.c), [0.4, 0.35, 0.35], 0.5, 0.6);
      if (B.t > 0) continue; if (B.me) { if (G.mode === 'run' && Math.abs(G.u - B.u) < 1.15 && G.y < 3.2) hitMe(B.r, W.n); else puff(b, d.set(0, 2, 0), 0.25, 0.3, 0.9, [1, 0.8, 0.4], [0.4, 0.4, 0.4], 0.6, 0.5); }
      else { const t = B.tr; if (t.out || t.ko > 0) continue; burst(b, 5, W.c, 9); puff(b, d.set(rnd(2), 2, rnd(2)), 0.16, 1.1, 0.4, [1, 0.9, 0.7], cc(W.c), 0.9, 1); t.hp = (t.hp ?? 1) - 1 / W.n; t.vu += rnd(4); t.hurt = Math.max(t.hurt, 0.35); if (t.hp <= 0) { t.hp = 1; if (B.q.kill) knockFoe(t, B.r); } }
    }
    core.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true; if (glow.instanceColor) glow.instanceColor.needsUpdate = true;
  }
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2010').multiplyScalar(2), transparent: true, opacity: 0.8, depthWrite: false })); line.visible = false; line.frustumCulled = false; scene.add(line); let meT = 0;
  function brain(r, dt, run) {
    if (r.net || r.fin) { r.gun = null; return; } /* a real player: his own phone flies him */
    if (r.gun) { const q = r.gun; q.w -= dt; if (!run || !alive(r) || (q.t && (!alive(q.t) || !same(r, q.t))) || (q.me && !same(r, G))) { r.gun = null; return; } if (q.me && q.w > 0.12 && q.i === 0) q.u += clamp(G.u - q.u, -5 * dt, 5 * dt); if (q.w <= 0) { shot(r); q.i++; q.w = GUN[r.w].gap; if (q.i >= GUN[r.w].n) r.gun = null; } return; }
    if (!run || !alive(r) || G.intro > 0 || (r.gt = (r.gt ?? 2 + Math.random() * 4) - dt) > 0) return; r.gt = 1.1 + Math.random() * 1.7; if (r.bul <= 0) return; /* no bullets left: he must find a box */
    const R_ = def().rage, busy = RV.l.some((q) => q.gun?.me), clear = !busy && G.t > (def().learn ? 11 : 6) && meT <= 0 && G.inv <= 0 && G.heat <= 0 && !G.atk && !G.warp && !lvl().obs.some((e) => !e.gone && (e.L || null) === (G.lane || null) && e.s > G.s - 2 && e.s < G.s + 34), ds = Math.abs(r.s - G.s);
    if (clear && same(r, G) && ds > 5 && ds < 54 && Math.random() < 0.8) { meT = def().learn ? 12 : R_ ? 4 + 3 * Math.random() : 6.5 + 3 * Math.random(); r.gun = { me: true, u: G.u, i: 0, w: 0.75 }; snd.play.lock(); return; }
    const t = G.mp ? null : RV.l.filter((q) => q !== r && alive(q) && same(q, r) && Math.abs(q.s - r.s) > 1.5 && Math.abs(q.s - r.s) < 46).sort((p, q) => Math.abs(p.s - r.s) - Math.abs(q.s - r.s))[0]; if (t) r.gun = { t, i: 0, w: 0.15, kill: Math.random() < 0.2 && G.outT > 5 };
  }
  /* the name above a pod */
  function tag(r) { const k = document.createElement('canvas'); k.width = 256; k.height = 72; const x = k.getContext('2d'); x.font = 'italic 900 42px Fig, sans-serif'; const w = Math.min(248, x.measureText(r.n || r.f.n).width + 46); x.fillStyle = 'rgba(10,12,34,.78)'; x.beginPath(); x.roundRect(128 - w / 2, 6, w, 60, 30); x.fill(); x.fillStyle = r.f.c; x.beginPath(); x.arc(128 - w / 2 + 24, 36, 9, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.n || r.f.n, 138, 38); const T = new THREE.CanvasTexture(k); T.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: T, transparent: true, depthWrite: true, depthTest: true, depthFunc: THREE.AlwaysDepth, alphaTest: 0.4, toneMapped: false, fog: false }); m.color.setScalar(0.92); r.tag = new THREE.Sprite(m); r.tag.renderOrder = 11; scene.add(r.tag); }
  const sv = new V3();
  function tick(dt, run, cam) {
    for (const r of RV.l) { const on = X.names() && run && !r.out && r.ko <= 0 && G.intro <= 0 && r.s > G.s + 2; if (on && !r.tag && r.f) tag(r); if (r.tag) { r.tag.visible = on; if (on) { const D = r.p.distanceTo(cam.position), z = Math.max(1.9, D * 0.128); r.tag.visible = D < 62; r.tag.position.copy(r.p); r.tag.position.y += 1.75 + z * 0.16; r.tag.scale.set(z, z * 0.281, 1); r.tag.material.opacity = Math.min(1, (62 - D) / 12); } } }
    /* two names never lie on each other: the closest one stays */ { const T = RV.l.filter((r) => r.tag?.visible).sort((p, q) => p.p.distanceToSquared(cam.position) - q.p.distanceToSquared(cam.position)); for (const r of T) { sv.copy(r.tag.position).project(cam); r.tx = sv.x; r.ty_ = sv.y; if (sv.z > 1 || T.some((q) => q !== r && q.tag.visible && T.indexOf(q) < T.indexOf(r) && Math.abs(q.tx - r.tx) < 0.1 && Math.abs(q.ty_ - r.ty_) < 0.075)) r.tag.visible = false; } }
    meT -= dt; line.visible = false; const L = RV.l.filter((r) => r.hi && !r.out).sort((p, q) => p.p.distanceToSquared(cam.position) - q.p.distanceToSquared(cam.position)), max = X.low() ? 2 : 5;
    for (const r of RV.l) { if (!r.hi) continue; const i = L.indexOf(r), on = r.ok && i >= 0 && i < max && !(r.out && r.ko <= 0) && r.p.distanceTo(cam.position) < 75; if (on !== r.hi.visible) { r.hi.visible = on; X.lod(r, on); } r.hi.position.copy(r.q.position); r.hi.quaternion.copy(r.q.quaternion); r.kick = Math.max(0, (r.kick || 0) - dt * 9);
      const q = r.gun, back = q && (q.me ? G.s < r.s : q.t.s < r.s) ? Math.PI : 0; r.turn = (r.turn || 0) + (back - (r.turn || 0)) * (1 - Math.exp(-dt / 0.07)); r.arms.rotation.y = r.turn; r.arms.position.set(0, 0, 0).z = -0.09 * r.kick * (r.turn > 1.5 ? -1 : 1); for (const s of r.spn) s.rotation.z += dt * (q ? 26 : 1.5); r.hi.updateMatrixWorld(); brain(r, dt, run);
      if (r.gun?.me && r.gun.i === 0) { muzzle(r, 1, a); a.lerp(muzzle(r, -1, b), 0.5); spot(lvl().path, G.lane, G.s + 0.3, r.gun.u, 1.55, b); line.visible = Math.sin(G.clock * 40) > -0.4; line.position.copy(a).add(b).multiplyScalar(0.5); line.lookAt(b); line.scale.set(1, 1, a.distanceTo(b)); } }
    bullets(dt);
  }
  const reset = () => { for (const B of BL) B.t = 0; for (const r of RV.l) { r.gun = null; r.gt = 3 + Math.random() * 4; r.hp = 1; r.turn = 0; } for (let i = 0; i < N; i++) { core.setMatrixAt(i, Z0); glow.setMatrixAt(i, Z0); } core.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true; meT = 0; };
  /* the riders are loaded after the home page is there */ let dressed = false; const start = () => { if (!dressed) { dressed = true; RV.l.forEach((r, i) => r.hi || dress(r, FOES[i])); } }; return { dress, start, tick, reset, ready: () => { start(); return Promise.all(RV.l.map((r) => r.load)); }, GUN, rails };
}
