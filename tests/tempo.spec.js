// Tempo detection accuracy on synthetic drum loops with a known BPM.
const { test, expect } = require('@playwright/test');
const { openApp, SYNTH } = require('./helpers');

const TEMPOS = [85, 95, 100, 110, 120, 124, 128, 132, 140, 150, 160, 170];

test('detects tempo within 1% (allowing half/double time) on synthetic loops', async ({ page }) => {
  await openApp(page);
  const rows = await page.evaluate(async ({ tempos, synth }) => {
    const make = eval(synth), out = [];
    for (const bpm of tempos) { const { L, R, sr } = make(bpm); out.push({ bpm, got: detectBpm(L, R, sr).bpm }); }
    return out;
  }, { tempos: TEMPOS, synth: SYNTH });
  console.table(rows);
  for (const { bpm, got } of rows) {
    const err = Math.min(...[1, 0.5, 2].map(k => Math.abs(got * k - bpm) / bpm));
    expect(err, `${bpm} BPM detected as ${got}`).toBeLessThan(0.01);
  }
});
