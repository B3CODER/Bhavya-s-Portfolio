// Hero: a real-looking photo of a desk at night (public/img/room.webp, 1920×1080) made live.
// Everything sits on one "stage" in the photo's own pixel coordinates, scaled to cover the hero, so the
// overlays stay glued to the picture at any screen size:
//   • the TV screen — a canvas mapped onto the tube with a perspective transform (the intro only)
//   • the dial, knobs and screen — real buttons; touching them gives a burst of TV static
//   • steam from the mug, a breathing lamp glow, dust drifting in the lamp light
import { gsap, reduce } from './env.js';
import { lenis } from './scroll.js';
import { ScrollTrigger } from './env.js';
import { PROJECTS } from './work/projects.js';

const IW = 1920, IH = 1080;
const SCREEN = [[533, 384], [935, 383], [931, 719], [536, 721]]; // TL, TR, BR, BL of the tube in the photo
const SW = 1140, SH = 1000; // screen canvas size
const PAL = ['#7ebec0', '#ecb83e', '#f2ae9c', '#d83a2e'];
const INK = '#17181d';
const pad = (n) => String(n).padStart(2, '0');

// ---- perspective: matrix3d that maps the SW×SH canvas onto the 4 screen corners ----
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
  // the "about" channel: a photo and a short intro. PLACEHOLDER copy — replace ABOUT text and the photo later.
  const ABOUT = {
    photo: '/img/photo.webp',
    hi: "hi, I'm Bhavya",
    lines: ['I turn real business problems into AI', 'products: agents, RAG and voice', 'assistants that run in production.', '', 'Based in Surat, India. Open to', 'AI engineer roles.'],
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

  // the screen only ever shows the intro; static plays over it when the TV turns on or is touched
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
    const s = 58, x0 = 110, y0 = 120;
    PAL.forEach((c, k) => { g.fillStyle = c; g.fillRect(x0 + (k % 2) * (s + 8), y0 + Math.floor(k / 2) * (s + 8), s, s); });
    g.fillStyle = INK; g.font = '800 128px "Unbounded"'; g.fillText('Bhavya', 100, 430); g.fillText('Shah', 100, 560);
    g.fillStyle = '#b5761a'; g.font = 'italic 86px "Instrument Serif"'; g.fillText('AI engineer, Surat', 106, 664);
    g.fillStyle = '#3d4247'; g.font = '400 36px "DM Sans"';
    g.fillText('RAG pipelines, tool-calling agents and', 108, 748);
    g.fillText('real-time voice assistants in production.', 108, 796);
    g.fillStyle = '#2f7f82'; g.font = '600 30px "JetBrains Mono"';
    g.fillText(`> scroll down to see my work${st.caret ? '_' : ' '}`, 108, 892);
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
    // the photo, in a white print frame, slightly tilted
    g.save(); g.translate(300, 470); g.rotate(-0.04);
    g.fillStyle = '#fbf7ef'; g.fillRect(-210, -300, 420, 560);
    if (aboutImg.complete && aboutImg.naturalWidth) {
      const iw = aboutImg.naturalWidth, ih = aboutImg.naturalHeight, side = Math.min(iw, ih * 0.82);
      g.drawImage(aboutImg, (iw - side) / 2, 0, side, side / 0.82, -185, -275, 370, 451);
    } else { g.fillStyle = '#cbbfa8'; g.fillRect(-185, -275, 370, 451); }
    g.fillStyle = '#2a1a10'; g.font = '400 38px "Patrick Hand"'; g.textAlign = 'center'; g.fillText('me, 2026', 0, 230); g.textAlign = 'left';
    g.restore();
    g.fillStyle = '#d0731b'; g.font = '600 28px "JetBrains Mono"'; g.fillText('ABOUT', 570, 210);
    g.fillStyle = '#2a1a10'; g.font = '800 76px "Unbounded"'; g.fillText(ABOUT.hi.split(',')[0] + ',', 566, 300);
    g.fillText(ABOUT.hi.split(', ')[1] || '', 566, 386);
    g.fillStyle = '#4a3a2c'; g.font = '400 36px "DM Sans"';
    ABOUT.lines.forEach((l, i) => g.fillText(l, 570, 470 + i * 50));
    g.fillStyle = '#d0731b'; g.font = '600 26px "JetBrains Mono"'; g.fillText('click the screen · back', 570, 880);
  }
  function tvShow(mode) { st.mode = mode; fuzz(); }
  // a short burst of static, then the intro clears back in
  function fuzz(hold = 0.35) {
    if (reduce) return;
    gsap.killTweensOf(st);
    // a little version of the turn-on: the picture pinches in, then opens up and down again
    gsap.timeline({ onUpdate: draw })
      .set(st, { snow: 1 })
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
  btn('screen-hit', 'TV screen', 734, 550, 390, 320).addEventListener('click', () => (st.mode === 'about' ? tvShow('intro') : fuzz()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.mode === 'about') tvShow('intro'); });
  // the five recoloured notebooks on the shelf (photo pixels: left, right, top; the shelf is at y 392)
  // the five project notebooks: separate layers over the empty slot in the photo (public/img/books/b1..b5),
  // placed and tilted exactly as the shadows baked into the photo. Hover: the book slides a little up out of the
  // shelf. Click: scroll to the Work section.
  const BOOKS = [
    { x: 1310, top: 170, w: 41, h: 222, lean: 0 }, { x: 1351, top: 166, w: 37, h: 226, lean: 1.5 },
    { x: 1388, top: 192, w: 39, h: 200, lean: 3 }, { x: 1427, top: 191, w: 41, h: 201, lean: 4 },
    { x: 1468, top: 175, w: 41, h: 217, lean: 4.5 },
  ];
  BOOKS.forEach((bk, i) => {
    const p = PROJECTS[i];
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
    el.addEventListener('click', () => jumpTo(document.getElementById('work')));
  });

  // jump straight to a section (no scrolling through the pinned sections in between): fade out, jump, fade in
  const veil = document.createElement('div'); veil.className = 'jump-veil'; document.body.appendChild(veil);
  function jumpTo(el) {
    if (!el) return;
    const go = () => {
      const y = el.getBoundingClientRect().top + scrollY;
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
    { k: 'about', to: 'stack', x: 1738, y: 291, w: 168, h: 25, r: 0.5, note: "that's me!", ink: '#2a1a10' },
    { k: 'experience', to: 'exp', x: 1746, y: 316, w: 156, h: 24, r: -0.6, note: '', ink: '#f6ead6' },
    { k: 'work', label: 'projects', to: 'work', x: 1730, y: 340, w: 176, h: 27, r: 0.3, note: '', ink: '#2a1a10' },
    { k: 'connect', to: 'contact', x: 1736, y: 367, w: 162, h: 25, r: -0.3, note: '', ink: '#f1e9dc' },
  ];
  const D = 'fill="none" stroke="#f1e9dc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"';
  const DOODLE = {
    about: `<circle cx="60" cy="52" r="24" ${D}/><path d="M42 38c6-14 30-16 38 0M48 34l4-8M58 30l2-9M68 32l4-8" ${D}/><path d="M51 50h.1M69 50h.1" ${D} stroke-width="4.5"/><path d="M49 60c6 8 16 8 22 0" ${D}/><path d="M18 30l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" ${D}/><path d="M98 18c3 10 8 14 12 22" ${D}/>`,
    experience: `<path d="M30 40h60c4 0 6 2 6 6v34c0 4-2 6-6 6H30c-4 0-6-2-6-6V46c0-4 2-6 6-6z" ${D}/><path d="M48 40v-7c0-3 2-5 5-5h14c3 0 5 2 5 5v7" ${D}/><path d="M24 58c20 6 52 6 72 0" ${D}/><path d="M56 56h8v8h-8z" ${D}/><g class="ic i1"><path d="M14 22l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" ${D}/></g><g class="ic i2"><path d="M102 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" ${D}/></g><g class="ic i3"><path d="M108 44l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" ${D}/></g>`,
    work: `<path d="M58 2l-1 21M66 2l1 21" ${D}/><path d="M40 23c15-2 30-1 45 0l1 47c-15 2-30 2-45 1z" ${D}/><circle cx="62" cy="48" r="12" ${D}/><path d="M51 41l4-7 3 5 4-7 3 6 4-6 2 6" ${D}/><path d="M57 46h.1M67 46h.1" ${D} stroke-width="4"/><path d="M56 52c3 4 9 4 12 0" ${D}/><path d="M33 22l-7-5M36 15l-3-8M42 13l1-7" ${D}/><path d="M94 46l15 7-7 2 5 8-4 2-4-8-5 5z" ${D}/>`,
    connect: `<g class="ic i0"><circle cx="22" cy="76" r="12" ${D}/><path d="M11 68l3-8 4 5 4-7 3 6 4-6 2 8" ${D}/><path d="M18 74h.1M27 74h.1" ${D} stroke-width="4"/><path d="M17 81c3 3 7 3 10 0" ${D}/></g><g class="ic i1"><circle cx="58" cy="80" r="10" ${D}/><path d="M55 89v-4c-3 1-5-1-6-3M61 89v-4c1-2 3-4 3-7 0-2-1-3-2-3 0-2 0-3-1-4-1 0-2 1-3 2h-4c-1-1-2-2-3-2-1 1-1 2-1 4-1 0-2 1-2 3 0 3 2 5 3 7" ${D} stroke-width="2"/></g><g class="ic i2"><path d="M50 48l16 16M66 48L50 64" ${D}/></g><g class="ic i3"><path d="M51 20v12M51 14v.1M57 32V20M57 24c2-5 9-5 9 1v7" ${D}/></g><g class="plane"><path d="M84 46l34-14-11 27-6-10z" ${D}/><path d="M101 49l17-17" ${D}/><path d="M84 46c-8 4-12 12-8 20" ${D} class="trail"/></g>`,
  };
  // project doodles (same order as the shelf books), small chalk scenes: barsiq ai, custama, assure ai, guidy, port vision
  const ppop = document.createElement('div'); ppop.className = 'shelf-pop book-pop'; ppop.setAttribute('aria-hidden', 'true');
  stage.appendChild(ppop);
  const PDOODLE = [
    // barsiq ai: a little robot kicking a football, tool bubbles around it
    `<rect x="22" y="34" width="30" height="26" rx="6" ${D}/><path d="M37 34v-8M37 24h.1" ${D}/><path d="M31 46h.1M43 46h.1" ${D} stroke-width="4"/><path d="M31 53h12" ${D}/><path d="M27 60l-3 22M47 60l8 18" ${D}/><circle cx="74" cy="84" r="12" ${D}/><path d="M74 76l6 5-2 7h-8l-2-7z" ${D}/><path d="M60 80l-6-3M60 88l-6 2" ${D}/><g class="ic i1"><rect x="78" y="14" width="46" height="16" rx="8" ${D}/><path d="M86 22h30" ${D}/></g><g class="ic i2"><rect x="92" y="38" width="38" height="16" rx="8" ${D}/><path d="M100 46h22" ${D}/></g><g class="ic i3"><path d="M100 64l10 10M106 60c4-2 9 3 7 7l-4 1-4-4z" ${D}/></g>`,
    // custama: a pile of web pages flowing into a magnifier that finds the answer
    `<path d="M10 34h32v40H10zM16 28h32v40" ${D}/><path d="M16 44h18M16 52h20M16 60h14" ${D}/><path d="M52 50c8-8 16-8 22 0" ${D}/><path d="M70 46l4 4-5 3" ${D}/><circle cx="96" cy="50" r="17" ${D}/><path d="M108 62l16 16" ${D}/><path d="M88 50l6 6 10-12" ${D}/><g class="ic i1"><path d="M80 16l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" ${D}/></g><path d="M58 90h20M62 96h12" ${D}/>`,
    // assure ai: case files go in, a stamped report comes out
    `<path d="M10 40h26l6 6h22v40H10z" ${D}/><path d="M18 56h30M18 66h24" ${D}/><path d="M70 62h14m-5-5l5 5-5 5" ${D}/><path d="M92 26h32v62H92z" ${D}/><path d="M98 38h20M98 46h20M98 54h14" ${D}/><g class="ic i1"><circle cx="110" cy="74" r="9" ${D}/><path d="M105 74l4 4 6-7" ${D}/></g><g class="ic i2"><path d="M40 18l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" ${D}/></g>`,
    // guidy: a friendly guide speaking (speech bubble with waves) to a small person
    `<path d="M14 18h70c6 0 10 4 10 10v26c0 6-4 10-10 10H44l-14 12 2-12h-18c-6 0-10-4-10-10V28c0-6 4-10 10-10z" ${D}/><path d="M26 40v6M36 34v18M46 30v26M56 36v14M66 32v22M76 38v10" ${D}/><circle cx="114" cy="62" r="9" ${D}/><path d="M114 71v18M104 80h20M114 89l-7 12M114 89l7 12" ${D}/><g class="ic i1"><path d="M100 30c6 4 6 12 0 16M108 24c10 8 10 22 0 30" ${D}/></g>`,
    // port vision: a truck with a container passing a camera that frames its plate
    `<path d="M8 50h56v30H8z" ${D}/><path d="M16 50v30M28 50v30M40 50v30M52 50v30" ${D} stroke-width="1.6"/><path d="M64 60h18l10 10v10H64z" ${D}/><circle cx="22" cy="84" r="6" ${D}/><circle cx="78" cy="84" r="6" ${D}/><path d="M68 72h12" ${D}/><path d="M108 18h22v14h-22zM112 32l-4 8" ${D}/><path d="M108 26l-24 34M108 26l-6 40" ${D} stroke-width="1.4"/><g class="ic i1"><path d="M60 66v-4h4M86 66v-4h-4M60 76v4h4M86 76v4h-4" ${D}/></g>`,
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

  // the little AI smart speaker on the two books, drawn live: knit-fabric cylinder lit by the lamp from the left,
  // matte top with four buttons, an orange light ring that sweeps round, and a warm glow spilling onto the book.
  // Two canvases over photo pixels 1557..1687 × 776..840: the glow (screen-blended) under the speaker.
  const SPK = { x: 1557, y: 776, w: 130, h: 64, k: 3.6 };     // photo box; k = canvas px per photo px
  const mkCanvas = (cls) => {
    const c = document.createElement('canvas'); c.className = cls; c.width = SPK.w * SPK.k; c.height = SPK.h * SPK.k;
    Object.assign(c.style, { left: SPK.x + 'px', top: SPK.y + 'px', width: SPK.w + 'px', height: SPK.h + 'px' });
    stage.appendChild(c); return c.getContext('2d');
  };
  const sg = mkCanvas('room-spk-glow'), sp = mkCanvas('room-spk');
  const CX = (1622 - SPK.x) * SPK.k, BASE = (826 - SPK.y) * SPK.k, TAU = Math.PI * 2;
  const RX = 122, RY = 28, TOP = BASE - 76, BOT = BASE - 6;
  const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
  const bodyPath = (g) => { g.beginPath(); g.moveTo(CX - RX, TOP); g.lineTo(CX - RX, BOT); g.ellipse(CX, BOT, RX, RY, 0, Math.PI, 0, true); g.lineTo(CX + RX, TOP); g.closePath(); };
  // the still parts are drawn once into an offscreen canvas
  const still = document.createElement('canvas'); still.width = sp.canvas.width; still.height = sp.canvas.height;
  {
    const g = still.getContext('2d');
    const sh = g.createRadialGradient(CX, BASE + 4, 4, CX, BASE + 4, RX * 1.35); sh.addColorStop(0, 'rgba(0,0,0,.6)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; ell(g, CX, BASE + 4, RX * 1.35, RX * 0.3); g.fill();
    const sd = g.createLinearGradient(CX - RX, 0, CX + RX, 0);
    sd.addColorStop(0, '#1d1e22'); sd.addColorStop(0.22, '#4b4c52'); sd.addColorStop(0.45, '#1d1e22'); sd.addColorStop(1, '#07080a');
    g.fillStyle = sd; bodyPath(g); g.fill();
    g.save(); bodyPath(g); g.clip(); g.fillStyle = 'rgba(255,255,255,.035)';
    for (let y = TOP; y < BOT + RY; y += 3) for (let x = CX - RX; x < CX + RX; x += 3) if (((x + y) / 3) % 2 < 1) g.fillRect(x, y, 1.4, 1.4);
    g.restore();
    // soft vertical sheen where the lamp catches the fabric, and a darker band near the foot
    const sheen = g.createLinearGradient(CX - RX, 0, CX - RX * 0.2, 0);
    sheen.addColorStop(0, 'rgba(255,214,160,0)'); sheen.addColorStop(0.45, 'rgba(255,214,160,.10)'); sheen.addColorStop(1, 'rgba(255,214,160,0)');
    g.save(); bodyPath(g); g.clip(); g.fillStyle = sheen; g.fillRect(CX - RX, TOP, RX * 0.8, BOT + RY - TOP);
    const foot = g.createLinearGradient(0, BOT - 14, 0, BOT + RY); foot.addColorStop(0, 'rgba(0,0,0,0)'); foot.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = foot; g.fillRect(CX - RX, BOT - 14, RX * 2, RY + 14); g.restore();
    // rounded top edge: a lit bevel on the near-left, dark on the far side
    g.fillStyle = '#5d5e64'; ell(g, CX, TOP, RX, RY); g.fill();
    g.strokeStyle = 'rgba(255,224,180,.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(CX, TOP + 1, RX - 1, RY - 1, 0, Math.PI * 0.55, Math.PI * 1.15); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(CX, TOP, RX - 1, RY - 1, 0, Math.PI * 1.3, Math.PI * 1.95); g.stroke();
    const tg = g.createLinearGradient(CX - RX, TOP - RY, CX + RX, TOP + RY); tg.addColorStop(0, '#4f5056'); tg.addColorStop(1, '#202125');
    g.fillStyle = tg; ell(g, CX, TOP + 1, RX - 5, RY - 2); g.fill();
    // the groove the light ring sits in
    g.strokeStyle = '#0d0e10'; g.lineWidth = 10; ell(g, CX, TOP + 1, RX - 16, RY - 7); g.stroke();
    // matte texture on the top face
    g.save(); ell(g, CX, TOP + 1, RX - 5, RY - 2); g.clip(); g.fillStyle = 'rgba(255,255,255,.025)';
    for (let k = 0; k < 900; k++) g.fillRect(CX - RX + Math.random() * RX * 2, TOP - RY + Math.random() * RY * 2, 1.2, 1.2);
    g.restore();
  }
  function drawSpeaker(t) {
    sg.clearRect(0, 0, sg.canvas.width, sg.canvas.height);
    const a = 0.24 + 0.06 * Math.sin(t * 2), gr = sg.createRadialGradient(CX, BASE + 2, 4, CX, BASE + 2, RX * 1.7);
    gr.addColorStop(0, `rgba(240,150,60,${a})`); gr.addColorStop(1, 'rgba(240,150,60,0)');
    sg.fillStyle = gr; ell(sg, CX, BASE + 2, RX * 1.7, RX * 0.36); sg.fill();
    sp.clearRect(0, 0, sp.canvas.width, sp.canvas.height);
    sp.drawImage(still, 0, 0);
    const n = 48, rx = RX - 16, ry = RY - 7, y = TOP + 1;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU, head = ((a0 - t * 2) % TAU + TAU) % TAU, b = 0.25 + 0.75 * Math.exp(-head * 1.6);
      sp.strokeStyle = `rgba(245,160,70,${b})`; sp.lineWidth = 6;
      sp.shadowColor = `rgba(245,160,70,${b})`; sp.shadowBlur = 16 * b;
      sp.beginPath(); sp.ellipse(CX, y, rx, ry, 0, a0, a0 + TAU / n + 0.02); sp.stroke();
    }
    sp.shadowBlur = 0;
    [-40, -14, 14, 40].forEach((d) => { // buttons: a small dark dimple with a lit lower lip
      sp.fillStyle = '#121315'; ell(sp, CX + d, y, 8, 3.2); sp.fill();
      sp.strokeStyle = 'rgba(255,224,180,.22)'; sp.lineWidth = 1.2; sp.beginPath(); sp.ellipse(CX + d, y, 8, 3.2, 0, 0.2, Math.PI - 0.2); sp.stroke();
    });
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

  let visible = true, lastBlink = 0, odd = false;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(host);
  function tick(now) {
    requestAnimationFrame(tick);
    if (!visible) return;
    if (!reduce && (odd = !odd)) { fxFrame(now); drawSpeaker(now / 1000); } // steam + dust at ~30 fps is plenty
    if (st.snow > 0 && st.power > 0) draw(); // live static
    else if (st.power >= 1 && now - lastBlink > 530) { st.caret = !st.caret; draw(); lastBlink = now; }
  }
  requestAnimationFrame(tick);
  draw();
  document.fonts?.ready.then(draw);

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
