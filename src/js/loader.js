// Loader: the logo tiles assemble while a counter runs to 100, then the screen slides away.
import { gsap, ScrollTrigger, reduce } from './env.js';
import { logo } from './logo.js';

const STATUS = ['indexing projects…', 'loading 27 tools…', 'warming the cache…', 'ready.'];

export function initLoader(onDone) {
  const loader = document.getElementById('loader');
  const cnt = document.getElementById('ldCount');
  const statusEl = document.getElementById('ldStatus');
  document.getElementById('loaderMark').innerHTML = logo('', '#17181d', 'ldSvg', true);
  document.getElementById('navMark').innerHTML = logo('#fff', '#000');

  let done = false;
  const end = () => {
    if (done) return;
    done = true;
    if (reduce) {
      loader.hidden = true;
      onDone();
      return;
    }
    gsap.to(loader, {
      yPercent: -100, duration: 0.55, ease: 'expo.inOut',
      onComplete: () => { loader.hidden = true; ScrollTrigger.refresh(); },
    });
    onDone();
  };
  loader.addEventListener('click', end);

  if (reduce) {
    cnt.textContent = '100';
    end();
    return;
  }
  const svg = document.getElementById('ldSvg');
  const tiles = svg.querySelectorAll('.t');
  tiles.forEach((t) => { t.style.transformBox = 'fill-box'; });
  gsap.timeline({ onComplete: end }).timeScale(2)
    .from(tiles, { scale: 0, rotate: -90, transformOrigin: '50% 50%', duration: 0.7, stagger: 0.12, ease: 'back.out(1.6)' })
    .from(svg.querySelector('.s-path'), { strokeDasharray: 200, strokeDashoffset: 200, duration: 0.6, ease: 'power2.out' }, '-=.3')
    .from(svg.querySelector('.g-path'), { strokeDasharray: 200, strokeDashoffset: 200, duration: 0.6, ease: 'power2.out' }, '<')
    .to(svg.querySelectorAll('.wv'), { scaleY: 0.35, transformOrigin: '50% 50%', duration: 0.28, stagger: { each: 0.07, repeat: 3, yoyo: true }, ease: 'sine.inOut' }, '<')
    .to({ v: 0 }, {
      v: 100, duration: 2.1, ease: 'power2.inOut',
      onUpdate() {
        const v = Math.round(this.targets()[0].v);
        cnt.textContent = String(v).padStart(3, '0');
        statusEl.textContent = STATUS[Math.min(3, Math.floor(v / 26))];
      },
    }, 0)
    .to({}, { duration: 0.08 });
}
