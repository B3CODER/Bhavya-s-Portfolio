// Experience: vertical career reel + editorial spread.
// Left: a vertical month reel (newest at the top) rolls under a fixed marker as you scroll — a merge of
// 21st.dev "timeline-scrubber" and "timeline-01". The readout shows month, year and company; role bands
// can be hovered and clicked; the marker glows in the active role's colour. Draggable. No snapping.
// Right: an editorial magazine-style spread — rule line, company name, serif headline, text column. Phones / reduced motion: a vertical list.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { lenis, scrollToY } from '../scroll.js';
import { CHAPTERS, BANDS, MONTHS, monthDate, monthAt, sOf, isBreak } from './data.js';

const pad = (n) => String(n).padStart(2, '0');
const byKey = Object.fromEntries(CHAPTERS.map((c) => [c.key, c]));
const N = CHAPTERS.length;
const SP = 34; // px between months on the reel
const chars = (s) => [...s].map((ch) => `<span class="ch">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
const short = (d) => d.toLocaleString('en', { month: 'short' });

function listMarkup() {
  return CHAPTERS.map((c) => `
    <article class="xpl-item" style="--c:${c.c}">
      <span class="xpl-dot"></span>
      <div class="xpl-card">
        <div class="xpl-meta"><span>${c.when}</span><span>${c.where}</span></div>
        <h3>${c.title}</h3>
        <p class="xpl-role">${c.org} · ${c.role}</p>
        <ul>${c.points.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
    </article>`).join('');
}

export function initExperience() {
  const section = document.getElementById('exp');
  const list = document.getElementById('xpList');
  list.insertAdjacentHTML('beforeend', listMarkup());

  if (reduce || !matchMedia('(min-width: 900px)').matches) {
    if (!reduce) {
      gsap.fromTo('#xpList .xpl-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 70%', end: 'bottom 70%', scrub: true } });
      gsap.utils.toArray('#xpList .xpl-card').forEach((el) =>
        gsap.from(el, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
    }
    return;
  }
  section.classList.add('is-stage');

  const stage = document.getElementById('xpStage');
  const rail = stage.querySelector('.xp-rail');
  const spread = document.getElementById('xpSpread');
  const metaEl = document.getElementById('xpMeta');
  const roleLine = document.getElementById('xpRoleLine');
  const titleEl = document.getElementById('xpTitle');
  const textEl = document.getElementById('xpText');
  const win = document.getElementById('xpWin');
  const reel = document.getElementById('xpReel');
  const fillEl = document.getElementById('xpFillV');
  const mon = document.getElementById('xpMon');
  const yr = document.getElementById('xpYr');
  const roleEl = document.getElementById('xpRole');
  const tip = document.getElementById('xpTip');

  // ---- spread content ----
  function fitText() { // shrink the text if it would run past the bottom of the spread (short screens)
    let fs = 1;
    spread.style.setProperty('--fs', fs);
    while (spread.scrollHeight > spread.clientHeight + 2 && fs > 0.64) { fs -= 0.04; spread.style.setProperty('--fs', fs.toFixed(2)); }
  }
  function fill(i) {
    const c = CHAPTERS[i];
    spread.style.setProperty('--a', c.a);
    metaEl.innerHTML = `<span>${c.when}</span><span>${c.where}</span>`;
    roleLine.innerHTML = `<b>${c.org}</b><span>${c.role}</span>`;
    titleEl.innerHTML = c.title.split(' ').map((w) => `<span class="w"><span>${w === c.em ? `<em>${w}</em>` : w}</span></span>`).join(' ');
    textEl.innerHTML = c.points.map((p) => `<p>${p}</p>`).join('') + `<p class="xp-tools">${c.tags.join(' · ')}</p>`;
    fitText();
  }
  function enter(dir, delay = 0.25) {
    gsap.fromTo(titleEl.querySelectorAll('.w > span'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.05, delay: delay + 0.08 });
    gsap.fromTo([...metaEl.children, roleLine, ...textEl.children], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, delay: delay + 0.15 });
  }

  // ---- reel rows (newest month at the top) ----
  const rows = [];
  for (let s = 0; s < MONTHS; s++) {
    const d = monthDate(monthAt(s)), m = d.getMonth();
    const r = document.createElement('div');
    r.className = 'xp-row' + (m === 0 ? ' year' : m % 3 === 0 ? ' major' : '') + (isBreak(s) ? ' break' : '');
    r.style.top = s * SP + 'px';
    r.innerHTML = `<i></i><span>${m === 0 ? d.getFullYear() : short(d)}</span>`;
    reel.appendChild(r);
    rows.push(r);
  }
  // (C) bands with start/end caps, (D) hover tooltip + click to jump
  BANDS.forEach(([a, b, lane, key]) => {
    const c = byKey[key];
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'xp-vband';
    el.dataset.key = key;
    el.style.cssText = `top:${sOf(b) * SP}px;height:${(sOf(a) - sOf(b)) * SP}px;--lane:${lane};--c:${c.c};--a:${c.a}`;
    el.setAttribute('aria-label', `${c.org}, ${c.when}`);
    el.innerHTML = `<span class="lbl">${c.org}</span>`;
    el.addEventListener('pointerenter', () => {
      tip.textContent = `${c.org} · ${c.when}`;
      tip.hidden = false;
      const rr = rail.getBoundingClientRect(), br = el.getBoundingClientRect();
      tip.style.top = Math.max(8, Math.min(rr.height - 30, br.top - rr.top + br.height / 2)) + 'px';
      tip.style.right = rr.right - br.left + 10 + 'px';
    });
    el.addEventListener('pointerleave', () => { tip.hidden = true; });
    reel.appendChild(el);
  });
  const vbands = [...reel.querySelectorAll('.xp-vband')];
  reel.style.height = (MONTHS - 1) * SP + 'px';

  let shownMonth = -1;
  function readout(s, dir) {
    const month = Math.round(monthAt(s));
    if (month === shownMonth) return;
    const d = monthDate(month);
    const roll = (el, text) => {
      if (el.dataset.v === text) return;
      el.dataset.v = text;
      el.innerHTML = chars(text);
      if (shownMonth >= 0) gsap.fromTo(el.children, { yPercent: dir >= 0 ? 100 : -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.03 });
    };
    roll(mon, short(d).toUpperCase());
    roll(yr, String(d.getFullYear()));
    shownMonth = month;
  }
  // (A) active role under the month, (E) marker colour
  function setActive(i, animate) {
    const c = CHAPTERS[i];
    rail.style.setProperty('--acc', c.a);
    vbands.forEach((b) => b.classList.toggle('on', b.dataset.key === c.key));
    if (roleEl.textContent === c.org) return;
    if (!animate) { roleEl.textContent = c.org; return; }
    gsap.to(roleEl, { opacity: 0, y: -8, duration: 0.2, onComplete: () => { roleEl.textContent = c.org; gsap.fromTo(roleEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }); } });
  }

  // ---- chapter changes ----
  let cur = 0, pending = 0, settleT = 0, pos = 0, lastPos = 0, tl = null;
  function render(i, dir) {
    if (tl) tl.kill();
    tl = gsap.timeline()
      .to([titleEl, roleLine, metaEl, textEl], { opacity: 0, y: -16 * dir, duration: 0.32, ease: 'power2.in', stagger: 0.03 })
      .add(() => { fill(i); gsap.set([titleEl, roleLine, metaEl, textEl], { opacity: 1, y: 0 }); enter(dir, 0.05); });
    cur = i;
  }
  fill(0);
  setActive(0, false);
  document.fonts?.ready.then(fitText);
  new ResizeObserver(fitText).observe(spread);
  ScrollTrigger.create({ trigger: section, start: 'top 60%', once: true, onEnter: () => enter(1, 0) });

  const chapterAt = (s) => { const i = CHAPTERS.findIndex((c) => s < c.span[1]); return i < 0 ? N - 1 : i; };

  function setPos(s) {
    lastPos = pos;
    pos = s;
    reel.style.transform = `translateY(${win.clientHeight / 2 - s * SP}px)`;
    fillEl.style.height = s * SP + 'px';
    rows.forEach((r, i) => {
      r.style.setProperty('--k', Math.max(0, 1 - Math.abs(i - s) / 3).toFixed(3));
      r.classList.toggle('past', i <= s);
    });
    readout(s, s - lastPos);
  }
  setPos(0);

  // ---- pinned scroll: an intro phase (giant title shrinks), then the reel; down = back in time ----
  const INTRO = 0, LEN = N * 90 + INTRO, introFrac = INTRO / LEN;
  const anchors = CHAPTERS.map((c) => ((c.span[0] + c.span[1]) / 2) / (MONTHS - 1));
  anchors[0] = 0;
  anchors[N - 1] = 1;
  const st = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: '+=' + LEN + '%', pin: true, scrub: true, // no snap: stops where you stop
    onUpdate(self) {
      setPos(Math.max(0, (self.progress - introFrac) / (1 - introFrac)) * (MONTHS - 1));
      const i = chapterAt(pos);
      if (i === pending) return;
      pending = i;
      setActive(i, true);
      clearTimeout(settleT);
      settleT = setTimeout(() => { if (pending !== cur) render(pending, pending > cur ? 1 : -1); }, 120);
    },
  });
  ScrollTrigger.addEventListener('refresh', () => setPos(pos));
  new ResizeObserver(() => setPos(pos)).observe(win);

  // ---- drag the reel; click a month or a band to jump ----
  const yAt = (f) => st.start + (st.end - st.start) * (introFrac + (1 - introFrac) * f);
  const yFor = (s) => yAt(s / (MONTHS - 1));
  const yForChapter = (i) => yAt(anchors[i]);
  let drag = null;
  win.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, p: pos, moved: false, band: e.target.closest('.xp-vband') }; win.setPointerCapture(e.pointerId); win.classList.add('drag'); });
  win.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (Math.abs(dy) > 3) { drag.moved = true; tip.hidden = true; }
    if (!drag.moved) return;
    const y = yFor(Math.max(0, Math.min(MONTHS - 1, drag.p - dy / SP)));
    if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
  });
  const end = (e) => {
    if (!drag) return;
    if (!drag.moved) {
      if (drag.band) scrollToY(yForChapter(CHAPTERS.findIndex((c) => c.key === drag.band.dataset.key)), { duration: 1.2 });
      else {
        const r = win.getBoundingClientRect();
        scrollToY(yFor(Math.max(0, Math.min(MONTHS - 1, pos + (e.clientY - (r.top + r.height / 2)) / SP))), { duration: 1.1 });
      }
    }
    drag = null;
    win.classList.remove('drag');
  };
  win.addEventListener('pointerup', end);
  win.addEventListener('pointercancel', end);

  // ---- giant intro: FLIP the big title onto the small heading, then reveal the reel and spread ----
  const bigT = document.getElementById('xpIntroTitle'), hintT = document.getElementById('xpIntroHint');
  const smallT = section.querySelector('.xp-small'), body = stage.querySelector('.xp-body');
  const FL = { x: 0, y: 0, s: 1 };
  function measureFlip() {
    const prev = bigT.style.transform;
    bigT.style.transform = 'none';
    const a = bigT.getBoundingClientRect(), b = smallT.getBoundingClientRect();
    FL.x = b.left - a.left;
    FL.y = b.top - a.top;
    FL.s = parseFloat(getComputedStyle(smallT).fontSize) / parseFloat(getComputedStyle(bigT).fontSize);
    bigT.style.transform = prev;
  }
  measureFlip();
  ScrollTrigger.addEventListener('refreshInit', measureFlip);
  gsap.set(body, { opacity: 0, y: 50 });
  // one motion while the section slides up: the title shrinks into the heading, then the reel rises in right behind it;
  // everything is in place the moment the section pins, so there is no empty beat
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top top', scrub: 0.8, invalidateOnRefresh: true } })
    .to(bigT, { x: () => FL.x, y: () => FL.y, scale: () => FL.s, ease: 'sine.inOut', duration: 0.62 }, 0)
    .to(hintT, { opacity: 0, y: 20, duration: 0.25 }, 0)
    .set(smallT, { opacity: 1 }, 0.62)
    .set(bigT, { opacity: 0 }, 0.62)
    .to(body, { opacity: 1, y: 0, duration: 0.4, ease: 'sine.out' }, 0.6);

  // Dev-only visual check: /?xp=16 shows the section alone at reel position 16.
  if (import.meta.env.DEV) {
    const q = new URLSearchParams(location.search).get('xp');
    if (q !== null) {
      document.querySelectorAll('#loader, #top, #stack, #work, footer').forEach((el) => { el.style.display = 'none'; });
      ScrollTrigger.getAll().forEach((t) => t.kill());
      gsap.set(body, { opacity: 1, y: 0 }); gsap.set(smallT, { opacity: 1 }); gsap.set([bigT, hintT], { opacity: 0 });
      const p = +q, i = chapterAt(p);
      cur = i;
      fill(i);
      setActive(i, false);
      setPos(p);
    }
  }
}
