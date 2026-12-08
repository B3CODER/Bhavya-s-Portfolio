// Projects section: "Left on the desk" (design direction 03).
// Computers: a leather ring binder on the desk, one project per spread: the brief on the left page; the photo, the
// sketch and a sticky note on the right one. The section pins, and each scroll step opens the strap, turns the page
// and closes the strap again.
// Phones: the same desk, held upright. The photo and the note on top, the brief under them and, if the
// screen is tall enough, the sketch at the bottom. Reduced motion (and a phone on its side): the papers as a simple stack.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { scrollToY } from '../scroll.js';

const VIEW = { w: 1440, h: 800 }; // the scene's visible size in design px (the design is drawn at 1440 x 800)

// One entry per project. `label` replaces "Project brief"; `pts` are the points on the paper; `hard` and `won` go on the
// small note (leave both out for no note); `img` is public/img/work/<id>.webp (960 x 640) with `cap` written under it.
const P = [
    {
      id: "phone", n: "phone watch", kind: "Computer vision", c: "#e8a25e", dk: "#9a4f10",
      title: "Spotting phone use on CCTV",
      pts: [
        "YOLO26 finds every person in the live camera feed",
        "SigLIP2 classifier spots phones in hand or on a call",
        "Runs without a GPU and logs each event with a snapshot"
      ],
      hard: "Phones look tiny on CCTV", won: "Zooming in on head and hands",
      stack: ["YOLO", "SigLIP2", "OpenCV"], cap: "flagged on camera",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 84, h: 56, t: "camera" },
          { x: 144, y: 40, w: 100, h: 56, t: "find people" },
          { x: 288, y: 40, w: 102, h: 56, t: "zoom hands" },
          { x: 288, y: 166, w: 102, h: 56, t: "phone check" },
          { x: 144, y: 166, w: 100, h: 56, t: "log event" }
        ],
        edges: [[98, 68, 142, 68], [244, 68, 286, 68], [339, 96, 339, 164], [288, 194, 246, 194]],
        notes: [{ x: 18, y: 258, t: "0 false alarms in 13 no-phone videos" }]
      }
    },
    {
      id: "voice", n: "voice rag", kind: "Voice assistant", c: "#ecb83e", dk: "#8a5f06",
      title: "Voice-to-voice RAG assistant",
      pts: [
        "Deepgram turns live speech into text",
        "Milvus finds the 5 best-matching document passages",
        "Gemini writes the answer and Deepgram speaks it"
      ],
      hard: "Waiting for the full answer", won: "Speaking sentence by sentence",
      stack: ["Deepgram", "Milvus", "Gemini"], cap: "asking a PDF",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 84, h: 52, t: "your voice" },
          { x: 144, y: 40, w: 96, h: 52, t: "to text" },
          { o: 1, cx: 336, cy: 66, r: 46, t: "milvus" },
          { x: 284, y: 170, w: 104, h: 52, t: "gemini" },
          { x: 144, y: 170, w: 96, h: 52, t: "to speech" },
          { x: 14, y: 170, w: 84, h: 52, t: "answer" }
        ],
        edges: [[98, 66, 142, 66], [240, 66, 288, 66], [336, 112, 336, 168], [284, 196, 242, 196], [144, 196, 100, 196]],
        notes: [{ x: 18, y: 258, t: "remembers the last 5 turns" }]
      }
    },
    {
      id: "skin", n: "skin cancer", label: "Contribution", kind: "Deep learning", c: "#f2ae9c", dk: "#b4523b",
      title: "Skin cancer detection",
      pts: [
        "Classifies skin lesion images with CNN models",
        "Transfer learning: Inception, EfficientNet, DenseNet, ResNet",
        "Flask web app with results and treatment information"
      ],
      hard: "Different lesions look alike", won: "Transfer learning with CNNs",
      stack: ["CNN", "Transfer learning", "Flask"], cap: "the web app",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 84, h: 56, t: "image" },
          { x: 144, y: 40, w: 100, h: 56, t: "CNN models" },
          { x: 290, y: 40, w: 98, h: 56, t: "cancer type" },
          { x: 290, y: 166, w: 98, h: 56, t: "web app" },
          { x: 144, y: 166, w: 100, h: 56, t: "treatments" }
        ],
        edges: [[98, 68, 142, 68], [244, 68, 288, 68], [339, 96, 339, 164], [290, 194, 246, 194]],
        notes: [{ x: 18, y: 258, t: "upload, classify, learn more" }]
      }
    },
    {
      id: "calls", n: "call agent", kind: "Inbound and outbound calls", c: "#ecc79a", dk: "#8a5a1e",
      title: "AI voice agent for customer service",
      pts: [
        "Vobiz connects inbound and outbound customer calls",
        "Sarvam AI listens and speaks; an LLM decides the reply",
        "The consulting team manages calls in one dashboard"
      ],
      hard: "Inbound and outbound calls", won: "One Sarvam voice agent for both",
      stack: ["Vobiz", "Sarvam AI", "LLM voice"], cap: "the dashboard",
      sketch: {
        nodes: [
          { x: 10, y: 50, w: 84, h: 54, t: "customer" },
          { x: 132, y: 50, w: 68, h: 54, t: "vobiz" },
          { x: 238, y: 50, w: 70, h: 54, t: "sarvam" },
          { x: 342, y: 50, w: 52, h: 54, t: "LLM" },
          { x: 222, y: 176, w: 102, h: 54, t: "dashboard" },
          { x: 48, y: 176, w: 92, h: 54, t: "the team" }
        ],
        edges: [[94, 66, 130, 66], [132, 88, 96, 88], [200, 66, 236, 66], [238, 88, 202, 88], [308, 66, 340, 66], [342, 88, 310, 88], [273, 104, 273, 174], [140, 203, 220, 203]],
        notes: [{ x: 48, y: 266, t: "calls in and calls out" }]
      }
    },
    {
      id: "cluster", n: "clustering", label: "Research", kind: "Comparative analysis · Feb 2023", c: "#ecb83e", dk: "#8a5f06",
      title: "Hierarchical vs spectral clustering",
      pts: [
        "Compared both methods on small and large datasets",
        "Scored with Silhouette, Davies-Bouldin and Adjusted Rand",
        "Analysed the results to find the better method"
      ],
      stack: ["Python", "scikit-learn", "SciPy"], cap: "two ways to group data",
      sketch: {
        nodes: [
          { x: 14, y: 106, w: 84, h: 56, t: "data", stack: 1 },
          { x: 142, y: 40, w: 108, h: 52, t: "hierarchical" },
          { x: 142, y: 176, w: 108, h: 52, t: "spectral" },
          { x: 296, y: 106, w: 92, h: 56, t: "3 metrics" }
        ],
        edges: [[108, 122, 140, 70], [108, 146, 140, 198], [250, 66, 294, 120], [250, 202, 294, 148]],
        notes: [{ x: 18, y: 264, t: "which one groups better?" }]
      }
    },
    {
      id: "pgmpy", n: "open source", label: "Open source", kind: "pgmpy, a Python library", c: "#ecc79a", dk: "#8a5a1e",
      title: "Contributing to pgmpy",
      pts: [
        "pgmpy builds Bayesian networks: models of cause and chance",
        "Added 4 example models for continuous data",
        "Made get_cpds() clearer, with better errors"
      ],
      stack: ["Python", "Bayesian nets", "Unit tests"], cap: "merged!",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 88, h: 56, t: "open issue" },
          { x: 146, y: 40, w: 92, h: 56, t: "code" },
          { x: 286, y: 40, w: 102, h: 56, t: "tests" },
          { x: 286, y: 166, w: 102, h: 56, t: "review" },
          { x: 146, y: 166, w: 92, h: 56, t: "merged" }
        ],
        edges: [[102, 68, 144, 68], [238, 68, 284, 68], [337, 96, 337, 164], [286, 194, 240, 194]],
        notes: [{ x: 18, y: 258, t: "2 pull requests merged" }]
      }
    }
  ];
const TOTAL = P.length;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, "0");
  let seed = 1;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280 - 0.5;
  const j = (v, a = 1.6) => +(v + rnd() * a * 2).toFixed(1);
    
  function box(x, y, w, h) {
    const p = [[j(x), j(y)], [j(x + w), j(y)], [j(x + w), j(y + h)], [j(x), j(y + h)]];
    return `M${p[0]} L${p[1]} L${p[2]} L${p[3]} L${p[0][0] + 5},${p[0][1] - 1.5}`;
  }
  function ring(cx, cy, r) {
    return `M${cx - r},${cy} a${r},${r * 0.96} 0 1,0 ${r * 2},2 a${r},${r} 0 1,0 ${-r * 2 + 4},-3`;
  }
  function arrow(pts) {
    const xy = [];
    for (let k = 0; k < pts.length; k += 2) xy.push([pts[k], pts[k + 1]]);
    const d = "M" + xy.map(([x, y], k) => k === 0 || k === xy.length - 1 ? `${x},${y}` : `${j(x, 1)},${j(y, 1)}`).join(" L");
    const [x1, y1] = xy[xy.length - 2], [x2, y2] = xy[xy.length - 1];
    const a = Math.atan2(y2 - y1, x2 - x1), L = 9;
    const h = `M${(x2 - L * Math.cos(a - 0.45)).toFixed(1)},${(y2 - L * Math.sin(a - 0.45)).toFixed(1)} L${x2},${y2} L${(x2 - L * Math.cos(a + 0.45)).toFixed(1)},${(y2 - L * Math.sin(a + 0.45)).toFixed(1)}`;
    return [d, h];
  }
  function sketch(p, { cls = "" } = {}) {
    seed = p.id.length * 37 + 11;
    const s = p.sketch, out = [];
    s.nodes.forEach((n) => {
      const parts = [];
      if (n.o) parts.push(ring(n.cx, n.cy, n.r));
      else {
        if (n.stack) {
          parts.push(box(n.x + 10, n.y - 10, n.w, n.h));
          parts.push(box(n.x + 5, n.y - 5, n.w, n.h));
        }
        parts.push(box(n.x, n.y, n.w, n.h));
      }
      const tx = n.o ? n.cx : n.x + n.w / 2, ty = n.o ? n.cy + 6 : n.y + n.h / 2 + 6;
      out.push(`<g class="node">${parts.map((d) => `<path class="ln" pathLength="1" d="${d}"/>`).join("")}<text class="t" x="${tx}" y="${ty}">${n.t}</text></g>`);
    });
    s.edges.forEach((e) => {
      const [d, h] = arrow(e);
      out.push(`<g class="edge"><path class="ln" pathLength="1" d="${d}"/><path class="ln" pathLength="1" d="${h}"/></g>`);
    });
    s.notes.forEach((n) => out.push(`<g class="note"><text class="n" x="${n.x}" y="${n.y}">${n.t}</text></g>`));
    return `<svg class="sk ${cls}" viewBox="0 0 400 290" aria-hidden="true"><g filter="url(#wob)">${out.join("")}</g></svg>`;
  }
  function drawSketch(gsap2, svg, { dur = 1.6, delay = 0 } = {}) {
    const tl = gsap2.timeline({ delay });
    const nodes = svg.querySelectorAll(".node"), edges = svg.querySelectorAll(".edge"), notes = svg.querySelectorAll(".note");
    gsap2.set(svg.querySelectorAll(".ln"), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap2.set(svg.querySelectorAll("text"), { opacity: 0 });
    const step = dur / (nodes.length + edges.length * 0.5 + 1);
    nodes.forEach((g, k) => {
      tl.to(g.querySelectorAll(".ln"), { strokeDashoffset: 0, duration: step * 1.1, ease: "power1.inOut", stagger: step * 0.25 }, k * step);
      tl.to(g.querySelector("text"), { opacity: 1, duration: 0.25 }, k * step + step * 0.7);
    });
    edges.forEach((g, k) => tl.to(g.querySelectorAll(".ln"), { strokeDashoffset: 0, duration: step * 0.7, ease: "power1.out", stagger: step * 0.5 }, step * (1 + k * 0.55)));
    tl.to(svg.querySelectorAll(".note text"), { opacity: 1, duration: 0.4 }, ">-0.1");
    return tl;
  }


  // phones: piles' spacing, first one, width; ruler: first mark and spacing
  const UPRIGHT = { gap: 640, x0: 170, w: 430, rx: 45, rs: 62 };
  const PROPS = [
    '<div class="pencil" style="left:812px;top:560px;transform:rotate(-58deg)"><i class="eraser"></i><i class="ferrule"></i><i class="body"></i><i class="tip"></i></div>',
    '<div class="ring" style="left:890px;top:420px"></div>',
    '<svg class="clips" style="left:904px;top:470px" viewBox="0 0 120 70"><g fill="none" stroke="#c9c9c4" stroke-width="3.2" stroke-linecap="round"><path d="M10 40 L70 12 a10 10 0 0 1 9 18 L27 54 a6 6 0 0 1 -5 -11 L66 23"/><path d="M40 62 L104 50 a10 10 0 0 0 -4 -20 L44 41 a6 6 0 0 0 2 12 L94 43" stroke="#a9b8c6"/></g></svg>',
    '<div class="eraser2" style="left:922px;top:470px;transform:rotate(24deg)"></div>',
    '<div class="pen" style="left:800px;top:560px;transform:rotate(-64deg)"></div>',
    '<div class="ring" style="left:890px;top:430px"></div>',
    '<div class="pencil" style="left:812px;top:540px;transform:rotate(-52deg)"><i class="eraser"></i><i class="ferrule"></i><i class="body"></i><i class="tip"></i></div>'
  ];
  const points = (p) => `<ul class="pts">${p.pts.map((t) => `<li>${t}</li>`).join("")}</ul>`;
  const tags = (p) => `<div class="st">${p.stack.map((t) => `<span>${t}</span>`).join("")}</div>`;
  const noteText = (p) => `<p><b>Hard part</b>${p.hard}</p><p><b>What worked</b>${p.won}</p>`;
  const head = (p, k) => `<div class="bh"><span class="${p.label ? "lb" : ""}">${p.label || "Project brief"}</span><span>${pad(k + 1)} / ${pad(TOTAL)}</span></div>
  <h3>${p.title}</h3><p class="kd">${p.kind}</p>`;
  const pile = (p, k, L) => `
  <div class="pile" style="left:${L.x0 + k * L.gap}px;--c:${p.c};--dk:${p.dk}">
    <article class="brief"><i class="clip"></i>${head(p, k)}${points(p)}${tags(p)}</article>
    <figure class="pol"><img src="/img/work/${p.id}.webp" alt="" width="360" height="240" draggable="false"><figcaption>${p.cap}</figcaption><i class="tp"></i></figure>
    <div class="graph"><h6>how it works</h6>${sketch(p)}</div>
    ${p.hard ? `<div class="sticky">${noteText(p)}</div>` : ""}
    ${PROPS[k]}
  </div>`;

  // the sketch draws itself and the note is stuck on
  const arriveOn = (el, delay = 0) => gsap.timeline({ delay }).add(drawSketch(gsap, $(".sk", el), { dur: 1.4 }), 0).fromTo($$(".sticky", el), { scale: 1.12, rotation: -9, autoAlpha: 0, y: -16 }, { scale: 1, rotation: -4, autoAlpha: 1, y: 0, duration: 0.55, ease: "back.out(1.6)" }, 0.5);

  const heading = '<div class="d3-head"><h2>Projects</h2><p><span data-k></span><b data-n></b></p></div>';
  const ruler = (x, gap) => `<nav class="ruler">${P.map((p, k) => `<button data-k="${k}" style="left:${x + k * gap}px" aria-label="${p.n}"><small>${pad(k + 1)}</small>${p.n}</button>`).join("")}<i class="mk"></i></nav>`;
  const marker = (scene) => (i) => {
    $$(".ruler button", scene).forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
    $("[data-k]", $(".d3-head", scene)).textContent = `${pad(i + 1)} / ${pad(TOTAL)}`;
    $("[data-n]", scene).textContent = P[i].n;
  };

  // computers: the binder. Page coordinates are the same 1100 x 700 box for both pages; the spine is at x = 550.
  function mountBook(scene) {
    const vars = (p) => `style="--c:${p.c};--dk:${p.dk}"`;
    scene.innerHTML = `
  <div class="d3">
    <div class="d3-track"><div class="wood"></div>
      <div class="book">
        <img class="cover" src="/img/binder.webp" alt="" width="1300" height="672" draggable="false">
        <div class="pages">${P.map((p, k) => `
          <div class="pg l" ${vars(p)}><article class="brief">${head(p, k)}${points(p)}${tags(p)}</article></div>
          <div class="pg r" ${vars(p)}><figure class="pol"><img src="/img/work/${p.id}.webp" alt="" width="360" height="240" draggable="false"><figcaption>${p.cap}</figcaption><i class="tp"></i></figure>
            <div class="graph"><h6>how it works</h6>${sketch(p)}</div>${p.hard ? `<div class="sticky">${noteText(p)}</div>` : ""}</div>`).join("")}
        </div>
        <i class="cast"></i><div class="leaf"></div>
        <img class="rings" src="/img/binder-rings.webp" alt="" width="140" height="672" draggable="false">
        <div class="strap"><img src="/img/strap.webp" alt="" width="140" height="84" draggable="false"><img class="bk" src="/img/strap-back.webp" alt="" width="140" height="84" draggable="false"></div>
      </div>
      ${PROPS[0]}${PROPS[3]}${PROPS[4]}${PROPS[5]}
    </div>
    <div class="d3-light"></div>${heading}
  </div>`;
    const track = $(".d3-track", scene), pages = $(".pages", scene), leaf = $(".leaf", scene), cast = $(".cast", scene);
    const strap = $(".strap", scene);
    let strapTl = null;
    // the strap: its button pops open and it swings out, waits while the page turns, then swings back and snaps shut
    function unstrap(open, turned) {
      strapTl?.kill();
      strapTl = gsap.timeline();
      if (!open) strapTl.to(strap, { scale: 0.96, duration: 0.16, ease: "sine.out" });
      strapTl.to(strap, { scale: 1, rotationY: 168, duration: open ? 0.3 : 0.75, ease: "sine.inOut" })
        .to(strap, { rotationY: 0, duration: 0.8, ease: "sine.inOut" }, turned)
        .to(strap, { scale: 0.97, duration: 0.12, ease: "sine.out" }).to(strap, { scale: 1, duration: 0.35, ease: "sine.inOut" });
    }
    // the turning page is paper, not a board: it is cut into narrow strips that each take a slightly different angle, so
    // it curls up from its outer edge, bows over the rings, and its edge falls last
    const K = 12, SW = 48; // strips, and the width of one (together a little wider than the page: the sticky note overhangs)
    leaf.innerHTML = Array.from({ length: K }, (_, k) => `<div class="lf" style="width:${SW}px"><div class="sd f"><div class="face f" style="left:${-k * SW}px"></div></div><div class="sd b"><div class="face b" style="left:${(k + 1) * SW - 550}px"></div></div><i></i><i></i></div>`).join("");
    const strips = $$(".lf", leaf).map((el) => ({ el, f: $(".face.f", el), b: $(".face.b", el), veil: $$(":scope > i", el) }));
    const turn = { t: 0 };
    // a copy of a page with only the things that show between two edges (with room for their tilt and shadow)
    const piece = (pg, from, to) => {
      const c = pg.cloneNode(false);
      c.classList.add("on");
      [...pg.children].forEach((el) => { if (el.offsetLeft - 26 < to && el.offsetLeft + el.offsetWidth + 26 > from) c.append(el.cloneNode(true)); });
      return c;
    };
    // puts the page between spreads lo and hi on the leaf: its front is lo's right page, its back is hi's left page
    let filled = "";
    const fill = (lo, hi) => {
      if (filled === `${lo}-${hi}`) return;
      filled = `${lo}-${hi}`;
      const parts = strips.map((s, k) => [piece(R[lo], 550 + k * SW, 550 + (k + 1) * SW), piece(L[hi], 550 - (k + 1) * SW, 550 - k * SW)]);
      strips.forEach((s, k) => { s.f.replaceChildren(parts[k][0]); s.b.replaceChildren(parts[k][1]); });
    };
    // the next page is prepared while this one is being read, so that the turn starts without a hitch
    const prepare = () => (window.requestIdleCallback || setTimeout)(() => { if (!busy && cur < P.length - 1) { if (arr?.isActive()) arr.then(prepare); else { fill(cur, cur + 1); bend(0, 1); lift(true); } } }); // lies on top, looking just like the page under it
    const lift = (on) => { leaf.style.display = on ? "block" : "none"; leaf.style.visibility = cast.style.visibility = on ? "visible" : "hidden"; };
    // t: 0 = lying on the right, 1 = lying on the left; dir: which way it is going (the air holds the edge back)
    function bend(t, dir) {
      const base = 180 * t, curl = 62 * Math.sin(2 * Math.PI * t) - dir * 24 * Math.sin(Math.PI * t);
      const ang = (s) => Math.min(180, Math.max(0, base + curl * (s - 0.38) * 1.5)) * Math.PI / 180;
      let x = 0, z = 0, tipX = 0, tipZ = 0;
      strips.forEach((s, k) => {
        const a = ang((k + 0.5) / K), a0 = ang(k / K), a1 = ang((k + 1) / K);
        s.el.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-a * 180 / Math.PI).toFixed(2)}deg)`;
        x += SW * Math.cos(a); z += SW * Math.sin(a);
        // light comes from the left: the back of the page is in shade while it stands
        const lit = (v) => 0.26 * Math.sin(v), shade = (v) => 0.4 * Math.sin(v) ** 0.7;
        // (a pair of veils per strip, fading left and right, on whichever side of it faces the reader)
        const back = x * Math.sin(a) + (2600 - z) * Math.cos(a) < 0, tone = back ? shade : lit;
        s.veil.forEach((v, n) => { v.style.transform = `translateZ(${back ? "-" : ""}.${n + 5}px)`; v.style.opacity = tone(n ? a1 : a0).toFixed(2); });
        if (k === 10) { tipX = x; tipZ = z; }
      });
      // its shadow on the pages underneath
      const reach = Math.max(-1, Math.min(1, (tipX + tipZ * 0.45) / 500));
      cast.style.transform = `scaleX(${reach.toFixed(3)})`;
      cast.style.opacity = Math.min(1, tipZ / 160).toFixed(3);
    }
    const L = $$(".pg.l", scene), R = $$(".pg.r", scene), mark = marker(scene);
    let cur = 0, tl = null, arr = null;
    const show = (l, r) => { L.forEach((e, k) => e.classList.toggle("on", k === l)); R.forEach((e, k) => e.classList.toggle("on", k === r)); };
    // one page turn at a time: if the reader scrolls on, the turn hurries up and the next one follows it
    let busy = false, want = 0;
    function go(i) {
      want = i;
      if (busy) { if (i !== cur) gsap.to(tl, { timeScale: 2.2, duration: 0.3 }); return; }
      if (i === cur || i < 0 || i >= P.length) return;
      if (arr) arr.progress(1);
      busy = true;
      const fwd = i > cur, from = cur;
      cur = i;
      mark(i);
      // the leaf carries the right page of the earlier spread on its front, and the left page of the later one on its back
      const lo = fwd ? from : i, hi = fwd ? i : from;
      show(lo, hi);
      fill(lo, hi);
      bend(fwd ? 0 : 1, fwd ? 1 : -1);
      lift(true);
      const open = gsap.getProperty(strap, "rotationY") > 90; // still open from the last turn
      const t0 = open ? 0.12 : 0.45, D = 1.7;
      unstrap(open, t0 + D - 0.2);
      // the sketch waits, blank, until the page has nearly landed (drawing it during the turn makes the turn stutter)
      arr = fwd ? arriveOn(R[i], t0 + D) : null;
      tl = gsap.timeline({ onComplete() { show(i, i); lift(false); busy = false; if (want !== cur) go(want); else prepare(); } })
        .fromTo(turn, { t: fwd ? 0 : 1 }, { t: fwd ? 1 : 0, duration: D, ease: "sine.inOut", onUpdate: () => bend(turn.t, fwd ? 1 : -1) }, t0);
    }
    const apply = () => { track.style.transform = `translate3d(${VIEW.w / 2 - 720}px,${VIEW.h / 2 - 400}px,0)`; };
    show(0, 0);
    lift(false);
    mark(0);
    apply();
    return { refresh: apply, go, get i() { return cur; }, enter() { if (!tl?.isActive()) arr = arriveOn(R[cur]); prepare(); } };
  }

  // phones: the piles, side by side on the desk; the camera pans between them
  function mountPiles(scene) {
    const P2 = P, L = UPRIGHT;
    scene.innerHTML = `
  <div class="d3">
    <div class="d3-track" style="width:${L.x0 * 2 + P2.length * L.gap}px"><div class="wood"></div>${P2.map((p, k) => pile(p, k, L)).join("")}</div>
    <div class="d3-light"></div>
    ${heading}${ruler(L.rx, L.rs)}
  </div>`;
    const track = $(".d3-track", scene), piles = $$(".pile", scene), btns = $$(".ruler button", scene), mk = $(".ruler .mk", scene);
    // where the camera stops, one per project (cy: the middle of the papers, set by layout())
    const stops = piles.map((pl, p) => ({ p, cx: L.x0 + p * L.gap + L.w / 2, cy: 400 }));
    // how tall the papers are with and without the sketch; the sketch goes under each project's brief
    let bottoms = [];
    const measure = () => {
      bottoms = piles.map((pl) => { const b = $(".brief", pl); const y = b.offsetTop + b.offsetHeight; pl.style.setProperty("--gy", `${y}px`); return y; });
      const tall = Math.max(...bottoms) + 12;
      return { tall, taller: tall + 196 };
    };
    function layout(withSketch) {
      scene.classList.toggle("no-sketch", !withSketch);
      stops.forEach((st, k) => { st.cy = (bottoms[k] + (withSketch ? 208 : 12)) / 2; });
      Object.assign(cam, { cx: stops[cur].cx, cy: stops[cur].cy });
    }
    const cam = { cx: stops[0].cx, cy: stops[0].cy, s: 1 };
    const apply = () => {
      track.style.transform = `translate3d(${VIEW.w / 2}px,${VIEW.mid ?? VIEW.h / 2}px,0) scale(${cam.s}) translate3d(${-cam.cx}px,${-cam.cy}px,0)`;
    };
    let cur = 0, tl = null, arr = null;
    const mark = marker(scene);
    const arrive = (i) => arriveOn(piles[i]);
    function go(i) {
      if (i === cur || i < 0 || i >= stops.length) return;
      if (tl) tl.progress(1);
      if (arr) arr.progress(1);
      const n = Math.abs(i - cur), D = 0.85 + 0.12 * n;
      const to = stops[i];
      cur = i;
      mark(to.p);
      tl = gsap.timeline().to(cam, { cx: to.cx, cy: to.cy, duration: D, ease: "power2.inOut", onUpdate: apply }, 0).to(cam, { s: n > 1 ? 0.62 : 0.78, duration: D / 2, ease: "power2.out", onUpdate: apply }, 0).to(cam, { s: 1, duration: D / 2, ease: "power2.inOut", onUpdate: apply }, D / 2).to(mk, { left: L.rx + to.p * L.rs, duration: D, ease: "power2.inOut" }, 0).call(() => {
        arr = arrive(to.p);
      }, null, D - 0.35);
    }
    btns.forEach((b) => b.addEventListener("click", () => go(+b.dataset.k)));
    apply();
    mark(0);
    gsap.set(mk, { left: L.rx });
    return { measure, layout, refresh: () => apply(), go, get i() {
      return cur;
    }, enter() {
      if (tl) tl.progress(1);
      if (arr) arr.progress(1);
      arr = arrive(cur);
    } };
  }


// phones / reduced motion: brief + result for each project, stacked
function listMarkup() {
  return `<div class="pd-head"><h2>Projects</h2></div><div class="pd-list">${P.map((p, k) => `
    <article class="pd-item" style="--c:${p.c};--dk:${p.dk}">
      <div class="pd-brief">${head(p, k)}<img src="/img/work/${p.id}.webp" alt="" width="960" height="640" loading="lazy">${points(p)}${tags(p)}</div>
      ${p.hard ? `<div class="pd-sticky">${noteText(p)}</div>` : ""}
    </article>`).join('')}</div>`;
}

export function initWork() {
  const section = document.getElementById('work');
  const stage = document.getElementById('pdStage');
  const scene = document.getElementById('pdScene');
  if (!section || !stage || !scene) return;
  const phone = !matchMedia('(min-width: 900px)').matches;
  if (reduce || (phone && !matchMedia('(min-height: 500px)').matches)) { scene.innerHTML = listMarkup(); return; }
  section.classList.toggle('is-phone', phone);

  section.classList.add('is-desk');
  const api = phone ? mountPiles(scene) : mountBook(scene);
  const N = P.length;

  // scale the 1440 x 800 design to the screen; the scene grows to fill any extra width/height (no letterbox)
  const fit = () => {
    const W = stage.clientWidth, H = stage.clientHeight;
    // phones: the papers fit between the header with the heading (top) and the ruler (bottom); the sketch is left out
    // where it would make the text too small to read
    const top = 106, bottom = 74, room = H - top - bottom;
    const size = phone ? api.measure() : {};
    const full = room / size.taller >= 0.8;
    const k = phone ? Math.min(W / 430, room / (full ? size.taller : size.tall)) : Math.min(W / 1540, H / 820); // computers: room for the pencil and the pen beside the binder
    if (phone) api.layout(full);
    VIEW.w = W / k; VIEW.h = H / k;
    if (phone) { VIEW.mid = (top + room / 2) / k; scene.style.setProperty('--u', 1 / k); }
    Object.assign(scene.style, { width: VIEW.w + 'px', height: VIEW.h + 'px', transform: `scale(${k})` });
    api.refresh();
  };
  new ResizeObserver(fit).observe(stage); fit();
  document.fonts?.ready.then(fit); // the papers' heights change with the fonts

  // pinned: one scroll step per project, scrolling up goes back
  let entered = false;
  const st = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: () => '+=' + innerHeight * (N - 1) * (phone ? 0.7 : 0.9), pin: true, invalidateOnRefresh: true,
    onEnter: () => { if (!entered) { entered = true; api.enter(); } },
    onUpdate(self) { const i = Math.round(self.progress * (N - 1)); api.go(i); },
  });
  // the ruler scrolls the page to that project, so the scroll position and the desk stay in step
  scene.querySelectorAll('.ruler button').forEach((b) => b.addEventListener('click', () => {
    scrollToY(st.start + (st.end - st.start) * (+b.dataset.k / (N - 1)));
  }));
}
