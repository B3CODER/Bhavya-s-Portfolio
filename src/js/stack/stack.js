// Tech stack section: the 8 categories are cards in a row on the walnut desk. The stage is CSS sticky inside a tall
// section, and scrolling down slides the row sideways (no stop per card), on phones and computers alike.
// Reduced motion (and a phone on its side): a stacked list.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { renderIcons } from '../icons.js';
import { STACK } from './data.js';
import { paintPills } from './paint.js';

const pad = (n) => String(n).padStart(2, '0');

export function initStack() {
  document.getElementById('slist').innerHTML = STACK.map((c) =>
    `<div class="scat" style="--c:${c.c};${c.f ? `--f:${c.f}` : ''}"><p>${c.l}</p><h3>${c.t}</h3>
      <div class="tl">${c.items.map(([n, i]) => `<span><i data-lucide="${i}"></i>${n}</span>`).join('')}</div></div>`).join('');

  const PHONE = !matchMedia('(min-width: 900px)').matches;
  if (reduce || (PHONE && !matchMedia('(min-height: 500px)').matches)) return;
  const section = document.getElementById('stack');
  section.classList.add('is-stage');

  const stage = document.getElementById('stage');
  const row = document.getElementById('cards');
  const bar = document.getElementById('cardsBar');

  // one card per category: its number, name, a short line and the painted tool pills
  row.innerHTML = STACK.map((c, i) => `<article class="card">
      <span class="num" aria-hidden="true">${pad(i + 1)}</span>
      <h3>${c.t}</h3><p class="sub">${c.l}</p>
      <div class="tools">${c.items.map(([n, ic], k) =>
        `<span class="tool"><span style="--rot:${(((k * 37) % 7) - 3) * 0.45}deg"><i data-lucide="${ic}" aria-hidden="true"></i>${n}</span></span>`).join('')}</div>
    </article>`).join('');
  renderIcons();
  const cards = [...row.children];
  const paint = () => cards.forEach((el, i) => paintPills(el.querySelector('.tools'), STACK[i], i));
  paint();
  // pill widths change once the handwriting font loads: paint them again
  document.fonts?.load('400 18px "Patrick Hand"').then(paint);

  // how far the row travels: until its end (the last card plus the row's right padding) meets the screen's right edge.
  // The section is as tall as one screen plus that distance, so one pixel of scroll moves the row one pixel.
  let travel = 0;
  const size = () => {
    travel = Math.max(0, row.offsetWidth - stage.clientWidth);
    section.style.height = stage.offsetHeight + travel + 'px';
  };
  size();
  ScrollTrigger.addEventListener('refreshInit', size);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: PHONE ? true : 0.4, invalidateOnRefresh: true },
    defaults: { ease: 'none' },
  })
    .to(row, { x: () => -travel, duration: 1 }, 0)
    .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
}
