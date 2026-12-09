// Projects section: "Left on the desk" (design direction 03).
// Computers: a leather ring binder on the desk, one project per spread: the brief on the left page; the photo, the
// sketch and a sticky note on the right one. The section pins, and each scroll step opens the strap, turns the page
// and closes the strap again.
// Phones: a notepad held upright, bound at the top with a wire coil; each page flips up over the binding. Reduced motion (and a phone on its side): the papers as a simple stack.
import { gsap, ScrollTrigger, reduce } from '../env.js';

const VIEW = { w: 1440, h: 800 }; // the scene's visible size in design px (the design is drawn at 1440 x 800)

// One entry per project. `label` replaces "Project brief"; `pts` are the points on the paper (`{…}` is bold); `hard` and `won` go on the
// small note (leave both out for no note); `img` is public/img/work/<id>.webp (960 x 640) with `cap` written under it.
const P = [
    {
      id: "calls", n: "call agent", kind: "Inbound and outbound calls", c: "#ecc79a", dk: "#8a5a1e",
      title: "AI customer service voice agent",
      pts: [
        "Developed a {voice agent} that handles inbound and outbound customer calls",
        "Integrated {Vobiz telephony}, {Sarvam AI} speech and an {LLM} for natural conversation",
        "Centralised call management for the consulting team in {one dashboard}"
      ],
      hard: "Inbound and outbound calls", won: "One Sarvam voice agent for both",
      stack: ["Vobiz", "Sarvam AI", "LLM"], cap: "the dashboard",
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
      id: "voice", n: "voice rag", kind: "Voice assistant", c: "#ecb83e", dk: "#8a5f06",
      title: "Conversational voice RAG assistant",
      pts: [
        "Developed a {conversational AI assistant} that lets users talk to their documents",
        "Built an end-to-end {speech-to-text, RAG and text-to-speech} pipeline using Deepgram, Milvus and Gemini",
        "Enabled {natural follow-up questions} with conversation memory and low-latency voice replies"
      ],
      hard: "Waiting for the full answer", won: "Speaking sentence by sentence",
      stack: ["Voice AI", "RAG", "Deepgram"], cap: "asking a PDF",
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
      id: "phone", n: "phone detect", kind: "Computer vision", c: "#e8a25e", dk: "#9a4f10",
      title: "Real-time phone usage detection",
      pts: [
        "Developed a {computer vision system} that detects phone use in live CCTV",
        "Combined {YOLO} person detection with a {SigLIP2} classifier focused on head and hands",
        "Runs {without a GPU} and logs every event with a snapshot"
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
      id: "skin", n: "skin cancer", label: "Contribution", kind: "Deep learning", c: "#f2ae9c", dk: "#b4523b",
      title: "Skin cancer detection system",
      pts: [
        "Trained {CNN models} on augmented skin lesion images to detect and classify skin cancer",
        "Applied {transfer learning} with EfficientNet, DenseNet, ResNet and Inception to separate similar-looking lesions",
        "Used {web scraping} to collect medical information and show possible {treatments and next steps} for each result"
      ],
      hard: "Different lesions look alike", won: "Transfer learning with CNNs",
      stack: ["CNN", "Transfer learning", "Web scraping"], cap: "the web app",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 84, h: 56, t: "image" },
          { x: 144, y: 40, w: 100, h: 56, t: "CNN models" },
          { x: 290, y: 40, w: 98, h: 56, t: "cancer type" },
          { x: 290, y: 166, w: 98, h: 56, t: "web scrape" },
          { x: 144, y: 166, w: 100, h: 56, t: "next steps" }
        ],
        edges: [[98, 68, 142, 68], [244, 68, 288, 68], [339, 96, 339, 164], [290, 194, 246, 194]],
        notes: [{ x: 18, y: 258, t: "detect, then what to do next" }]
      }
    },
    {
      id: "cluster", n: "clustering", label: "Research", kind: "Machine learning · Feb 2023", c: "#ecb83e", dk: "#8a5f06",
      title: "Comparative analysis of clustering algorithms",
      pts: [
        "Compared {hierarchical and spectral clustering} on small and large datasets",
        "Evaluated both with {Silhouette, Davies-Bouldin and Adjusted Rand} scores",
        "Analysed the results to identify the {better-performing method}"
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
      title: "pgmpy open source contribution",
      pts: [
        "Contributed to a Python library for {Bayesian networks}",
        "Added {example models} for continuous data",
        "Improved the {get_cpds()} function with clearer behaviour and error messages"
      ],
      stack: ["Python", "Bayesian networks", "Unit tests"], cap: "merged!",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 88, h: 56, t: "open issue" },
          { x: 146, y: 40, w: 92, h: 56, t: "code" },
          { x: 286, y: 40, w: 102, h: 56, t: "tests" },
          { x: 286, y: 166, w: 102, h: 56, t: "review" },
          { x: 146, y: 166, w: 92, h: 56, t: "merged" }
        ],
        edges: [[102, 68, 144, 68], [238, 68, 284, 68], [337, 96, 337, 164], [286, 194, 240, 194]],
        notes: [{ x: 18, y: 258, t: "reviewed and merged" }]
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
  const PROPS = [
    '<div class="pencil" style="left:812px;top:560px;transform:rotate(-58deg)"><i class="eraser"></i><i class="ferrule"></i><i class="body"></i><i class="tip"></i></div>',
    '<div class="eraser2" style="left:922px;top:470px;transform:rotate(24deg)"></div>',
    '<div class="pen" style="left:800px;top:560px;transform:rotate(-64deg)"></div>',
    '<div class="ring" style="left:890px;top:430px"></div>'
  ];
  const points = (p) => `<ul class="pts">${p.pts.map((t) => `<li>${t.replace(/\{([^}]+)\}/g, "<b>$1</b>")}</li>`).join("")}</ul>`;
  const tags = (p) => `<div class="st">${p.stack.map((t) => `<span>${t}</span>`).join("")}</div>`;
  const noteText = (p) => `<p><b>Hard part</b>${p.hard}</p><p><b>What worked</b>${p.won}</p>`;
  const head = (p, k) => `<div class="bh"><span class="${p.label ? "lb" : ""}">${p.label || "Project brief"}</span><span>${pad(k + 1)} / ${pad(TOTAL)}</span></div>
  <h3>${p.title}</h3><p class="kd">${p.kind}</p>`;

  const heading = '<div class="d3-head"><h2>Projects</h2><p><span data-k></span><b data-n></b></p></div>';
  const marker = (scene) => (i) => {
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
      ${PROPS.join("")}
    </div>
    <div class="d3-light"></div>${heading}
  </div>`;
    const track = $(".d3-track", scene), pages = $(".pages", scene), leaf = $(".leaf", scene), cast = $(".cast", scene);
    const strap = $(".strap", scene);
    // the strap swings out while pages are turning, and back when the book is at rest
    let strapOut = false;
    function unstrap(out) {
      if (out === strapOut) return;
      strapOut = out;
      gsap.to(strap, { rotationY: out ? 168 : 0, duration: out ? 0.5 : 0.9, ease: "sine.inOut", overwrite: true });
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
    // the page between spreads k and k + 1: its front is k's right page, its back is the next left page. Each is copied
    // once (ahead of time, while the reader reads) and kept
    const copies = [];
    const copy = (k) => (copies[k] ??= strips.map((s, n) => [piece(R[k], 550 + n * SW, 550 + (n + 1) * SW), piece(L[k + 1], 550 - (n + 1) * SW, 550 - n * SW)]));
    let filled = -1;
    const fill = (k) => {
      if (filled === k) return;
      filled = k;
      const c = copy(k);
      strips.forEach((s, n) => { s.f.replaceChildren(c[n][0]); s.b.replaceChildren(c[n][1]); });
    };
    const idle = (fn) => (window.requestIdleCallback || setTimeout)(fn, { timeout: 1200 });
    // at rest on spread r: lay the next page out on the hidden leaf while the reader reads, so a turn starts with no layout
    const ready = (r) => idle(() => {
      if (moving || shown !== String(r) || r >= P.length - 1) return;
      fill(r); bend(0, 0);
      void leaf.offsetWidth;
    });
    const prepare = () => (window.requestIdleCallback || setTimeout)(() => { const k = P.findIndex((p, n) => n < P.length - 1 && !copies[n]); if (k >= 0) { copy(k); prepare(); } });
    // the leaf stays laid out (only hidden) between turns: showing it then costs no layout, so a turn starts at once
    const lift = (on) => { leaf.style.visibility = cast.style.visibility = on ? "visible" : "hidden"; };
    // t: 0 = lying on the right, 1 = lying on the left; dir: which way it is going, -1..1 (the air holds the edge back)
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
    const show = (l, r) => { L.forEach((e, k) => e.classList.toggle("on", k === l)); R.forEach((e, k) => e.classList.toggle("on", k === r)); };
    // where the book is open: 1.4 = the page between spreads 1 and 2 is 40% turned. It is pulled towards the spread the
    // scroll asks for by a soft spring, so it can turn back half way, and runs through several pages when scrolled fast
    let pos = 0, vel = 0, want = 0, cur = 0, moving = false, away = false, wait = 0, shown = "0";
    function place() {
      const k = Math.min(P.length - 2, Math.floor(pos)), t = pos - k;
      const rest = t < 0.002 ? k : t > 0.998 ? k + 1 : -1;
      const key = rest < 0 ? `${k}+` : `${rest}`;
      if (rest < 0) { fill(k); bend(t, Math.max(-1, Math.min(1, vel / 0.7))); }
      if (key !== shown) {
        shown = key;
        if (rest < 0) show(k, k + 1); else show(rest, rest);
        lift(rest < 0);
        if (rest >= 0) ready(rest);
      }
      const n = Math.round(pos);
      if (n !== cur) { cur = n; mark(n); }
    }
    function step(time, ms) {
      let dt = Math.min(0.05, ms / 1000);
      if (wait > 0) { wait -= dt; return; } // the strap opens first
      const pull = away ? 8 : 3.9;
      for (; dt > 0; dt -= 0.008) {
        const d = Math.min(0.008, dt);
        vel += (pull * pull * (want - pos) - 2 * pull * vel) * d;
        vel = Math.max(-7, Math.min(7, vel));
        pos = Math.max(0, Math.min(P.length - 1, pos + vel * d));
      }
      const gap = Math.abs(want - pos);
      if (gap < 0.07) unstrap(false);
      if (gap < 0.0025 && Math.abs(vel) < 0.03) { pos = want; vel = 0; moving = false; gsap.ticker.remove(step); }
      place();
    }
    function go(i) {
      if (i === want || i < 0 || i >= P.length) return;
      want = i;
      unstrap(true);
      if (moving) return;
      moving = true;
      wait = away ? 0 : 0.28;
      gsap.ticker.add(step);
    }
    // open at a page at once, without turning through the ones before it
    function jump(i) {
      gsap.ticker.remove(step);
      pos = want = i; vel = wait = 0; moving = false;
      unstrap(false);
      place();
    }
    const apply = () => { track.style.transform = `translate3d(${VIEW.w / 2 - 720}px,${VIEW.h / 2 - 400}px,0)`; };
    show(0, 0);
    lift(false);
    mark(0);
    apply();
    return { refresh: apply, go, jump, get i() { return cur; },
      enter() { prepare(); ready(cur); },
      away(out) { away = out; } };
  }

  // the binding: a brass wire coil. Each loop comes out of a hole punched in the pages, curls over their top edge and
  // goes into a hole in the cover board above. Loop k is at x = 24 + 22k (.pp::before punches the holes at the same x);
  // in the svg the cover's top edge is y 0 and the pages' top edge is y 34.
  function wire() {
    const xs = Array.from({ length: 17 }, (_, k) => 24 + 22 * k);
    const loop = (x) => `M${x} 46C${x - 1.5} 30 ${x - 0.5} 6 ${x + 5.5} 4.5C${x + 10.5} 3.5 ${x + 12} 9 ${x + 11} 14`;
    const d = xs.map(loop).join("");
    const holes = xs.map((x) => `<ellipse cx="${x + 11}" cy="14.5" rx="3.6" ry="2.6"/>`).join("");
    return `<svg class="pad-wire" viewBox="0 0 400 56" aria-hidden="true">
      <g class="ch">${holes}</g>
      <path d="${d}" transform="translate(1.4 2.8)" stroke="rgba(20,10,3,.45)" stroke-width="3.6"/>
      <path d="${d}" stroke="#6e5019" stroke-width="3.4"/>
      <path d="${d}" stroke="#c9a24f" stroke-width="2.3"/>
      <path d="${d}" transform="translate(-.6 -.3)" stroke="#f6e2a6" stroke-width=".9"/></svg>`;
  }
  // phones: the diary held upright, a notepad bound at the top. One project per page: the photo with its note, then
  // the brief. Scrolling flips the page up over the rings (it bends, as on computers) and the next one is underneath.
  function mountPad(scene) {
    const page = (p, k) => `<div class="pp" style="--c:${p.c};--dk:${p.dk}">
      <figure class="ppol"><img src="/img/work/${p.id}.webp" alt="" width="360" height="240" draggable="false"><figcaption>${p.cap}</figcaption><i class="tp"></i></figure>
      ${p.hard ? `<div class="pst">${noteText(p)}</div>` : ""}
      <div class="pbr">${head(p, k)}${points(p)}${tags(p)}</div></div>`;
    scene.innerHTML = `
  <div class="d3">
    <div class="d3-track"><div class="wood"></div>
      <div class="pad"><i class="pad-cover"></i>
        <div class="pad-pages">${P.map(page).join("")}<i class="pad-cast"></i><div class="pad-leaf"></div></div>
        ${wire()}
      </div>
    </div>
    <div class="d3-light"></div>${heading}
  </div>`;
    const track = $(".d3-track", scene), pad = $(".pad", scene), pages = $$(".pp", scene), leaf = $(".pad-leaf", scene), cast = $(".pad-cast", scene);
    const W = 400, K = 8; // page width, and the strips the turning page is cut into
    let PH = 700, SH = PH / K;
    // all pages are as tall as the longest one
    const measure = () => {
      pages.forEach((pg) => { pg.style.height = "auto"; pg.style.display = "flex"; }); // hidden pages measure 0
      PH = Math.ceil(Math.max(...pages.map((pg) => pg.offsetHeight)));
      pages.forEach((pg) => { pg.style.display = ""; });
      SH = PH / K;
      pages.forEach((pg) => { pg.style.height = PH + "px"; });
      $(".pad-pages", scene).style.height = PH + "px";
      strips = null; copies.length = 0; filled = -1;
      return { tall: PH + 40, taller: PH + 40 };
    };
    let strips = null;
    const build = () => {
      leaf.innerHTML = Array.from({ length: K }, () => `<div class="ps" style="height:${SH + 0.6}px"><div class="f"></div><div class="b"></div><i></i></div>`).join("");
      strips = $$(".ps", leaf).map((el) => ({ el, f: $(".f", el), veil: $("i", el) }));
    };
    // the front of the turning page: a copy of it, cut to each strip (made once per page)
    const copies = [];
    const copy = (k) => (copies[k] ??= strips.map((st, n) => { const cl = pages[k].cloneNode(true); cl.style.top = `${-n * SH}px`; return cl; }));
    let filled = -1;
    const fill = (k) => {
      if (!strips) build();
      if (filled === k) return;
      filled = k;
      const cp = copy(k);
      strips.forEach((st, n) => st.f.replaceChildren(cp[n]));
    };
    // t: 0 = lying flat, 1 = flipped over the top; dir: which way it is going (the air holds the bottom edge back)
    function bend(t, dir) {
      const base = 180 * t, curl = 70 * Math.sin(2 * Math.PI * t) - dir * 26 * Math.sin(Math.PI * t);
      const ang = (q) => Math.min(180, Math.max(0, base + curl * (q - 0.35) * 1.5));
      let y = 0, z = 0;
      strips.forEach((st, k) => {
        const a = ang((k + 0.5) / K), r = (a * Math.PI) / 180;
        st.el.style.transform = `translate3d(0,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${a.toFixed(2)}deg)`;
        st.veil.style.opacity = (0.3 * Math.sin(r)).toFixed(3);
        y += SH * Math.cos(r); z += SH * Math.sin(r);
      });
      // it leaves over the top of the pad and is gone
      leaf.style.opacity = t > 0.8 ? ((1 - t) / 0.2).toFixed(3) : "1";
      cast.style.opacity = (0.55 * Math.sin(Math.PI * Math.min(1, t * 1.25))).toFixed(3);
    }
    const mark = marker(scene);
    const show = (top, under) => pages.forEach((pg, k) => pg.classList.toggle("on", k === top || k === under));
    let pos = 0, vel = 0, want = 0, cur = 0, moving = false, away = false, shown = "";
    function place() {
      const k = Math.min(P.length - 2, Math.floor(pos)), t = pos - k;
      const rest = t < 0.002 ? k : t > 0.998 ? k + 1 : -1;
      if (rest < 0) { fill(k); bend(t, Math.max(-1, Math.min(1, vel / 0.7))); }
      const key = rest < 0 ? `${k}+` : `${rest}`;
      if (key !== shown) {
        shown = key;
        // turning: page k is drawn by the leaf, page k + 1 lies underneath
        show(rest < 0 ? -1 : rest, rest < 0 ? k + 1 : -1);
        leaf.style.display = rest < 0 ? "block" : "none";
        if (rest >= 0) cast.style.opacity = "0";
      }
      const n = Math.round(pos);
      if (n !== cur) { cur = n; mark(n); }
    }
    function step(time, ms) {
      let dt = Math.min(0.05, ms / 1000);
      const pull = away ? 8 : 4.2;
      for (; dt > 0; dt -= 0.008) {
        const d = Math.min(0.008, dt);
        vel += (pull * pull * (want - pos) - 2 * pull * vel) * d;
        vel = Math.max(-7, Math.min(7, vel));
        pos = Math.max(0, Math.min(P.length - 1, pos + vel * d));
      }
      if (Math.abs(want - pos) < 0.0025 && Math.abs(vel) < 0.03) { pos = want; vel = 0; moving = false; gsap.ticker.remove(step); }
      place();
    }
    function go(i) {
      if (i === want || i < 0 || i >= P.length) return;
      want = i;
      if (moving) return;
      moving = true;
      gsap.ticker.add(step);
    }
    function jump(i) { gsap.ticker.remove(step); pos = want = i; vel = 0; moving = false; place(); }
    const apply = () => {
      track.style.transform = "none";
      pad.style.left = `${(VIEW.w - W) / 2}px`;
      pad.style.top = `${(VIEW.mid ?? VIEW.h / 2) - PH / 2 + 14}px`;
    };
    place();
    mark(0);
    return { measure, layout() {}, refresh: apply, go, jump, get i() { return cur; },
      enter: () => (window.requestIdleCallback || setTimeout)(() => { if (!strips) build(); P.forEach((p, k) => k < P.length - 1 && copy(k)); }),
      away(out) { away = out; } };
  }

// phones / reduced motion: brief + result for each project, stacked
function listMarkup() {
  return `<div class="pd-head"><h2>Projects</h2></div><div class="pd-list">${P.map((p, k) => `
    <article class="pd-item" style="--c:${p.c};--dk:${p.dk}">
      <div class="pd-brief">${head(p, k)}<img src="/img/work/${p.id}.webp" alt="" width="960" height="640" loading="lazy">${points(p)}${tags(p)}</div>
      ${p.hard ? `<div class="pd-sticky">${noteText(p)}</div>` : ""}
    </article>`).join('')}</div>`;
}

// for the books on the hero shelf: opens project i and returns where to scroll the page to see it
export let openProject = () => null;

export function initWork() {
  const section = document.getElementById('work');
  const stage = document.getElementById('pdStage');
  const scene = document.getElementById('pdScene');
  if (!section || !stage || !scene) return;
  const phone = !matchMedia('(min-width: 900px)').matches;
  if (reduce || (phone && !matchMedia('(min-height: 500px)').matches)) {
    scene.innerHTML = listMarkup();
    openProject = (i) => scene.querySelectorAll('.pd-item')[i].getBoundingClientRect().top + scrollY - 90;
    return;
  }
  section.classList.toggle('is-phone', phone);

  section.classList.add('is-desk');
  const api = phone ? mountPad(scene) : mountBook(scene);
  const N = P.length;

  // scale the 1440 x 800 design to the screen; the scene grows to fill any extra width/height (no letterbox)
  const fit = () => {
    const W = stage.clientWidth, H = stage.clientHeight;
    // phones: the pad fits between the heading (top) and the bottom edge
    const top = 106, bottom = 26, room = H - top - bottom;
    const size = phone ? api.measure() : {};
    const k = phone ? Math.min(W / 430, room / size.tall) : Math.min(W / 1540, H / 820); // computers: room for the pencil and the pen beside the binder
    VIEW.w = W / k; VIEW.h = H / k;
    if (phone) { VIEW.mid = (top + room / 2) / k; scene.style.setProperty('--u', 1 / k); }
    Object.assign(scene.style, { width: VIEW.w + 'px', height: VIEW.h + 'px', transform: `scale(${k})` });
    api.refresh();
  };
  new ResizeObserver(fit).observe(stage); fit();
  document.fonts?.ready.then(fit); // the papers' heights change with the fonts

  // pinned: one scroll step per project, scrolling up goes back. Phones: the stage is CSS sticky inside a tall
  // section instead, so the phone's own scrolling holds it (a JS pin is applied a frame late on touch and jumps)
  if (phone) { section.classList.add('is-sticky'); section.style.setProperty('--steps', N - 1); }
  // the turning page's copies are made while the reader is still above the section, not while the page turns
  // and its pictures are decoded then too, so the book is whole the moment it comes on screen
  const decode = () => scene.querySelectorAll('img').forEach((im) => im.decode?.().catch(() => {}));
  (window.requestIdleCallback || setTimeout)(decode, { timeout: 3000 }); // soon after the page loads (a shelf book can jump here)
  ScrollTrigger.create({ trigger: section, start: 'top bottom+=150%', once: true, onEnter: () => { decode(); api.enter(); } });
  const st = ScrollTrigger.create({
    trigger: phone ? section : stage, start: 'top top', invalidateOnRefresh: true,
    end: phone ? 'bottom bottom' : () => '+=' + innerHeight * (N - 1) * 0.9, pin: !phone, anticipatePin: phone ? 0 : 1,
    onUpdate(self) { api.go(Math.round(self.progress * (N - 1))); },
    onToggle(self) { api.away?.(!self.isActive); }, // scrolled past: the book finishes turning quickly
  });
  openProject = (i) => { api.jump(i); return st.start + (st.end - st.start) * (i / (N - 1)); };
}
