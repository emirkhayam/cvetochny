// Generates <symbol> markup for a torn-paper seam: big smooth waves + small kinks,
// a white "core" strip of varying width with bulges, and the lower sheet below it.
const W = 1600, H = 140;

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function make(id, seed) {
  const r = rng(seed);
  const waves = [[19, 760], [10, 300], [4.5, 120], [1.6, 46]].map(([a, p]) => [a, p * (0.8 + r() * 0.4), r() * Math.PI * 2]);
  const bulges = Array.from({ length: 6 }, () => [r() * W, 7 + r() * 13, 18 + r() * 40]);
  const wPhase = r() * 6.28;
  const f1 = [], f2 = [];
  let x = 0, kink = 0, kink2 = 0;
  while (x <= W) {
    let y = 52;
    for (const [a, p, ph] of waves) y += a * Math.sin(x / p * 6.283 + ph);
    if (r() < 0.07) kink = (r() - 0.5) * 9; else kink *= 0.45;   // sharp notches that heal quickly
    y += kink + (r() - 0.5) * 1.6;
    let w = 3 + 5 * (0.5 + 0.5 * Math.sin(x / 170 + wPhase));
    for (const [bx, ba, bw] of bulges) w += ba * Math.exp(-(((x - bx) / bw) ** 2));
    if (r() < 0.09) kink2 = (r() - 0.5) * 5; else kink2 *= 0.4;
    const y2 = y + Math.max(1.5, w + kink2 + (r() - 0.5) * 1.4);
    f1.push([x, y]); f2.push([x, y2]);
    x += 5 + r() * 9;
  }
  f1.push([W, f1.at(-1)[1]]); f2.push([W, f2.at(-1)[1]]);
  const pts = a => a.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L');
  const base = `M${pts(f2)}L${W} ${H}L0 ${H}Z`;
  const core = `M${pts(f1)}L${pts([...f2].reverse())}Z`;
  return `    <symbol id="${id}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path style="fill:var(--tear-base)" d="${base}"/><path style="fill:var(--tear-core)" filter="url(#tear-shadow)" d="${core}"/></symbol>`;
}

const filter = '    <filter id="tear-shadow" x="-2%" y="-60%" width="104%" height="320%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="3.5" stdDeviation="3.2" style="flood-color:var(--tear-shadow);flood-opacity:var(--tear-shadow-a)"/></filter>';
console.log([filter, make('tear-a', 7), make('tear-b', 23)].join('\n'));
