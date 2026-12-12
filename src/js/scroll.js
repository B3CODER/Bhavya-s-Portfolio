// Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync.
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduce } from './env.js';

export let lenis = null;

export function initScroll() {
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    // sideways trackpad swipes scroll too, so they unroll the Experience handscroll
    lenis = new Lenis({ lerp: 0.09, gestureOrientation: 'both' });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href="#top"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToY(0);
    }),
  );
  initSectionLinks();
}

// Top-right section links: jump straight to a section and underline the one being read.
function initSectionLinks() {
  const links = [...document.querySelectorAll('.nav-links a[data-go]')];
  const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
  const topOf = (el) => (el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY);
  links.forEach((a, i) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const y = topOf(targets[i]);
      // long jumps fly faster so the reader is not dragged through every section
      const far = Math.abs(y - scrollY) > innerHeight * 6;
      scrollToY(y, { duration: far ? 1.6 : 1.1 });
      history.replaceState(null, '', a.getAttribute('href'));
    }),
  );
  const bar = document.querySelector('.nav-links');
  const hero = document.getElementById('top');
  let selected = -1;
  const mark = () => {
    // on the first page the shelf books already link the sections, so the corner links wait until the hero is left behind
    const heroHeight = hero.offsetHeight;
    const positions = targets.map(target => target ? topOf(target) : Infinity);
    bar.classList.toggle('away', scrollY < heroHeight * 0.6);
    // what is right under the header decides its colour on phones
    const head = bar.closest('.nav');
    const under = links.map((a) => a.hash).filter((h, i) => positions[i] <= scrollY + 30).pop();
    head.classList.toggle('bar', scrollY > heroHeight - 60);
    head.classList.toggle('light', under === '#exp' || under === '#work' || under === '#contact');
    const probe = scrollY + innerHeight * 0.4;
    let cur = 0;
    positions.forEach((top, i) => { if (top <= probe) cur = i; });
    if (selected === cur) return;
    selected = cur;
    links.forEach((a, i) => { a.classList.toggle('on', i === cur); a.toggleAttribute('aria-current', i === cur); });
  };
  ScrollTrigger.addEventListener('refresh', mark);
  window.addEventListener('scroll', mark, { passive: true });
  mark();
}

export function scrollToY(y, opts = {}) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2, ...opts });
  else window.scrollTo({ top: y, behavior: reduce || opts.immediate ? 'auto' : 'smooth' });
}
