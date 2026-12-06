# Al-Kaaba: Day and Night

An interactive 3D scene of the Kaaba and Masjid al-Haram that runs in any web browser. You can switch between daylight and night, walk all the way around the Kaaba, and follow me (Lamia) as I complete the 7 rounds of tawaf.

It is built with plain HTML, CSS and JavaScript on a single `<canvas>`. There is no 3D engine and no library: every wall, minaret, pilgrim and shadow is projected from 3D to 2D by my own maths.

**Live demo:** `https://by-lamia.github.io/al-kaaba-day-night/`

| Daylight | Night |
|---|---|
| ![Day mode](assets/day.png) | ![Night mode](assets/night.png) |

---

## Features

- **Day and night modes**: a blue sky with sun, drifting clouds, flying pigeons and a long afternoon shadow, or a starry sky with a crescent moon and glowing lanterns. The scene fades smoothly between them, and it opens in day or night depending on the time on your computer.
- **Full 360° view**: drag the scene, or use the arrow keys, to see every side, including the Hijr Ismail wall and the Mizab (golden spout).
- **Lamia's tawaf tracker**: one pilgrim, me, in a white abaya and pink hijab, walks counter-clockwise. Each time I pass the Black Stone, I raise my hand and one round is counted. Seven rounds complete the tawaf. The tracker sits small in the sky corner so it never blocks the Kaaba. Tap the info button to read how it works, and it fades away while you drag.
- **Walk with Lamia**: the camera walks beside me around the Kaaba.
- **Living crowd**: over 200 pilgrims with walking legs, different skin tones, ihram, abayas with hijabs, and thobes. Everyone raises their hand when they pass the Black Stone, as in real tawaf.
- **Details of the Kaaba**: the Kiswah, gold Hizam belt with calligraphy panels, door and Sitara curtain, Black Stone in its silver frame, the Shadharwan base, Maqam Ibrahim and the Mataf floor rings.
- **Cinematic title intro**: the English title lands letter by letter, then an emerald and pink light sweeps across it and an underline draws itself. The Arabic title writes itself right to left, as Arabic is written. The subtitle types out and re-types whenever you switch between day and night.
- **Build animation**: the scene first draws itself as a wireframe blueprint, then fills in with colour.

## How to use it

**Option 1: just open it.** Download or clone this repository and double-click `index.html`. It opens in your browser. Nothing needs to be installed.

```bash
git clone https://github.com/by-lamia/al-kaaba-day-night.git
cd al-kaaba-day-night
# then open index.html in Chrome, Edge, Firefox or Safari
```

**Option 2: view it online.** Visit the live demo link above.

### Controls

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Look around the Kaaba | Drag left or right | Left and right arrows |
| Look higher or lower | Drag up or down | Up and down arrows |
| Switch day and night | "Show daylight" / "Show night" button | `D` |
| Turn the camera slowly by itself | "Walk around 360°" button | |
| Walk beside Lamia | "Walk with Lamia" button | |
| Pause or resume | "Pause" button | `Space` |
| Replay the build animation | "Replay build" button | `R` |

It also works on phones: drag with one finger to look around.

### Publishing it on GitHub Pages

1. Push these files to a repository called `al-kaaba-day-night`.
2. On GitHub, open **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. After a minute, the site is live at `https://<your-username>.github.io/al-kaaba-day-night/`.

---

## Project structure

```
al-kaaba-day-night/
├── index.html          page layout: header, scene, controls, tracker
├── css/
│   └── style.css       colours, day and night themes, title animation, layout
├── js/
│   ├── core.js         canvas setup, colour mixing, day/night blend, drawing helpers
│   ├── camera.js       scene data (stars, clouds, pilgrims), 3D projection, "behind the Kaaba" test
│   ├── environment.js  sky, sun, moon, clouds, pigeons, minarets, colonnades, Mataf floor
│   ├── kaaba.js        Hijr Ismail, Maqam Ibrahim and the Kaaba with all its details
│   ├── pilgrims.js     walking pilgrims, hijab and abaya, raised hand, Lamia
│   └── main.js         drawing order, tawaf tracker, title intro, controls, animation loop
├── assets/
│   ├── day.png
│   └── night.png
└── README.md
```

The scripts load in this order and share the same scope, so the project still runs by simply opening `index.html`, with no build step and no server.

## How I built it

### The idea

I wanted more than a still picture of the Kaaba. I wanted to show how it feels at two times of day, and to show what tawaf actually is: walking around the Kaaba seven times, starting and ending at the Black Stone. So I put myself in the scene as a pilgrim and built a tracker that counts my rounds, so that anyone, including people who have never been, can understand it by watching.

### Tools

| Tool | What I used it for |
|---|---|
| HTML5 Canvas 2D | Drawing every shape, frame by frame |
| Vanilla JavaScript | 3D maths, animation, crowd and camera logic |
| CSS | Page layout, day and night page colours, buttons, the tracker panel |
| Inline SVG | Hand-drawn icons for the buttons (sun, moon, walking figure) |
| Google Fonts | Amiri for the Arabic title, Jost for the text |

No frameworks, no 3D engine, no images. The whole project is one `index.html` file.

### Key techniques

**1. My own 3D-to-2D projection.** Every point in the world has `x, y, z` coordinates in metres. To draw it, I rotate it around the Kaaba by the camera angle (yaw), tilt it by the camera height (pitch), and then divide by depth, so things further away look smaller:

```js
const rx = wx * Math.cos(yaw) - wz * Math.sin(yaw);   // turn around the Kaaba
...
return [W / 2 + dx * fov / camz, H * 0.52 - camy * fov / camz, camz];  // perspective divide
```

**2. Hiding the walls you can't see (back-face culling).** For each wall, I take three of its corners on screen and calculate a cross product. If the result is negative, the wall faces the camera and gets drawn. Otherwise it is skipped:

```js
const vis = (a, b, c) => (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) < 0;
```

**3. Drawing in the right order (painter's algorithm).** Canvas has no depth buffer, so I sort objects by distance and draw the furthest first. Pilgrims, colonnade arches and minarets are all sorted every frame.

**4. Is this pilgrim behind the Kaaba?** I cast an imaginary line from the camera to the pilgrim and test whether it crosses the Kaaba's footprint (a ray-box "slab" test). Pilgrims behind it are drawn before the Kaaba, so it covers them, and the rest are drawn after.

**5. Smooth day and night (colour interpolation).** Every colour has a night version and a day version. One number, `tb`, goes from 0 (night) to 1 (day), and each colour is mixed between the two:

```js
const T = (night, day) => mix(night, day, tb);
tb += (dayTarget - tb) * 0.05;   // eases towards the chosen mode each frame
```

Walls are also shaded by how directly they face the sun, using a dot product between each wall's direction and the sun's direction.

**6. A fixed-timestep animation loop.** Fast screens refresh more often than slow ones, so I keep a time "bank". The scene always updates 50 times per second, and the speed is the same on every device:

```js
acc += now - last;
while (acc >= 20) { acc -= 20; frame++; /* update camera, theme */ }
render();
```

**7. Counting the rounds of tawaf.** My pilgrim starts at the Black Stone. The angle I have walked, divided by a full circle (2π), gives the rounds completed:

```js
const done = Math.floor((frame * mine.speed + 0.02) / TAU) % 8;
```

**8. Raising the hand at the Black Stone.** For each pilgrim, I check how far their angle is from the Black Stone's direction. If it is close enough, their arm is drawn raised:

```js
const near = Math.abs(wrapPi(angle - STONE)) < 0.16;
```

### Conditions I used

- **Is it day or night?** On load, the hour on the user's clock decides: `hr >= 6 && hr < 18` means day.
- **Is this wall facing the camera?** The cross product test decides whether a wall, its gold band, the door or the spout is drawn.
- **Is this pilgrim behind the Kaaba?** The ray-box test decides the drawing order.
- **Is a pilgrim at the Black Stone?** If so, their hand is raised.
- **What kind of pilgrim is this?** Ihram, abaya or thobe decides the clothes, the hijab and the length of the robe.
- **Which build stage are we in?** Wireframe lines show while `fill_p < 1`, and colours fade in when `fill_p > 0`.
- **Is the user dragging?** If so, the tracker fades out so the full scene is visible.
- **Is the screen narrow (a phone)?** A CSS media query shrinks the tracker so it fits in the sky.
- **Which camera mode is on?** Free, auto-orbit or "Walk with Lamia". Dragging always switches back to free.
- **Is this minaret too close?** Only the minarets far enough away (`cz >= 44`) are drawn, so nothing blocks the view.

### Loops I used

- The **main animation loop** (`requestAnimationFrame` with the fixed-timestep `while` loop).
- **Generating the crowd**: nested `for` loops build 6 rings of pilgrims, each with a random speed, clothing and skin tone.
- **Drawing the scene**: loops over 72 sky bands, 95 stars, 36 colonnade bays, 8 minarets, 7 floor rings, 14 Hijr Ismail wall segments and the calligraphy strokes on the gold band.
- **Sorting**: `sort()` by depth on pilgrims, wall segments, arches and minarets, every frame.
- A **convex hull** (monotone chain algorithm) to work out the shape of the Kaaba's sun shadow on the floor.

### What I learned

- How 3D graphics work underneath an engine: projection, culling and depth sorting.
- How to keep an animation smooth and the same speed on every device.
- How to design for two lighting moods from one set of code.
- How to explain a real-world ritual through interaction instead of text.

---

Made by **Lamia Rouf** · [github.com/by-lamia](https://github.com/by-lamia)
