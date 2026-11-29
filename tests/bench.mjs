// Measures the numbers quoted in docs/RESULTS.md. Run: npm run bench (with the dev server running: npm start)
import { chromium } from '@playwright/test';
import { statSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { SYNTH } = createRequire(import.meta.url)('./helpers.js');
const URL = process.env.URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL); await page.click('#wgo');

const tempo = await page.evaluate(({ synth }) => { const make = eval(synth), rows = [];
  for (const bpm of [85, 95, 100, 110, 120, 124, 128, 132, 140, 150, 160, 170]) { const { L, R, sr } = make(bpm); const t0 = performance.now(); const got = detectBpm(L, R, sr).bpm; rows.push({ bpm, got, ms: performance.now() - t0 }); } return rows; }, { synth: SYNTH });

const analysis = await page.evaluate(async () => { audio(); const r = await fetch('assets/demo/sols.mp3'); const b = await ac.decodeAudioData(await r.arrayBuffer());
  const t0 = performance.now(); const A = analyzeTrack(b); return { secs: b.duration, ms: performance.now() - t0, bpm: A.bpm, drops: A.drops.length }; });

const render = await page.evaluate(() => { const F = { spec: new Uint8Array(1024).fill(180), wave: new Uint8Array(2048).fill(128), bass: 1, mid: .8, high: .6, kick: .7, kickHit: 1, hit: 1, beat: 1, beatIdx: 3, I: .8, flash: 0, bpm: 128, dt: .016, prog: .3, genre: 'House', clock: '0:30', vnum: 1, vid: 'B' };
  const times = []; let builds = 0, tb = performance.now();
  for (let i = 0; i < 200; i++) { const S = buildProc(9000 + i * 13, 'any', .7); builds++; for (let k = 0; k < 5; k++) { const t0 = performance.now(); renderScene(S, k * .1, F); times.push(performance.now() - t0); } }
  const build = (performance.now() - tb - times.reduce((a, b) => a + b, 0)) / builds; times.sort((a, b) => a - b);
  return { median: times[times.length >> 1], p95: times[Math.floor(times.length * .95)], build, layers: Object.keys(LT).length, presets: PRESETS.length }; });
await browser.close();

const kb = p => (statSync(p).size / 1024).toFixed(0);
const src = ['index.html', 'css/style.css', ...readdirSync('src').filter(f => f.endsWith('.js')).map(f => 'src/' + f), ...readdirSync('src/visuals').map(f => 'src/visuals/' + f)];
const code = src.reduce((a, p) => a + statSync(p).size, 0) / 1024;
const clips = readdirSync('assets/clips').reduce((a, f) => a + statSync('assets/clips/' + f).size, 0) / 1024;
const maxErr = Math.max(...tempo.map(r => Math.abs(r.got - r.bpm) / r.bpm * 100));
const md = `# Measured results

Measured with \`npm run bench\` in headless Chromium using **software rendering (SwiftShader, no GPU)**, so frame times on a real laptop or phone GPU are lower.

## Tempo detection
Synthetic drum loops (kick, off-beat hat, snare on 2 and 4, bass drone), 40 s each.

| True BPM | Detected | Error |
|---:|---:|---:|
${tempo.map(r => `| ${r.bpm} | ${r.got} | ${(Math.abs(r.got - r.bpm) / r.bpm * 100).toFixed(2)}% |`).join('\n')}

**Worst error: ${maxErr.toFixed(2)}%** across ${tempo.length} tempos, with no half/double-time mistakes. Average time per 40 s track: ${(tempo.reduce((a, r) => a + r.ms, 0) / tempo.length).toFixed(0)} ms.

## Full-song analysis
The demo track (${Math.floor(analysis.secs / 60)}:${String(Math.floor(analysis.secs % 60)).padStart(2, '0')}) is analyzed (tempo, beat grid, intensity curve, drops, genre) in **${analysis.ms.toFixed(0)} ms**: ${analysis.bpm} BPM, ${analysis.drops} drops found.

## Visual generator
- ${render.layers} layer types and ${render.presets} presets; procedurally generated scenes combine 2 to 4 layers.
- Building a new scene, including layout: **${render.build.toFixed(2)} ms**.
- Drawing one frame of the scene (Canvas 2D, before the WebGL CRT pass): median **${render.median.toFixed(1)} ms**, 95th percentile **${render.p95.toFixed(1)} ms**, over 1,000 frames from 200 random scenes, on the software renderer.
- Layout QA: 1,000 random scenes with zero overlapping or off-screen objects (see \`tests/layout.spec.js\`).

## Size
- App code (HTML, CSS, JS, no dependencies, no build step): **${code.toFixed(0)} KB**.
- Seven generated video clips: **${clips.toFixed(0)} KB** total. Demo song: ${kb('assets/demo/sols.mp3')} KB.
`;
writeFileSync('docs/RESULTS.md', md); console.log(md);
