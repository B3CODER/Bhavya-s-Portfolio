// Last section: a "let's connect" card. Hovering (or focusing) a row ticks its hand-drawn checkbox and the
// big hand-drawn frame on the right draws a matching doodle. Doodles around the card draw in on scroll.
import { gsap, ScrollTrigger, reduce } from './env.js';

// where "let's chat!" writes to (kept in two halves so that spam robots reading the page do not find it)
const EMAIL = ['bhavya312003', 'gmail.com'].join('@');
const SUBJECT = 'Hi Bhavya, I saw your portfolio';

const P = 'fill="none" stroke="#d0731b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"';
const PICS = {
  idle: `<path d="M60 120c10 14 70 14 80 0" ${P}/><circle cx="72" cy="78" r="4" ${P}/><circle cx="128" cy="78" r="4" ${P}/><path d="M40 40c20-16 100-16 120 0" ${P}/>`,
  // LinkedIn: the rounded "in" tile
  linkedin: `<rect x="40" y="30" width="120" height="120" rx="22" ${P}/><path d="M70 82v44" ${P}/><circle cx="70" cy="62" r="5" ${P}/><path d="M96 126V82M96 102c2-14 10-21 20-21s18 7 18 21v24" ${P}/>`,
  // GitHub: a git history — main line of commits with a branch that splits off and merges back
  github: `<path d="M56 26v128" ${P}/><circle cx="56" cy="40" r="9" ${P}/><circle cx="56" cy="140" r="9" ${P}/><path d="M56 62c0 20 30 18 60 22" ${P}/><circle cx="126" cy="86" r="9" ${P}/><path d="M126 96c0 22-30 22-62 30" ${P}/><path d="M150 52h20M150 64h12M150 112h20M150 124h14" ${P}/>`,
  // Resume: a page with a photo, a name line and text lines
  resume: `<path d="M52 20h74l24 24v116H52z" ${P}/><path d="M126 20v24h24" ${P}/><circle cx="80" cy="64" r="13" ${P}/><path d="M102 58h32M102 70h22" ${P}/><path d="M70 100h64M70 116h64M70 132h44" ${P}/>`,
};

export function initFooter() {
  const ct = document.getElementById('contact');
  if (!ct) return;
  const pic = document.getElementById('ctPic');
  const rows = [...ct.querySelectorAll('.ct-rows a')];
  let cur = '';
  const draw = (k) => {
    if (k === cur) return;
    cur = k;
    pic.innerHTML = PICS[k];
    if (reduce) return;
    gsap.fromTo(pic.querySelectorAll('path,circle'), { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08 });
  };
  draw('idle');

  rows.forEach((a) => {
    const on = () => { rows.forEach((r) => r.classList.toggle('on', r === a)); draw(a.dataset.k); };
    a.addEventListener('pointerenter', on);
    a.addEventListener('focus', on);
  });
  ct.querySelector('.ct-card').addEventListener('pointerleave', () => { rows.forEach((r) => r.classList.remove('on')); draw('idle'); });

  // let's chat! Phones open the mail app. Computers (often without one) unfold the address: copy it, or write in Gmail.
  const chat = document.getElementById('ctChat'), mail = document.getElementById('ctMail');
  chat.href = `mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}`;
  if (matchMedia('(hover:hover)').matches) {
    chat.setAttribute('role', 'button');
    chat.setAttribute('aria-expanded', 'false');
    mail.innerHTML = `<b>${EMAIL}</b><p><button type="button">Copy</button><a href="https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(SUBJECT)}" target="_blank" rel="noopener">Write in Gmail</a></p>`;
    chat.addEventListener('click', (e) => {
      e.preventDefault();
      mail.hidden = !mail.hidden;
      chat.setAttribute('aria-expanded', String(!mail.hidden));
      if (!mail.hidden && !reduce) gsap.from(mail, { y: -10, opacity: 0, duration: 0.4, ease: 'power2.out' });
      ScrollTrigger.refresh();
    });
    const copy = mail.querySelector('button');
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(EMAIL); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren(mail.querySelector('b')); copy.textContent = 'Press Ctrl+C'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
    });
  }

  if (reduce) return;
  // doodles and the frame draw themselves in as the section arrives
  const strokes = ct.querySelectorAll('.ct-dd path, .ct-dd circle, .ct-border path');
  strokes.forEach((e) => e.setAttribute('pathLength', '1'));
  gsap.fromTo(strokes, { strokeDasharray: 1, strokeDashoffset: 1 }, {
    strokeDashoffset: 0, duration: 1.4, ease: 'power2.out', stagger: 0.02,
    scrollTrigger: { trigger: ct, start: 'top 70%', onEnter: () => ct.classList.add('drawn') },
  });
  gsap.from(ct.querySelector('.ct-card'), { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: ct, start: 'top 70%' } });
  ScrollTrigger.refresh();
}
