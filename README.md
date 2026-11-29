# RAVE.EXE

**Drop in a song and watch a retro computer generate visuals that never repeat, synced to the beat.**

RAVE.EXE analyzes any MP3, WAV, M4A, OGG or FLAC file right in the browser: it finds the tempo, maps the song's energy, spots the drops and guesses the genre. Then it builds an endless stream of procedurally generated visuals that change on the bar and switch on every drop, and it records the show so you can download it as a video.

![RAVE.EXE preview: 3D wireframe valley, hyperspace, chrome donut clip, tunnel clip, then a click on the sun turns day into a synthwave night](docs/preview.gif)

**[Live demo](https://luissan1077.github.io/Rave.exe/)** · No install, no sign-up. Press **Try the demo** to hear *S0L!S* by RENE RIGS (my own track).

---

## What it does

- **Listens to your track.** Tempo and beat grid, a second-by-second intensity curve, drop detection and a genre guess, all computed in about a tenth of a second for a full song.
- **Generates the visuals.** 60+ layer types (3D solids, a torus knot, an audio-reactive point sphere, a synthwave terrain flyover, a 3D equalizer city, starfields, tunnels, generated video clips and more) combine into scenes that are never the same twice, laid out so nothing overlaps or gets cut off.
- **Plays them like a VJ.** New scenes on the bar, small mutations every 4 bars, a big switch on each drop, and 12 transitions (glitch slices, pixel melt, VHS roll, iris and others) rendered in WebGL with a CRT screen effect.
- **Records the show.** Every play is recorded in the background. One click downloads it, with or without the song's audio.
- **Lives in a 3D scene.** A vintage desktop computer built from CSS 3D faces sits in a Frutiger Aero landscape with scroll parallax. Click the sun for a surprise.

## How it works

```mermaid
flowchart LR
  F[Audio file] --> D[decodeAudioData]
  D --> AN[analysis.js<br/>tempo, beat grid,<br/>intensity, drops, genre]
  D --> P[audio.js<br/>source → analyser → speakers]
  P -->|live spectrum + waveform| M[main.js<br/>frame loop]
  AN -->|bar clock, drops, energy| DIR[director.js<br/>picks the next scene,<br/>transitions, recording]
  DIR --> G[generator.js<br/>seeded scene builder<br/>+ layout solver]
  G --> L[layers.js · math3d.js<br/>depth.js · clips.js]
  L -->|Canvas 2D frame| CRT[crt.js<br/>WebGL CRT + effects<br/>+ transitions]
  CRT --> S[Screen]
  CRT -->|captureStream| R[MediaRecorder<br/>video download]
```

The whole app is static HTML, CSS and vanilla JavaScript. There is no framework, no build step and there are no runtime dependencies. See **[docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md)** for a walkthrough of every part.

## Hard problems I solved

1. **Tempo detection without a library.** An onset-strength envelope (log energy of a low-passed signal, half-wave rectified and normalized against a moving average) is autocorrelated over the lags for 70 to 190 BPM. Candidates are scored with their 2× and 4× harmonics and a log-normal prior around 125 BPM, which stops half-time and double-time mistakes. A phase search then aligns the beat grid. On synthetic loops from 85 to 170 BPM the worst error is **0.23%** ([results](docs/RESULTS.md)).
2. **Endless visuals that still look designed.** Scenes are built from a seeded RNG, so any scene can be reproduced from one 32-bit number. Weighted pools per style family, a "busy" budget, a cap on heavy effects, rules for light palettes and a recency penalty keep random combinations from turning to mush or repeating.
3. **Nothing overlaps, nothing gets cut off.** Every object declares its worst-case animated size. A layout solver tries centered arrangements (row, column, triangle) inside the space left free by HUD elements, with an 18 px gap. Orbit rings resize to clear the objects or are dropped. Tests check 1,000 random scenes and the animated pixel extents of the 3D objects.
4. **A 3D look without a 3D engine.** The solids, knots and the block city use a small hand-written rotation and projection kit with painter's sorting and Lambert shading. Flat sprites are rendered offscreen, extruded into a thick slab from their own silhouette, tilted and given a moving highlight.
5. **Recording what you see.** The WebGL canvas and the Web Audio output are captured into two MediaRecorders at once (with and without audio), so the download popup can offer both versions instantly.

## Results

| | |
|---|---|
| Tempo error, 12 synthetic tempos (85 to 170 BPM) | **≤ 0.23%**, no half/double-time mistakes |
| Full analysis of a 3:36 song | **≈ 110 ms** |
| Building a new scene with layout | **≈ 0.3 ms** |
| Random scenes checked for overlaps | **1,000, zero failures** |
| App code, no dependencies | **≈ 200 KB** |

Frame-time numbers and the exact setup are in [docs/RESULTS.md](docs/RESULTS.md).

## Run it locally

```bash
npm install
npm start          # http://127.0.0.1:4173
```

It needs to be served over HTTP (not opened as a file) so the demo track and video clips can load.

## Tests

```bash
npx playwright install chromium
npm test           # tempo accuracy, layout QA, every preset renders, page loads cleanly
npm run bench      # regenerates docs/RESULTS.md (with npm start running)
```

GitHub Actions runs the tests on every push ([`.github/workflows/test.yml`](.github/workflows/test.yml)) and deploys the site to GitHub Pages from `main` ([`pages.yml`](.github/workflows/pages.yml)).

## Project structure

```
index.html              markup for the computer, windows and dialogs
css/style.css           themes (day Frutiger Aero, night synthwave), CSS 3D computer
src/core.js             shared helpers, genre tables, welcome popup
src/background.js       3D page background, scroll parallax, day/night switch
src/audio.js            Web Audio graph
src/analysis.js         tempo, beat grid, intensity, drops, genre
src/player.js           loading files, demo track, transport
src/visuals/canvas.js   canvases, palettes, seeded RNG, drawing helpers
src/visuals/layers.js   every layer type the generator can use
src/visuals/math3d.js   rotation, projection, meshes
src/visuals/depth.js    turns flat sprites into lit 3D slabs
src/visuals/clips.js    generated video clips, tinted to the palette
src/visuals/presets.js  hand-tuned presets
src/visuals/generator.js scene builders, layout solver, scene renderer
src/director.js         scene changes, transitions, recording, downloads
src/crt.js              WebGL CRT, effects and transitions
src/meters.js           song map, meters, adaptive render quality
src/main.js             the frame loop
tools/gen_clips.py      renders the video clips from math (NumPy + ffmpeg)
tests/                  Playwright tests and the benchmark
```

## Credits

Code, visuals and design by me. Demo track *S0L!S* by **RENE RIGS**. The video clips are generated by `tools/gen_clips.py`; there is no stock footage.

Code is MIT licensed. The demo track is © RENE RIGS, all rights reserved (see [LICENSE](LICENSE)).
