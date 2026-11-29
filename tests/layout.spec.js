// The generator must never overlap objects, push them off screen, or let orbit rings cut through them.
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('1,000 random scenes: no overlaps, nothing off screen, orbits clear of objects', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(() => {
    const fams = ['phosphor', 'neon', 'chrome', 'y2k', 'any'], bad = [];
    for (let i = 0; i < 1000; i++) {
      const S = buildProc(1000 + i * 7919, fams[i % 5], (i % 10) / 10);
      const boxes = S.layers.filter(L => L.box).map(L => ({ t: L.type, ...L.box }));
      for (const b of boxes) if (b.x < SAFE.x0 - 1 || b.y < SAFE.y0 - 1 || b.x + b.w > SAFE.x1 + 1 || b.y + b.h > SAFE.y1 + 1) bad.push(`#${i} ${b.t} off screen`);
      for (let a = 0; a < boxes.length; a++) for (let c = a + 1; c < boxes.length; c++) {
        const A = boxes[a], B = boxes[c];
        if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) bad.push(`#${i} ${A.t} overlaps ${B.t}`);
      }
      const O = S.layers.find(L => L.type === 'orbits');
      if (O) for (const b of boxes) for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]])
        if (Math.hypot(x - W / 2, y - H / 2) > Math.min(O.ry, O.rx * (1 - 0.15 * (O.n - 1)))) bad.push(`#${i} orbit cuts ${b.t}`);
    }
    return bad;
  });
  expect(r.slice(0, 10)).toEqual([]);
});

test('objects stay inside their layout box while animating', async ({ page }) => {
  await openApp(page);
  const worst = await page.evaluate(() => {
    const F = { spec: new Uint8Array(1024).fill(255), bass: 1.3, mid: 1, high: 1, kick: 1, I: 1, flash: 0, dt: 0.016 };
    const P = { c: ['#ff3df0', '#3df0ff', '#ffe066'], light: 0, ink: '#fff', bg0: '#000', bg1: '#111' }, out = {};
    const ctx = sc.getContext('2d');
    for (const k of ['solid3d', 'torus3d', 'sphere3d']) {
      let w0 = 0;
      for (let s = 0; s < 20; s++) {
        let seed = s * 977 + 13; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        const L = { type: k, ...LT[k].make(r) }, [w, h] = LT[k].size(L); L.cx = 400; L.cy = 300;
        for (let t = 0; t < 10; t += 0.5) {
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, sc.width, sc.height); ctx.save(); LT[k].draw(L, t, F, P); ctx.restore();
          const d = ctx.getImageData(0, 0, 800, 600).data; let x0 = 800, y0 = 600, x1 = 0, y1 = 0;
          for (let y = 0; y < 600; y += 2) for (let x = 0; x < 800; x += 2) if (d[(y * 800 + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          w0 = Math.max(w0, 400 - w / 2 - x0, x1 - 400 - w / 2, 300 - h / 2 - y0, y1 - 300 - h / 2);
        }
      }
      out[k] = w0;
    }
    return out;
  });
  for (const [k, px] of Object.entries(worst)) expect(px, `${k} overflows by ${px}px`).toBeLessThanOrEqual(2);
});
