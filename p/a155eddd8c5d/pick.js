/* Bonuses are for everybody. The first pod that touches one takes it and uses it: you, robots and real players.
   Classic race: decided here. Multiplayer: the room decides who was first (race.js). */
export function initPick({ THREE, scene, G, RV, lvl, M, MU, loot, toast, burst, puffs }) {
  const SAY = { coins: '25 COINS', energy: 'BOOSTER', rocket: '2 MISSILES', bullet: '30 BULLETS', shield: 'SHIELD', magnet: 'MAGNET', slow: 'SLOW TIME', life: 'SECOND LIFE', crystal: 'CRYSTALS', capsule: 'TREASURE' };
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1.45, 20, 14), new THREE.MeshBasicMaterial({ color: '#5fe9ff', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }), 5), o = new THREE.Object3D(), Z = new THREE.Matrix4().makeScale(0, 0, 0); bub.frustumCulled = false; bub.visible = false; scene.add(bub);
  const same = (q, r) => (q.L || null) === (r.lane || null);
  /* everybody starts with the same: you have your bullets and missiles, they have theirs */
  function reset() { for (const r of RV.l) Object.assign(r, { coins: 0, b: 0, plus: 0, sh: 0, magT: 0, easy: 0, rk: G.mp || G.world2 ? 2 : 0, bul: 90, life: 0, rkT: 5 + Math.random() * 6 }); }
  function turbo(r) { r.b = 0; r.plus = Math.min(30, r.plus + 12); }
  /* a pod gets a bonus and it works for him */
  function gift(r, k) {
    if (k === 'bag') k = ['shield', 'energy', 'magnet'][(Math.random() * 3) | 0]; if (k === 'coins') r.coins += 25; else if (k === 'crystal') r.coins += 10; else if (k === 'capsule') r.coins += 60; else if (k === 'energy') turbo(r); else if (k === 'rocket') r.rk = Math.min(6, r.rk + 2); else if (k === 'bullet') r.bul = Math.min(200, r.bul + 30); else if (k === 'shield') r.sh = Math.min(2, r.sh + 1); else if (k === 'magnet') r.magT = 9; else if (k === 'slow') r.easy = 5; else if (k === 'life') r.life = 1;
    const d = r.s - G.s; if (d > -4 && d < 70) { burst(r.p, 20, '#ffffff', 7); if (d < 48 && SAY[k] && G.mode === 'run') toast(r.n + ': ' + SAY[k], 0.9); }
  }
  function tick(r, dt) {
    if (!r.net) { r.plus = Math.max(0, r.plus - dt * 1.2); r.magT -= dt; r.easy -= dt; } if (r.net || r.fin || (G.mp && !MU.master())) return; const L = lvl();
    for (let i = 0; i < L.items.length; i++) { const q = L.items[i]; if (q.got || q.k === 'lift' || Math.abs(q.s - r.s) > 2 || !same(q, r) || Math.hypot(q.u - r.u, q.y - r.y) > 1.8) continue; q.got = true; const k = q.k === 'box' ? loot() : q.k; if (G.mp) MU.take(r.sid, i, k); else gift(r, k); }
    const mag = r.magT > 0; for (let i = 0; i < L.coins.length; i++) { const c = L.coins[i]; if (c.got || c.s - r.s > (mag ? 16 : 3) || c.s - r.s < (mag ? -5 : -3) || !same(c, r)) continue; const d = c.p.distanceTo(r.p); if (d < 1.5 || (c.s < r.s && d < 2.1)) { c.got = true; r.coins++; r.b += 0.007; if (G.mp) MU.coin(r.sid, i); } else if (mag && d < 14) { c.p0 ||= c.p.clone(); c.p.lerp(r.p, 1 - Math.exp(-dt * 14)); } }
    for (const q of L.rings) if (q.k === 'boost' && r.s >= q.s && r.s0 < q.s && same(q, r) && Math.hypot(q.u - r.u, q.y - r.y) < q.R + 0.1) r.plus = Math.min(30, r.plus + 5); r.s0 = r.s;
    if (r.b >= 1) { turbo(r); if (G.mp) MU.take(r.sid, -1, 'energy'); }
  }
  /* a bonus that was taken comes back after 5 seconds, so the last pod also finds some. Never right in front of you */
  const BACK = 5; let bt = 0; function back(dt) { if ((bt += dt) < 0.25) return; bt = 0; const L = lvl(), t = G.clock; for (const A of [L.items, L.coins]) for (const q of A) { if (!q.got || q.k === 'lift') continue; if (!q.at || q.at > t) { q.at = t; continue; } if (t - q.at < BACK || Math.abs(q.s - G.s) < 30) continue; q.got = q.fly = q.mine = false; q.at = 0; if (q.p0) q.p.copy(q.p0); } }
  /* where a robot flies when the road is free: to a bonus that he wants (not every one), or along the coins */
  function wish(r) { const L = lvl(); let b = null; for (let i = 0; i < L.items.length; i++) { const q = L.items[i]; if (!q.got && q.k !== 'lift' && q.s > r.s + 3 && q.s < r.s + 46 && same(q, r) && (i * 7 + (r.sid ?? r.i) * 3) % 10 < (G.mp ? 2 : 4) && (!b || q.s < b.s)) b = q; } if (b || (r.sid ?? r.i) % 3) return b; for (const c of L.coins) if (!c.got && c.s > r.s + 4 && c.s < r.s + 20 && same(c, r) && (!b || c.s < b.s)) b = c; return b; }
  /* his shield takes the hit */
  function saved(r, quiet) { if (!(r.sh > 0)) return false; r.sh--; burst(r.p, 26, '#5fe9ff', 9); if (!quiet && Math.abs(r.s - G.s) < 70) toast(r.n + ': SHIELD', 0.9); return true; }
  function draw() { let any = false; for (const r of RV.l) { const on = r.sh > 0 && !r.out && !r.fin && !(r.ko > 0) && Math.abs(r.s - G.s) < 200; if (on) { any = true; o.position.copy(r.p); o.scale.setScalar(1 + 0.03 * Math.sin(G.clock * 6 + r.i)); o.updateMatrix(); } bub.setMatrixAt(r.i, on ? o.matrix : Z); } bub.visible = any; bub.instanceMatrix.needsUpdate = true; }
  return { back, reset, gift, tick, wish, saved, draw };
}
