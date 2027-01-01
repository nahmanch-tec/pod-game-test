/* Looks for money and the Season Pass. Only looks: nothing here makes a pod faster or stronger */
export const SKIN = { classic: ['#f4f1ea', '#f4efe6', '#d2603a', 0.26, 0.24], fire: ['#c81a0c', '#b01005', '#ffb62e', 0.4, 0.18], shadow: ['#1b1e24', '#0c0d10', '#ff2a12', 0.3, 0.16], neon: ['#19c9c4', '#0fa39f', '#ff4fa3', 0.4, 0.18], elite: ['#1d4fd0', '#1a46c4', '#ffb62e', 0.42, 0.16], crystal: ['#6a35d9', '#5423c0', '#3fe0d6', 0.42, 0.14],
  ice: ['#9fd6ff', '#7cc0f2', '#1f9dff', 0.35, 0.14], rose: ['#ff5f9c', '#e8417f', '#fff0b8', 0.4, 0.18], toxic: ['#46a814', '#35870c', '#dcff2e', 0.42, 0.18], galaxy: ['#2c1590', '#220f78', '#ff4fd8', 0.5, 0.12],
  /* only in PRO races */ falcon: ['#d81c0a', '#c01405', '#ffb62e', 0.4, 0.16], titan: ['#1b2436', '#10182a', '#ff5a10', 0.35, 0.2], phantom: ['#3414a8', '#260e88', '#ff4fd8', 0.5, 0.12] };
/* the light behind your pod. light: the color of your own pod */
export const TRAILS = [{ k: 'light', n: 'Pod Light', d: 'The color of your pod' }, { k: 'gold', n: 'Gold', d: 'Fly like a winner', coins: 8000, col: ['#ffab1a'] }, { k: 'pink', n: 'Pink Neon', d: 'Nobody can miss it', coins: 8000, col: ['#ff2f9c'] }, { k: 'ice', n: 'Ice Blue', d: 'Cold and fast', coins: 8000, col: ['#2fa6ff'] }, { k: 'rainbow', n: 'Rainbow', d: 'All the colors, always moving', coins: 15000, col: ['#ff3b3b', '#ffb01a', '#3be05a', '#2fa6ff', '#b04aff'] }, { k: 'toxic', n: 'Toxic', d: 'Bright green', coins: 12000, col: ['#7dff1a'] }, { k: 'galaxy', n: 'Galaxy', d: 'Blue, purple and pink', coins: 20000, col: ['#8a3cff', '#22c8ff', '#ff4fd8'] }];
/* the color of a trail now; out is a THREE.Color */
export function trailColor(k, pod, t, out, tmp) { const q = TRAILS.find((x) => x.k === k)?.col; if (!q) return out.set((SKIN[pod] || SKIN.classic)[2]); if (q.length === 1) return out.set(q[0]); const x = (t * 0.55) % q.length, i = Math.floor(x); return out.set(q[i]).lerp(tmp.set(q[(i + 1) % q.length]), x - i); }
/* my look as one short word for the other phones: pod.helmet.outfit.sex.guns.trail */
const OK = { pod: Object.keys(SKIN), hel: ['classic', 'flame', 'shark', 'cat', 'punk', 'disco', 'dragon', 'samurai', 'king'], out: ['hoodie', 'varsity', 'graffiti', 'puffer', 'tech', 'fire', 'dragon', 'gold'], sex: ['m', 'w'], w: ['storm', 'dragon', 'bass', 'wing'], tr: TRAILS.map((q) => q.k) }, K = ['pod', 'hel', 'out', 'sex', 'w', 'tr'];
export const pack = (s) => [s.pod, s.helmet, s.outfit, s.sex, s.kit, s.trail || 'light'].join('.');
export function unpack(t) { const a = String(t || '').split('.'), o = {}; K.forEach((k, i) => (o[k] = OK[k].includes(a[i]) ? a[i] : OK[k][0])); o.sex = o.sex === 'w' ? 8 : 5; return o; }
/* ---------- the season: every multiplayer race gives points, 100 points are one step */
export const SEASON = { id: 1, n: 'Season 1', t: 'Neon Galaxy', price: '$4.95', from: Date.UTC(2026, 11, 31), end: Date.UTC(2027, 1, 1, 5), ends: 'January 31', step: 100, pts: [0, 50, 40, 35, 30, 25, 20],
  free: [['coins', 200], null, ['gems', 20], null, ['coins', 500], null, ['gems', 30], null, null, ['coins', 1000]],
  pass: [['trail', 'toxic'], ['coins', 300], ['gems', 30], ['pod', 'toxic'], ['coins', 500], ['helmet', 'shark'], ['gems', 50], ['outfit', 'tech'], ['trail', 'galaxy'], ['pod', 'galaxy']] };
export const live = (t = Date.now()) => t < SEASON.end;
export const stepOf = (s) => Math.min(SEASON.free.length, Math.floor((s?.pts || 0) / SEASON.step));
/* gives everything that was won and not given yet. It tells what is new */
export function settle(save) {
  if (!save.season || save.season.id !== SEASON.id) save.season = { id: SEASON.id, pts: 0, pass: false, got: [] }; const s = save.season, out = [], own = { trail: save.trails, pod: save.pods, helmet: save.helmets, outfit: save.outfits };
  for (let i = 0; i < stepOf(s); i++) for (const row of ['free', 'pass']) { const q = SEASON[row][i], key = row[0] + i; if (!q || (row === 'pass' && !s.pass) || s.got.includes(key)) continue; s.got.push(key); let [k, v] = q; if (own[k]) { if (own[k].includes(v)) { k = 'coins'; v = 1000; } else own[k].push(v); } if (k === 'coins') save.coins += v; if (k === 'gems') save.gems += v; out.push([k, v]); }
  return out;
}
export const addPoints = (save, place) => { settle(save); if (!live()) return 0; const p = SEASON.pts[place] || 20; save.season.pts = Math.min(SEASON.step * SEASON.free.length, save.season.pts + p); return p; };
