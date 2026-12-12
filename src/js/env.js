// Shared animation setup: GSAP + ScrollTrigger, and the reduced-motion preference.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// phones: the address bar showing and hiding must not re-measure every pinned section (that made them jump)
ScrollTrigger.config({ ignoreMobileResize: true });

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger };
