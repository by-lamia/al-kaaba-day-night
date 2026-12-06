/* core.js
   Canvas setup, colour helpers, day/night blend and the basic drawing helpers.
   Part of Al-Kaaba: Day and Night by Lamia Rouf */

const W = 920, H = 800, TAU = Math.PI * 2;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const stage = document.getElementById('stage');

/* ---------- helpers ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const rad = d => d * Math.PI / 180;
const rgbCache = {};
function rgb(h) { return rgbCache[h] || (rgbCache[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); }
function mix(c1, c2, t) {
  t = clamp(t); const a = rgb(c1), b = rgb(c2);
  const r = Math.round(lerp(a[0], b[0], t)), g = Math.round(lerp(a[1], b[1], t)), bl = Math.round(lerp(a[2], b[2], t));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

/* ---------- theme: tb = 0 night, 1 day ---------- */
const hr = new Date().getHours();
let dayTarget = hr >= 6 && hr < 18 ? 1 : 0;
let tb = dayTarget;
const T = (night, day) => mix(night, day, tb);
let BG = '#04060c';

/* ---------- canvas drawing helpers ---------- */
function paint(fill, stroke, width) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 1; ctx.stroke(); }
}
function poly(f, fill, stroke, width, smooth) {
  const n = f.length / 2; if (n < 2) return;
  ctx.beginPath();
  if (smooth && n > 2) {
    const P = i => [f[(i % n) * 2], f[(i % n) * 2 + 1]];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(P(n - 1), P(0)); ctx.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { const p = P(i), q = mid(p, P(i + 1)); ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
  } else {
    ctx.moveTo(f[0], f[1]);
    for (let i = 1; i < n; i++) ctx.lineTo(f[i * 2], f[i * 2 + 1]);
  }
  ctx.closePath(); paint(fill, stroke, width);
}
function rect(x1, y1, x2, y2, fill, stroke, width) { ctx.beginPath(); ctx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); paint(fill, stroke, width); }
function oval(x1, y1, x2, y2, fill, stroke, width) {
  const rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2; if (rx <= 0 || ry <= 0) return;
  ctx.beginPath(); ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, rx, ry, 0, 0, TAU); paint(fill, stroke, width);
}
function line(x1, y1, x2, y2, stroke, width) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = stroke; ctx.lineWidth = width || 1; ctx.stroke(); }
function arc(x1, y1, x2, y2, start, extent, fill, stroke, width, pie) {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2;
  if (rx <= 0 || ry <= 0) return;
  ctx.beginPath();
  if (pie) ctx.moveTo(cx, cy);
  ctx.ellipse(cx, cy, rx, ry, 0, -rad(start), -rad(start + extent), true);
  if (pie) ctx.closePath();
  paint(fill, stroke, width);
}
