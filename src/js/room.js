// Hero: a real-looking photo of a desk at night (public/img/room.webp, 1920Ã—1080) made live.
// Everything sits on one "stage" in the photo's own pixel coordinates, scaled to cover the hero, so the
// overlays stay glued to the picture at any screen size:
//   â€¢ the TV screen â€” a canvas mapped onto the tube with a perspective transform (the intro only)
//   â€¢ the dial, knobs and screen â€” real buttons; touching them gives a burst of TV static
//   â€¢ steam from the mug, a breathing lamp glow, dust drifting in the lamp light
import { gsap, reduce } from './env.js';
import { lenis } from './scroll.js';
import { ScrollTrigger } from './env.js';
import { PROJECTS } from './work/projects.js';
import { openProject } from './work/work.js';

const IW = 1920, IH = 1080;
const SCREEN = [[533, 384], [935, 383], [931, 719], [536, 721]]; // TL, TR, BR, BL of the tube in the photo
const SW = 1140, SH = 1000; // screen canvas size
const PAL = ['#7ebec0', '#ecb83e', '#f2ae9c', '#d83a2e'];
const INK = '#17181d';
const pad = (n) => String(n).padStart(2, '0');

// ---- perspective: matrix3d that maps the SWÃ—SH canvas onto the 4 screen corners ----
const adj = (m) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c.push(s); } return c; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const basis = (p) => { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1]; const v = mv(adj(m), [p[3][0], p[3][1], 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
function matrix3d(w, h, dst) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]];
  // order for basis(): p0, p1, p2 and p3 = TL, TR, BL, BR
  const s = basis([src[0], src[1], src[3], src[2]]), d = basis([dst[0], dst[1], dst[3], dst[2]]);
  const t = mm(d, adj(s)).map((x, _, a) => x / a[8]);
  return `matrix3d(${[t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, t[8]].join(',')})`;
}

export function initRoom() {
  const host = document.getElementById('top');
  const stage = document.getElementById('roomStage');

  // ---------- TV screen ----------
  const screen = document.createElement('canvas');
  screen.width = SW; screen.height = SH; screen.className = 'room-screen';
  screen.style.transform = matrix3d(SW, SH, SCREEN);
  stage.appendChild(screen);
  const g = screen.getContext('2d');
  const st = { caret: true, power: reduce ? 1 : 0, line: reduce ? 1 : 0, snow: reduce ? 0 : 1, mode: 'intro' };
  // the intro: name, role and two short paragraphs
  const INTRO = {
    role: 'AI Engineer | ML & Deep Learning Enthusiast',
    text: [
      'Driven by curiosity about how intelligence works.',
      'Passionate about machine learning, deep learning and building real-world AI systems — from RAG and intelligent agents to real-time voice AI.',
    ],
  };
  // the "about" channel: a photo and a few short paragraphs (the last one is set in orange)
  const ABOUT = {
    photo: '/img/me-sticker.webp',
    text: [
      'I\u2019m naturally curious, ambitious and drawn to problems that push me beyond what I know.',
      'As an AI Engineer, I value technical depth, experimentation and building reliable systems. I believe in understanding fundamentals rather than relying on abstractions.',
      'I enjoy exploring ideas, exchanging perspectives and turning possibilities into reality. I take ownership, adapt quickly and embrace unfamiliar challenges.',
      'The challenge is what makes it interesting.',
    ],
  };
  // splits a paragraph into lines no wider than w (w may depend on the line's y) in the current font
  const wrap = (p, w) => {
    const out = []; let line = '';
    p.split(' ').forEach((word) => {
      if (line && g.measureText(line + ' ' + word).width > w(out.length)) { out.push(line); line = word; } else line = line ? line + ' ' + word : word;
    });
    return [...out, line];
  };
  const aboutImg = new Image(); aboutImg.src = ABOUT.photo; aboutImg.onload = () => { if (st.mode === 'about') draw(); };
  // black-and-white TV snow: a small noise canvas scaled up with hard pixels
  const nz = document.createElement('canvas'); nz.width = Math.round(SW / 5); nz.height = Math.round(SH / 5);
  const ng = nz.getContext('2d'), nimg = ng.createImageData(nz.width, nz.height);
  function noise() {
    const d = nimg.data;
    for (let k = 0; k < d.length; k += 4) { const v = Math.random() < 0.5 ? Math.random() * 60 : 160 + Math.random() * 95; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; }
    ng.putImageData(nimg, 0, 0);
  }

  // the screen shows the intro or the about channel; static plays over it when the TV turns on or is touched
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0b0f10'; g.fillRect(0, 0, SW, SH);
    if (st.line <= 0) return;
    if (st.power <= 0.012) { // the bright line in the middle before the picture opens
      const lw = SW * st.line, gl = g.createLinearGradient(0, SH / 2 - 18, 0, SH / 2 + 18);
      gl.addColorStop(0, 'rgba(220,235,255,0)'); gl.addColorStop(0.5, 'rgba(245,250,255,1)'); gl.addColorStop(1, 'rgba(220,235,255,0)');
      g.fillStyle = gl; g.fillRect((SW - lw) / 2, SH / 2 - 18, lw, 36);
      return;
    }
    g.save();
    g.translate(0, SH / 2); g.scale(1, Math.max(0.004, st.power)); g.translate(0, -SH / 2); // CRT power-on squeeze
    if (st.mode === 'about') drawAbout(); else {
    g.fillStyle = '#e9efe9'; g.fillRect(0, 0, SW, SH);
    const phone = host.clientWidth < 700; // the TV is small there: larger type
    const s = 58, x0 = 110, y0 = phone ? 90 : 120;
    PAL.forEach((c, k) => { g.fillStyle = c; g.fillRect(x0 + (k % 2) * (s + 8), y0 + Math.floor(k / 2) * (s + 8), s, s); });
    g.fillStyle = INK; g.font = `800 ${phone ? 140 : 120}px "Unbounded"`; g.fillText('Bhavya', 100, phone ? 345 : 395); g.fillText('Shah', 100, phone ? 480 : 515);
    // the role on one line, as large as fits
    let f = phone ? 80 : 66;
    do { g.font = `italic ${f}px "Instrument Serif"`; f -= 2; } while (g.measureText(INTRO.role).width > 960 && f > 30);
    g.fillStyle = '#b5761a'; g.fillText(INTRO.role, 106, phone ? 560 : 590);
    // the two paragraphs, as large as fits above the prompt
    const top = phone ? 640 : 670, end = phone ? 880 : 860;
    let fs = phone ? 44 : 38, lines;
    for (;; fs -= 1) {
      g.font = `500 ${fs}px "DM Sans"`;
      lines = INTRO.text.map((p) => wrap(p, () => 940));
      const h = lines.flat().length * fs * 1.3 + (lines.length - 1) * fs * 0.45;
      if (top + h - fs * 1.3 <= end || fs <= 24) break;
    }
    let y = top;
    lines.forEach((ls, k) => {
      g.fillStyle = k ? '#3d4247' : INK; g.font = `${k ? 500 : 600} ${fs}px "DM Sans"`;
      ls.forEach((l) => { g.fillText(l, 108, y); y += fs * 1.3; });
      y += fs * 0.45;
    });
    g.fillStyle = '#2f7f82'; g.font = `600 ${phone ? 40 : 30}px "JetBrains Mono"`;
    g.fillText(`> scroll down to explore my work${st.caret ? '_' : ' '}`, 108, phone ? 950 : 930);
    }
    if (st.snow > 0) {
      noise();
      g.globalAlpha = Math.min(1, st.snow); g.imageSmoothingEnabled = false;
      g.drawImage(nz, 0, 0, SW, SH);
      g.globalAlpha = 1; g.imageSmoothingEnabled = true;
    }
    g.restore();
    // tube finish: scanlines, curved-glass shading, a soft reflection
    g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < SH; y += 4) g.fillRect(0, y, SW, 1.6);
    const v = g.createRadialGradient(SW / 2, SH / 2, SH * 0.3, SW / 2, SH / 2, SH * 0.8);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = v; g.fillRect(0, 0, SW, SH);
    const r = g.createLinearGradient(0, 0, SW * 0.5, SH * 0.45); r.addColorStop(0, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, SW, SH);
  }
  function drawAbout() {
    g.fillStyle = '#efe6d6'; g.fillRect(0, 0, SW, SH);
    // the photo in the corner, as a round sticker
    if (aboutImg.complete && aboutImg.naturalWidth) {
      g.save(); g.translate(890, 220); g.rotate(0.05); g.imageSmoothingQuality = 'high';
      g.drawImage(aboutImg, -193, -203, 385, 405); g.restore();
    }
    // the paragraphs: those that start beside the photo stay narrow, the rest full width; the largest size that ends above the "go back" line
    const x = 80, top = 118;
    let fs = 40, lay;
    for (;; fs -= 1) {
      const lh = fs * 1.42, gap = fs * 0.95; // airy: generous leading and a clear gap between paragraphs
      let y = top; lay = [];
      ABOUT.text.forEach((p, k) => {
        const last = k === ABOUT.text.length - 1;
        g.font = `${last ? 700 : 500} ${fs}px "DM Sans"`;
        const y0 = y;
        const ls = wrap(p, () => (y0 < 400 ? 590 : 960)); // a paragraph that starts beside the photo keeps one even width
        lay.push({ ls, y, last }); y += ls.length * lh + gap;
      });
      if (y - gap - lh <= 880 || fs <= 26) { lay.lh = lh; break; }
    }
    lay.forEach(({ ls, y, last }) => {
      g.fillStyle = last ? '#a3530c' : '#4a3a2c'; g.font = `${last ? 700 : 500} ${fs}px "DM Sans"`;
      ls.forEach((l, n) => g.fillText(l, x, y + n * lay.lh));
    });
    g.fillStyle = '#8a735f'; g.font = '600 32px "JetBrains Mono"'; g.fillText(host.clientWidth < 700 ? '< tap to go back' : '< click to go back', 96, 955);
  }
  function tvShow(mode) {
    st.mode = mode;
    hit.setAttribute('aria-label', mode === 'about' ? `${ABOUT.text.join(' ')} Go back` : 'TV screen');
    if (reduce) draw(); else fuzz();
  }
  // "About" in the menu scrolls up here and plays it too
  document.querySelector('.nav a[href="#top"]:not(.brand)')?.addEventListener('click', () => tvShow('about'));
  // a short burst of static, then the intro clears back in
  function fuzz(hold = 0.35) {
    if (reduce) return;
    gsap.killTweensOf(st);
    // a little version of the turn-on: the picture pinches in, then opens up and down again
    gsap.timeline({ onUpdate: draw })
      .set(st, { snow: 1, line: 1 })
      .to(st, { power: 0.55, duration: 0.14, ease: 'power2.in' }, 0)
      .to(st, { power: 1, duration: 0.6, ease: 'expo.out' }, 0.14)
      .to(st, { snow: 0, duration: 0.5, ease: 'power2.in' }, hold);
  }

  // ---------- controls on the TV (real buttons placed on the photo) ----------
  const btn = (cls, label, x, y, w, h) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'room-hit ' + cls; b.setAttribute('aria-label', label);
    Object.assign(b.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px' });
    stage.appendChild(b); return b;
  };
  const dial = btn('dial', 'Turn the dial', 1025, 447, 92, 92);
  dial.addEventListener('click', fuzz);
  btn('knob', 'TV knob', 1007, 527, 34, 34).addEventListener('click', fuzz);
  btn('knob', 'TV knob', 1056, 527, 34, 34).addEventListener('click', fuzz);
  const hit = btn('screen-hit', 'TV screen', 734, 550, 390, 320);
  hit.addEventListener('click', () => (st.mode === 'about' ? tvShow('intro') : fuzz()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.mode === 'about') tvShow('intro'); });
  // the five recoloured notebooks on the shelf (photo pixels: left, right, top; the shelf is at y 392)
  // the five project notebooks: separate layers over the empty slot in the photo (public/img/books/b1..b5),
  // placed and tilted exactly as the shadows baked into the photo. Hover: the book slides a little up out of the
  // shelf. Click: jump to that project's page in the Projects section.
  const BOOKS = [
    { x: 1310, top: 170, w: 41, h: 222, lean: 0 }, { x: 1351, top: 166, w: 37, h: 226, lean: 1.5 },
    { x: 1388, top: 192, w: 39, h: 200, lean: 3 }, { x: 1427, top: 191, w: 41, h: 201, lean: 4 },
    { x: 1468, top: 175, w: 41, h: 217, lean: 4.5 },
  ];
  BOOKS.forEach((bk, i) => {
    const p = PROJECTS[i];
    if (!p) { // more notebooks than projects: the spare one is just part of the shelf
      const spare = document.createElement('div');
      spare.className = 'room-book'; spare.setAttribute('aria-hidden', 'true');
      Object.assign(spare.style, { left: bk.x + 'px', top: bk.top + 'px', width: bk.w + 'px', height: bk.h + 'px', pointerEvents: 'none' });
      spare.style.setProperty('--lean', bk.lean + 'deg');
      spare.innerHTML = `<img src="/img/books/b${i + 1}.webp" alt="" draggable="false">`;
      stage.appendChild(spare);
      return;
    }
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'room-book';
    el.setAttribute('aria-label', `${p.n}, ${p.c}: see it in my work`);
    Object.assign(el.style, { left: bk.x + 'px', top: bk.top + 'px', width: bk.w + 'px', height: bk.h + 'px' });
    el.style.setProperty('--lean', bk.lean + 'deg');
    const light = i < 2; // caramel and sand take dark ink; orange and browns take cream
    el.innerHTML = `<img src="/img/books/b${i + 1}.webp" alt="" draggable="false"><span class="book-label${light ? '' : ' on-dark'}" style="--w:${bk.w}px"><i>${pad(i + 1)}</i><b>${p.n}</b></span>
      <svg class="oval v" viewBox="0 0 40 100" preserveAspectRatio="none"><path d="M22 4C6 4 3 30 4 52s4 44 18 44 16-24 15-46S34 3 16 6" fill="none" stroke="#f0a050" stroke-width="2" stroke-linecap="round" pathLength="1"/></svg>`;
    // hover: a chalk doodle for this project pops up in the shelf's doodle spot (same as the menu stack)
    const showP = () => {
      // the doodle sits to the left of the row, a little arrow pointing at the hovered book
      const ax = bk.x + bk.w / 2 - 1130;                      // arrow end, in the pop's own px
      ppop.innerHTML = `<svg viewBox="0 0 140 110">${PDOODLE[i]}</svg><em>${p.n}</em>
        <svg class="bp-arrow" viewBox="0 0 ${ax} 60" style="width:${ax}px"><path d="M150 30C${ax * 0.55} 6 ${ax * 0.8} 14 ${ax - 6} 34m-10-12 10 12-14 4" fill="none" stroke="#f0a050" stroke-width="2.4" stroke-linecap="round" pathLength="1"/></svg>`;
      ppop.classList.remove('on'); void ppop.offsetWidth; ppop.classList.add('on');
    };
    el.addEventListener('pointerenter', showP); el.addEventListener('focus', showP);
    el.addEventListener('pointerleave', () => ppop.classList.remove('on')); el.addEventListener('blur', () => ppop.classList.remove('on'));
    stage.appendChild(el);
    el.addEventListener('click', () => jumpTo(document.getElementById('work'), () => openProject(i)));
  });

  // jump straight to a section (no scrolling through the pinned sections in between): fade out, jump, fade in
  const veil = document.createElement('div'); veil.className = 'jump-veil'; document.body.appendChild(veil);
  function jumpTo(el, where) {
    if (!el) return;
    const go = () => {
      const y = where?.() ?? el.getBoundingClientRect().top + scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      ScrollTrigger.update();
    };
    if (reduce) return go();
    gsap.timeline()
      .to(veil, { opacity: 1, duration: 0.28, ease: 'power2.in' })
      .add(go)
      .to(veil, { opacity: 0, duration: 0.45, ease: 'power2.out' }, '+=0.08');
  }

  // ---------- the flat stack in the right compartment: a menu (about / experience / work / connect) ----------
  // Like a hand-drawn nav: hovering a book pulls it out a little, a pencil oval circles its title and a small
  // doodle with a note pops up in the empty shelf space above the stack. Click scrolls to that part of the page.
  const STACK = [
    { k: 'about', to: 'stack', x: 1727, y: 245, w: 182, h: 36, r: 0.5, note: "that's me!", ink: '#2a1a10' },
    { k: 'experience', to: 'exp', x: 1734, y: 281, w: 172, h: 36, r: -0.6, note: '', ink: '#f6ead6' },
    { k: 'work', label: 'projects', to: 'work', x: 1722, y: 317, w: 190, h: 38, r: 0.3, note: '', ink: '#2a1a10' },
    { k: 'connect', to: 'contact', x: 1728, y: 355, w: 178, h: 37, r: -0.3, note: '', ink: '#f1e9dc' },
  ];
  const D = 'fill="none" stroke="#f1e9dc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"';
  const DOODLE = {
    about: `<circle cx="60" cy="52" r="24" ${D}/><path d="M42 38c6-14 30-16 38 0M48 34l4-8M58 30l2-9M68 32l4-8" ${D}/><path d="M51 50h.1M69 50h.1" ${D} stroke-width="4.5"/><path d="M49 60c6 8 16 8 22 0" ${D}/><path d="M18 30l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" ${D}/><path d="M98 18c3 10 8 14 12 22" ${D}/>`,
    experience: `<path d="M30 40h60c4 0 6 2 6 6v34c0 4-2 6-6 6H30c-4 0-6-2-6-6V46c0-4 2-6 6-6z" ${D}/><path d="M48 40v-7c0-3 2-5 5-5h14c3 0 5 2 5 5v7" ${D}/><path d="M24 58c20 6 52 6 72 0" ${D}/><path d="M56 56h8v8h-8z" ${D}/><g class="ic i1"><path d="M14 22l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" ${D}/></g><g class="ic i2"><path d="M102 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" ${D}/></g><g class="ic i3"><path d="M108 44l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" ${D}/></g>`,
    work: `<path d="M58 2l-1 21M66 2l1 21" ${D}/><path d="M40 23c15-2 30-1 45 0l1 47c-15 2-30 2-45 1z" ${D}/><circle cx="62" cy="48" r="12" ${D}/><path d="M51 41l4-7 3 5 4-7 3 6 4-6 2 6" ${D}/><path d="M57 46h.1M67 46h.1" ${D} stroke-width="4"/><path d="M56 52c3 4 9 4 12 0" ${D}/><path d="M33 22l-7-5M36 15l-3-8M42 13l1-7" ${D}/><path d="M94 46l15 7-7 2 5 8-4 2-4-8-5 5z" ${D}/>`,
    connect: `<g class="ic i0"><circle cx="22" cy="76" r="12" ${D}/><path d="M11 68l3-8 4 5 4-7 3 6 4-6 2 8" ${D}/><path d="M18 74h.1M27 74h.1" ${D} stroke-width="4"/><path d="M17 81c3 3 7 3 10 0" ${D}/></g><g class="ic i1"><circle cx="58" cy="80" r="10" ${D}/><path d="M55 89v-4c-3 1-5-1-6-3M61 89v-4c1-2 3-4 3-7 0-2-1-3-2-3 0-2 0-3-1-4-1 0-2 1-3 2h-4c-1-1-2-2-3-2-1 1-1 2-1 4-1 0-2 1-2 3 0 3 2 5 3 7" ${D} stroke-width="2"/></g><g class="ic i2"><path d="M50 48l16 16M66 48L50 64" ${D}/></g><g class="ic i3"><path d="M51 20v12M51 14v.1M57 32V20M57 24c2-5 9-5 9 1v7" ${D}/></g><g class="plane"><path d="M84 46l34-14-11 27-6-10z" ${D}/><path d="M101 49l17-17" ${D}/><path d="M84 46c-8 4-12 12-8 20" ${D} class="trail"/></g>`,
  };
  // project doodles (same order as the shelf books), small chalk scenes
  const ppop = document.createElement('div'); ppop.className = 'shelf-pop book-pop'; ppop.setAttribute('aria-hidden', 'true');
  stage.appendChild(ppop);
  const PDOODLE = [
    // call agent: a handset with arrows in and out
    `<path d="M24 30c6-8 14-6 18 2l4 8c2 6-6 8-6 12 4 10 12 18 22 22 4 0 6-8 12-6l8 4c8 4 10 12 2 18-30 18-78-30-60-60z" ${D}/><g class="ic i1"><path d="M120 16L92 44M92 28v16h16" ${D}/></g><g class="ic i2"><path d="M102 78l26-26M112 52h16v16" ${D}/></g>`,
    // voice rag: a microphone, sound waves and a page
    `<path d="M26 24c0-12 20-12 20 0v24c0 12-20 12-20 0z" ${D}/><path d="M18 46c0 24 36 24 36 0M36 64v16M26 80h20" ${D}/><g class="ic i1"><path d="M64 40c5 5 5 15 0 20M73 33c9 9 9 25 0 34" ${D}/></g><path d="M92 26h26l12 12v50H92zM118 26v12h12" ${D}/><path d="M100 52h22M100 62h22M100 72h14" ${D}/>`,
    // phone watch: a camera looking down at a person on the phone, framed
    `<path d="M10 14h34v18H10zM44 18l10-4v18l-10-4M20 32v10" ${D}/><path d="M54 30l26 22M50 34l22 44" ${D} stroke-width="1.4"/><circle cx="102" cy="58" r="10" ${D}/><path d="M86 96c0-18 6-26 16-26s16 8 16 26" ${D}/><path d="M115 50h6v14h-6z" ${D}/><g class="ic i1"><path d="M80 52v-12h12M118 40h12v12M130 88v10h-10M80 88v10h10" ${D}/></g>`,
    // skin cancer: a magnifier over a spot
    `<circle cx="62" cy="48" r="32" ${D}/><path d="M86 72l30 28" ${D} stroke-width="4"/><path d="M50 46c4-12 22-12 26-2 4 12-6 20-16 18-8-2-12-8-10-16z" ${D}/><path d="M60 48h.1M67 52h.1" ${D} stroke-width="4"/><g class="ic i1"><path d="M112 20l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" ${D}/></g>`,
    // clustering: three groups of dots, circled
    `<path d="M14 40c0-22 40-26 44-4s-42 30-44 4zM76 30c4-20 44-18 44 6s-46 18-44-6zM46 86c2-20 46-22 50-2s-50 26-50 2z" ${D}/><path d="M28 36h.1M40 44h.1M42 30h.1M90 34h.1M104 28h.1M106 42h.1M60 84h.1M72 94h.1M80 80h.1" ${D} stroke-width="5"/><g class="ic i1"><path d="M122 70l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" ${D}/></g>`,
  ];
  const pop = document.createElement('div'); pop.className = 'shelf-pop'; pop.setAttribute('aria-hidden', 'true');
  stage.appendChild(pop);
  STACK.forEach((b) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'room-flat';
    el.setAttribute('aria-label', `Go to ${b.label || b.k}`);
    Object.assign(el.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px', color: b.ink });
    el.style.setProperty('--r', b.r + 'deg');
    el.innerHTML = `<img src="/img/books/f_${b.k}.webp" alt="" draggable="false"><span>${b.label || b.k}</span>
      <svg class="oval" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M8 22C6 9 40 3 64 5s32 10 30 19-30 14-56 12S10 30 13 17" fill="none" stroke="#f0a050" stroke-width="2.2" stroke-linecap="round" pathLength="1"/></svg>`;
    stage.appendChild(el);
    const show = () => {
      pop.innerHTML = `<svg viewBox="0 0 120 100">${DOODLE[b.k]}</svg>${b.note ? `<em>${b.note}</em>` : ''}`;
      pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on');
    };
    const hide = () => pop.classList.remove('on');
    el.addEventListener('pointerenter', show); el.addEventListener('focus', show);
    el.addEventListener('pointerleave', hide); el.addEventListener('blur', hide);
    el.addEventListener('click', () => {
      if (b.k === 'about') return tvShow('about'); // about plays on the TV
      jumpTo(document.getElementById(b.to));
    });
  });

  // ---------- the little AI smart speaker on the red book ----------
  // A fabric-wrapped puck, rendered once pixel by pixel as a solid of revolution (so it has real shape and light):
  // knit fabric over the side and its rounded top edge, a matte plastic top with four dimpled buttons, and a frosted
  // light ring round the top's edge. It is lit like the room around it: the warm lamp from the far left, a cool hint
  // of the TV, a red bounce from the book under it, a dark contact shadow and a soft shadow thrown to the right.
  // Only the light ring (a slow amber sweep) and its glow are drawn every frame, on top of that still render.
  // Two canvases over photo pixels 1557..1687 Ã— 776..840: the ring's spill on the book (screen-blended), and the speaker.
  const SPK = { x: 1557, y: 776, w: 130, h: 64, k: 3.6 };     // photo box; k = canvas px per photo px
  const mkCanvas = (cls) => {
    const c = document.createElement('canvas'); c.className = cls; c.width = SPK.w * SPK.k; c.height = SPK.h * SPK.k;
    Object.assign(c.style, { left: SPK.x + 'px', top: SPK.y + 'px', width: SPK.w + 'px', height: SPK.h + 'px' });
    stage.appendChild(c); return c.getContext('2d');
  };
  const sg = mkCanvas('room-spk-glow'), sp = mkCanvas('room-spk');
  const CW = sp.canvas.width, CH = sp.canvas.height, TAU = Math.PI * 2;
  // sizes in canvas px. The camera looks down ~12Â°, the same as the books' top faces in the photo (depth/width â‰ˆ .215),
  // and the foot sits in the middle of the red book's top face (canvas y 130..200).
  const CX = (1622 - SPK.x) * SPK.k, BASE = 166;
  const R = 112, HT = 90, FT = 14, FB = 9;            // radius, height, rounding of the top and bottom edges
  const SIN = 0.215, COS = Math.sqrt(1 - SIN * SIN);
  const RP = R - FT, RING_IN = RP - 7;                // flat top plate radius; the light ring is its outer 7px band
  const TOPY = BASE - HT * COS;                       // screen y of the top's centre

  function renderPuck() {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const g = c.getContext('2d'), img = g.createImageData(CW, CH), px = img.data, zb = new Float32Array(CW * CH).fill(-1e9);
    const nrm = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const LAMP = nrm(-0.9, 0.4, 0.2), TV = nrm(-0.45, 0.2, 0.87), V = [0, SIN, COS];
    const HL = nrm(LAMP[0] + V[0], LAMP[1] + V[1], LAMP[2] + V[2]);
    const LC = [1, 0.7, 0.46], TC = [0.55, 0.65, 0.8], AM = [0.07, 0.052, 0.042], BC = [0.5, 0.1, 0.08]; // lamp, TV, room, red book
    const toS = (v) => 255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2);
    const put = (X, h, Z, col) => {
      const x = (CX + X) | 0, y = (BASE - h * COS + Z * SIN) | 0;
      if (x < 0 || y < 0 || x >= CW || y >= CH) return;
      const i = y * CW + x, d = Z * COS + h * SIN; // orthographic, depth toward the camera
      if (d <= zb[i]) return;
      zb[i] = d; px[4 * i] = toS(col[0]); px[4 * i + 1] = toS(col[1]); px[4 * i + 2] = toS(col[2]); px[4 * i + 3] = 255;
    };
    // knit fabric: soft wrapped diffuse, a velvety sheen at grazing angles, darker toward the foot
    const fabric = (N, u, v, h) => {
      const weave = Math.sin(u * 2.3) * Math.sin(v * 2.3 + 1.3 * Math.sin(u * 0.37));
      const A = 0.05 * (1 + 0.16 * weave + 0.16 * (hash(Math.floor(u / 1.6), Math.floor(v / 1.6)) - 0.5));
      const ao = 0.42 + 0.58 * smooth(0, 22, h);
      const dl = Math.max(0, (dot(N, LAMP) + 0.12) / 1.12), dtv = Math.max(0, (dot(N, TV) + 0.3) / 1.3);
      const sheen = Math.pow(1 - Math.max(0, dot(N, V)), 2.2) * Math.max(0, dot(N, LAMP) + 0.45);
      const bounce = Math.max(0, -N[1]) * 0.6 + (1 - smooth(0, 28, h)) * 0.25;
      return [0, 1, 2].map((k) => (A * (AM[k] + 1.15 * dl * LC[k] + 0.3 * dtv * TC[k] + bounce * BC[k]) + 0.07 * sheen * LC[k]) * ao);
    };
    // matte plastic top, a touch brighter on the lamp's side; the ring's frosted diffuser is pale when unlit
    const plastic = (N, x, A) => {
      const dl = Math.max(0, dot(N, LAMP)) * (1 + 0.22 * (-x / RP)), dtv = Math.max(0, dot(N, TV));
      const nh = Math.max(0, dot(N, HL)), spec = Math.pow(nh, 40) * 0.6 + Math.pow(nh, 5) * 0.03;
      return [0, 1, 2].map((k) => A * (AM[k] + 1.1 * dl * LC[k] + 0.3 * dtv * TC[k]) + spec * LC[k]);
    };
    // the side: a profile (foot rounding, straight wall, top rounding) swept round the axis
    const prof = []; let v = 0;
    const add = (r, h, nr, nh) => { const p = prof[prof.length - 1]; if (p) v += Math.hypot(r - p[0], h - p[1]); prof.push([r, h, nr, nh, v]); };
    for (let a = -Math.PI / 2; a < 0; a += 0.35 / FB) add(R - FB + FB * Math.cos(a), FB + FB * Math.sin(a), Math.cos(a), Math.sin(a));
    for (let h = FB; h < HT - FT; h += 0.35) add(R, h, 1, 0);
    for (let a = 0; a <= Math.PI / 2 + 1e-6; a += 0.35 / FT) add(R - FT + FT * Math.cos(a), HT - FT + FT * Math.sin(a), Math.cos(a), Math.sin(a));
    for (const [r, h, nr, nh, pv] of prof) {
      for (let f = 0; f < TAU; f += 0.4 / r) {
        const s = Math.sin(f), co = Math.cos(f), N = [nr * s, nh, nr * co];
        if (dot(N, V) < -0.02) continue; // faces away
        put(r * s, h, r * co, fabric(N, f * r, pv, h));
      }
    }
    // the top plate: four dimpled buttons in a cross, a thin seam, then the frosted ring band
    const BTN = [[0, 0.5], [0, -0.5], [-0.5, 0], [0.5, 0]].map(([x, z]) => [x * RP, z * RP]), RB = 9;
    for (let p = 0; p <= RP; p += 0.35) {
      for (let f = 0; f < TAU; f += 0.4 / Math.max(p, 0.6)) {
        const x = p * Math.sin(f), z = p * Math.cos(f);
        let N = [0, 1, 0], A = 0.045;
        if (p >= RING_IN) A = 0.2;
        else if (p > RING_IN - 1.6) A = 0.012; // seam between plate and ring
        else for (const [bx, bz] of BTN) {
          const dx = x - bx, dz = z - bz, d = Math.hypot(dx, dz);
          if (d < RB) { N = d > RB - 1.4 ? nrm(dx / d * 0.55, 1, dz / d * 0.55) : nrm(-dx / RB * 0.7, 1, -dz / RB * 0.7); A = 0.04; break; } // a lit lip, then the dish
        }
        put(x, HT, z, plastic(N, x, A));
      }
    }
    // soften by a fraction of a pixel, so it sits in the slightly soft photo instead of looking cut out
    const src = new Uint8ClampedArray(px), w = [1, 2, 1];
    for (let y = 1; y < CH - 1; y++) for (let x = 1; x < CW - 1; x++) {
      let r = 0, gg = 0, b = 0, a = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const k = 4 * ((y + j) * CW + x + i), wt = w[i + 1] * w[j + 1], al = src[k + 3] * wt;
        r += src[k] * al; gg += src[k + 1] * al; b += src[k + 2] * al; a += al;
      }
      const o = 4 * (y * CW + x);
      if (a) { px[o] = r / a; px[o + 1] = gg / a; px[o + 2] = b / a; } px[o + 3] = a / 16;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  const still = document.createElement('canvas'); still.width = CW; still.height = CH;
  {
    const g = still.getContext('2d');
    const blob = (x, y, rx, sy, inner, col, a) => {
      g.save(); g.translate(x, y); g.scale(1, sy);
      const gr = g.createRadialGradient(0, 0, rx * inner, 0, 0, rx); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
    };
    blob(CX + R * 0.6, BASE - 5, R * 1.35, 0.2, 0, '10,6,4', 0.5);   // the lamp is far left: a long soft shadow to the right
    blob(CX, BASE + 1, R * 1.12, SIN, 0.72, '6,4,3', 0.9);          // contact shadow, tight under the foot
    // the power cable leaves the back and curls off over the book's back edge
    g.lineCap = 'round';
    const cable = () => { g.beginPath(); g.moveTo(CX + 60, BASE - 24); g.bezierCurveTo(CX + R, BASE - 28, CX + R + 20, 150, CX + R + 26, 131); };
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 7; g.translate(3, 2); cable(); g.stroke(); g.translate(-3, -2);
    g.strokeStyle = '#141311'; g.lineWidth = 4.5; cable(); g.stroke();
    g.strokeStyle = 'rgba(255,200,150,.16)'; g.lineWidth = 1.2; g.translate(-0.8, -1.4); cable(); g.stroke(); g.translate(0.8, 1.4);
    g.drawImage(renderPuck(), 0, 0);
  }

  const ringSeg = (g, a0, a1, rIn, rOut) => {
    g.beginPath(); g.ellipse(CX, TOPY, rOut, rOut * SIN, 0, a0, a1); g.ellipse(CX, TOPY, rIn, rIn * SIN, 0, a1, a0, true); g.closePath();
  };
  function drawSpeaker(t) {
    const pulse = 0.86 + 0.14 * Math.sin(t * 1.3), head = (t * 1.5) % TAU;
    const glowAt = (a) => (0.2 + 0.8 * Math.exp(-((((head - a) % TAU) + TAU) % TAU) * 1.5)) * pulse; // bright head, fading tail
    // faint amber spill on the book round the foot
    sg.clearRect(0, 0, CW, CH);
    sg.save(); sg.translate(CX, BASE); sg.scale(1, SIN * 1.3);
    const gr = sg.createRadialGradient(0, 0, R * 0.85, 0, 0, R * 1.6);
    gr.addColorStop(0, `rgba(235,140,60,${0.14 * pulse})`); gr.addColorStop(1, 'rgba(235,140,60,0)');
    sg.fillStyle = gr; sg.beginPath(); sg.arc(0, 0, R * 1.6, 0, TAU); sg.fill(); sg.restore();

    sp.clearRect(0, 0, CW, CH);
    sp.drawImage(still, 0, 0);
    sp.globalCompositeOperation = 'lighter';
    // bloom: the ring's light on the plate, the fabric rim and the air, strongest round the sweeping head
    sp.lineWidth = 6;
    for (let k = 0, n = 12; k < n; k++) {
      const a0 = (k / n) * TAU, b = glowAt(a0 + TAU / n / 2);
      sp.shadowColor = `rgba(255,135,45,${0.75 * b})`; sp.shadowBlur = 8 + 22 * b;
      sp.strokeStyle = `rgba(255,140,50,${0.16 * b})`;
      sp.beginPath(); sp.ellipse(CX, TOPY, RP - 3, (RP - 3) * SIN, 0, a0, a0 + TAU / n + 0.02); sp.stroke();
    }
    sp.shadowBlur = 0;
    // the lit diffuser: amber, running to a warm white where the head is brightest
    for (let k = 0, n = 72; k < n; k++) {
      const a0 = (k / n) * TAU, b = glowAt(a0);
      sp.fillStyle = `rgba(255,${Math.round(110 + 100 * b)},${Math.round(30 + 110 * b * b)},${0.18 + 0.62 * b})`;
      ringSeg(sp, a0, a0 + TAU / n + 0.01, RING_IN, RP); sp.fill();
    }
    sp.globalCompositeOperation = 'source-over';
  }
  drawSpeaker(0);

  // ---------- light + atmosphere ----------
  const glowTV = document.createElement('div'); glowTV.className = 'room-glow tv'; stage.appendChild(glowTV);
  const glowLamp = document.createElement('div'); glowLamp.className = 'room-glow lamp'; stage.appendChild(glowLamp);
  const dark = document.createElement('div'); dark.className = 'room-dark'; stage.appendChild(dark);

  // steam from the mug and dust in the lamp light, on one canvas over the right half
  const fx = document.createElement('canvas');
  const FX = { x: 120, y: 220, w: 560, h: 520 }; // dust only lives around the lamp
  fx.width = FX.w; fx.height = FX.h; fx.className = 'room-fx';
  Object.assign(fx.style, { left: FX.x + 'px', top: FX.y + 'px' });
  stage.appendChild(fx);
  const c = fx.getContext('2d');
  const ST = { w: 200, h: 240 }; // steam canvas, its bottom centre sits on the mug's rim (368, 710)
  const steam = document.createElement('canvas');
  steam.width = ST.w; steam.height = ST.h; steam.className = 'room-fx room-steam';
  Object.assign(steam.style, { left: 368 - ST.w / 2 + 'px', top: 710 - ST.h + 8 + 'px' });
  stage.appendChild(steam);
  const sc = steam.getContext('2d');
  const WISPS = [{ o: -10, p: 0, sp: 1.1, a: 0.16 }, { o: 4, p: 2.1, sp: 0.85, a: 0.12 }, { o: 14, p: 4.0, sp: 1.3, a: 0.09 }];
  const dust = Array.from({ length: 46 }, () => ({ x: Math.random() * FX.w, y: Math.random() * FX.h, r: Math.random() * 1.6 + 0.4, s: Math.random() * 0.25 + 0.05, p: Math.random() * 6 }));
  let tPrev = performance.now();
  function fxFrame(now) {
    const dt = Math.min(50, now - tPrev) / 16.7; tPrev = now;
    c.clearRect(0, 0, FX.w, FX.h);
    // steam: three thin wisps that rise from the mug, curl and fade. Drawn sharp on their own small
    // canvas; that canvas is blurred once by CSS (cheap), so they read as soft wisps, not blobs.
    sc.clearRect(0, 0, ST.w, ST.h);
    sc.globalCompositeOperation = 'lighter';
    sc.lineCap = 'round';
    const t = now / 1000, mx = ST.w / 2, my = ST.h - 8;
    WISPS.forEach((w) => {
      const H = 170 + 30 * Math.sin(t * 0.4 + w.p);
      let px = mx + w.o, py = my;
      for (let s = 1; s <= 26; s++) {
        const f = s / 26, y = my - f * H;
        // sway grows with height; slow travelling curl
        const x = mx + w.o + Math.sin(f * 5.2 - t * w.sp + w.p) * (4 + 26 * f) + Math.sin(t * 0.7 + w.p) * 10 * f * f;
        const a = Math.sin(f * Math.PI) ** 1.4 * (1 - f * 0.55) * w.a;
        sc.strokeStyle = `rgba(236,229,216,${a})`;
        sc.lineWidth = 3 + f * 9;
        sc.beginPath(); sc.moveTo(px, py); sc.lineTo(x, y); sc.stroke();
        px = x; py = y;
      }
    });
    c.globalCompositeOperation = 'lighter';
    // dust motes catching the lamp
    for (const d of dust) {
      d.y -= d.s * dt; d.x += Math.sin(now / 1500 + d.p) * 0.15 * dt;
      if (d.y < 0) { d.y = FX.h; d.x = Math.random() * FX.w; }
      const near = Math.max(0, 1 - Math.hypot(d.x - (375 - FX.x), d.y - (440 - FX.y)) / 420);
      c.fillStyle = `rgba(255,214,150,${0.15 + near * 0.6})`;
      c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }

  // ---------- fit the stage to cover the hero (the picture stays still) ----------
  let fit = { s: 1, x: 0, y: 0 };
  function layout() {
    const W = host.clientWidth, H = host.clientHeight;
    const s = Math.max(W / IW, H / IH);
    // wide screens: centred (lamp left, shelf right); narrow screens: centred on the TV
    const edge = 0;
    const x = Math.min(-edge, Math.max(W - IW * s + edge, W / 2 - (W >= 900 ? 960 : 734) * s));
    const y = Math.min(-edge * 0.6, Math.max(H - IH * s + edge * 0.6, (H - IH * s) * 0.3)); // favour the top: the shelf
    fit = { s, x, y };
    stage.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`; // set once per resize, not every frame
    // big or high-density screens: swap to the 2x photo (sharper shelf) once
    const photo = stage.querySelector('.room-photo');
    if (photo && !photo.dataset.hi && s * devicePixelRatio > 1.15) { photo.dataset.hi = '1'; photo.src = photo.src.replace('room.webp', 'room@2x.webp'); }
  }
  new ResizeObserver(layout).observe(host); layout();

  let lastBlink = 0, lastEffect = 0, animation = 0;
  function tick(now) {
    animation = requestAnimationFrame(tick);
    if (now - lastEffect >= 32) {
      lastEffect = now;
      fxFrame(now);
      drawSpeaker(now / 1000);
    }
    if (st.snow > 0 && st.power > 0) draw();
    else if (st.power >= 1 && now - lastBlink > 530) {
      st.caret = !st.caret;
      draw();
      lastBlink = now;
    }
  }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!reduce && !animation) animation = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(animation);
    animation = 0;
    if (st.mode === 'about') {
      st.mode = 'intro';
      hit.setAttribute('aria-label', 'TV screen');
      draw();
    }
  }).observe(host);
  draw();
  document.fonts.ready.then(draw);
  document.fonts.addEventListener('loadingdone', draw);

  // intro, played when the loader finishes: the room light comes up, the TV powers on
  return function roomIntro() {
    const d = reduce ? 0 : 1;
    gsap.timeline()
      .to(dark, { opacity: 0, duration: 1.4 * d, ease: 'power2.out' }, 0)
      .to(glowLamp, { opacity: 1, duration: 1.2 * d, ease: 'power2.out' }, 0.2 * d)
      // CRT turn-on: a bright line grows across the middle, then the picture opens up and down
      .to(st, { line: 1, duration: 0.3 * d, ease: 'power2.out', onUpdate: draw }, 0.7 * d)
      .fromTo(st, { power: 0.004 }, { power: 1, duration: 1.0 * d, ease: 'expo.out', onUpdate: draw }, 1.05 * d)
      .to(st, { snow: 0, duration: 0.7 * d, ease: 'power2.in' }, 1.8 * d) // static clears to the intro
      .to(glowTV, { opacity: 1, duration: 0.6 * d }, 0.8 * d)
      .to(host.querySelector('.hero-foot'), { opacity: 1, duration: 0.6 * d }, 1.4 * d);
  };
}
