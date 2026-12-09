// Tech stack section. Desktop: pinned scroll with a giant intro title that shrinks into the
// heading, then one step per category (smooth colour cross-fade, title + pills swap).
// Phones: the same, with the categories as a row of numbers along the bottom. Reduced motion: a stacked list.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { scrollToY, lenis } from '../scroll.js';
import { renderIcons } from '../icons.js';
import { STACK } from './data.js';
import { paintPills } from './paint.js';

const pad = (n) => String(n).padStart(2, '0');
const N = STACK.length;
const INTRO = 90; // scroll budget (% of viewport) for the intro title
const TAIL = 0;
const PHONE = !matchMedia('(min-width: 900px)').matches;
const LEN = N * (PHONE ? 60 : 110) + INTRO + TAIL; // more scroll per category = calmer
const introFrac = INTRO / LEN, tailFrac = TAIL / LEN;
const catAt = (k) => introFrac + ((1 - introFrac - tailFrac) * k) / (N - 1);

export function initStack() {
  document.getElementById('slist').innerHTML = STACK.map((c) =>
    `<div class="scat" style="--c:${c.c};${c.f ? `--f:${c.f}` : ''}"><p>${c.l}</p><h3>${c.t}</h3>
      <div class="tl">${c.items.map(([n, i]) => `<span><i data-lucide="${i}"></i>${n}</span>`).join('')}</div></div>`).join('');

  if (reduce || (PHONE && !matchMedia('(min-height: 500px)').matches)) return;
  document.getElementById('stack').classList.add('is-stage');

  const stage = document.getElementById('stage');
  const rail = document.getElementById('rail');
  const dot = document.getElementById('railDot');
  const ttl = document.getElementById('ttl');
  const sub = document.getElementById('sub');
  const tools = document.getElementById('tools');
  const bignum = document.getElementById('bignum');
  const mainBody = stage.querySelector('.main-body');
  const small = stage.querySelector('.stack-title');
  const big = document.getElementById('introTitle');
  const hint = document.getElementById('introHint');

  const btns = STACK.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span>${pad(i + 1)}</span>${c.t}`;
    b.setAttribute('aria-label', c.t);
    rail.appendChild(b);
    return b;
  });

  let cur = -1, tl = null, pending = 0, settleT = 0;

  const dotTo = (i, duration) =>
    gsap.to(dot, { y: btns[i].offsetTop + btns[i].offsetHeight / 2, duration, ease: 'expo.out', overwrite: true });
  const setMarker = (i) => {
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
  };

  // Long titles shrink so they never run under the big number on the right.
  function fitTitle() {
    ttl.style.fontSize = '';
    const cs = getComputedStyle(mainBody);
    const avail = mainBody.clientWidth - parseFloat(cs.paddingRight) - parseFloat(cs.paddingLeft);
    if (ttl.scrollWidth > avail) ttl.style.fontSize = (parseFloat(getComputedStyle(ttl).fontSize) * avail / ttl.scrollWidth) * 0.98 + 'px';
  }
  const pillsHtml = (c) => c.items.map(([n, ic], k) =>
    `<span class="tool"><span style="--rot:${(((k * 37) % 7) - 3) * 0.45}deg"><i data-lucide="${ic}" aria-hidden="true"></i>${n}</span></span>`).join('');

  function render(i, dir) {
    const c = STACK[i];
    const first = cur < 0; // first render happens before the intro: leave the big number hidden
    gsap.to(stage, { backgroundColor: c.c, duration: PHONE ? 0.6 : 1.9, ease: 'power1.inOut', overwrite: true });
    stage.style.setProperty('--fg', c.f || '#f3e9da');
    setMarker(i);
    dotTo(i, 0.6);
    if (tl) tl.kill();
    tl = gsap.timeline();
    // phones: a quicker change, the new category comes in while the old one is still leaving (no empty screen)
    const T = PHONE ? 0.6 : 1, out = PHONE ? 0.28 : 0.45;
    const oldPills = tools.querySelectorAll('.tool');
    if (oldPills.length) tl.to(oldPills, { x: PHONE ? -24 : -40, opacity: 0, duration: out * 0.93, ease: 'sine.in', stagger: PHONE ? 0.008 : 0.015 }, 0);
    tl.to(ttl, { yPercent: dir > 0 ? -35 : 35, opacity: 0, duration: out, ease: 'sine.in' }, 0)
      .to(sub, { opacity: 0, duration: out * 0.8, ease: 'sine.in' }, 0)
      .to(bignum, { yPercent: dir > 0 ? -20 : 20, opacity: 0, duration: out, ease: 'sine.in' }, 0)
      .add(() => {
        ttl.textContent = c.t;
        fitTitle();
        sub.textContent = c.l;
        bignum.textContent = pad(i + 1);
        tools.innerHTML = pillsHtml(c);
        renderIcons();
        paintPills(tools, c, i);
        gsap.set(tools.querySelectorAll('.tool'), { x: PHONE ? 40 : 90, opacity: 0 }); // hidden at once: they flashed before coming in
      })
      .fromTo(ttl, { yPercent: dir > 0 ? 35 : -35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: T, ease: 'power3.out' })
      .fromTo(bignum, { yPercent: dir > 0 ? 20 : -20 }, { yPercent: 0, opacity: first ? 0 : 0.1, duration: T, ease: 'power3.out' }, '<')
      .add(() => gsap.to(tools.querySelectorAll('.tool'), { x: 0, opacity: 1, duration: T, ease: 'power3.out', stagger: PHONE ? 0.03 : 0.06 }), PHONE ? '<' : '<.1')
      .fromTo(sub, { opacity: 0, y: 10 }, { opacity: 0.7, y: 0, duration: 0.8 * T, ease: 'power2.out' }, PHONE ? '<.08' : '<.15');
    cur = i;
  }

  // Pin + category stepping. While scrolling only the rail moves; the full
  // colour/content change runs once the scroll settles, so long jumps (01 -> 08) stay smooth.
  // Settling never moves more than one step from where the last scroll settled, so a fast flick
  // lands on the next category instead of skipping several.
  const snapPts = [0, ...STACK.map((_, k) => catAt(k))];
  let settled = 0;
  const nearestIdx = (v) => snapPts.reduce((bi, p, k) => (Math.abs(p - v) < Math.abs(snapPts[bi] - v) ? k : bi), 0);
  // Phones: the stage is CSS sticky inside a tall section, so the phone's own scrolling holds it in place
  // (a JS pin is applied a frame late on touch scrolling, which made the start jerk).
  const box = PHONE ? document.getElementById('stack') : stage;
  if (PHONE) { box.classList.add('is-sticky'); box.style.setProperty('--len', LEN); }
  const st = ScrollTrigger.create({
    trigger: box, start: 'top top', end: PHONE ? 'bottom bottom' : '+=' + LEN + '%', pin: !PHONE, scrub: true, anticipatePin: PHONE ? 0 : 1,
    // phones: no snapping (it fought the finger); the category still changes once the scroll rests
    snap: PHONE ? false : {
      snapTo: (v) => { if (v > catAt(N - 1) + 0.004) return v; /* exit tail: never pull back */ let k = nearestIdx(v); if (!PHONE && Math.abs(k - settled) > 1) k = settled + Math.sign(k - settled); return snapPts[k]; },
      duration: { min: 0.45, max: 1 }, delay: 0.12, ease: 'sine.inOut',
      onComplete: (self) => { settled = nearestIdx(self.progress); },
    },
    // damp fast wheel scrolling while this section is pinned
    onToggle: (self) => {
      if (lenis) gsap.to(lenis.options, { wheelMultiplier: self.isActive ? 0.55 : 1, duration: 0.8, ease: 'sine.inOut', overwrite: true });
      if (self.isActive) settled = nearestIdx(self.progress); // entering from above or below
    },
    onUpdate(self) {
      const pc = Math.min(1, Math.max(0, (self.progress - introFrac) / (1 - introFrac - tailFrac)));
      const i = Math.min(N - 1, Math.round(pc * (N - 1)));
      if (i === pending) return;
      pending = i;
      setMarker(i);
      dotTo(i, 0.45);
      clearTimeout(settleT);
      settleT = setTimeout(() => { if (pending !== cur) render(pending, pending > cur ? 1 : -1); }, PHONE ? 90 : 160);
    },
  });
  btns.forEach((b, i) => b.addEventListener('click', () => { settled = i + 1; scrollToY(st.start + (st.end - st.start) * catAt(i)); }));
  render(0, 1);

  const relayout = () => {
    if (cur >= 0) gsap.set(dot, { y: btns[cur].offsetTop + btns[cur].offsetHeight / 2 });
    fitTitle();
  };
  ScrollTrigger.addEventListener('refresh', relayout);
  document.fonts?.ready.then(relayout);
  // Pill widths change once the handwriting font loads: repaint them.
  document.fonts?.load('400 18px "Patrick Hand"').then(() => { if (cur >= 0) paintPills(tools, STACK[cur], cur); });

  // Giant intro: FLIP the big title onto the small heading, then reveal the rest.
  const FL = { x: 0, y: 0, s: 1 };
  function measureFlip() {
    const prev = big.style.transform;
    big.style.transform = 'none';
    const a = big.getBoundingClientRect(), b = small.getBoundingClientRect();
    FL.x = b.left - a.left;
    FL.y = b.top - a.top;
    FL.s = parseFloat(getComputedStyle(small).fontSize) / parseFloat(getComputedStyle(big).fontSize);
    big.style.transform = prev;
  }
  measureFlip();
  ScrollTrigger.addEventListener('refreshInit', measureFlip);
  // hidden start state is set outside the timeline, so a ScrollTrigger refresh can't reset it to visible
  gsap.set([rail, mainBody], { opacity: 0, y: 60 });
  gsap.set(bignum, { opacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: box, start: 'top top', end: () => '+=' + (innerHeight * INTRO) / 100, scrub: 0.5, invalidateOnRefresh: true } })
    .to(big, { x: () => FL.x, y: () => FL.y, scale: () => FL.s, ease: 'power2.inOut', duration: 1 }, 0)
    .to(hint, { opacity: 0, y: 20, duration: 0.3 }, 0)
    .to([rail, mainBody], { opacity: 1, y: 0, stagger: 0.06, duration: 0.45, ease: 'power2.out' }, 0.5)
    .to(bignum, { opacity: 0.1, duration: 0.4 }, 0.6)
    .set(small, { opacity: 1 }, 1)
    .set(big, { opacity: 0 }, 1);

  // Dev-only visual check: /?st=4 shows the tech stack alone on category 4 (1-based).
  if (import.meta.env.DEV) {
    const q = new URLSearchParams(location.search).get('st');
    if (q !== null) {
      document.querySelectorAll('#loader, #top, #exp, #work, footer').forEach((el) => { el.style.display = 'none'; });
      ScrollTrigger.getAll().forEach((t) => t.kill());
      gsap.set([rail, mainBody, small], { opacity: 1, y: 0 });
      gsap.set(big, { opacity: 0 });
      gsap.set(hint, { opacity: 0 });
      render(Math.max(0, Math.min(N - 1, +q - 1)), 1);
      gsap.globalTimeline.time(gsap.globalTimeline.time() + 5);
    }
  }
}
