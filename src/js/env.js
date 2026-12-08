// Shared animation setup: GSAP + ScrollTrigger, and the reduced-motion preference.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger };

// Tech Stack and Projects are built for a phone or for a computer when the page loads: rebuild if the window changes sides.
matchMedia('(min-width: 900px)').addEventListener('change', () => location.reload());
