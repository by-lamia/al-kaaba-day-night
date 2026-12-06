/* environment.js
   Sky (sun, moon, stars, clouds, pigeons), minarets, colonnades and the Mataf floor.
   Part of Al-Kaaba: Day and Night by Lamia Rouf */

/* ---------- sky: night stars and moon, day sun, clouds and pigeons ---------- */
function skyColorAt(t0, sky_p, glow_p) {
  const nightBase = mix('#03050b', '#0b1120', t0 * sky_p);
  const night = mix(nightBase, '#2c1e0f', Math.pow(t0, 2.4) * 0.72 * glow_p);
  const day = mix(mix('#3f86c6', '#a9d3ee', Math.min(1, t0 * 1.15)), '#f6e4bf', Math.pow(t0, 3) * 0.85);
  return mix(night, mix('#04060c', day, sky_p), tb);
}
function drawSky(sky_p, glow_p) {
  const bands = 72, horizon = 435;
  for (let i = 0; i < bands; i++) {
    const t0 = i / bands;
    rect(0, t0 * horizon, W, (i + 1) / bands * horizon + 1, skyColorAt(t0, sky_p, glow_p));
  }
  // stars fade out with daylight
  const starA = 1 - tb;
  if (starA > 0.01) for (const s of stars) {
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
    const fade = clamp(1 - (s.y / 390) * 0.65);
    const c = mix(skyColorAt(s.y / 435, sky_p, glow_p), s.gold ? '#fde68a' : '#e2e8f0', sky_p * tw * fade * starA);
    oval(s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r, c);
  }
  const sx = 742, sy = lerp(92, 84, tb);
  // crescent moon (night)
  if (tb < 0.99) {
    ctx.save(); ctx.globalAlpha = (1 - tb) * sky_p;
    const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, 70); g.addColorStop(0, 'rgba(245,236,208,.22)'); g.addColorStop(1, 'rgba(245,236,208,0)');
    ctx.fillStyle = g; ctx.fillRect(sx - 70, sy - 70, 140, 140);
    ctx.beginPath(); ctx.arc(sx, sy, 22, 0, TAU); ctx.clip();
    ctx.beginPath(); ctx.rect(sx - 30, sy - 30, 60, 60); ctx.arc(sx + 10, sy - 6, 19, 0, TAU);
    ctx.fillStyle = '#f5ecd0'; ctx.fill('evenodd');
    ctx.restore();
  }
  // sun (day)
  if (tb > 0.01) {
    ctx.save(); ctx.globalAlpha = tb * sky_p;
    const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, 150); g.addColorStop(0, 'rgba(255,246,210,.95)'); g.addColorStop(0.25, 'rgba(255,236,170,.45)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g; ctx.fillRect(sx - 150, sy - 150, 300, 300);
    ctx.beginPath(); ctx.arc(sx, sy, 26, 0, TAU); ctx.fillStyle = '#fff8dc'; ctx.fill();
    ctx.restore();
    // clouds
    ctx.save(); ctx.globalAlpha = tb * 0.85 * sky_p;
    for (const c of clouds) {
      if (!paused) c.x += c.v; if (c.x > W + 120) c.x = -120;
      for (const [ox, oy, r] of c.puffs) { ctx.beginPath(); ctx.ellipse(c.x + ox * c.s, c.y + oy * c.s, r * c.s * 1.3, r * c.s * 0.75, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    }
    ctx.restore();
    // pigeons of the Haram
    const fx = ((frame * 0.9) % (W + 400)) - 200, fy = 175 + Math.sin(frame * 0.012) * 30;
    ctx.save(); ctx.globalAlpha = tb * sky_p; ctx.strokeStyle = '#3b3f47'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const b of birds) {
      const x = fx + b.dx, y = fy + b.dy, f = Math.sin(frame * 0.32 + b.ph) * b.sz * 0.6;
      ctx.beginPath(); ctx.moveTo(x - b.sz, y - f); ctx.quadraticCurveTo(x - b.sz * 0.4, y - b.sz * 0.3, x, y); ctx.quadraticCurveTo(x + b.sz * 0.4, y - b.sz * 0.3, x + b.sz, y - f); ctx.stroke();
    }
    ctx.restore();
  }
}

/* ---------- minarets ---------- */
function drawMinaret(wx, wz, scale_mul, wire_p, fill_p, dim) {
  if (wire_p <= 0) return;
  const [cx, base_y, cz] = project(wx, 11.2, wz); if (cz < 44) return;
  const scale = (46 / cz) * scale_mul, grow = Math.min(1, wire_p * 1.1), w = 15.5 * scale, total_h = 205 * scale * grow;
  const wire = mix(BG, '#d4af37', Math.min(1, wire_p) * dim);
  const lit = mix(BG, T('#ece3cf', '#fbf6ea'), fill_p * dim), mid = mix(BG, T('#cbbda2', '#e3d8c2'), fill_p * dim), shd = mix(BG, T('#8c7f67', '#a69a82'), fill_p * dim);
  const gold = mix(BG, T('#f59e0b', '#c8901c'), fill_p * dim), glow = mix(BG, T('#fef08a', '#fff4c8'), fill_p * dim);
  const ped_h = total_h * 0.22, ped_y = base_y - ped_h;
  if (fill_p > 0) { rect(cx - w * 1.15, ped_y, cx + w * 1.15, base_y, mid, shd); rect(cx + w * 0.25, ped_y, cx + w * 1.15, base_y, shd); }
  if (fill_p < 1) rect(cx - w * 1.15, ped_y, cx + w * 1.15, base_y, null, wire);
  const shaft_top = ped_y - total_h * 0.5, sw = w * 0.86;
  if (fill_p > 0) { rect(cx - sw, shaft_top, cx - sw * 0.2, ped_y, lit); rect(cx - sw * 0.2, shaft_top, cx + sw * 0.45, ped_y, mid); rect(cx + sw * 0.45, shaft_top, cx + sw, ped_y, shd); rect(cx - sw, shaft_top, cx + sw, ped_y, null, shd); }
  if (fill_p < 1) rect(cx - sw, shaft_top, cx + sw, ped_y, null, wire);
  const balcony = (by, mul, bh) => {
    const bw = sw * mul;
    if (fill_p > 0) {
      poly([cx - sw, by + bh * 0.9, cx - bw, by, cx + bw, by, cx + sw, by + bh * 0.9], shd, gold);
      rect(cx - bw, by - bh, cx + bw, by, lit, gold);
      line(cx - bw * 0.85, by + 1, cx + bw * 0.85, by + 1, glow, 1.5);
    }
    if (fill_p < 1) rect(cx - bw, by - bh, cx + bw, by, null, wire);
  };
  if (grow > 0.45) balcony(lerp(ped_y, shaft_top, 0.48), 1.48, 8 * scale);
  if (grow > 0.72) balcony(shaft_top, 1.42, 8 * scale);
  if (grow > 0.82) {
    const lan_top = shaft_top - 8 * scale - 28 * scale, lw = sw * 0.68;
    if (fill_p > 0) {
      rect(cx - lw, lan_top, cx + lw, shaft_top - 8 * scale, mid, shd);
      for (const ox of [-lw * 0.45, 0, lw * 0.45]) { const aw = lw * 0.22; rect(cx + ox - aw, lan_top + 6 * scale, cx + ox + aw, shaft_top - 11 * scale, glow); }
    }
    if (fill_p < 1) rect(cx - lw, lan_top, cx + lw, shaft_top - 8 * scale, null, wire);
    balcony(lan_top, 1.15, 6 * scale);
    const dome_base = lan_top - 6 * scale, dome_peak = dome_base - 30 * scale, dw = lw * 0.92;
    if (fill_p > 0) {
      poly([cx - dw, dome_base, cx - dw * 0.72, dome_base - 14 * scale, cx, dome_peak, cx + dw * 0.72, dome_base - 14 * scale, cx + dw, dome_base], lit, gold, 1, true);
      const fin_y = dome_peak - 14 * scale; line(cx, dome_peak, cx, fin_y, gold, 2);
      const cr = 4.2 * scale; arc(cx - cr, fin_y - cr * 1.4, cx + cr, fin_y + cr * 0.6, 135, 270, null, glow, 2);
    }
    if (fill_p < 1) poly([cx - dw, dome_base, cx, dome_peak, cx + dw, dome_base], null, wire);
  }
}

/* ---------- colonnades ---------- */
function drawColonnades(wire_p, fill_p) {
  if (wire_p <= 0) return;
  const wire = mix(BG, '#64748b', wire_p * 0.85);
  const facade = mix(BG, T('#c9beaa', '#eee6d4'), fill_p * T2(0.70, 0.95)), fshade = mix(BG, T('#8f836f', '#c4b79e'), fill_p * T2(0.70, 0.95));
  const vglow = mix(BG, T('#69481f', '#a48a62'), fill_p * 0.94), vdeep = mix(BG, T('#23190f', '#5c4f3d'), fill_p * 0.94);
  const trim = mix(BG, T('#d97706', '#b7862e'), fill_p * 0.68), parapet = mix(BG, T('#e5dcc8', '#faf5ea'), fill_p * T2(0.68, 0.95));
  const lamp = mix(BG, T('#fde68a', '#f7ecc8'), fill_p);
  const N = 36, R = 32.5, bays = [];
  for (let i = 0; i < N; i++) {
    const a1 = i / N * TAU, a2 = (i + 1) / N * TAU, am = (a1 + a2) / 2;
    const czm = project(R * Math.cos(am), 5.5, R * Math.sin(am))[2];
    if (czm >= 39) bays.push([czm, a1, a2]);
  }
  bays.sort((a, b) => b[0] - a[0]);
  for (const [, a1, a2] of bays) {
    let p1 = [R * Math.cos(a1), 0, R * Math.sin(a1)], p2 = [R * Math.cos(a2), 0, R * Math.sin(a2)];
    let [sx1, sy1b] = project(p1[0], 0, p1[2]), [sx2, sy2b] = project(p2[0], 0, p2[2]);
    if (sx1 > sx2) { [sx1, sx2] = [sx2, sx1]; [p1, p2] = [p2, p1]; [sy1b, sy2b] = [sy2b, sy1b]; }
    const bw = sx2 - sx1; if (bw < 4 || sx2 < -40 || sx1 > W + 40) continue;
    const Y = (p, y) => project(p[0], y, p[2])[1];
    const sy1m = Y(p1, 5.3), sy2m = Y(p2, 5.3), sy1t = Y(p1, 10.4), sy2t = Y(p2, 10.4), sy1r = Y(p1, 11.5), sy2r = Y(p2, 11.5);
    const side = clamp(Math.abs((sx1 + sx2) / 2 - W / 2) / (W / 2)), wall = mix(facade, fshade, side * 0.45);
    if (fill_p > 0) {
      poly([sx1, sy1b, sx2, sy2b, sx2, sy2t, sx1, sy1t], wall, fshade);
      poly([sx1, sy1t, sx2, sy2t, sx2, sy2r, sx1, sy1r], parapet, trim);
      line(sx1, sy1m, sx2, sy2m, trim, 1);
    }
    if (fill_p < 1) poly([sx1, sy1b, sx2, sy2b, sx2, sy2r, sx1, sy1r], null, wire);
    const pad = Math.max(2, bw * 0.16), ax1 = sx1 + pad, ax2 = sx2 - pad;
    if (ax2 - ax1 > 4) {
      const st = (sy1t + sy2t) / 2, sm = (sy1m + sy2m) / 2, sb = (sy1b + sy2b) / 2;
      for (const [tt, tbot] of [[st + 3, sm - 2], [sm + 3, sb]]) {
        const ah = Math.max(6, (tbot - tt) * 0.42);
        if (fill_p > 0) {
          rect(ax1, tt + ah * 0.5, ax2, tbot, vdeep);
          arc(ax1, tt, ax2, tt + ah, 0, 180, vglow, trim, 1, true);
          const mx = (ax1 + ax2) / 2, my = tt + ah * 0.48; oval(mx - 1.4, my - 1.4, mx + 1.4, my + 1.4, lamp);
        }
        if (fill_p < 1) { arc(ax1, tt, ax2, tt + ah, 0, 180, null, wire); rect(ax1, tt + ah * 0.5, ax2, tbot, null, wire); }
      }
    }
  }
}
const T2 = (n, d) => lerp(n, d, tb);

/* ---------- Mataf floor, rings, sun shadow ---------- */
let FLOOR = '#bcb7ac';
function hull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up);
}
function drawMataf(wire_p, fill_p) {
  if (wire_p <= 0) return;
  FLOOR = mix(BG, T('#bcb7ac', '#efebe2'), fill_p * 0.92);
  if (fill_p > 0) poly3(Array.from({ length: 72 }, (_, i) => [33.5 * Math.cos(i / 72 * TAU), 0, 33.5 * Math.sin(i / 72 * TAU)]), FLOOR);
  const base = fill_p > 0 ? FLOOR : BG, k = Math.max(wire_p, fill_p);
  const ring = mix(base, T('#e5e0d5', '#ffffff'), k * 0.75), seam = mix(base, T('#948e82', '#c9c2b4'), k * 0.7);
  [9.2, 11, 13, 15.2, 17.6, 20.2, 23].forEach((r, idx) => {
    const pts = []; for (let s = 0; s <= 44; s++) { const a = s / 44 * TAU; pts.push(project(r * Math.cos(a), 0, r * Math.sin(a))); }
    const c = idx % 2 === 0 ? ring : seam;
    for (let s = 0; s < 44; s++) { const p = pts[s], q = pts[s + 1]; if (Math.max(p[1], q[1]) > 410) line(p[0], p[1], q[0], q[1], c, 1.1); }
  });
  for (let s = 0; s < 16; s++) { const a = s / 16 * TAU; line3([8.8 * Math.cos(a), 0, 8.8 * Math.sin(a)], [23 * Math.cos(a), 0, 23 * Math.sin(a)], seam, 1); }
  if (fill_p > 0.05) {
    const lc = mix(FLOOR, '#2f4a3d', fill_p), ps = [-half_x, -half_z], d = [-0.71, -0.71], pp = [-d[1] * 0.22, d[0] * 0.22], pe = [ps[0] + d[0] * 16.5, ps[1] + d[1] * 16.5];
    poly3([[ps[0] - pp[0], 0.01, ps[1] - pp[1]], [ps[0] + pp[0], 0.01, ps[1] + pp[1]], [pe[0] + pp[0], 0.01, pe[1] + pp[1]], [pe[0] - pp[0], 0.01, pe[1] - pp[1]]], lc);
  }
  if (fill_p > 0.1) {
    // long afternoon sun shadow (day)
    if (tb > 0.02) {
      const L = 0.85 * tb, sdx = -0.62 * L, sdz = 0.78 * L, pts = [];
      for (const [x, z] of [[-half_x, -half_z], [half_x, -half_z], [half_x, half_z], [-half_x, half_z]]) { pts.push([x, z]); pts.push([x + kaaba_h * sdx, z + kaaba_h * sdz]); }
      poly3(hull(pts).map(([x, z]) => [x, 0.01, z]), mix(FLOOR, '#9d9686', fill_p * 0.5 * tb));
    }
    const pad = 1.25;
    poly3([[-half_x - pad, 0.01, -half_z - pad], [half_x + pad, 0.01, -half_z - pad], [half_x + pad, 0.01, half_z + pad], [-half_x - pad, 0.01, half_z + pad]], mix(FLOOR, '#57524a', fill_p * T2(0.55, 0.5)));
  }
}
