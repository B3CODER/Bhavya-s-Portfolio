// Shared animation setup: GSAP + ScrollTrigger, and the reduced-motion preference.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger };
