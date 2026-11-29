// Shared helpers. The app's scripts are classic scripts sharing one global scope,
// so tests can call its functions (detectBpm, buildProc, LT, ...) directly in the page.
async function openApp(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('/');
  await page.click('#wgo');
  return errors;
}
// Builds a synthetic drum loop at a known tempo, entirely in the page.
const SYNTH = `(bpm, secs = 40, sr = 44100, swing = 0) => {
  const n = Math.floor(secs * sr), L = new Float32Array(n), R = new Float32Array(n), beat = 60 / bpm;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const add = (t0, fn, len) => { const s = Math.floor(t0 * sr); for (let i = 0; i < len * sr && s + i < n; i++) { const v = fn(i / sr); L[s + i] += v; R[s + i] += v; } };
  for (let b = 0, t = 0; t < secs; b++, t = b * beat) {
    add(t, x => Math.sin(2 * Math.PI * (50 + 120 * Math.exp(-x * 30)) * x) * Math.exp(-x * 9) * 0.9, 0.4);          // kick
    add(t + beat / 2 + swing * beat, x => rnd() * Math.exp(-x * 60) * 0.25, 0.08);                                   // off-beat hat
    if (b % 4 === 1 || b % 4 === 3) add(t, x => rnd() * Math.exp(-x * 18) * 0.35, 0.2);                             // snare / clap
  }
  for (let i = 0; i < n; i++) { const d = Math.sin(i / sr * 2 * Math.PI * 55) * 0.08; L[i] += d; R[i] += d; }       // bass drone
  return { L, R, sr };
}`;
module.exports = { openApp, SYNTH };
