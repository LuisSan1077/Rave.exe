# How RAVE.EXE works

A walkthrough of every part, in the order the data flows. Each section names the file and the functions to read. The last section lists questions an interviewer is likely to ask, with short answers.

All scripts are classic `<script>` files loaded in order by `index.html`. They share one global scope, so a function defined in `analysis.js` can be called from `main.js`, and tests can call any function from inside the page.

---

## 1. Loading a song: `src/player.js`, `src/audio.js`

- `loadFile(file)` reads the file into an `ArrayBuffer` and decodes it with `AudioContext.decodeAudioData`, which works for any format the browser supports.
- `useBuffer(buffer, name)` stores the decoded `AudioBuffer`, runs the analysis, picks the first scene, shows the fullscreen tip and starts playback.
- `audio()` builds the Web Audio graph once: `AudioBufferSourceNode → AnalyserNode → GainNode → speakers`. The analyser (FFT size 2048) gives the live spectrum and waveform every frame.
- The demo button fetches `assets/demo/sols.mp3`. If that fails, it falls back to a drum loop synthesized in code (`makeDemo`).

## 2. Analyzing the track: `src/analysis.js`

This runs once per song on the decoded samples, not in real time.

**`detectBpm(L, R, sampleRate)`: tempo and beat grid**
1. Split the audio into hops of about 5.8 ms (`sampleRate / 172`).
2. For each hop, compute the energy of a 150 Hz low-passed signal (the kick drum) plus some broadband energy, and take the log. This is the *energy envelope*.
3. Take the positive difference between hops (energy that just *arrived*) and subtract a moving average. That gives the *onset strength*: spikes where drums hit.
4. *Autocorrelate* the onset strength: for each lag (delay) between 70 and 190 BPM, multiply the signal by a delayed copy of itself and sum. Lags that match the beat period line up spikes with spikes and score high.
5. Score every candidate BPM from 70 to 180 in 0.01 steps as `AC(p) + 0.7·AC(2p) + 0.5·AC(4p)` (a beat period should also line up at 2 and 4 beats), weighted by a log-normal prior centered on 125 BPM. The harmonics and the prior stop the classic half-time and double-time mistakes.
6. Snap to a whole number when within 0.12 BPM, then try every phase offset within one beat and keep the one where the onsets add up highest. That offset is the beat grid (`grid`).

**`analyzeTrack(buffer)`: everything else**
- Per-hop loudness in dB, plus how much of the energy is in the lows (150 Hz) and the highs (above 4 kHz).
- **Intensity curve:** loudness smoothed over 1.5 s, normalized between the 10th and 95th percentile of the song, so quiet songs and loud songs both use the full 0–1 range.
- **Drops:** moments where intensity jumps above 0.72 after being below 0.45 at some point in the previous 4 seconds, at least 16 seconds apart.
- **Genre guess:** a few features (tempo, bass weight, brightness, onset density, dynamic range and how "four on the floor" the kicks are) feed a hand-tuned score for each of 8 genres. Each score is a Gaussian around a typical tempo multiplied by the features that matter for that genre. The top score is the guess, and its share of the total is shown as the confidence.
- **Vibe** ("Heavy", "Euphoric" and so on) comes from simple thresholds on energy, brightness and bass.

## 3. The frame loop: `src/main.js`

Every animation frame:
1. Read the analyser's spectrum and waveform. Average them into bass, mid and high bands, and detect kicks.
2. Work out which bar of the song we're in from the beat grid. On a new bar, ask the director for a new scene (every N bars) or a small mutation (every 4 bars). On a drop, switch immediately.
3. Build the frame data `F` (spectrum, bands, kick, intensity, BPM, flash) and call `renderScene(S, t, F)` to draw on an offscreen Canvas 2D.
4. Hand that canvas to the WebGL pass for the CRT look and transitions.
5. Update the meters, song map and LEDs.

## 4. Building a scene: `src/visuals/generator.js`

A **scene** is a palette, a list of **layers** and a set of effect switches.

- **Seeded randomness.** `mulberry(seed)` is a tiny deterministic random generator. A scene is fully described by `{kind, seed, family}`, so any scene can be rebuilt from a 32-bit number.
- **`buildProc(seed, family, energy)`** picks 2 to 4 layers from a weighted pool for the style family (`WEIGHTS` in `layers.js`). Higher energy means more layers. Types used in the last few scenes get their weight cut by about 8×, so you rarely see repeats.
- **`sceneBase`** applies the design rules:
  - `capBusy`: a budget so two very busy layers aren't stacked together.
  - `capFx`: at most two heavy post effects.
  - Light palettes can't use effects that wash them out (inversion, strobe, duotone, feedback).
  - Scenes with text don't get pixelation.
  - `fitOrbits`: orbit rings get resized to circle around the objects, or are removed.
- **Layout (`layout` → `arrange`).** Object layers (the solid things in the middle) each declare `size(L)`: their worst-case size *while animating*. `arrangements` proposes centered formations (one centered, a row, a column, three in a triangle) with a 26 px gutter. `arrange` takes the first formation that fits inside the free area (the canvas minus HUD strips reserved by UI layers) without touching any reserved box. If nothing fits, the smallest object is dropped. Nothing can overlap or leave the screen.
- **`mutate(S, seed)`** makes a small deterministic change: hue shift, symmetry, feedback, one effect, or re-rolling a single layer (re-checked by the layout solver).

**Render order (`renderScene`)**
1. Background gradient, or the feedback buffer (the previous frame zoomed and rotated slightly) for trail effects.
2. Pattern layers (grids, tunnels, terrain, spectrum and similar).
3. Symmetry: a kaleidoscope (2 to 8 wedges) or a left/right mirror.
4. Scattered items (stickers, hearts, particles, orbits). These are drawn *after* the symmetry so they are never sliced at a seam.
5. Object layers, each through the depth renderer (see section 5).
6. UI layers (HUD, data strips, chevrons) on top.

## 5. The layers: `src/visuals/layers.js` and friends

`LT` maps a type name to `{z, obj, size, make(r), draw(L, t, F, P)}`. `make` rolls the layer's parameters from the seeded RNG. `draw` paints one frame using the time, the audio frame data `F` and the palette `P`.

- **3D toolkit (`math3d.js`).** `R3` rotates a point around X, Y and Z. `PJ` projects with perspective (`k = D / (D + z)`). `MESH` builds the tetrahedron, cube, octahedron, icosahedron and stella octangula by finding all vertex pairs at the minimum edge length and all triangles of mutually adjacent vertices.
- **`solid3d`** sorts faces back to front (painter's algorithm), culls faces pointing away from the camera and shades each face by the dot product of its normal with a light direction (Lambert). On convex solids centered at the origin, the face's centroid direction is its outward normal, which avoids depending on winding order.
- **`torus3d`** draws a torus knot as a tube: segments are sorted by depth, then stroked with width and brightness scaled by perspective, plus a highlight stroke.
- **`terrain3d`** draws rows of a height field from far to near. Each row is filled with the background color before its line is stroked, which hides the lines behind it (a cheap hidden-line removal).
- **`cubegrid3d`** is a grid of boxes whose heights follow the spectrum (radially, so it looks like a 3D equalizer), drawn with face culling and shading.
- **Depth for flat sprites (`depth.js`).** Hand-drawn objects (cassette, phone, pop-up windows) are rendered to an offscreen canvas. Their silhouette is extracted with `source-in` compositing and drawn several times, offset, as an extruded edge. The front face then goes on top with a 2D transform that fakes a Y-axis tilt (horizontal scale by cos θ plus a slight skew), and a highlight band is clipped to the sprite with `source-atop`.
- **GPU backdrops (`shaders.js`).** The `shaderfx` layer renders a fragment shader on a small offscreen WebGL canvas at half resolution and draws it into the frame. Five looks: domain-warped fBm "liquid", aurora curtains, Voronoi cells with glowing edges, a polar-folded kaleidoscope and interference rings with contour lines. Mode, scale, offset, warp and symmetry come from the scene seed, the colors come from the palette, and bass, kick and beat drive the motion. A scene gets at most one full-screen backdrop (`FULLBG` in `generator.js`).
- **Flow field (`shaders.js`).** Hundreds of particles follow a smooth vector field made of crossed sine waves. They draw short tails and leave trails through the scene's frame persistence. They respawn from their own seeded random stream, and kicks speed them up.
- **Video clips (`clips.js`).** Seven loops rendered from math by `tools/gen_clips.py` (a raymarched torus, liquid chrome, metaballs, Voronoi cells and others). Most are grayscale, so they're tinted to the current palette by drawing a gradient over them with `multiply`. Playback speed follows the song's tempo. A 2×2 probe canvas checks that a frame can be read before drawing it into the main canvas, so a cross-origin video can never "taint" the canvas and break WebGL.

## 6. Post effects and transitions: `src/crt.js`

The Canvas 2D frame is uploaded to a WebGL texture every frame. One fragment shader does:
- **CRT:** barrel curvature, scanlines, an RGB shadow mask, vignette, bloom, chromatic offset, film noise and random line-tear glitches.
- **Optional effects:** pixelation, posterization, duotone, hue cycling, wavy warp, VHS wobble, halftone dots, inversion.
- **Transitions:** when the scene changes, the last frame is kept in a second texture, and the shader blends old and new by one of 12 patterns (`tr` = type, `tp` = progress 0→1): crossfade, glitch slices, pixel melt, wipe, iris, channel static, zoom punch, RGB slide, dither dissolve, blinds, VHS roll and white flash. Transition length is one or two beats.

## 7. Choosing scenes and recording: `src/director.js`

- `newScene(onDrop)` picks the source (classic, preset or generated) from the Settings mix, picks the family from the genre (or "any" about a third of the time on Auto), builds the scene, starts a transition and logs the event.
- **Recording:** when a song plays, `startTake()` captures the WebGL canvas at 30 fps with `captureStream` and the audio by connecting the output to a `MediaStreamAudioDestinationNode`. Two `MediaRecorder`s run at once, one with audio and one without (the video track is cloned), so the download popup can offer both. MP4 is used when the browser supports it, WebM otherwise. Pausing the song pauses both recordings.
- **Saving:** inside Claude it uses the artifact downloads API; on a normal website it creates an object URL and clicks a temporary `<a download>` link.

## 8. Quality and meters: `src/meters.js`

- **Adaptive resolution:** the canvas renders at 1× to 2× of 800×600 (`RS`), matched to the size it's shown at. After about 1.5 s of frames slower than 26 ms (under ~38 fps) the scale drops by half a step and is capped there; after 8 s of fast frames it climbs back a quarter step.
- **Meters:** bass, mid, high and intensity are averaged over one bar (an exponential moving average with a one-bar time constant) on a fixed dB scale, and the numbers update twice a second, so they read as a steady level rather than flicker.
- **Song map:** the intensity curve drawn once, with a star at each drop and a playhead. Clicking it seeks.

## 9. The page around it: `css/style.css`, `src/background.js`

- **The computer** is CSS 3D: the front face is the real `#monitor` element (so fullscreen works on it), and the top, side, base and keyboard faces are divs rotated 90° inside a `transform-style: preserve-3d` box under one perspective. Sizes use container query units (`cqw`), so the whole machine scales with its container.
- **The background** is a stack of absolutely positioned layers (sky, sun, clouds, mountains, hills) inside a perspective container. Each layer has a parallax factor; on scroll, one `requestAnimationFrame` callback sets each layer's `transform` directly, which the browser handles on the GPU without restyling the page.
- **Floating props** (bubbles, glass cubes, butterflies) are placed by rejection sampling: random positions that don't hit the title, computer, windows or each other. Each gets its own rectangle to drift around in, so they stay clear of everything while moving.
- **Reactive sky (`skyfx.js`).** A WebGL canvas between the sky gradients and the scenery adds light on top. By day it draws god rays and bloom around the sun, lens-flare ghosts, cirrus and glossy aurora ribbons. By night it draws a domain-warped nebula, aurora curtains, a horizon glow and shooting stars. While a song plays, bass, mids, kicks and drops drive it; when idle it barely moves. It renders at about half resolution, follows the same delayed 1.6 s day/night curve as the CSS and stays still with reduced motion. Without WebGL it removes itself, and the page looks as it did before.
- **Day/night:** clicking the sun toggles a `night` class. Day and night layers cross-fade, the sun sinks and the moon rises using delayed CSS transitions, the theme variables switch the windows to synthwave colors, and the props are regenerated with neon versions.

---

## Questions you might get in an interview

**Why autocorrelation for tempo instead of counting peaks?**
Peak picking breaks on syncopation, missing kicks and fills. Autocorrelation looks at the whole song at once and finds the period at which the rhythm repeats, so one missed hit barely changes the result.

**How do you avoid half-time and double-time errors?**
A beat period should line up at 2 and 4 beats as well, so each candidate is scored with those harmonics, and a log-normal prior centered on 125 BPM pulls ambiguous cases toward the range most dance music sits in.

**How do you know the BPM detection works?**
`tests/tempo.spec.js` generates drum loops at 12 known tempos and checks the result is within 1%. The worst case is 0.23%. Real songs are harder (tempo drift, no clear kick), which is why the genre and grid are shown with a confidence value.

**How do you guarantee visuals never overlap?**
Each object declares its worst-case size while animating, and the layout solver only places full formations that fit in the free area with a gap. `tests/layout.spec.js` checks 1,000 random scenes, and another test renders the 3D objects at full bass and checks their actual pixels stay inside their declared box.

**Why Canvas 2D for drawing and WebGL only for post-processing?**
Most layers are vector drawing (paths, gradients, text), which Canvas 2D does well and simply. WebGL is used where it wins: full-screen per-pixel effects and blending two frames for transitions, all in one shader pass.

**How does it stay smooth on slower devices?**
Adaptive render scale, a cap on heavy effects and busy layers per scene, offscreen canvases reused instead of reallocated, background parallax done with GPU transforms, and video clips paused when no scene is using them.

**How is recording done without a server?**
`canvas.captureStream()` plus a Web Audio `MediaStreamAudioDestinationNode` feed `MediaRecorder`; the result is a `Blob` that's saved locally. Nothing leaves the browser.

**What would you improve next?**
Port the 3D layers to WebGL shaders for more detail at lower CPU cost, move analysis into a Web Worker so very long files don't block the page, test tempo detection against a labeled set of real songs, and convert the code to TypeScript modules.
