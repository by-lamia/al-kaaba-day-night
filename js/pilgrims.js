/* pilgrims.js
   Walking pilgrims: clothing, hijab, legs, raised hand at the Black Stone, and Lamia.
   Part of Al-Kaaba: Day and Night by Lamia Rouf */

/* ---------- Tawaf pilgrims ---------- */
function pilgrimPos(p) {
  const a = p.angle + frame * p.speed;
  const det = Math.cos(a) > 0 ? 3.25 * Math.exp(-((Math.sin(a) * 1.45) ** 2)) : 0;
  const r = Math.max(p.r, 9.4 + det);
  return [r * Math.cos(a), r * Math.sin(a)];
}
function drawPilgrim(p, fp) {
  if (fp <= 0.05) return;
  const a = p.angle + frame * p.speed;
  const [px, pz] = pilgrimPos(p), [sx, sy, cz] = project(px, 0, pz);
  if (sy < 410 || sy > H + 30) return;
  const s = 38 / Math.max(18, cz) * (p.mine ? 1.6 : 1);
  const col = c => mix(FLOOR, c, fp);
  const step = Math.sin(frame * 0.22 + p.phase), bob = Math.abs(step) * 0.45 * s;
  const woman = p.kind === 'abaya' || p.kind === 'lamia';
  const robe = p.kind === 'lamia' ? '#fff4f8' : p.kind === 'abaya' ? '#1b1c22' : p.kind === 'ihram' ? '#fbfaf6' : T('#d6dbe3', '#b9c2cf');
  const scarf = p.kind === 'lamia' ? '#f472b6' : p.scarf;
  const near = Math.abs(wrapPi(a - STONE)) < 0.16;      // passing the Black Stone line
  if (p.mine && fp > 0.5) {                                // gold ring on the floor
    oval(sx - 4.2 * s, sy - 1.6 * s, sx + 4.2 * s, sy + 1.6 * s, null, '#10b981', 1.8);
  }
  oval(sx - 2.4 * s, sy - 0.7 * s, sx + 2.4 * s, sy + 0.8 * s, mix(FLOOR, T('#55606f', '#8f8a7e'), fp * 0.55));
  // legs swing as they walk
  const legC = col(woman ? robe : p.skin);
  line(sx - 0.6 * s, sy - 3 * s, sx - 0.6 * s + step * 1.1 * s, sy, legC, Math.max(0.8, 0.9 * s));
  line(sx + 0.6 * s, sy - 3 * s, sx + 0.6 * s - step * 1.1 * s, sy, legC, Math.max(0.8, 0.9 * s));
  // body
  const top = sy - 8.2 * s - bob, hem = sy - 2.3 * s - bob * 0.5;
  const hemY = woman ? sy - 0.6 * s : hem;   // long abaya reaches the floor
  poly([sx - 1.3 * s, top, sx + 1.3 * s, top, sx + (woman ? 2.2 : 1.9) * s, hemY, sx - (woman ? 2.2 : 1.9) * s, hemY], col(robe), p.kind === 'ihram' || p.kind === 'lamia' ? col(T('#a7a49b', '#d9b8c6')) : null, 0.6);
  if (p.kind === 'ihram') poly([sx + 0.2 * s, top, sx + 1.3 * s, top, sx + 1.55 * s, top + 1.8 * s], col(p.skin)); // bare right shoulder
  // raised right hand towards the Black Stone (istilam)
  if (near) {
    const arm = col(woman ? robe : p.skin);
    line(sx + 1.2 * s, top + 0.5 * s, sx + 2.5 * s, top - 2.4 * s, arm, Math.max(0.8, 0.8 * s));
    oval(sx + 2.1 * s, top - 3.1 * s, sx + 2.9 * s, top - 2.2 * s, col(p.skin));
  }
  // head
  const hy = top - 1.3 * s;
  if (woman) {   // hijab: wraps the head and drapes over the shoulders
    poly([sx - 1.5 * s, top + 1.2 * s, sx - 1.2 * s, hy, sx + 1.2 * s, hy, sx + 1.5 * s, top + 1.2 * s], col(scarf));
    oval(sx - 1.3 * s, hy - 1.4 * s, sx + 1.3 * s, hy + 1.5 * s, col(scarf));
  }
  if (woman) oval(sx - 0.75 * s, hy - 0.75 * s, sx + 0.75 * s, hy + 0.95 * s, col(p.skin));
  else oval(sx - 0.95 * s, hy - 1.05 * s, sx + 0.95 * s, hy + 1.05 * s, col(p.skin));
  if (p.kind === 'thobe') rect(sx - 1 * s, hy - 1.25 * s, sx + 1 * s, hy - 0.4 * s, col('#ffffff'));
  if (p.mine && fp > 0.5) {
    const ty = hy - 7 * s - Math.sin(frame * 0.08) * 1.5;
    poly([sx, ty + 3.2 * s, sx - 2.2 * s, ty, sx + 2.2 * s, ty], '#f472b6');
    ctx.font = '600 12px Jost, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,32,25,.85)'; ctx.strokeText('Lamia', sx, ty - 4);
    ctx.fillStyle = '#d1fae5'; ctx.fillText('Lamia', sx, ty - 4);
  }
}
