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

  if (reduce) return;
  const section = document.getElementById('stack');


  const stage = document.getElementById('stage');
  const row = document.getElementById('cards');

  // one card per category: its number, name, a short line and the painted tool pills
  row.innerHTML = STACK.map((c, i) => `<article class="card">
      <span class="num" aria-hidden="true">${pad(i + 1)}</span>
      <h3>${c.t}</h3><p class="sub">${c.l}</p>
      <div class="tools">${c.items.map(([n, ic], k) =>
        `<span class="tool"><span style="--rot:${(((k * 37) % 7) - 3) * 0.45}deg"><i data-lucide="${ic}" aria-hidden="true"></i>${n}</span></span>`).join('')}</div>
    </article>`).join('');
  renderIcons();
  const cards = [...row.children];
  const layouts = gsap.matchMedia();
  layouts.add('(min-height: 620px)', () => {
    section.classList.add('is-stage');
    let travel = 0;
    const size = () => {
      travel = Math.max(0, row.offsetWidth - stage.clientWidth);
      section.style.height = stage.offsetHeight + travel + 'px';
    };
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    gsap.to(row, {
      x: () => -travel, ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: 'bottom bottom',
        scrub: true, invalidateOnRefresh: true,
      },
    });

    // Measure the entire row before inserting painted backgrounds.
    let signature = '';
    const paint = () => {
      const sizes = [...row.querySelectorAll('.tool > span')].map(el => [el.offsetWidth, el.offsetHeight]);
      const next = sizes.join();
      if (signature === next) return;
      signature = next;
      let start = 0;
      cards.forEach((card, i) => {
        paintPills(card.querySelector('.tools'), STACK[i], i, sizes.slice(start));
        start += STACK[i].items.length;
      });
    };
    const observer = new ResizeObserver(paint);
    row.querySelectorAll('.tool > span').forEach(el => observer.observe(el));
    return () => {
      observer.disconnect();
      ScrollTrigger.removeEventListener('refreshInit', size);
      section.classList.remove('is-stage');
      section.style.height = '';
    };
  });
  document.fonts.addEventListener('loadingdone', () => ScrollTrigger.refresh(true));
}
