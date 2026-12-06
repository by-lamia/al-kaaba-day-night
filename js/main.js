/* main.js
   Render order, tawaf tracker, title intro, controls, camera modes and the animation loop.
   Part of Al-Kaaba: Day and Night by Lamia Rouf */

/* ---------- main render ---------- */
// eight minarets all round the ring, so every side of the view has a skyline
const MINARETS = [82, 100, 152, 170, 262, 280, 332, 350].map((a, i) => [32.5 * Math.cos(rad(a)), 32.5 * Math.sin(rad(a)), i % 3 === 0 ? 0.84 : 1.0, 0.92]);
function render() {
  const t = frame;
  BG = T('#04060c', '#9cc6e4');
  const sky_p = clamp(t / 45), bg_wire = clamp((t - 20) / 75), kw = clamp((t - 60) / 85), fp = clamp((t - 135) / 90);
  rect(0, 0, W, H, BG);
  drawSky(sky_p, fp);
  drawColonnades(bg_wire, fp);
  MINARETS.slice().sort((a, b) => project(b[0], 11.2, b[1])[2] - project(a[0], 11.2, a[1])[2]).forEach(m => drawMinaret(m[0], m[1], m[2], bg_wire, fp, m[3]));
  drawMataf(kw, fp);
  drawHijrFloor(fp);
  const segs = hatimSegs(), back = [], front = [];
  for (const s of segs) (isBehindKaaba(s.mx, s.mz) ? back : front).push(s);
  back.sort((a, b) => b.depth - a.depth); front.sort((a, b) => b.depth - a.depth);
  const bp = [], fpl = [];
  for (const p of pilgrims) { const [x, z] = pilgrimPos(p), cz = project(x, 0.25, z)[2]; (isBehindKaaba(x, z) ? bp : fpl).push([cz, p]); }
  bp.sort((a, b) => b[0] - a[0]); fpl.sort((a, b) => b[0] - a[0]);
  const mqz = project(MQ[0], 1, MQ[1])[2], mqBehind = isBehindKaaba(MQ[0], MQ[1]);
  for (const [, p] of bp) drawPilgrim(p, fp);
  for (const s of back) drawHatim(s, kw, fp);
  if (mqBehind) drawMaqam(kw, fp);
  drawKaaba(kw, fp);
  for (const s of front) drawHatim(s, kw, fp);
  if (!mqBehind) {
    let done = false;
    for (const [cz, p] of fpl) { if (!done && cz < mqz) { drawMaqam(kw, fp); done = true; } drawPilgrim(p, fp); }
    if (!done) drawMaqam(kw, fp);
  } else for (const [, p] of fpl) drawPilgrim(p, fp);
}

/* ---------- tawaf tracker ---------- */
const dotsEl = document.getElementById('dots'), roundEl = document.getElementById('round');
dotsEl.innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n => `<i>${n}</i>`).join('');
let lastDone = -1;
function updateTawaf() {
  const done = Math.floor((frame * mine.speed + 0.02) / TAU) % 8;
  if (done === lastDone) return; lastDone = done;
  roundEl.textContent = done >= 7 ? 'Alhamdulillah, all 7 done. Going again...' : done === 0 ? 'Round 1 of 7, heading to the Black Stone' : `${done} down, ${7 - done} to go. On round ${done + 1}`;
  [...dotsEl.children].forEach((d, i) => { d.classList.toggle('on', i < done); d.classList.toggle('now', i === done); });
}

/* ---------- sizing ---------- */
function resize() {
  const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
}
const ro = new ResizeObserver(resize); ro.observe(stage);

/* ---------- controls ---------- */
const themeIcon = document.getElementById('themeIcon'), themeLabel = document.getElementById('themeLabel'), modeLine = document.getElementById('modeLine');
const SUN = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>';
const MOON = '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>';
function syncTheme() {
  const day = dayTarget === 1;
  document.body.classList.toggle('day', day);
  themeIcon.innerHTML = day ? MOON : SUN;
  themeLabel.textContent = day ? 'Show night' : 'Show daylight';
  typeLine(day ? 'In the afternoon sun' : 'Under the night sky');
}
/* title intro: letters land one by one, a light sweeps across, then the underline draws */
const titleEl = document.getElementById('title');
function playIntro() {
  if (reduceMotion) return;
  const text = titleEl.getAttribute('aria-label');
  titleEl.classList.remove('sheen', 'lined');
  titleEl.innerHTML = [...text].map((ch, i) => `<span class="l" aria-hidden="true" style="--i:${i}">${ch}</span>`).join('');
  const landed = text.length * 55 + 1000;
  setTimeout(() => { titleEl.textContent = text; titleEl.classList.add('sheen'); }, landed);
  setTimeout(() => titleEl.classList.remove('sheen'), landed + 1700);
  setTimeout(() => titleEl.classList.add('lined'), landed + 500);
  const ar = document.querySelector('.ar'); ar.style.animation = 'none'; void ar.offsetWidth; ar.style.animation = '';
}
/* subtitle: erases the old line, then types the new one */
let typeTimer = null;
function typeLine(target) {
  clearTimeout(typeTimer);
  if (reduceMotion) { modeLine.textContent = target; return; }
  const step = () => {
    const cur = modeLine.textContent;
    if (!target.startsWith(cur)) { modeLine.textContent = cur.slice(0, -1); typeTimer = setTimeout(step, 22); }
    else if (cur.length < target.length) { modeLine.textContent = target.slice(0, cur.length + 1); typeTimer = setTimeout(step, 55); }
  };
  step();
}
const toggleTheme = () => { dayTarget = 1 - dayTarget; syncTheme(); };
const pauseIcon = document.getElementById('pauseIcon'), pauseLabel = document.getElementById('pauseLabel');
function syncPause() { pauseIcon.innerHTML = paused ? '<path d="M8 5.5v13l10-6.5z"/>' : '<rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/>'; pauseLabel.textContent = paused ? 'Resume' : 'Pause'; }
const togglePause = () => { paused = !paused; syncPause(); };
let mode = null;
const orbitBtn = document.getElementById('orbitBtn'), followBtn = document.getElementById('followBtn');
function setMode(m) { mode = m; orbitBtn.setAttribute('aria-pressed', m === 'orbit'); followBtn.setAttribute('aria-pressed', m === 'follow'); }
orbitBtn.addEventListener('click', () => setMode(mode === 'orbit' ? null : 'orbit'));
followBtn.addEventListener('click', () => setMode(mode === 'follow' ? null : 'follow'));
const replay = () => { playIntro(); frame = 0; yaw = default_yaw; pitch = rad(13.5); lastDone = -1; setMode(null); };
document.getElementById('themeBtn').addEventListener('click', toggleTheme);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('replayBtn').addEventListener('click', replay);
addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON' && e.key === ' ') return;
  if (e.key === 'd' || e.key === 'D') toggleTheme();
  else if (e.key === 'r' || e.key === 'R') replay();
  else if (e.key === ' ') { e.preventDefault(); togglePause(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setMode(null); yaw = wrapPi(yaw + (e.key === 'ArrowLeft' ? -0.12 : 0.12)); }
  else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); pitch = clamp(pitch + (e.key === 'ArrowUp' ? 0.05 : -0.05), rad(5), rad(32)); }
});
const infoBtn = document.getElementById('infoBtn'), infoEl = document.getElementById('tawafInfo');
infoBtn.addEventListener('click', () => { const open = infoEl.hidden; infoEl.hidden = !open; infoBtn.setAttribute('aria-expanded', open); });
infoBtn.addEventListener('pointerdown', e => e.stopPropagation());
let drag = null;
stage.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId); stage.classList.add('dragging'); });
stage.addEventListener('pointermove', e => {
  if (!drag) return;
  const k = W / stage.clientWidth, dx = (e.clientX - drag[0]) * k, dy = (e.clientY - drag[1]) * k; drag = [e.clientX, e.clientY];
  setMode(null);
  yaw = wrapPi(yaw + dx * 0.0055);
  pitch = clamp(pitch + dy * 0.0035, rad(5), rad(32));
});
const endDrag = () => { drag = null; stage.classList.remove('dragging'); };
stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);

/* ---------- fixed-timestep loop: 50 updates per second on any screen ---------- */
if (reduceMotion) frame = 400;
let last = performance.now(), acc = 0;
function loop(now) {
  acc += Math.min(200, now - last); last = now;
  while (acc >= 20) {
    acc -= 20;
    tb += (dayTarget - tb) * 0.05; if (Math.abs(dayTarget - tb) < 0.002) tb = dayTarget;
    if (!paused) frame++;
    if (mode === 'orbit') yaw = wrapPi(yaw + 0.004);
    if (mode === 'follow') {   // camera stands just behind my pilgrim and walks with them
      const a = mine.angle + frame * mine.speed;
      yaw = wrapPi(yaw + wrapPi(-Math.PI / 2 - (a - 0.3) - yaw) * 0.04);
      pitch += (rad(16) - pitch) * 0.04;
    }
  }
  render(); updateTawaf();
  requestAnimationFrame(loop);
}
playIntro(); syncTheme(); syncPause(); resize();
requestAnimationFrame(loop);
