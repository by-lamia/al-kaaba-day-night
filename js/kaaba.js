/* kaaba.js
   Hijr Ismail wall, Maqam Ibrahim and the Kaaba itself (Kiswah, Hizam, door, Black Stone, Mizab).
   Part of Al-Kaaba: Day and Night by Lamia Rouf */

/* ---------- Hijr Ismail ---------- */
function hatimSegs() {
  const cx = half_x + 1.45, r_in = 3.55, r_out = 4.6, h = 1.32, steps = 14, a0s = rad(-76), a1s = rad(76), segs = [];
  for (let i = 0; i < steps; i++) {
    const a0 = lerp(a0s, a1s, i / steps), a1 = lerp(a0s, a1s, (i + 1) / steps), am = (a0 + a1) / 2;
    const mx = cx + (r_in + r_out) / 2 * Math.cos(am), mz = (r_in + r_out) / 2 * Math.sin(am);
    segs.push({ a0, a1, r_in, r_out, cx, cz: 0, h, mx, mz, depth: project(mx, h / 2, mz)[2], lamp: [1, 7, 12].includes(i) });
  }
  return segs;
}
function drawHijrFloor(fill_p) {
  if (fill_p <= 0) return;
  const cx = half_x + 1.45, pts = [[half_x, 0.02, -4.45]];
  for (let i = 0; i < 17; i++) { const a = rad(lerp(-76, 76, i / 16)); pts.push([cx + 3.58 * Math.cos(a), 0.02, 3.58 * Math.sin(a)]); }
  pts.push([half_x, 0.02, 4.45]);
  poly3(pts, mix(BG, T('#ded8cc', '#f7f3ea'), fill_p));
}
function drawHatim(s, wire_p, fill_p) {
  if (wire_p <= 0) return;
  const { a0, a1, r_in, r_out, cx, cz } = s, h = s.h * Math.min(1, wire_p * 1.15);
  const P = (r, a, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  const i0b = P(r_in, a0, 0), i1b = P(r_in, a1, 0), o0b = P(r_out, a0, 0), o1b = P(r_out, a1, 0);
  const i0t = P(r_in, a0, h), i1t = P(r_in, a1, h), o0t = P(r_out, a0, h), o1t = P(r_out, a1, h);
  const wire = mix(BG, '#cbd5e1', wire_p), top = mix(BG, T('#f1ece1', '#fffdf7'), fill_p), out = mix(BG, T('#d8d0c1', '#ece5d6'), fill_p), inn = mix(BG, T('#bfb6a5', '#d3cab8'), fill_p), edge = mix(BG, '#9d9483', fill_p);
  if (fill_p > 0) { poly3([i0b, i1b, i1t, i0t], inn, edge); poly3([o0b, o1b, o1t, o0t], out, edge); poly3([i0t, o0t, o1t, i1t], top, edge); }
  if (fill_p < 1) for (const [a, b] of [[o0b, o1b], [o0t, o1t], [i0t, i1t], [o0b, o0t]]) line3(a, b, wire, 1);
  if (s.lamp && fill_p > 0.2) {
    const am = (a0 + a1) / 2, rm = (r_in + r_out) / 2, lx = cx + rm * Math.cos(am), lz = cz + rm * Math.sin(am);
    const [sx, sy] = project(lx, h + 0.38, lz), [bx, by] = project(lx, h, lz);
    const gold = mix(BG, '#d97706', fill_p), pulse = 0.78 + 0.22 * Math.sin(frame * 0.07 + am * 3);
    if (tb < 0.95) { const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 16); g.addColorStop(0, `rgba(254,240,138,${0.5 * (1 - tb) * fill_p * pulse})`); g.addColorStop(1, 'rgba(254,240,138,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 16, sy - 16, 32, 32); }
    line(bx, by, sx, sy, gold, 2);
    oval(sx - 4, sy - 4, sx + 4, sy + 4, mix(BG, T('#fef08a', '#f3e2a6'), fill_p * pulse), gold);
  }
}

/* ---------- Maqam Ibrahim ---------- */
const MQ = [-1.65, -half_z - 7.8];
function drawMaqam(wire_p, fill_p) {
  if (wire_p <= 0) return;
  const [mx, mz] = MQ, grow = Math.min(1, wire_p * 1.15);
  const wire = mix(BG, '#f59e0b', wire_p), base = mix(BG, '#e6dfd1', fill_p), gold = mix(BG, '#d97706', fill_p), hi = mix(BG, '#fde68a', fill_p), glass = mix(BG, T('#92400e', '#7a3a12'), fill_p);
  const bp = [], tp = [];
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; bp.push([mx + 0.95 * Math.cos(a), 0, mz + 0.95 * Math.sin(a)]); tp.push([mx + 0.85 * Math.cos(a), 0.38 * grow, mz + 0.85 * Math.sin(a)]); }
  if (fill_p > 0) { poly3(bp, base, '#a89f8d'); poly3(tp, base, '#a89f8d'); }
  const [sxb, syb] = project(mx, 0.38 * grow, mz), [sxt, syt] = project(mx, 2.35 * grow, mz), [sxd, syd] = project(mx, 3.1 * grow, mz);
  const w = Math.max(5.5, Math.abs(syb - syt) * 0.28);
  if (fill_p > 0) {
    rect(sxb - w, syt, sxb + w, syb, glass, hi, 1.4);
    oval(sxb - w * 0.55, syt + (syb - syt) * 0.35, sxb + w * 0.55, syb - 2, hi);
    poly([sxt - w * 1.08, syt, sxt - w * 0.7, (syt + syd) / 2, sxd, syd, sxt + w * 0.7, (syt + syd) / 2, sxt + w * 1.08, syt], gold, hi, 1, true);
    line(sxd, syd, sxd, syd - 7, hi, 1.6);
  }
  if (fill_p < 1) { rect(sxb - w, syt, sxb + w, syb, null, wire); poly([sxt - w, syt, sxd, syd, sxt + w, syt], null, wire); }
}

/* ---------- The Kaaba ---------- */
function drawKaaba(wire_p, fill_p) {
  if (wire_p <= 0) return;
  const grow = Math.min(1, wire_p * 1.12), hx = half_x, hz = half_z, h = kaaba_h * grow;
  const c000 = [-hx, 0, -hz], c100 = [hx, 0, -hz], c101 = [hx, 0, hz], c001 = [-hx, 0, hz];
  const c010 = [-hx, h, -hz], c110 = [hx, h, -hz], c111 = [hx, h, hz], c011 = [-hx, h, hz];
  const vis = (a, b, c) => { const A = project(...a), B = project(...b), C = project(...c); return (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0; };
  const ne = vis(c000, c100, c110), nw = vis(c100, c101, c111), sw = vis(c101, c001, c011), se = vis(c001, c000, c010);
  const L = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[2], b[2], u)];

  if (fill_p > 0) {
    // night: floodlit door wall; day: each wall lit by how much it faces the sun
    const fc = (nx, nz, night) => mix(BG, mix(night, mix('#111318', '#2a2e38', clamp(nx * 0.62 - nz * 0.78)), tb), fill_p);
    const lit = fc(0, -1, '#13161e'), side = fc(1, 0, '#0c0e14'), shdSE = fc(-1, 0, '#0c0e14'), shd = fc(0, 1, '#0c0e14');
    const seamc = mix(BG, T('#1e222d', '#363b47'), fill_p), roof = mix(BG, T('#171a21', '#2a2e37'), fill_p), par = mix(BG, T('#262932', '#3a3e48'), fill_p), edge = mix(BG, '#8a6620', fill_p * 0.75);
    for (const [v, q, c] of [[se, [c001, c000, c010, c011], shdSE], [sw, [c101, c001, c011, c111], shd], [ne, [c000, c100, c110, c010], lit], [nw, [c100, c101, c111, c110], side]]) if (v) poly3(q, c, edge, 1.2);
    // gentle sheen across the sunlit door wall by day
    if (ne && tb > 0.02) {
      const f = flat([c000, c100, c110, c010]);
      const g = ctx.createLinearGradient(f[0], f[7], f[2], f[1]);
      g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(0.75, `rgba(255,240,210,${0.07 * tb * fill_p})`); g.addColorStop(1, 'rgba(255,240,210,0)');
      poly(f, g);
    }
    if (grow > 0.25) {
      poly3([c010, c110, c111, c011], par, edge);
      const i = 0.45; poly3([[-hx + i, h, -hz + i], [hx - i, h, -hz + i], [hx - i, h, hz - i], [-hx + i, h, hz - i]], roof);
    }
    for (const [v, lb, rb, n] of [[ne, c000, c100, 10], [nw, c100, c101, 9], [se, c001, c000, 9], [sw, c101, c001, 10]]) {
      if (!v) continue;
      for (let s = 1; s < n; s++) { const [x, z] = L(lb, rb, s / n); line3([x, 0.55, z], [x, h - 0.15, z], seamc, 1); }
    }
  }
  if (fill_p < 1) {
    const wc = mix(BG, '#f59e0b', Math.min(1, wire_p)), sc = mix(BG, T('#475569', '#7b8aa0'), Math.min(1, wire_p));
    for (const [v, ab, bb] of [[ne, c000, c100], [nw, c100, c101], [se, c001, c000], [sw, c101, c001]]) {
      if (!v) continue;
      for (let k = 1; k < 8; k++) {
        const t = k / 8; line3([ab[0], h * t, ab[2]], [bb[0], h * t, bb[2]], sc, 1);
        const [x, z] = L(ab, bb, t); line3([x, 0, z], [x, h, z], sc, 1);
      }
    }
    for (const [a, b] of [[c010, c110], [c110, c111], [c111, c011], [c011, c010], [c000, c010], [c100, c110], [c101, c111], [c001, c011], [c000, c100], [c100, c101]]) line3(a, b, wc, 1.5);
  }
  // Shadharwan
  if (fill_p > 0.05) {
    const sh = Math.min(0.58, h * 0.08), o = 0.42;
    const slit = mix(BG, T('#e7e1d5', '#fbf8f1'), fill_p), sshd = mix(BG, T('#bfb6a5', '#d6cebf'), fill_p), sedge = mix(BG, '#8c8374', fill_p), ringc = mix(BG, '#d97706', fill_p);
    const specs = [
      [ne, [-hx, 0, -hz], [hx, 0, -hz], [-hx - o, 0, -hz - o], [hx + o, 0, -hz - o], slit, 8],
      [nw, [hx, 0, -hz], [hx, 0, hz], [hx + o, 0, -hz - o], [hx + o, 0, hz + o], sshd, 7],
      [se, [-hx, 0, hz], [-hx, 0, -hz], [-hx - o, 0, hz + o], [-hx - o, 0, -hz - o], sshd, 7],
      [sw, [hx, 0, hz], [-hx, 0, hz], [hx + o, 0, hz + o], [-hx - o, 0, hz + o], sshd, 8]];
    for (const [v, t0, t1, b0, b1, c, rings] of specs) {
      if (!v) continue;
      const tl = [t0[0], sh, t0[2]], tr = [t1[0], sh, t1[2]];
      poly3([b0, b1, tr, tl], c, sedge);
      for (let r = 1; r < rings; r++) {
        const u = r / rings, rx = lerp(lerp(b0[0], b1[0], u), lerp(tl[0], tr[0], u), 0.55), rz = lerp(lerp(b0[2], b1[2], u), lerp(tl[2], tr[2], u), 0.55);
        const [sx, sy] = project(rx, sh * 0.55, rz); oval(sx - 2, sy - 2, sx + 2, sy + 2, ringc);
      }
    }
  }
  // Hizam
  if (h > 9.95) {
    const sh = 0.88 + 0.12 * Math.sin(frame * 0.05), fp = Math.max(0.35, fill_p);
    const band = mix('#5c3208', '#d97706', fp * sh), bright = mix('#854d0e', '#fde68a', fp * sh), dark = mix('#2e1804', '#78350f', fp);
    const yb = 8.85, yt = 9.85, trb = 10.22, trt = 10.48;
    const wallH = (pl, pr, skip) => {
      const Q = (u0, u1, y0, y1) => { const [x0, z0] = L(pl, pr, u0), [x1, z1] = L(pl, pr, u1); return [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]]; };
      if (fill_p > 0.12) {
        poly3(Q(0, 1, yb, yt), dark, bright, 1.1); poly3(Q(0, 1, trb, trt), dark, band, 1);
        const panels = 4;
        for (let p = 0; p < panels; p++) {
          const u0 = (p + 0.06) / panels, u1 = (p + 0.94) / panels;
          poly3(Q(u0, u1, yb + 0.12, yt - 0.12), dark, bright, 1);
          for (let s = 0; s < 7; s++) { const [x, z] = L(pl, pr, lerp(u0 + 0.02, u1 - 0.02, s / 6)); line3([x, yb + 0.26, z], [x, yt - (s % 2 === 0 ? 0.22 : 0.36), z], bright, 1.3); }
          const [xa, za] = L(pl, pr, u0 + 0.02), [xb, zb] = L(pl, pr, u1 - 0.02); line3([xa, yb + 0.34, za], [xb, yb + 0.34, zb], band, 1.3);
          if (p > 0) { const [x, z] = L(pl, pr, p / panels), [dx, dy] = project(x, (yb + yt) / 2, z); oval(dx - 4, dy - 6, dx + 4, dy + 6, band, bright); }
        }
        for (let m = 1; m < 7; m++) {
          const um = m / 7; if (skip && um > 0.22 && um < 0.44) continue;
          const [x, z] = L(pl, pr, um), [sx, sy, cz] = project(x, 7.85, z), rs = 32 / Math.max(18, cz);
          if (m % 2 === 1) { const rw = 5.5 * rs, rh = 7 * rs; oval(sx - rw, sy - rh, sx + rw, sy + rh, dark, bright, 1.2); oval(sx - rw * 0.55, sy - rh * 0.55, sx + rw * 0.55, sy + rh * 0.55, null, band, 1); }
          else { const rw = 4.2 * rs, rh = 7.8 * rs; poly([sx, sy - rh, sx + rw, sy, sx, sy + rh, sx - rw, sy], band, bright, 1, true); }
        }
      } else { const q = Q(0, 1, yb, yt); line3(q[0], q[1], bright, 1.4); line3(q[3], q[2], bright, 1.4); }
    };
    if (ne) wallH(c000, c100, true); if (nw) wallH(c100, c101); if (se) wallH(c001, c000); if (sw) wallH(c101, c001);
  }
  // Bab al-Kaaba and Sitara
  if (ne && h > 8.4) {
    const x1 = -3.12, x2 = -1.18, yb = 2.05, yt = 8.35, fp = Math.max(0.3, fill_p);
    const gm = mix('#5c3208', '#e89c14', fp), gh = mix('#854d0e', '#fef08a', fp), gd = mix('#2e1804', '#6b3809', fp), cloth = mix(BG, T('#0d0f15', '#1a1d25'), fill_p);
    const sit = [[x1, yb, -hz], [x2, yb, -hz], [x2, yt, -hz], [x1, yt, -hz]];
    if (fill_p > 0.1) {
      poly3(sit, cloth, gh, 1.6);
      for (const [a, b] of [[6.95, 8.15], [5.85, 6.65]]) { poly3([[x1 + 0.14, a, -hz], [x2 - 0.14, a, -hz], [x2 - 0.14, b, -hz], [x1 + 0.14, b, -hz]], gd, gh, 1.1); line3([x1 + 0.25, (a + b) / 2, -hz], [x2 - 0.25, (a + b) / 2, -hz], gh, 1.4); }
      const xm = (x1 + x2) / 2;
      poly3([[x1 + 0.22, 2.25, -hz], [x2 - 0.22, 2.25, -hz], [x2 - 0.22, 4.85, -hz], [xm, 5.6, -hz], [x1 + 0.22, 4.85, -hz]], gm, gh, 1.4);
      line3([xm, 2.25, -hz], [xm, 5.55, -hz], gd, 1.5);
      for (const by of [3, 4.1]) for (const bx of [xm - 0.35, xm + 0.35]) { const [sx, sy] = project(bx, by, -hz); oval(sx - 3.5, sy - 4.5, sx + 3.5, sy + 4.5, gd, gh); }
      for (let k = 0; k < 9; k++) { const fx = lerp(x1 + 0.08, x2 - 0.08, k / 8); line3([fx, yb, -hz], [fx, yb - 0.25, -hz], gh, 1.2); }
    } else poly3(sit, null, gh, 1.4);
  }
  // Hajar al-Aswad
  if ((ne || se) && h > 2.2) {
    const [sx, sy, cz] = project(-hx, 1.55, -hz), s = 34 / Math.max(20, cz), fp = Math.max(0.35, fill_p), rw = 5.6 * s, rh = 7.6 * s;
    oval(sx - rw, sy - rh, sx + rw, sy + rh, mix(BG, '#e2e8f0', fp), mix(BG, '#94a3b8', fp), 1.4);
    oval(sx - rw * 0.55, sy - rh * 0.58, sx + rw * 0.55, sy + rh * 0.58, mix(BG, '#14100f', fill_p), mix(BG, '#94a3b8', fp), 1);
    if (fill_p > 0.4) oval(sx - rw * 0.65, sy - rh * 0.72, sx - rw * 0.25, sy - rh * 0.38, mix(BG, '#ffffff', fill_p));
  }
  // Mizab al-Rahmah
  if (nw && h > 12.6) {
    const my = h - 0.45, z1 = -0.38, z2 = 0.38, sl = 1.95, fp = Math.max(0.35, fill_p);
    const gm = mix('#5c3208', '#f59e0b', fp), gt = mix('#854d0e', '#fef08a', fp), gs = mix('#2e1804', '#b45309', fp);
    const side = [[hx, my - 0.32, z1], [hx + sl, my - 0.42, z1], [hx + sl, my + 0.08, z1], [hx, my + 0.12, z1]];
    const top = [[hx, my + 0.12, z1], [hx + sl, my + 0.08, z1], [hx + sl, my + 0.08, z2], [hx, my + 0.12, z2]];
    const tip = [[hx + sl, my - 0.42, z1], [hx + sl, my - 0.42, z2], [hx + sl, my + 0.08, z2], [hx + sl, my + 0.08, z1]];
    if (fill_p > 0.1) { poly3(side, gs, gt); poly3(top, gt, gm); poly3(tip, gm, gt); } else { poly3(side, null, gt); poly3(top, null, gt); }
  }
}
