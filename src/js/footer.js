// Last section: a "let's connect" card with a picture on the sheet, drawn like an old engraving from a modern photo.
// It comes in as old ink, brushed on, and then turns colourful as watercolour spreads over it: first the desk (laptop,
// phone with a chat, coffee) when the card comes on screen, then each link's own picture when its row is hovered or
// focused (LinkedIn: a handshake; GitHub: a laptop with code; Resume: a typewriter). On touch screens, with no
// hover, the pictures take turns while the card is on screen. Doodles around the card draw in on scroll.
import { gsap, ScrollTrigger, reduce } from './env.js';

// where the messages go (kept in two halves so that spam robots reading the page do not find it)
const EMAIL = ['bhavya312003', 'gmail.com'].join('@');
// The site has no server of its own: FormSubmit (formsubmit.co, free, no account) turns a sent form into an email. The very
// first message only brings an "Activate" email; after that link is clicked, messages arrive.
const SEND_TO = `https://formsubmit.co/ajax/${EMAIL}`;

const IMG = '/img/contact/';
const FILE = { idle: 'idle', linkedin: 'in', github: 'gh', resume: 'typewriter' }; // _a = ink, _b = hand-coloured
const CW = 1040, CH = 780;
const clamp = (v) => Math.min(1, Math.max(0, v));

export function initFooter() {
  const ct = document.getElementById('contact');
  if (!ct) return;
  const rows = [...ct.querySelectorAll('.ct-rows a')];
  const frame = document.getElementById('ctFrame');
  const cv = frame.querySelector('.ct-cv'), x = cv.getContext('2d');

  // Decode the stationery before the visitor opens the form.
  const letter = new Image();
  letter.fetchPriority = 'low';
  letter.src = IMG + 'letter.jpg';
  letter.decode().catch(() => {});
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    document.fonts.load('36px Allura').catch(() => {});
    observer.disconnect();
  }, { rootMargin: '150% 0px' }).observe(ct);

  // the pictures load as the reader gets near the end of the page
  const img = (f) => { const im = new Image(); im.src = IMG + f; im.ready = im.decode().catch(() => {}); return im; };
  let pics = null;
  const load = () => pics || (pics = { blank: img('blank.webp'), ...Object.fromEntries(Object.entries(FILE).map(([key, stem]) => {
    const ext = key === 'resume' ? 'jpg' : 'webp';
    return [key, { a: img(`${stem}_a.${ext}`), b: img(`${stem}_b.${ext}`) }];
  })) });
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '100% 0px' }).observe(ct);

  // the ink goes on with a dry brush, row by row
  const brush = document.createElement('canvas'); brush.width = 160; brush.height = 200;
  {
    const c = brush.getContext('2d'); let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 200; i += 2) { const e = Math.sin((i / 200) * Math.PI); if (e < 0.25 && rnd() < 0.5) continue; const a = rnd() * 36, b = 124 + rnd() * 36; c.globalAlpha = 0.6 + rnd() * 0.4; c.fillRect(a, i, b - a, 2.6); }
  }
  const PATH = []; for (let i = 0; i < 6; i++) { const y = 66 + i * 130; PATH.push(i % 2 ? [1100, y - 26] : [-60, y - 26], i % 2 ? [-60, y + 32] : [1100, y + 32]); }
  const SEG = PATH.map((p, i) => (i ? Math.hypot(p[0] - PATH[i - 1][0], p[1] - PATH[i - 1][1]) : 0)), TOT = SEG.reduce((a, b) => a + b);
  const tmp = document.createElement('canvas'); tmp.width = CW; tmp.height = CH; const t = tmp.getContext('2d');
  const inked = (im, p) => {
    t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, CW, CH);
    const L = p * TOT; let s = 0;
    for (let i = 1; i < PATH.length; i++) {
      const A = PATH[i - 1], B = PATH[i], n = Math.min(SEG[i], L - s); if (n <= 0) break;
      t.save(); t.translate(A[0], A[1]); t.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
      for (let d = 0; d < n; d += 28) t.drawImage(brush, d - 80, -100);
      t.drawImage(brush, n - 80, -100); t.restore(); s += SEG[i];
    }
    t.globalCompositeOperation = 'source-in'; t.drawImage(im, 0, 0, CW, CH); x.drawImage(tmp, 0, 0);
  };
  // then the colour spreads from the middle like wet paint, unevenly (a blurred noise field sets where it reaches first)
  const FW = 130, FH = 98, field = new Float32Array(FW * FH);
  {
    const n = document.createElement('canvas'); n.width = 14; n.height = 11; const nc = n.getContext('2d'), d = nc.createImageData(14, 11);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = Math.random() * 255; d.data[i + 3] = 255; }
    nc.putImageData(d, 0, 0);
    const big = document.createElement('canvas'); big.width = FW; big.height = FH; const bc = big.getContext('2d'); bc.imageSmoothingQuality = 'high'; bc.drawImage(n, 0, 0, FW, FH);
    const v = bc.getImageData(0, 0, FW, FH).data;
    for (let y = 0; y < FH; y++) for (let k = 0; k < FW; k++) field[y * FW + k] = 0.62 * Math.hypot((k - FW / 2) / (FW / 2), (y - FH / 2) / (FH / 2)) / 1.414 + 0.38 * (v[(y * FW + k) * 4] / 255);
  }
  const mask = document.createElement('canvas'); mask.width = FW; mask.height = FH; const mc = mask.getContext('2d'), md = mc.createImageData(FW, FH);
  const coloured = (im, q) => {
    for (let i = 0; i < field.length; i++) md.data[i * 4 + 3] = clamp((q * 1.25 - field[i]) * 7) * 255;
    mc.putImageData(md, 0, 0);
    t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, CW, CH); t.drawImage(im, 0, 0, CW, CH);
    t.globalCompositeOperation = 'destination-in'; t.drawImage(mask, 0, 0, CW, CH); x.drawImage(tmp, 0, 0);
  };

  // Keep the printed desk visible while the animation assets decode.
  let cur = '', raf = 0, intro = false;

  const show = (k) => {
    if (k === cur || frame.classList.contains('open')) return;
    cur = k; cancelAnimationFrame(raf);
    if (k === 'idle' && intro) { cv.classList.remove('on'); return; } // back to the finished desk underneath
    intro = true;
    const p = load()[k], blank = pics.blank;
    Promise.all([p.a.ready, p.b.ready, blank.ready]).then(() => {
      if (cur !== k || frame.classList.contains('open')) return;
      cv.classList.add('on');
      if (reduce) { x.drawImage(p.b, 0, 0, CW, CH); return; }
      const t0 = performance.now();
      let lastPaint = -Infinity;
      const step = (now) => {
        if (frame.classList.contains('open')) return;
        if (now - lastPaint < 30) {
          raf = requestAnimationFrame(step);
          return;
        }
        lastPaint = now;
        const s = Math.max(0, (now - t0) / 1600);
        x.drawImage(blank, 0, 0, CW, CH);
        const a = clamp(s / 0.48); if (a >= 1) x.drawImage(p.a, 0, 0, CW, CH); else inked(p.a, 1 - (1 - a) ** 2);
        const b = clamp((s - 0.5) / 0.5); if (b > 0) coloured(p.b, b);
        if (s < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
  };

  const pick = (k) => { rows.forEach((r) => r.classList.toggle('on', r.dataset.k === k)); show(k); };
  rows.forEach((a) => {
    a.addEventListener('pointerenter', () => pick(a.dataset.k));
    a.addEventListener('focus', () => pick(a.dataset.k));
  });
  const card = ct.querySelector('.ct-card');
  card.addEventListener('pointerleave', () => pick('idle'));
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); if (!cur) show('idle'); } }, { threshold: 0.45 }).observe(frame);
  // touch screens: the pictures take turns while the card is on screen
  if (matchMedia('(hover: none)').matches) {
    const order = ['linkedin', 'github', 'resume', 'idle']; let n = -1, timer = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => { if (!frame.classList.contains('open')) pick(order[(n = (n + 1) % order.length)]); }, 3800);
    }, { threshold: 0.5 }).observe(frame);
  }

  // let's chat! The hand-drawn frame becomes a small form: their email, their message, send.
  const chat = document.getElementById('ctChat'), form = document.getElementById('ctForm');
  const note = form.querySelector('.ct-note'), send = form.querySelector('button[type=submit]');
  chat.setAttribute('role', 'button');
  chat.setAttribute('aria-controls', form.id);
  chat.addEventListener('keydown', e => {
    if (e.key === ' ') { e.preventDefault(); chat.click(); }
  });
  chat.setAttribute('aria-expanded', 'false');
  let settleTimer;
  const touch = matchMedia('(pointer: coarse)');
  chat.addEventListener('click', (e) => {
    e.preventDefault();
    const open = !frame.classList.contains('open');
    clearTimeout(settleTimer);

    if (open) {
      cancelAnimationFrame(raf);
      form.classList.remove('sent');
      note.textContent = '';
      note.classList.remove('bad');
    } else {
      chat.focus({ preventScroll: true });
      cv.classList.remove('on');
      cur = 'idle';
    }

    form.inert = !open;
    chat.setAttribute('aria-expanded', String(open));
    frame.classList.toggle('open', open);
    card.classList.toggle('wide', open);

    const settle = () => {
      ScrollTrigger.refresh(true);
      if (!open) return;
      updateScroll();
      const bounds = frame.getBoundingClientRect();
      if (bounds.bottom > innerHeight || bounds.top < 0) {
        frame.scrollIntoView({
          block: bounds.height > innerHeight - 72 ? 'start' : 'nearest',
          behavior: reduce ? 'auto' : 'smooth',
        });
      }
      // Touch visitors can tap the field when they are ready for the keyboard.
      if (!touch.matches && (document.activeElement === chat || document.activeElement === document.body)) {
        form.elements.email.focus({ preventScroll: true });
      }
    };
    // Delay the scroll adjustment until the card has finished resizing.
    if (reduce) settle();
    else settleTimer = setTimeout(settle, 340);
  });
  const msg = form.elements.message;
  const caption = send.querySelector('span');
  const updateScroll = () => msg.toggleAttribute('data-lenis-prevent', msg.scrollHeight > msg.clientHeight);
  new ResizeObserver(updateScroll).observe(msg);
  msg.addEventListener('input', updateScroll);
  form.addEventListener('keydown', e => {
    if (e.key === 'Escape') form.querySelector('.ct-x').click();
  });
  // the little cross in the corner closes it again
  form.querySelector('.ct-x').addEventListener('click', () => {
    if (!form.inert) chat.click();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const { email, message, _honey } = Object.fromEntries(new FormData(form));
    if (!message.trim()) { form.elements.message.value = ''; form.reportValidity(); return; }
    if (_honey) return; // only robots fill this in
    send.disabled = msg.readOnly = form.elements.email.readOnly = true;
    caption.textContent = 'Sending...'; note.textContent = ''; note.classList.remove('bad');
    try {
      const r = await fetch(SEND_TO, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, message, _subject: 'New message from your portfolio', _template: 'box' }),
        signal: AbortSignal.timeout?.(20000),
      });
      const d = await r.json();
      if (!r.ok || String(d.success) !== 'true') throw new Error(d.message || r.status);
      form.reset();
      updateScroll();
      form.classList.add('sent');
      if (!form.inert) form.querySelector('.ct-x').focus({ preventScroll: true });
      note.textContent = 'Sent! I will reply soon.';
    } catch (err) {
      console.warn('Message not sent:', err);
      note.classList.add('bad');
      note.innerHTML = `Not sent. Please email <a href="mailto:${EMAIL}">${EMAIL}</a>`;
    }
    send.disabled = msg.readOnly = form.elements.email.readOnly = false;
    caption.textContent = 'Send';
  });

  if (reduce) return;
  // doodles draw themselves in as the section arrives
  const strokes = ct.querySelectorAll('.ct-dd path, .ct-dd circle');
  strokes.forEach((e) => e.setAttribute('pathLength', '1'));
  gsap.fromTo(strokes, { strokeDasharray: 1, strokeDashoffset: 1 }, {
    strokeDashoffset: 0, duration: 1.4, ease: 'power2.out', stagger: 0.02,
    scrollTrigger: { trigger: ct, start: 'top 70%', onEnter: () => ct.classList.add('drawn') },
  });
  gsap.from(ct.querySelector('.ct-card'), { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: ct, start: 'top 70%' } });
  // the seal is pressed on
  const seal = ct.querySelector('.ct-seal');
  gsap.fromTo(seal, { scale: 2.2, opacity: 0, rotate: -28 },
    { scale: 1, opacity: 1, rotate: -7, duration: 0.45, ease: 'power4.in', scrollTrigger: { trigger: ct.querySelector('.ct-card'), start: 'bottom 92%' } });
  ScrollTrigger.refresh();
}
