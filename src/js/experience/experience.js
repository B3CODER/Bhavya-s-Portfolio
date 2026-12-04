// Experience as a handscroll. The section pins and scrolling down unrolls one long strip of paper from right to left:
// the title, each role (its name, a taped and stamped print of the work, what I did), the 5s → 3s number in brush,
// and the kit of tools. The rule borders above and below slide with the paper; a brass nib draws an ink
// line along the strip as it moves; what has not reached the reading line yet is still "wet" (blurred, faded).
// Mouse: the paper can be dragged and flicked, prints tilt under the cursor, letters hop. ← → keys step while pinned.
// Reduced motion: the strip still scrolls (the reader drives it), but without the extra motion.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { lenis, scrollToY } from '../scroll.js';
import { ROLES, KIT, bold } from './data.js';
import { PRINTS, PRINT_W, PRINT_H, playPrint } from './prints.js';

const N = ROLES.length;
const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// small seeded random, so the torn edges, ink splashes and tag angles look the same on every visit
const seeded = (s) => { let t = s * 7919 + 17; return () => (t = (t * 9301 + 49297) % 233280) / 233280; };
const chars = (s) => [...s].map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

// ---------- markup ----------

// a torn-paper edge as a clip-path polygon
function torn(seed, depth = 1.2) {
  const r = seeded(seed), n = 30, p = [], d = (k) => (r() * k).toFixed(2);
  for (let i = 0; i <= n; i++) p.push(`${(i / n * 100).toFixed(2)}% ${d(depth)}%`);
  for (let i = 1; i <= n; i++) p.push(`${(100 - d(depth * 0.62)).toFixed(2)}% ${(i / n * 100).toFixed(2)}%`);
  for (let i = n - 1; i >= 0; i--) p.push(`${(i / n * 100).toFixed(2)}% ${(100 - d(depth)).toFixed(2)}%`);
  for (let i = n - 1; i > 0; i--) p.push(`${d(depth * 0.62)}% ${(i / n * 100).toFixed(2)}%`);
  return `polygon(${p.join(',')})`;
}

const stamp = (r, i) => `<span class="hj-stamp" aria-hidden="true"><svg viewBox="0 0 120 120">
  <defs><path id="hsSp${i}" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"/></defs>
  <circle cx="60" cy="60" r="56" stroke-width="3"/><circle cx="60" cy="60" r="33" stroke-width="1.6"/>
  <text><textPath href="#hsSp${i}" textLength="268" lengthAdjust="spacing">${`${r.org} · ${r.role} · `.toUpperCase()}</textPath></text>
  <text class="big" x="60" y="70" text-anchor="middle">${r.year.slice(0, 4)}</text></svg></span>`;

function inkSplash(seed) {
  const r = seeded(seed);
  let s = `<circle cx="${70 + r() * 10}" cy="${60 + r() * 10}" r="${10 + r() * 5}"/>`;
  for (let i = 0; i < 12; i++) s += `<circle cx="${(75 + (r() - 0.5) * 140).toFixed(1)}" cy="${(65 + (r() - 0.5) * 110).toFixed(1)}" r="${(1 + r() * r() * 7).toFixed(1)}"/>`;
  s += `<ellipse cx="${30 + r() * 20}" cy="${90 + r() * 20}" rx="13" ry="2.6" transform="rotate(${-30 + r() * 20} 40 100)"/>`;
  return `<svg class="hj-ink" viewBox="0 0 150 130" aria-hidden="true">${s}</svg>`;
}

const underline = '<svg viewBox="0 0 240 14" aria-hidden="true"><path pathLength="1" d="M3 9 C 45 3, 80 12, 120 7 S 200 3, 237 8"/></svg>';

const titleMarkup = () => `
  <div class="hs-title">
    <p class="hs-kick ink">Bhavya Shah · 2024 → today · ${N} roles</p>
    <h2 class="hs-h1">${chars('Experience')}</h2>
    <p class="hs-lede ink">Computer vision at a port, training data for frontier models, and agents in production. Unroll it to read each one.</p>
    <ol class="hs-index ink">${ROLES.map((r, i) => `<li><button type="button" data-go="${i}"><span>${pad(i + 1)}</span>${r.org}<em>${r.role}</em><i>${r.year}</i></button></li>`).join('')}</ol>
    <p class="hs-hint">scroll to unroll it <b>→</b><small>or drag the paper</small></p>
  </div>`;

const roleMarkup = (r, i) => `
  <article class="hj" data-i="${i}" aria-label="${r.org}, ${r.role}">
    <span class="hj-year" aria-hidden="true">${r.year.slice(0, 4)}</span>
    <header class="hj-head ink">
      <p class="hj-kick">${pad(i + 1)} / ${pad(N)} · ${r.when} · ${r.len}</p>
      <h3 class="hj-name"><span class="ln">${chars(r.org)}</span></h3>
    </header>
    <figure class="hj-pic ink"><span class="hj-print"><span class="hj-tilt"><i class="xp-tape"></i><span class="xp-paper" style="clip-path:${torn(i + 1)}"><span class="xs" data-key="${r.key}">${PRINTS[r.key]()}</span><i class="hj-shine"></i></span>${stamp(r, i)}</span></span></figure>
    <div class="hj-txt ink">
      <p class="hj-role">${r.role} · ${r.where}</p>
      <h4 class="hj-title">${r.title}</h4>
      <div class="hj-out">${r.out.map(([v, cap]) => `<p><b data-n="${v}">${v}</b><span>${cap}</span></p>`).join('')}</div>
      <ul class="hj-pts">${r.points.map((p) => `<li>${bold(p)}</li>`).join('')}</ul>
      <p class="hj-tags">${r.tags.map((t) => `<span>${t}</span>`).join('')}</p>
      <p class="hj-note">${r.note}${underline}</p>
    </div>
    ${inkSplash(i + 5)}
  </article>`;

const statMarkup = () => `
  <section class="hs-stat ink" aria-label="Median response time, 5 seconds to 3 seconds">
    <p class="hs-stat-k">WebOsmotic · median response time</p>
    <p class="hs-stat-n" aria-hidden="true">
      <span class="was">${chars('5s')}<svg class="strike" viewBox="0 0 100 30" preserveAspectRatio="none"><path pathLength="1" d="M2 20 C 30 12, 60 18, 98 8"/></svg></span>
      <svg class="arw" viewBox="0 0 90 50"><path pathLength="1" d="M4 26 C 30 22, 55 24, 80 25 M62 8 L84 25 L60 42"/></svg>
      <span class="now">${chars('3s')}<svg class="loop" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M30 8 C 70 -2, 104 22, 96 56 C 88 92, 26 100, 8 66 C -6 38, 18 10, 52 6"/></svg></span>
    </p>
    <svg class="hs-brush" viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" stroke-width="30" d="M10 110 C 180 40, 330 150, 520 96 S 820 30, 990 70"/>
      <path pathLength="1" stroke-width="7" opacity=".45" d="M40 126 C 220 70, 360 152, 560 112 S 840 58, 970 88"/>
    </svg>
    <p class="hs-stat-s">The same question, answered <b>two seconds sooner</b>, with Redis caching and model routing across OpenAI, Gemini and Claude.</p>
  </section>`;

// the kit: every tool as an index-card label pinned to a cork board, hanging at a small angle of its own.
// The pin and the chips are in the colour of the role(s) that used the tool.
const ROLE_COLORS = ['#e0a526', '#2f6f8f', '#d83a2e']; // EY, Turing, WebOsmotic
const LABELS = (() => {
  const r = seeded(33), folds = ['br', 'bl', 'tr', '', 'bl', 'br'];
  return KIT.map(() => {
    const px = 0.24 + r() * 0.52; // where along the top edge the pin went in
    const tilt = (0.5 - px) * 12 + (r() - 0.5) * 3.2; // pinned left of centre, the right side hangs lower (and the other way)
    let fold = folds[Math.floor(r() * folds.length)];
    const numRight = px < 0.5; // the catalogue number goes on the side away from the pin
    if (fold === 'tr' && (numRight || px > 0.6)) fold = 'bl';
    return { px: (px * 100).toFixed(1), tilt: tilt.toFixed(2), dx: ((r() - 0.5) * 14).toFixed(1), dy: ((r() - 0.5) * 12).toFixed(1), sw: Math.round(r() * 18), fold, numRight };
  });
})();
const kitMarkup = () => `
  <section class="hs-kit ink" aria-label="Tools, ${KIT.length} across ${N} roles">
    <div class="hs-kit-head">
      <p class="hs-kit-k">the kit · ${KIT.length} tools · ${N} roles</p>
      <h3 class="hs-kit-h">What the work <em>ran on</em></h3>
      <span class="hs-seal" aria-hidden="true"><svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="7" stroke-width="5"/><rect x="13" y="13" width="74" height="74" rx="3" stroke-width="1.8"/>
        <text x="50" y="47" textLength="58" lengthAdjust="spacingAndGlyphs">BHAVYA</text><text x="50" y="76" textLength="50" lengthAdjust="spacingAndGlyphs">SHAH</text></svg></span>
    </div>
    <p class="hs-kit-by">${ROLES.map((r, i) => `<button type="button" data-k="${i}" aria-pressed="false"><i style="--c:${ROLE_COLORS[i]}"></i><b>${pad(i + 1)}</b>${r.org}</button>`).join('')}<small>← pick a role</small></p>
    <ul class="hs-kit-pile">${KIT.map((k, i) => `<li class="kt${k.by.length > 1 ? ' x2' : ''}${LABELS[i].fold ? ` f-${LABELS[i].fold}` : ''}${LABELS[i].numRight ? ' n-r' : ''}" data-by="${k.by.join(' ')}" style="--tilt:${LABELS[i].tilt}deg;--px:${LABELS[i].px}%;--dx:${LABELS[i].dx}px;--dy:${LABELS[i].dy}px;--sw:${LABELS[i].sw}px;--pin:${ROLE_COLORS[k.by[0]]}"><em>No.${pad(i + 1)}</em><b>${k.t}</b><span class="kt-by">${k.by.map((j) => `<i style="--c:${ROLE_COLORS[j]}">${pad(j + 1)} ${ROLES[j].org}</i>`).join('')}</span></li>`).join('')}</ul>
  </section>`;

const nibMarkup = `<g class="nib"><path class="body" d="M0 0 L-12 -5.6 L-23 -5.6 Q-25 -5.6 -25 -3.6 L-25 3.6 Q-25 5.6 -23 5.6 L-12 5.6 Z"/>
  <path class="slit" d="M-1.2 0 L-11.5 0"/><circle class="hole" cx="-12.5" r="1.9"/><circle class="wet" r="2.4"/></g>`;

// ---------- the section ----------

export function initExperience() {
  const section = document.getElementById('exp');
  const stage = document.getElementById('hsStage');
  const track = document.getElementById('hsTrack');
  const nav = document.getElementById('hsNav');
  const prog = document.getElementById('hsProg');
  const count = document.getElementById('hsCount');
  const next = document.getElementById('hsNext');
  const bands = [...stage.querySelectorAll('.hs-band')];

  track.innerHTML = `<div class="hs-paper"></div><svg class="hs-thread" aria-hidden="true"><path/>${nibMarkup}</svg>
    <div class="hs-rod"></div>${titleMarkup()}${ROLES.map(roleMarkup).join('')}${statMarkup()}${kitMarkup()}<div class="hs-rod end"></div>`;
  nav.innerHTML = ROLES.map((r, i) => `<button type="button" data-go="${i}">${r.org}</button>`).join('');

  const title = track.querySelector('.hs-title');
  const jobs = [...track.querySelectorAll('.hj')];
  const stat = track.querySelector('.hs-stat');
  const kit = track.querySelector('.hs-kit');
  const rods = [...track.querySelectorAll('.hs-rod')];
  const thread = track.querySelector('.hs-thread');
  const line = thread.querySelector('path');
  const nib = thread.querySelector('.nib');
  const inks = [...track.querySelectorAll('.ink')];
  const navBtns = [...nav.children];
  // what "Next" in the corner points at, in order; after the last one it leads on to Projects
  const stops = [...jobs.map((j, i) => [j, ROLES[i].org]), [stat, '5s → 3s'], [kit, 'the kit']];

  // ---- sizes: each role fits the stage height (print scaled, name and text shrunk if needed) ----
  function fit() {
    const w = stage.clientWidth, narrow = w < 700;
    jobs.forEach((job) => {
      const head = job.querySelector('.hj-head');
      const name = job.querySelector('.hj-name');
      const paper = job.querySelector('.xp-paper');
      const txt = job.querySelector('.hj-txt');
      name.style.fontSize = '';
      const h = job.clientHeight;
      const gap = parseFloat(getComputedStyle(job).rowGap) || 0;
      txt.style.width = `${Math.round(clamp(w * (narrow ? 0.84 : w < 1100 ? 0.4 : 0.3), 280, 470))}px`;
      let pw = 0;
      for (let k = 0; k < 2; k++) {
        pw = Math.round(clamp(Math.min(w * (narrow ? 0.84 : 0.5), (h - head.offsetHeight - gap) * PRINT_W / PRINT_H), 200, 1100));
        let fs = parseFloat(getComputedStyle(name).fontSize);
        while (name.firstElementChild.offsetWidth > Math.max(pw - 70, 240) && fs > 40) name.style.fontSize = `${(fs -= 4)}px`;
      }
      paper.style.width = `${pw}px`;
      paper.style.height = `${Math.round(pw * PRINT_H / PRINT_W)}px`;
      paper.firstElementChild.style.transform = `scale(${pw / PRINT_W})`;
      let f = 1;
      txt.style.setProperty('--fs', 1);
      while (txt.scrollHeight > h + 1 && f > 0.6) txt.style.setProperty('--fs', (f -= 0.03).toFixed(2));
    });
  }

  // ---- the ink line: wanders along the bottom of the paper and loops once in each gap between parts ----
  let lut = [], lineLen = 1, x0 = 0, x1 = 1, nibLift = 0, nibAngle = 0, inkLen = -1;
  function drawThread() {
    const W = stripLength(), H = track.clientHeight;
    const cs = getComputedStyle(track);
    const padB = parseFloat(cs.paddingBottom);
    const room = padB - bands[1].offsetHeight;
    const base = H - padB + room * 0.55, amp = room * 0.22, loop = H * 0.2;
    const r = seeded(9), pts = [];
    const gaps = [...jobs, stat, kit].map((el) => el.offsetLeft - (parseFloat(cs.columnGap) || 0) / 2);
    let x = rods[0].offsetLeft + rods[0].offsetWidth + 24, gi = 0;
    const stop = rods[1].offsetLeft - 24;
    while (x < stop) {
      const g = gaps[gi];
      if (g != null && x > g - 120) {
        pts.push([g - 90, base], [g - 12, base - loop * 0.2], [g + 34, base - loop * 0.6], [g + 2, base - loop * 0.95],
          [g - 36, base - loop * 0.62], [g - 6, base - loop * 0.18], [g + 80, base + amp * 0.4]);
        x = g + 190; gi++;
        continue;
      }
      pts.push([x, base + Math.sin(x / 210) * amp + (r() - 0.5) * amp * 0.6]);
      x += 150;
    }
    pts.push([stop, base]);
    x0 = pts[0][0]; x1 = stop;
    // smooth curve through the points (Catmull-Rom as cubic Béziers)
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
      d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    thread.setAttribute('width', W);
    thread.setAttribute('height', H);
    thread.setAttribute('viewBox', `0 0 ${W} ${H}`);
    line.setAttribute('d', d);
    lineLen = line.getTotalLength();
    line.style.strokeDasharray = `${lineLen} ${lineLen}`;
    // length along the line → furthest x reached so far (the loops go back on themselves)
    lut = [];
    let far = -1e9;
    for (let l = 0; l <= lineLen; l += 5) { far = Math.max(far, line.getPointAtLength(l).x); lut.push([l, far]); }
    inkLen = -1; // a new line: the nib starts where it belongs, it does not glide over from the old one
  }
  // draws the line up to x and puts the nib at its tip
  function drawTo(x) {
    if (!lut.length) return;
    let lo = 0, hi = lut.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (lut[m][1] >= x) hi = m; else lo = m + 1; }
    // where the line first reaches x, between two samples
    let target = lut[lo][0];
    if (lo > 0 && lut[lo][1] > lut[lo - 1][1]) {
      const [la, xa] = lut[lo - 1], [lb, xb] = lut[lo];
      target = la + (lb - la) * clamp((x - xa) / (xb - xa), 0, 1);
    }
    // a loop doubles back, so its "first reaches x" point jumps from one side of it to the other:
    // ease the drawn length toward the target, and the nib runs round the loop instead of skipping it
    inkLen = inkLen < 0 || reduce ? target : inkLen + (target - inkLen) * 0.09;
    const l = inkLen;
    const p = line.getPointAtLength(l), q = line.getPointAtLength(Math.max(0, l - 16));
    line.style.strokeDashoffset = lineLen - l;
    let a = l > 0 ? Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI : 0;
    while (a - nibAngle > 180) a -= 360;
    while (a - nibAngle < -180) a += 360;
    nibAngle += (a - nibAngle) * (reduce ? 1 : 0.18);
    nib.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - nibLift).toFixed(1)}) rotate(${(nibAngle + 32).toFixed(1)}) scale(1.5)`);
  }
  function measureInk() {
    const t = track.getBoundingClientRect();
    inks.forEach((el) => { el._x = el.getBoundingClientRect().left - t.left; el._f = -1; });
  }

  // ---- the pin: vertical scroll moves the strip left ----
  fit();
  // the strip ends at its end spacer. (Not scrollWidth: the ink line's SVG is sized to the strip, so it would keep
  // the strip as long as it ever was.)
  const stripLength = () => rods[1].offsetLeft + rods[1].offsetWidth;
  const maxX = () => Math.max(0, stripLength() - stage.clientWidth);
  const strip = gsap.to(track, {
    x: () => -maxX(), ease: 'none',
    scrollTrigger: {
      trigger: stage, start: 'top top', end: () => '+=' + maxX(), pin: true, scrub: reduce ? true : 0.8, invalidateOnRefresh: true,
    },
  });
  const st = strip.scrollTrigger;
  const goX = (x, duration = 1.6) => {
    const y = st.start + clamp(x, 0, maxX());
    if (lenis) lenis.scrollTo(y, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo(0, y);
  };
  const centerOf = (el) => el.offsetLeft + el.offsetWidth / 2 - stage.clientWidth / 2;

  ScrollTrigger.addEventListener('refreshInit', fit);
  ScrollTrigger.addEventListener('refresh', () => { drawThread(); measureInk(); });
  drawThread();
  measureInk();
  // the display fonts change every width: measure again once they are in
  document.fonts.ready.then(() => ScrollTrigger.refresh());

  // ---- text that types itself in through random letters ----
  const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%+=';
  function scramble(el, ms = 650) {
    if (reduce) return;
    const text = (el._t ??= el.textContent);
    cancelAnimationFrame(el._raf);
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / ms, 0, 1), n = Math.floor(p * text.length);
      let s = text.slice(0, n);
      for (let i = n; i < text.length; i++) s += /[\s·→/–—-]/.test(text[i]) ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = s;
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  // ---- every frame while the section is on screen ----
  let onScreen = false, label = '', current = -2;
  ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: (s) => { onScreen = s.isActive; } });
  gsap.ticker.add(() => {
    if (!onScreen) return;
    const x = -gsap.getProperty(track, 'x'), w = stage.clientWidth, max = maxX(), p = max ? x / max : 0;
    drawTo(x0 + p * (x1 - x0));
    if (!reduce) {
      // ink just coming in at the right edge is still a little wet; anything in the reading area is sharp
      inks.forEach((el) => {
        const f = clamp((el._x - x - w * 0.8) / (w * 0.2), 0, 1);
        if (Math.abs(f - el._f) < 0.004) return;
        el._f = f;
        el.style.filter = f > 0.005 ? `blur(${(f * 3).toFixed(2)}px)` : '';
        el.style.opacity = (1 - f * 0.5).toFixed(3);
      });
    }
    bands.forEach((b) => { b.style.backgroundPositionX = `${(-x * 0.5).toFixed(1)}px, ${(-x * 0.5).toFixed(1)}px`; });
    prog.style.transform = `scaleX(${p.toFixed(4)})`;

    const mid = x + w / 2;
    let on = -1, passed = 0;
    jobs.forEach((j, i) => {
      if (j.offsetLeft - 60 <= mid && mid <= j.offsetLeft + j.offsetWidth + 60) on = i;
      if (j.offsetLeft - 60 <= mid) passed = i + 1;
    });
    if (on !== current) { current = on; navBtns.forEach((b, i) => b.classList.toggle('on', i === on)); }
    if (passed !== count._n) { count._n = passed; count._t = count.textContent = `${pad(passed)} / ${pad(N)}`; scramble(count, 380); }
    const stop = stops.find(([el]) => el.offsetLeft > mid);
    const l = stop ? stop[1] : 'Projects';
    if (l !== label) { label = l; next.querySelector('b').textContent = l; next._to = stop ? stop[0] : null; }
  });

  // ---- going places ----
  track.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goX(centerOf(jobs[+b.dataset.go]))));
  navBtns.forEach((b) => b.addEventListener('click', () => goX(centerOf(jobs[+b.dataset.go]))));
  next.addEventListener('click', (e) => {
    e.preventDefault();
    if (next._to) goX(centerOf(next._to));
    else scrollToY(document.getElementById('work').getBoundingClientRect().top + scrollY);
  });
  addEventListener('keydown', (e) => {
    if (!st.isActive || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || e.target.closest?.('input,textarea')) return;
    e.preventDefault();
    goX(-gsap.getProperty(track, 'x') + (e.key === 'ArrowRight' ? 1 : -1) * stage.clientWidth * 0.7, 1.1);
  });

  // ---- drag the paper with the mouse, and flick it ----
  if (!reduce && lenis) {
    let drag = null, trail = [];
    stage.classList.add('can-drag');
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button,a')) return;
      drag = { x: e.clientX, s: lenis.scroll };
      trail = [[e.timeStamp, e.clientX]];
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) stage.classList.add('is-drag');
      trail.push([e.timeStamp, e.clientX]);
      if (trail.length > 6) trail.shift();
      lenis.scrollTo(clamp(drag.s - dx * 1.5, st.start, st.end), { immediate: true });
    });
    const release = (e) => {
      if (drag && e.type === 'pointerup' && trail.length > 1) {
        const [ta, xa] = trail[0], [tb, xb] = trail[trail.length - 1];
        const v = (xb - xa) / Math.max(1, tb - ta);
        if (e.timeStamp - tb < 90 && Math.abs(v) > 0.2) {
          lenis.scrollTo(clamp(lenis.scroll - v * 1.5 * 340, st.start, st.end), { duration: 1.3, easing: (t) => 1 - Math.pow(1 - t, 3) });
        }
      }
      drag = null;
      stage.classList.remove('is-drag');
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
  }

  // ---- the kit: point at (or click) a role and its labels light up where they hang; the rest dim ----
  const tags = [...kit.querySelectorAll('.kt')];
  const byBtns = [...kit.querySelectorAll('.hs-kit-by button')];
  {
    let picked = null, shown = null;
    const show = (k) => {
      if (k === shown) return;
      shown = k;
      const hits = k == null ? [] : tags.filter((t) => t.dataset.by.split(' ').includes(String(k)));
      // the labels stay where they are pinned: the role's own lift a little, the rest fade back
      kit.classList.toggle('pick', k != null);
      byBtns.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k ? 'true' : 'false'); });
      tags.forEach((t) => t.classList.toggle('hit', hits.includes(t)));
    };
    let hoverT = 0;
    byBtns.forEach((b, i) => {
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(hoverT); hoverT = setTimeout(() => show(i), 90); });
      b.addEventListener('click', () => { clearTimeout(hoverT); picked = picked === i ? null : i; show(picked); });
    });
    kit.querySelector('.hs-kit-by').addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(hoverT);
      hoverT = setTimeout(() => show(picked), 160);
    });
  }

  // ---- letters hop under the mouse ----
  if (!reduce) {
    const hop = (ch, up) => {
      if (ch._hop?.isActive() || stage.classList.contains('is-drag')) return;
      ch.classList.add('hot');
      setTimeout(() => ch.classList.remove('hot'), 420);
      ch._hop = up
        ? gsap.timeline().to(ch, { y: -ch.offsetHeight * 0.16, duration: 0.16, ease: 'power2.out' }).to(ch, { y: 0, duration: 0.55, ease: 'bounce.out' })
        : gsap.timeline().to(ch, { scaleY: 0.78, scaleX: 1.12, transformOrigin: '50% 100%', duration: 0.12, ease: 'power2.out' })
          .to(ch, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.35)' });
    };
    title.querySelectorAll('.hs-h1 .ch').forEach((ch) => ch.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hop(ch, true); }));
    track.querySelectorAll('.hj-name .ch').forEach((ch) => ch.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hop(ch, false); }));
  }

  // ---- what happens as each part slides in (all scrubbed by the strip's position) ----
  const at = (trigger, start, end, more = {}) => ({ trigger, containerAnimation: strip, start, end, scrub: true, ...more });
  const wipe = (el, trigger, start, end, inset = '0') => gsap.fromTo(el,
    { clipPath: `inset(${inset} 100% ${inset} 0)` }, { clipPath: `inset(${inset} 0% ${inset} 0)`, ease: 'none', scrollTrigger: at(trigger, start, end) });
  const pen = (el, trigger, start, end) => {
    gsap.set(el, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(el, { strokeDashoffset: 0, ease: 'none', scrollTrigger: at(trigger, start, end) });
  };

  jobs.forEach((job, i) => {
    const role = ROLES[i];
    const head = job.querySelector('.hj-head');
    const pic = job.querySelector('.hj-pic');
    const print = job.querySelector('.hj-print');
    const txt = job.querySelector('.hj-txt');
    const scene = job.querySelector('.xs');

    // the print's scene starts empty and plays once when it arrives
    playPrint(scene, role.key, reduce).pause(reduce ? 1 : 0);
    ScrollTrigger.create({ trigger: pic, containerAnimation: strip, start: 'left 72%', once: true, onEnter: () => playPrint(scene, role.key, reduce) });
    if (reduce) return;

    gsap.from(job.querySelectorAll('.hj-name .ch'), { yPercent: 118, rotate: 9, stagger: 0.07, ease: 'power3.out', scrollTrigger: at(head, 'left 100%', 'left 70%') });
    const kick = job.querySelector('.hj-kick');
    wipe(kick, head, 'left 92%', 'left 55%');
    ScrollTrigger.create({ trigger: head, containerAnimation: strip, start: 'left 90%', onEnter: () => scramble(kick, 800) });

    // the print swings in flat onto the paper
    gsap.fromTo(print,
      { rotate: 9, rotateY: -34, scale: 0.84, transformPerspective: 1400, transformOrigin: '0% 60%', filter: 'drop-shadow(0px 64px 44px rgba(42,26,16,0.13))' },
      { rotate: -0.8, rotateY: 0, scale: 1, filter: 'drop-shadow(0px 16px 24px rgba(42,26,16,0.28))', ease: 'power2.out', scrollTrigger: at(pic, 'left 100%', 'left 62%') });

    // tilt and shine under the mouse
    const tilt = job.querySelector('.hj-tilt');
    const shine = job.querySelector('.hj-shine');
    gsap.set(tilt, { transformPerspective: 900 });
    const rx = gsap.quickTo(tilt, 'rotateX', { duration: 0.7, ease: 'power3' });
    const ry = gsap.quickTo(tilt, 'rotateY', { duration: 0.7, ease: 'power3' });
    pic.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || stage.classList.contains('is-drag')) return;
      const b = tilt.getBoundingClientRect();
      const px = clamp((e.clientX - b.left) / b.width, 0, 1), py = clamp((e.clientY - b.top) / b.height, 0, 1);
      ry((px - 0.5) * 16);
      rx((0.5 - py) * 11);
      shine.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      shine.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      pic.classList.add('is-near');
    });
    pic.addEventListener('pointerleave', () => { rx(0); ry(0); pic.classList.remove('is-near'); });

    // parallax: the print and the big year drift against the paper
    gsap.fromTo(pic, { x: 80 }, { x: -80, ease: 'none', scrollTrigger: at(job, 'left right', 'right left') });
    gsap.fromTo(job.querySelector('.hj-year'), { x: 280 }, { x: -280, ease: 'none', scrollTrigger: at(job, 'left right', 'right left') });
    // the stamp is pressed on
    gsap.fromTo(job.querySelector('.hj-stamp'), { scale: 2.6, opacity: 0, rotate: -48 },
      { scale: 1, opacity: 0.92, rotate: -12, ease: 'power4.in', scrollTrigger: at(pic, 'left 72%', 'left 62%') });

    gsap.from([txt.querySelector('.hj-role'), txt.querySelector('.hj-title')], { x: 70, opacity: 0, stagger: 0.18, ease: 'power2.out', scrollTrigger: at(txt, 'left 100%', 'left 78%') });
    wipe(txt.querySelector('.hj-out'), txt, 'left 98%', 'left 72%', '-10%');
    // "−30%", "+40%" count up
    txt.querySelectorAll('.hj-out b').forEach((b) => {
      const m = b.dataset.n.match(/^([−+-]?)(\d+)(%?)$/);
      if (!m) return;
      const t = { v: 0 };
      b.textContent = `${m[1]}0${m[3]}`;
      gsap.to(t, { v: +m[2], ease: 'power1.out', scrollTrigger: at(txt, 'left 96%', 'left 66%'), onUpdate: () => { b.textContent = `${m[1]}${Math.round(t.v)}${m[3]}`; } });
    });
    gsap.from(txt.querySelectorAll('.hj-pts li'), { x: 60, opacity: 0, stagger: 0.22, ease: 'power2.out', scrollTrigger: at(txt, 'left 98%', 'left 64%') });
    gsap.from(txt.querySelectorAll('.hj-tags span'), { scale: 0.5, opacity: 0, rotate: (k) => (k % 2 ? 10 : -10), stagger: 0.1, ease: 'back.out(2.2)', scrollTrigger: at(txt, 'left 90%', 'left 62%') });
    wipe(txt.querySelector('.hj-note'), txt, 'left 86%', 'left 60%', '-30%');
    pen(txt.querySelector('.hj-note path'), txt, 'left 80%', 'left 64%');

    const ink = job.querySelector('.hj-ink');
    gsap.from(ink.children, { scale: 0, transformOrigin: '50% 50%', stagger: 0.04, ease: 'back.out(3)', scrollTrigger: at(ink, 'left 96%', 'left 70%') });
  });

  if (!reduce) {
    // 5s → 3s: struck out, an arrow, circled, and a brush stroke under it all
    gsap.from(stat.querySelectorAll('.hs-stat-n .ch'), { yPercent: 110, opacity: 0, stagger: 0.12, ease: 'power3.out', scrollTrigger: at(stat, 'left 100%', 'left 68%') });
    const sk = stat.querySelector('.hs-stat-k');
    ScrollTrigger.create({ trigger: stat, containerAnimation: strip, start: 'left 92%', onEnter: () => scramble(sk, 800) });
    gsap.from([sk, stat.querySelector('.hs-stat-s')], { x: 60, opacity: 0, stagger: 0.3, ease: 'power2.out', scrollTrigger: at(stat, 'left 98%', 'left 66%') });
    pen(stat.querySelector('.strike path'), stat, 'left 72%', 'left 58%');
    pen(stat.querySelector('.arw path'), stat, 'left 76%', 'left 62%');
    pen(stat.querySelector('.loop path'), stat, 'left 62%', 'left 44%');
    pen([...stat.querySelectorAll('.hs-brush path')], stat, 'left 95%', 'left 42%');

    // the kit: the heading slides in; the board fades in with its labels already pinned (they never fly about)
    const kk = kit.querySelector('.hs-kit-k');
    ScrollTrigger.create({ trigger: kit, containerAnimation: strip, start: 'left 92%', onEnter: () => scramble(kk, 800) });
    gsap.from([kit.querySelector('.hs-kit-h'), kit.querySelector('.hs-kit-by')], { x: 80, opacity: 0, stagger: 0.2, ease: 'power2.out', scrollTrigger: at(kit, 'left 98%', 'left 60%') });
    gsap.from(kit.querySelector('.hs-kit-pile'), { opacity: 0, ease: 'power1.out', scrollTrigger: at(kit, 'left 96%', 'left 72%') });
    // each label is pressed onto its pin in turn: it appears where it hangs, a touch large, and settles (scale is
    // around the pin, the CSS transform-origin); it does not travel
    gsap.from(tags, { scale: 1.08, opacity: 0, stagger: 0.05, ease: 'power2.out', scrollTrigger: at(kit, 'left 92%', 'left 62%') });
    // and the maker's seal is pressed on beside the heading
    gsap.fromTo(kit.querySelector('.hs-seal'), { scale: 2.4, opacity: 0, rotate: -30 },
      { scale: 1, opacity: 0.9, rotate: -7, ease: 'power4.in', scrollTrigger: at(kit, 'left 55%', 'left 45%') });

    // the title: its letters rise in when the section arrives, then fly off as the strip starts to move
    const letters = [...title.querySelectorAll('.hs-h1 .ch')];
    const flyOff = () => {
      const rr = seeded(21);
      const up = letters.map(() => 40 + rr() * 150), turn = letters.map(() => (rr() - 0.5) * 60);
      gsap.timeline({ scrollTrigger: at(title, () => `left ${title.offsetLeft - 2}px`, () => `right ${stage.clientWidth * 0.1}px`) })
        .to(letters, { yPercent: (k) => -up[k], rotate: (k) => turn[k], opacity: 0, stagger: 0.08, ease: 'power1.in', duration: 1 })
        .to(title.querySelectorAll('.hs-kick, .hs-lede, .hs-index, .hs-hint'), { x: -120, stagger: 0.1, ease: 'none', duration: 1 }, 0);
    };
    const lift = { v: 46 };
    nibLift = lift.v;
    gsap.set(letters, { yPercent: 120, rotate: 8, opacity: 0 });
    gsap.set(bands, { opacity: 0 });
    const intro = gsap.timeline({ paused: true, onComplete: () => { nibLift = 0; flyOff(); } })
      .to(bands, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 0)
      .fromTo(nib, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.out' }, 0.3)
      .to(lift, { v: 0, duration: 0.9, ease: 'bounce.out', onUpdate: () => { nibLift = lift.v; } }, 0.3)
      .to(letters, { yPercent: 0, rotate: 0, opacity: 1, stagger: 0.05, duration: 0.9, ease: 'power3.out' }, 0.55)
      .from(title.querySelectorAll('.hs-kick, .hs-lede, .hs-index li, .hs-hint'), { y: 26, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power2.out' }, 0.85)
      .add(() => scramble(title.querySelector('.hs-kick'), 900), 0.85);
    ScrollTrigger.create({ trigger: section, start: 'top 65%', once: true, onEnter: () => intro.play() });
  }
}
