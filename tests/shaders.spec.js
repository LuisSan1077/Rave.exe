// The GPU backdrops render real images, scenes never stack two full-screen backdrops, and the page sky runs.
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('every shaderfx mode draws a non-blank, seed-stable frame', async ({ page }) => {
  await openApp(page);
  const res = await page.evaluate(() => {
    const F = { spec: new Uint8Array(1024).fill(160), wave: new Uint8Array(2048).fill(128), bass: .8, mid: .6, high: .5, kick: .4, kickHit: 0, hit: 0, beat: .5, beatIdx: 2, I: .7, flash: 0, bpm: 128, dt: 1 / 30, prog: .2, genre: 'House', clock: '0:10', vnum: 1, vid: 'T' };
    const shot = mode => { const L = { type: 'shaderfx', ...LT.shaderfx.make(mulberry(42)), mode }, P = { ...PAL.ultraviolet, fam: 'neon' };
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); LT.shaderfx.draw(L, 2.5, F, P);
      const d = x.getImageData(0, 0, W, H).data; let lo = 255, hi = 0, sum = 0; for (let i = 0; i < d.length; i += 4 * 97) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); sum += v } return { range: hi - lo, sum } };
    return SFX_MODES.map(m => { const a = shot(m), b = shot(m); return { m, range: a.range, same: a.sum === b.sum } });
  });
  for (const r of res) { expect(r.range, r.m).toBeGreaterThan(40); expect(r.same, r.m).toBe(true) }
});

test('generated scenes have at most one full-screen backdrop', async ({ page }) => {
  await openApp(page);
  const worst = await page.evaluate(() => { let w = 0; for (let i = 0; i < 1000; i++) { const S = buildProc(9000 + i * 17, 'any', 1); w = Math.max(w, S.layers.filter(l => FULLBG.has(l.type)).length) } return w });
  expect(worst).toBeLessThanOrEqual(1);
});

test('the reactive sky is running behind the scenery', async ({ page }) => {
  await openApp(page);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.documentElement.classList.contains('skyon') && document.querySelector('#skyfx').width > 0)).toBe(true);
});
