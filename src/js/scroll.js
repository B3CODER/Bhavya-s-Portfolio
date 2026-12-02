// Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync.
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduce } from './env.js';

export let lenis = null;

export function initScroll() {
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09 });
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
}

export function scrollToY(y, opts = {}) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2, ...opts });
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}
