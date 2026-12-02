// Painted tool pills: a watercolour wash (filter #wcFx) inside a hand-drawn brush outline (filter #brushFx).
// Everything is generated per pill with a seeded random, so each pill looks slightly different but stable.

const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
};
const f2 = (v) => v.toFixed(2);

export const rng32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hexRgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); };
export const mix = (a, b, t) => {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

export function pillPath(w, h) {
  const r = h / 2;
  return `M${r} 0 H${w - r} A${r} ${r} 0 0 1 ${w - r} ${h} H${r} A${r} ${r} 0 0 1 ${r} 0 Z`;
}

// Point + outward normal at arc-length position u (0..1) around a pill of size w×h.
function pillPoint(u, w, h) {
  const r = h / 2, sl = w - 2 * r, arc = Math.PI * r, L = 2 * sl + 2 * arc;
  let d = (((u % 1) + 1) % 1) * L;
  if (d < sl) return [r + d, 0, 0, -1];
  d -= sl;
  if (d < arc) { const a = -Math.PI / 2 + d / r; return [w - r + r * Math.cos(a), r + r * Math.sin(a), Math.cos(a), Math.sin(a)]; }
  d -= arc;
  if (d < sl) return [w - r - d, h, 0, 1];
  d -= sl;
  const a = Math.PI / 2 + d / r;
  return [r + r * Math.cos(a), r + r * Math.sin(a), Math.cos(a), Math.sin(a)];
}

// One brush loop around the pill: thick-thin pressure, tapered ends that overlap a little.
function brushLine(w, h, seed, base) {
  const R = rng32(seed), u0 = R(), over = 0.04 + R() * 0.05, M = 160, p1 = R() * 6.3, p2 = R() * 6.3, lap = 1 / (1 + over);
  const A = [], B = [];
  for (let i = 0; i <= M; i++) {
    const t = i / M;
    const [x, y, nx, ny] = pillPoint(u0 + t * (1 + over), w, h);
    let off = 0.6 * Math.sin(t * 6.283 * 1.4 + p1) + 0.3 * Math.sin(t * 6.283 * 3 + p2);
    if (t > lap) off += ((t - lap) / (1 - lap)) * 2.6;
    if (t < 0.05) off -= (1 - t / 0.05) * 1;
    const press = Math.min(1, t / 0.07) ** 0.7 * Math.min(1, (1 - t) / 0.14) ** 0.8;
    const wd = base * (0.25 + 0.75 * press) * (0.72 + 0.38 * Math.sin(t * 6.283 * 2.3 + p2)) * (0.92 + 0.08 * Math.sin(t * 40 + p1));
    const cx = x + nx * off, cy = y + ny * off;
    A.push([cx + (nx * wd) / 2, cy + (ny * wd) / 2]);
    B.push([cx - (nx * wd) / 2, cy - (ny * wd) / 2]);
  }
  const pts = A.concat(B.reverse());
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${f2(pts[i][0])} ${f2(pts[i][1])} ${f2((pts[i][0] + pts[i + 1][0]) / 2)} ${f2((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  return d + 'Z';
}

let gradN = 0;

// Draws the painted background + outline behind every `.tool > span` inside `container`.
export function paintPills(container, cat, seedBase) {
  const ink = cat.f || '#17181d';
  const fill = cat.p || '#ffffff';
  const pigment = cat.f ? mix(fill, '#ffffff', 0.14) : mix(fill, cat.c, 0.62); // darker pigment pooling at the edges
  container.querySelectorAll('.tool > span').forEach((el, k) => {
    el.querySelector('svg.sk')?.remove();
    const w = el.offsetWidth, h = el.offsetHeight, P = 9, sd = seedBase * 40 + k + 1, R = rng32(sd * 7);
    const svg = mk('svg', { class: 'sk', width: w + P * 2, height: h + P * 2 });
    svg.style.left = -P + 'px';
    svg.style.top = -P + 'px';
    const g = mk('g', { transform: `translate(${P} ${P})` });
    const defs = mk('defs', {});
    svg.appendChild(defs);

    // watercolour wash, slightly off the line like real ink-and-wash
    const dx = (R() - 0.5) * 3, dy = (R() - 0.5) * 2.4;
    const wash = mk('g', { filter: 'url(#wcFx)', transform: `translate(${dx.toFixed(1)} ${dy.toFixed(1)})` });
    const shape = pillPath(w - 1, h - 1);
    wash.appendChild(mk('path', { d: shape, fill, opacity: '.92' }));
    for (let b = 0; b < 2; b++) { // two soft pools of deeper colour
      const id = 'bl' + ++gradN;
      const gr = mk('radialGradient', { id });
      gr.appendChild(mk('stop', { offset: '0', 'stop-color': pigment, 'stop-opacity': (0.38 + R() * 0.14).toFixed(2) }));
      gr.appendChild(mk('stop', { offset: '1', 'stop-color': pigment, 'stop-opacity': '0' }));
      defs.appendChild(gr);
      const cx = w * (b ? 0.62 + R() * 0.3 : 0.06 + R() * 0.28);
      wash.appendChild(mk('ellipse', { cx: cx.toFixed(1), cy: (h * (0.3 + R() * 0.4)).toFixed(1), rx: (h * (0.6 + R() * 0.5)).toFixed(1), ry: (h * 0.45).toFixed(1), fill: `url(#${id})` }));
    }
    wash.appendChild(mk('path', { d: shape, fill: 'none', stroke: pigment, 'stroke-width': '2.6', opacity: '.7' }));
    g.appendChild(wash);

    // brush-ink outline with dry-brush texture
    g.appendChild(mk('path', { d: brushLine(w, h, sd, 3.3), fill: ink, opacity: '.9', filter: 'url(#brushFx)' }));
    svg.appendChild(g);
    el.prepend(svg);
  });
}
