// Every preset and a spread of random scenes render without throwing; the page loads cleanly.
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('page loads without errors', async ({ page }) => {
  const errors = await openApp(page);
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('every preset and 150 random scenes render', async ({ page }) => {
  test.setTimeout(300_000);
  await openApp(page);
  const bad = await page.evaluate(() => {
    const F = { spec: new Uint8Array(1024).fill(180), wave: new Uint8Array(2048).fill(128), bass: 1, mid: 0.8, high: 0.6, kick: 0.7, kickHit: 1, hit: 1, beat: 1, beatIdx: 3, I: 0.8, flash: 0, bpm: 128, dt: 0.016, prog: 0.3, genre: 'House', clock: '0:30', vnum: 1, vid: 'TEST' };
    const out = [];
    PRESETS.forEach((p, i) => { try { renderScene(buildPreset(i, 99 + i), 2, F); } catch (e) { out.push(`${p[0]}: ${e.message}`); } });
    for (let i = 0; i < 150; i++) { const S = buildProc(5000 + i * 31, 'any', 0.7); try { renderScene(S, 1.7, F); } catch (e) { out.push(`${S.name}: ${e.message}`); } }
    return out;
  });
  expect(bad).toEqual([]);
});
