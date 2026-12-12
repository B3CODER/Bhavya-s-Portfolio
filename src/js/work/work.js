// Projects section: wooden boards in a row on old paper, each with an engraving-style drawing pinned to it.
// The stage is CSS sticky inside a tall section; scrolling slides the row sideways. Each drawing brushes itself in
// (ink first, then the red marks) as its board comes on screen. A warm lamp hangs over the middle: the board under
// it lifts a little and the varnish catches the light.
// Reduced motion (and a phone on its side): the boards simply wrap, with the drawings already there.
import { reduce } from '../env.js';

const IMG = '/img/projects/';
const P = [
  { t: 'AI customer service voice agent', p: ['A <b>voice agent</b> that handles inbound and outbound customer calls in natural conversation.', 'Gives the consulting team <b>one dashboard</b> to manage every call.'], g: ['Vobiz', 'Sarvam AI', 'LLM'] },
  { t: 'Conversational voice RAG assistant', p: ['Lets people <b>talk to their documents</b> and hear the answer, with natural follow-up questions.', 'An end-to-end <b>speech-to-text, RAG and text-to-speech</b> pipeline with fast replies.'], g: ['Deepgram', 'Milvus', 'Gemini', 'RAG'] },
  { t: 'Real-time phone usage detection', p: ['Detects <b>phone use in live CCTV</b> by zooming in on each person’s head and hands.', 'Runs <b>without a GPU</b> and logs every event with a snapshot.'], g: ['YOLO', 'SigLIP2', 'OpenCV'] },
  { t: 'Skin cancer detection system', p: ['<b>CNN models</b> that detect and classify skin cancer from images of skin lesions.', 'Shows possible <b>treatments and next steps</b> for each result.'], g: ['CNN', 'Transfer learning', 'Web scraping'] },
  { t: 'Comparative analysis of clustering algorithms', p: ['Compared <b>hierarchical and spectral clustering</b> on small and large datasets.', 'Used <b>three evaluation scores</b> to find the better method.'], g: ['Python', 'scikit-learn', 'SciPy'] },
  { t: 'pgmpy open source contribution', p: ['Added <b>example models</b> for continuous data to a Python library for <b>Bayesian networks</b>.', 'Improved <b>get_cpds()</b> with clearer behaviour and error messages.'], g: ['Python', 'Bayesian networks', 'Unit tests'] },
];

const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const markup = () => `<div class="pj-st"><h2>Projects</h2><div class="pj-v"><div class="pj-k">${P.map((p) => `
  <article><div class="pic"><canvas width="960" height="720" aria-hidden="true"></canvas></div><h3>${p.t}</h3>
  <ul>${p.p.map((x) => `<li>${x}</li>`).join('')}</ul><div class="tg">${p.g.map((x) => `<span>${x}</span>`).join('')}</div></article>`).join('')}</div></div></div>`;

// for the books on the hero shelf: shows project i and returns where to scroll the page to see it
export let openProject = () => null;

export function initWork() {
  const f = document.getElementById('work');
  if (!f) return;
  f.innerHTML = markup();
  const v = f.querySelector('.pj-v'), k = f.querySelector('.pj-k'), C = [...k.querySelectorAll('article')];
  C.forEach((c, i) => (c.style.backgroundPosition = `${(i * 37) % 100}% ${(i * 61) % 100}%`)); // each board shows its own patch of grain

  // every drawing comes as a pair: a = the ink, b = the ink with the red marks
  let go = () => {};
  const paint = C.map((c, i) => ({ cv: c.querySelector('canvas'), p: -1, want: 0, ok: 0, i }));
  const load = () => {
    if (load.done) return; load.done = 1;
    paint.forEach((o) => {
      o.x = o.cv.getContext('2d'); o.a = new Image(); o.b = new Image();
      o.a.src = `${IMG}a${o.i}.webp`; o.b.src = `${IMG}b${o.i}.webp`;
      Promise.all([o.a.decode(), o.b.decode()]).then(() => { o.ok = 1; o.p = -1; go(); }).catch(() => {});
    });
  };
  // soon after the page loads (a shelf book can jump here), or as the reader gets near
  (window.requestIdleCallback || setTimeout)(load, { timeout: 3000 });
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '150% 0px' }).observe(f);

  if (reduce || innerHeight < 460) {
    f.classList.add('is-still');
    go = () => paint.forEach((o) => { if (o.ok && o.p !== 1) { o.p = 1; o.x.drawImage(o.b, 0, 0, 960, 720); } });
    openProject = (i) => C[i].getBoundingClientRect().top + scrollY - 90;
    return;
  }

  // ---- the drawings paint themselves in with a dry brush ----
  const brush = document.createElement('canvas'); brush.width = 150; brush.height = 190;
  {
    const c = brush.getContext('2d'); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 190; i += 2) { const e = Math.sin((i / 190) * Math.PI); if (e < 0.25 && rnd() < 0.5) continue; const a = rnd() * 34, b = 116 + rnd() * 34; c.globalAlpha = 0.6 + rnd() * 0.4; c.fillRect(a, i, b - a, 2.6); }
  }
  const PATH = []; for (let i = 0; i < 6; i++) { const y = 60 + i * 120; PATH.push(i % 2 ? [1010, y - 24] : [-50, y - 24], i % 2 ? [-50, y + 30] : [1010, y + 30]); }
  const SEG = PATH.map((p, i) => (i ? Math.hypot(p[0] - PATH[i - 1][0], p[1] - PATH[i - 1][1]) : 0)), TOT = SEG.reduce((a, b) => a + b);
  const mk = document.createElement('canvas'); mk.width = 960; mk.height = 720; const m = mk.getContext('2d');
  const stroke = (o, im, p) => {
    m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, 960, 720);
    const L = p * TOT; let s = 0;
    for (let i = 1; i < PATH.length; i++) {
      const A = PATH[i - 1], B = PATH[i], n = Math.min(SEG[i], L - s); if (n <= 0) break;
      m.save(); m.translate(A[0], A[1]); m.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
      for (let d = 0; d < n; d += 26) m.drawImage(brush, d - 75, -95);
      m.drawImage(brush, n - 75, -95); m.restore(); s += SEG[i];
    }
    m.globalCompositeOperation = 'source-in'; m.drawImage(im, 0, 0, 960, 720); o.x.drawImage(mk, 0, 0);
  };
  const render = (o) => {
    if (!o.ok) return;
    const t = Math.round(o.want * 200) / 200; if (t === o.p) return; o.p = t;
    const x = o.x; x.clearRect(0, 0, 960, 720); if (t <= 0) return;
    if (t >= 1) { x.drawImage(o.b, 0, 0, 960, 720); return; }
    if (t < 0.62) return stroke(o, o.a, t / 0.62);
    // then the red comes round like one turn of the brush
    x.drawImage(o.a, 0, 0, 960, 720);
    m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, 960, 720);
    m.beginPath(); m.moveTo(480, 450); m.arc(480, 450, 700, -2.6, -2.6 + Math.PI * 2 * ((t - 0.62) / 0.38)); m.closePath(); m.fill();
    m.globalCompositeOperation = 'source-in'; m.drawImage(o.b, 0, 0, 960, 720); x.drawImage(mk, 0, 0);
  };

  // ---- the row ----
  let run = 0, vw = 0, at = 0, to = 0, raf = 0, lead = 0, snap = false;
  const phone = () => vw < 900;
  // on a phone each board rests in the middle for a moment before the next one slides in
  const ease = (p) => { if (!phone()) return p; const n = C.length - 1, q = p * n, i = Math.min(n - 1, Math.floor(q)), fr = q - i, e = fr * fr * (3 - 2 * fr); return (i + fr + (e - fr) * 0.8) / n; };
  // boards scale with their own width (cqw), so pick the widest one that fits the height; all boards share one height
  const tall = () => Math.max(...C.map((c) => c.offsetHeight));
  const size = () => {
    vw = v.clientWidth; const ph = phone(), avail = v.clientHeight - (ph ? 16 : 34);
    let w = ph ? Math.min(vw * 0.84, 380) : Math.min(vw * 0.25, 430);
    k.style.setProperty('--ch', '0px'); k.style.setProperty('--cw', w + 'px');
    const hi = tall(); if (hi > avail) { w = Math.max(ph ? 240 : 250, (w * avail) / hi); k.style.setProperty('--cw', w + 'px'); }
    k.style.setProperty('--ch', tall() + 'px');
    k.style.paddingInline = (ph ? (vw - w) / 2 : vw * 0.06) + 'px';
    run = Math.max(0, k.scrollWidth - vw); up(); go();
  };
  const draw = () => {
    at += (to - at) * 0.16; if (Math.abs(to - at) < 0.0003) at = to;
    const X = ease(at) * run; k.style.transform = `translate3d(${-X}px,0,0)`;
    C.forEach((c, i) => {
      const x = c.offsetLeft - X, o = paint[i], w = c.offsetWidth;
      if (x > -w - 40 && x < vw + 40) {
        const d = cl((x + w / 2 - vw / 2) / (vw / 2), -1, 1);
        c.style.setProperty('--f', (1 - cl(Math.abs(d) * (phone() ? 1.6 : 1.3))).toFixed(3)); // lift under the lamp
        c.style.setProperty('--sx', (((1.38 - (vw / 2 - x) / w) / 2) * 100).toFixed(1) + '%'); // glint on the varnish
      }
      o.want = x < -w - 200 || x > vw + 200 ? (x > 0 ? 0 : 1)
        : cl(Math.min((vw * 0.98 - x) / (vw * (phone() ? 0.62 : 0.24)), lead * 1.9 - Math.min(i, 3) * (phone() ? 0 : 0.3)));
      render(o);
    });
    raf = at === to ? 0 : requestAnimationFrame(draw);
  };
  go = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const up = () => {
    const t = f.getBoundingClientRect().top, T = f.offsetHeight - innerHeight;
    to = cl((-t / T - 0.05) / 0.9); lead = cl((1 - t / innerHeight - 0.25) / 0.75);
    if (snap) { at = to; snap = false; }
    go();
  };
  addEventListener('scroll', up, { passive: true });
  new ResizeObserver(size).observe(v);
  document.fonts?.ready.then(size);

  openProject = (i) => {
    const c = C[i], X = cl(c.offsetLeft + c.offsetWidth / 2 - vw / 2, 0, run);
    const a = phone() ? i / (C.length - 1) : run ? X / run : 0; // ease() leaves i/(n-1) where it is, so the phone lands centred
    snap = true;
    return f.getBoundingClientRect().top + scrollY + (a * 0.9 + 0.05) * (f.offsetHeight - innerHeight);
  };
}
