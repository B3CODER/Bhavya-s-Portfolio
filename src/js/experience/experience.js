// Experience: a plain list on paper. Each role is in grey ink with two lines about it. Pointing at one turns the
// row dark (in its picture's brown), and the two lines become the points. Touch screens show the points all the time, and
// the row in the middle of the screen is the dark one.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { ROLES } from './data.js';

const brush = '<svg class="xl-brush" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9 C70 5 150 8 230 5 S350 3 399 1 C340 8 280 9 225 11 S90 14 3 13Z"/><path d="M14 16 C90 13 190 15 300 10 C230 17 120 19 15 18Z"/></svg>';
const strong = (s) => s.replace(/\{([^}]+)\}/g, '<b>$1</b>');

export function initExperience() {
  const section = document.getElementById('exp');
  const list = section.querySelector('.xl');
  const body = (r) => `<img src="${import.meta.env.BASE_URL}img/xp-${r.key}.webp" alt="" width="640" height="400" draggable="false">
      <div class="xl-hd"><p class="xl-k">${r.role}<span>${r.when}</span></p><h3 class="xl-n"><span>${r.org}${brush}</span></h3></div>
      <div class="xl-tx"><p class="xl-t">${r.text}</p><ul class="xl-p">${r.points.map((p) => `<li>${strong(p)}</li>`).join('')}</ul></div>`;
  // each role is there twice: the plain one, and the dark one over it, which fades in as a single layer (so it is smooth)
  list.innerHTML = ROLES.map((r) => `<li class="xl-i" tabindex="0"><div class="xl-r">${body(r)}</div><div class="xl-r xl-over" aria-hidden="true"><i class="xl-ink"></i>${body(r)}</div></li>`).join('');
  const rows = [...list.children];

  const layouts = gsap.matchMedia();
  layouts.add({ desktop: '(hover:hover) and (min-width:900px)', all: 'all' }, context => {
    if (!context.conditions.desktop) {
      rows.forEach(row => ScrollTrigger.create({
        trigger: row, start: 'top 55%', end: 'bottom 55%', toggleClass: 'on',
      }));
      return () => rows.forEach(row => row.classList.remove('on'));
    }
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const only = k => rows.forEach((row, i) => row.classList.toggle('on', i === k));
    rows.forEach((row, i) => {
      row.addEventListener('pointerenter', () => only(i), options);
      row.addEventListener('pointerleave', () => only(-1), options);
      row.addEventListener('focus', () => only(i), options);
      row.addEventListener('blur', () => only(-1), options);
    });
    return () => {
      controller.abort();
      only(-1);
    };
  });
  if (reduce) return;
  gsap.from([section.querySelector('.xl-h'), ...rows], { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.14, clearProps: 'transform', scrollTrigger: { trigger: section, start: 'top 60%' } });
}
