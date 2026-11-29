# Measured results

Measured with `npm run bench` in headless Chromium using **software rendering (SwiftShader, no GPU)**, so frame times on a real laptop or phone GPU are lower.

## Tempo detection
Synthetic drum loops (kick, off-beat hat, snare on 2 and 4, bass drone), 40 s each.

| True BPM | Detected | Error |
|---:|---:|---:|
| 85 | 85 | 0.00% |
| 95 | 95 | 0.00% |
| 100 | 99.87 | 0.13% |
| 110 | 110 | 0.00% |
| 120 | 120.18 | 0.15% |
| 124 | 124.15 | 0.12% |
| 128 | 128 | 0.00% |
| 132 | 132 | 0.00% |
| 140 | 139.68 | 0.23% |
| 150 | 149.8 | 0.13% |
| 160 | 160.25 | 0.16% |
| 170 | 170.13 | 0.08% |

**Worst error: 0.23%** across 12 tempos, with no half/double-time mistakes. Average time per 40 s track: 14 ms.

## Full-song analysis
The demo track (3:36) is analyzed (tempo, beat grid, intensity curve, drops, genre) in **110 ms**: 123.79 BPM, 2 drops found.

## Visual generator
- 63 layer types and 136 presets; procedurally generated scenes combine 2 to 4 layers.
- Building a new scene, including layout: **0.27 ms**.
- Drawing one frame of the scene (Canvas 2D, before the WebGL CRT pass): median **11.4 ms**, 95th percentile **27.7 ms**, over 1,000 frames from 200 random scenes, on the software renderer.
- Layout QA: 1,000 random scenes with zero overlapping or off-screen objects (see `tests/layout.spec.js`).

## Size
- App code (HTML, CSS, JS, no dependencies, no build step): **200 KB**.
- Seven generated video clips: **1052 KB** total. Demo song: 5082 KB.
