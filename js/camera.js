/* camera.js
   Scene data (stars, clouds, pigeons, pilgrims), the 3D projection and the "behind the Kaaba" test.
   Part of Al-Kaaba: Day and Night by Lamia Rouf */

/* ---------- scene state ---------- */
const half_x = 5.8, half_z = 5.1, kaaba_h = 13.1;
const default_yaw = rad(-36);
let yaw = default_yaw, pitch = rad(13.5);
const cam_dist = 38, fov = 930, target = [0.35, 5.4, 0];
let frame = 0, paused = false;

let seed = 101;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const uni = (a, b) => a + (b - a) * rand();

const stars = Array.from({ length: 95 }, () => ({ x: uni(20, W - 20), y: uni(18, 370), r: uni(0.7, 1.9), phase: uni(0, TAU), speed: uni(0.025, 0.065), gold: rand() < 0.32 }));
const clouds = Array.from({ length: 6 }, (_, i) => ({ x: uni(0, W), y: uni(50, 230), s: uni(0.7, 1.35), v: uni(0.12, 0.3), puffs: Array.from({ length: 5 }, () => [uni(-55, 55), uni(-10, 8), uni(18, 34)]) }));
const birds = Array.from({ length: 9 }, () => ({ dx: uni(-70, 70), dy: uni(-28, 28), ph: uni(0, TAU), sz: uni(5, 8) }));

const SKINS = ['#c99a74', '#a87653', '#e0b894', '#7a5236', '#d8a982'];
const pilgrims = [];
[[9.6, 20, 0.0042], [11.3, 26, 0.0038], [13.2, 32, 0.0034], [15.3, 38, 0.0030], [17.6, 44, 0.0026], [20.0, 46, 0.0022]].forEach(([radius, count, speed]) => {
  for (let i = 0; i < count; i++) {
    const k = rand();
    pilgrims.push({ r: radius + uni(-0.35, 0.35), angle: (i / count) * TAU + uni(-0.08, 0.08), speed: speed * uni(0.92, 1.08), phase: uni(0, TAU),
      kind: k < 0.68 ? 'ihram' : k < 0.88 ? 'abaya' : 'thobe', skin: SKINS[Math.floor(rand() * SKINS.length)], scarf: rand() < 0.5 ? '#f4f1ea' : '#15161b' });
  }
});
// The Black Stone corner faces this direction; every pass of it is one round of tawaf
const STONE = Math.atan2(-9.4, -10.1);
const wrapPi = x => ((x + Math.PI) % TAU + TAU) % TAU - Math.PI;
const mine = pilgrims[4]; mine.mine = true; mine.kind = 'lamia'; mine.angle = STONE + 0.01; mine.r = 10.2;

/* ---------- projection ---------- */
function project(wx, wy, wz) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const rx = wx * cy - wz * sy, rz = wx * sy + wz * cy;
  const dx = rx - target[0], dy = wy - target[1], dz = rz - target[2];
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  let camz = -dy * sp + dz * cp + cam_dist;
  const camy = dy * cp + dz * sp;
  if (camz < 1) camz = 1;
  return [W * 0.5 + dx * fov / camz, H * 0.52 - camy * fov / camz, camz];
}
function flat(pts) { const o = []; for (const p of pts) { const s = project(p[0], p[1], p[2]); o.push(s[0], s[1]); } return o; }
const poly3 = (pts, fill, stroke, width, smooth) => poly(flat(pts), fill, stroke, width, smooth);
function line3(a, b, stroke, width) { const p = project(...a), q = project(...b); line(p[0], p[1], q[0], q[1], stroke, width); }

function isBehindKaaba(px, pz) {
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const rxc = target[0], rzc = -cam_dist * cp + target[2];
  const cy = Math.cos(-yaw), sy = Math.sin(-yaw);
  const cx = rxc * cy - rzc * sy, cz = rxc * sy + rzc * cy;
  const dx = px - cx, dz = pz - cz;
  let tmin = 0, tmax = 1;
  for (const [o, d, lo, hi] of [[cx, dx, -half_x, half_x], [cz, dz, -half_z, half_z]]) {
    if (Math.abs(d) < 1e-8) { if (o < lo || o > hi) return false; }
    else {
      let t1 = (lo - o) / d, t2 = (hi - o) / d; if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return false;
    }
  }
  return tmin < 0.99 && tmax > 0;
}
