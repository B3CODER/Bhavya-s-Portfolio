// Projects section: "Left on the desk" (design direction 03).
// Looking down at the desk, each project is the pile it left behind: the brief on a clipboard, a polaroid of the
// product, the system sketched on graph paper and a sticky note with the result, plus a few desk props.
// Desktop: the section pins and each scroll step pans the camera to the next pile (it lifts a little between piles);
// the sketch draws itself and the sticky note lands. The ruler along the bottom is the menu.
// Phones / reduced motion: the same papers as a simple stack, one project after another.
import { gsap, ScrollTrigger, reduce } from '../env.js';
import { scrollToY } from '../scroll.js';

const VIEW = { w: 1440, h: 800 }; // the scene's visible size in design px (the design is drawn at 1440 x 800)

const P = [
    {
      id: "barsiq",
      n: "barsiq ai",
      kind: "Agentic tool calling",
      c: "#ecb83e",
      cloth: "#9a8462",
      foil: "#2a1a10",
      spine: "img/books/b1.webp",
      date: "14 Mar 2025",
      page: "p. 12",
      time: "21:00",
      title: "One agent, 27 live tools",
      lede: "Fans ask anything about a match or a player. A Claude agent on AWS Bedrock reads the question, picks the right live Opta tools and answers in about a second, from fresh data instead of memory.",
      hard: "With 27 tools the agent kept calling three when one was enough. I {rewrote every tool description} around the one question it answers.",
      more: "Each tool is a live call to the Opta match feed: fixtures, player stats, live scores and 24 more. The agent plans which ones a question needs, calls them in parallel where it can, and writes the answer only from what comes back.",
      note: "the wrong tool was worse than a slow one",
      res: ["27", "live tools behind one agent"],
      big: "27",
      sticky: "27 tools",
      stack: ["Claude", "AWS Bedrock", "Opta"],
      toc: [["The question", 3], ["Planning the calls", 9], ["Twenty-seven tools", 14], ["Answers from live data", 22]],
      ticker: "27 live data tools · one Claude agent on AWS Bedrock · answers in about a second · fresh Opta data, not memory",
      sketch: {
        nodes: [
          { x: 14, y: 128, w: 84, h: 44, t: "question" },
          { x: 142, y: 116, w: 104, h: 68, t: "claude" },
          { x: 290, y: 38, w: 100, h: 38, t: "fixtures()" },
          { x: 290, y: 104, w: 100, h: 38, t: "stats()" },
          { x: 290, y: 170, w: 100, h: 38, t: "+ 25 more" },
          { x: 142, y: 236, w: 104, h: 44, t: "answer" }
        ],
        edges: [[98, 150, 140, 150], [246, 136, 288, 60], [246, 150, 288, 123], [246, 164, 288, 189], [340, 208, 340, 258, 248, 258]],
        notes: [{ x: 262, y: 286, t: "27 live tools" }]
      }
    },
    {
      id: "custama",
      n: "custama",
      kind: "Retrieval for customer support",
      c: "#f2ae9c",
      cloth: "#a39a80",
      foil: "#2a1a10",
      spine: "img/books/b2.webp",
      date: "2 Aug 2025",
      page: "p. 31",
      time: "21:30",
      title: "Answers in 3 minutes, not 10",
      lede: "Support teams were searching a company’s own website by hand. Playwright crawls the site, Voyage AI embeds every page into Milvus, and customers get an answer with the pages it came from.",
      hard: "Splitting pages every 500 tokens cut answers in half. {Splitting by the page’s own headings} kept every answer in one piece.",
      more: "Playwright walks the whole site, including pages behind menus and tabs. Each page is split along its own headings, embedded with Voyage AI and stored in Milvus; a reranker keeps the best three passages, and every sentence of the answer points back to one of them.",
      note: "split by heading, not by size",
      res: ["10 → 3", "minutes to answer a customer question"],
      big: "10→3",
      sticky: "10 → 3 min",
      stack: ["Playwright", "Voyage AI", "Milvus"],
      toc: [["Crawling the site", 3], ["Splitting by heading", 8], ["Voyage AI and Milvus", 13], ["Answers with sources", 19]],
      ticker: "answers in 3 minutes, not 10 · 1,248 pages crawled with Playwright · Voyage AI + Milvus · every answer cites its page",
      sketch: {
        nodes: [
          { x: 14, y: 30, w: 82, h: 96, t: "site", stack: 1 },
          { x: 150, y: 52, w: 96, h: 52, t: "voyage" },
          { o: 1, cx: 330, cy: 78, r: 46, t: "milvus" },
          { x: 14, y: 200, w: 86, h: 44, t: "question" },
          { x: 150, y: 196, w: 150, h: 56, t: "answer + [1][2]" }
        ],
        edges: [[96, 78, 148, 78], [246, 78, 282, 78], [100, 222, 148, 222], [330, 124, 330, 224, 302, 224]],
        notes: [{ x: 108, y: 70, t: "crawl" }]
      }
    },
    {
      id: "assure",
      n: "assure ai",
      kind: "Document agents for insurance",
      c: "#7ebec0",
      cloth: "#9a5a26",
      foil: "#f3d9a2",
      spine: "img/books/b3.webp",
      date: "9 Oct 2025",
      page: "p. 47",
      time: "22:00",
      title: "Case files in, reports out",
      lede: "Adjusters spent hours reading scanned claim files. A chain of agents on AWS Bedrock reads every scan, pulls out the facts, checks them against the policy and writes the case report.",
      hard: "Phone photos of documents broke the OCR. Each page now {runs through OCR twice} and the agent flags any field where the two reads disagree.",
      more: "A case arrives as a pile: claim forms, police reports, invoices, phone photos. OCR reads every page, an extraction agent turns it into dates, amounts and people, a coverage agent checks the claim against the policy, and a last agent writes the report the adjuster signs.",
      note: "bad scans: read twice, compare",
      res: ["4", "agents, from scanned files to a finished report"],
      big: "4",
      sticky: "4 agents",
      stack: ["AWS Bedrock", "OCR", "multi-step agents"],
      toc: [["A pile of scans", 3], ["Reading them twice", 7], ["Checking the policy", 12], ["Writing the report", 18]],
      ticker: "case files in, reports out · 4 agents on AWS Bedrock · OCR read twice and compared · ready for the adjuster",
      sketch: {
        nodes: [
          { x: 14, y: 46, w: 76, h: 92, t: "scans", stack: 1 },
          { x: 134, y: 22, w: 104, h: 40, t: "OCR ×2" },
          { x: 134, y: 86, w: 104, h: 40, t: "extract" },
          { x: 134, y: 150, w: 104, h: 40, t: "coverage" },
          { x: 282, y: 62, w: 104, h: 128, t: "report" }
        ],
        edges: [[90, 90, 132, 44], [186, 62, 186, 84], [186, 126, 186, 148], [238, 170, 280, 146]],
        notes: [{ x: 18, y: 236, t: "4 agents, one case" }]
      }
    },
    {
      id: "guidy",
      n: "guidy",
      kind: "Real-time voice assistant",
      c: "#f8d2c8",
      cloth: "#5b3d26",
      foil: "#ecd19a",
      spine: "img/books/b4.webp",
      date: "20 Jan 2026",
      page: "p. 63",
      time: "22:30",
      title: "A guide you can talk to",
      lede: "Visitors speak to the website instead of clicking through it. Guidy listens, answers from the site’s own pages with Gemini, then acts: it opens pages and fills in forms for you.",
      hard: "A spoken reply that takes two seconds feels rude. {Starting the voice reply before the answer was finished} brought it under a second.",
      more: "Speech is turned into text while the visitor is still talking. Gemini answers from the site’s own pages, held in Redis with the visitor’s session, and can act on the page: open it, fill a form, press a button. The reply is spoken back before it is fully written.",
      note: "under a second or it feels rude",
      res: ["3", "jobs in one voice: answer, navigate, fill forms"],
      big: "3",
      sticky: "talks, clicks, fills",
      stack: ["Speech to text", "Gemini", "Redis", "Text to speech"],
      toc: [["Listening", 3], ["Answering from the site", 8], ["Acting on the page", 13], ["Speaking back", 19]],
      ticker: "a guide you can talk to · speech to text → Gemini + RAG → speech · opens pages and fills forms · replies in under a second",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 84, h: 44, t: "voice" },
          { x: 140, y: 40, w: 100, h: 44, t: "to text" },
          { x: 282, y: 30, w: 106, h: 64, t: "gemini + rag" },
          { x: 282, y: 152, w: 106, h: 52, t: "click · fill" },
          { x: 140, y: 156, w: 100, h: 44, t: "to speech" },
          { x: 14, y: 156, w: 84, h: 44, t: "reply" }
        ],
        edges: [[98, 62, 138, 62], [240, 62, 280, 62], [335, 94, 335, 150], [282, 178, 242, 178], [140, 178, 100, 178]],
        notes: [{ x: 150, y: 250, t: "under a second" }]
      }
    },
    {
      id: "port",
      n: "port vision",
      kind: "Computer vision at EY",
      c: "#d83a2e",
      cloth: "#3a2c22",
      foil: "#e6c98e",
      spine: "img/books/b5.webp",
      date: "18 Jul 2024",
      page: "p. 4",
      time: "23:00",
      title: "Reading plates at the port gate",
      lede: "Gate staff wrote truck plates and container numbers down by hand. Cameras at the gate now read both in real time, match them against the gate log and raise an alert when something does not add up.",
      hard: "The first version failed at night: headlight glare washed out the plates. {Reading several frames per truck} made night as reliable as day.",
      more: "Cameras at the gate read each truck’s number plate and container ID from several frames, match both against the gate log and raise an alert on anything unauthorised. Interviews with the port team decided what “good” meant before any model was trained.",
      note: "night glare broke version one",
      res: ["−30%", "truck turnaround time, and 40% better theft detection"],
      big: "−30%",
      sticky: "−30% wait",
      stack: ["OpenCV", "Python", "real-time alerts"],
      toc: [["The gate", 3], ["Plates at night", 9], ["Matching the log", 14], ["Alerts", 20]],
      ticker: "truck turnaround cut by 30% · theft detection up 40% · plates and container IDs read in real time · built at EY",
      sketch: {
        nodes: [
          { x: 14, y: 40, w: 90, h: 56, t: "gate cam" },
          { x: 148, y: 40, w: 96, h: 56, t: "detect" },
          { x: 288, y: 40, w: 100, h: 56, t: "read IDs" },
          { x: 288, y: 170, w: 100, h: 52, t: "match log" },
          { x: 148, y: 170, w: 96, h: 52, t: "alert" }
        ],
        edges: [[104, 68, 146, 68], [244, 68, 286, 68], [338, 96, 338, 168], [288, 196, 246, 196]],
        notes: [{ x: 18, y: 252, t: "3 frames per truck" }]
      }
    }
  ];


  const DK = { barsiq: "#9a6b06", custama: "#b4523b", assure: "#2b7a7c", guidy: "#a5564e", port: "#c2332a" };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, "0");
  const hl = (s, cls = "hl") => s.replace(/\{([^}]+)\}/g, `<mark class="${cls}">$1</mark>`);
  const plain = (s) => s.replace(/[{}]/g, "");
  const bar = (title, tag) => `<div class="sh-bar"><i></i><i></i><i></i><span>${title}</span><em>${tag}</em></div>`;
  const SHOTS = {
    barsiq: () => `
    ${bar("barsiq.ai/match-centre", "barsiq ai")}
    <div class="sh-body">
  <div class="sh-q">Who has the most assists for us this season?</div>
  <div class="plan"><b>plan</b><span class="tool">season_stats()</span><span class="tool">player_assists()</span><span class="muted">25 other tools not needed</span></div>
  <div class="ans"><span class="av">b</span><p><b>No. 7 leads with 11 assists</b> in 28 games. No. 8 is next on 8, then No. 11 on 7.</p></div>
  <div class="bars"><div><span>No. 7</span><s style="width:100%"></s><b>11</b></div><div><span>No. 8</span><s style="width:73%"></s><b>8</b></div><div><span>No. 11</span><s style="width:64%"></s><b>7</b></div></div>
  <div class="sh-foot"><span>live Opta data</span><span>answered in 0.9 s</span></div>
    </div>`,
    custama: () => `
    ${bar("help.northwind.co", "custama")}
    <div class="sh-body">
  <div class="sh-q">How do I change my billing date?</div>
  <div class="ans">Open <b>Settings › Billing</b> and pick a new date under <b>Billing cycle</b><sup>1</sup>. The new date applies from your next invoice<sup>2</sup>.</div>
  <div class="src"><div><b>1</b>Change your billing date<small>/help/billing/cycle</small></div><div><b>2</b>When changes apply<small>/help/invoices/changes</small></div></div>
  <div class="sh-foot"><span>searched 1,248 pages</span><span>3 passages used</span></div>
    </div>`,
    assure: () => `
    ${bar("assure.ai/cases/CL-20418", "assure ai")}
    <div class="sh-body">
  <div class="scans">
    <div class="scan" style="--r:-2deg"><i style="width:80%"></i><i></i><i style="width:60%"></i><i></i><small>claim form</small></div>
    <div class="scan" style="--r:1.5deg"><i style="width:70%"></i><i></i><i style="width:85%"></i><small>police report</small></div>
    <div class="scan" style="--r:-1deg"><i style="width:50%"></i><i></i><i></i><i style="width:40%"></i><small>invoice · photo</small></div>
  </div>
  <div>
    <h4>Case report <em>ready for adjuster</em></h4>
    <dl><dt>Claimant</dt><dd>R. Mehta</dd><dt>Date of loss</dt><dd>3 Sep 2025</dd><dt>Amount claimed</dt><dd>₹2,40,000</dd><dt>Policy covers it</dt><dd class="ok">Yes, section 4.2</dd><dt>Documents</dt><dd>14 pages, 3 files</dd></dl>
    <div class="flag"><b>Check:</b> the invoice total read two ways (₹2,40,000 and ₹2,10,000). See page 3.</div>
  </div>
    </div>`,
    guidy: () => `
    ${bar("northwind.co/demo", "guidy")}
    <div class="sh-body">
  <div class="form"><h4>Book a demo</h4>
    <div class="fld">Name<b>Priya Shah</b></div><div class="fld">Day<b>Thursday 22 Jan</b></div><div class="fld">Time<b>3:00 pm</b></div><div class="fld">Team<b>12 people</b></div>
    <span class="btn">Book demo</span></div>
  <div class="voice">
    <div class="orb"><i></i>guidy is listening</div>
    <div class="wave">${[14, 22, 10, 26, 18, 24, 12, 20, 9, 16, 23, 13].map((h, k) => `<s style="--h:${h}px;--d:${-k * 0.13}s"></s>`).join("")}</div>
    <div class="said"><small>you</small>“Book me a demo for Thursday afternoon, we’re twelve people.”</div>
    <div class="said"><small>guidy</small>Done. Thursday at 3 pm, I’ve filled in the form for you.</div>
  </div>
    </div>`,
    port: () => `
    ${bar("GATE 2 · CAM 04", "● REC 02:14:09")}
    <svg viewBox="0 0 480 258" preserveAspectRatio="xMidYMid slice">
  <defs><radialGradient id="hlg"><stop offset="0" stop-color="#fff7d6"/><stop offset=".25" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
  <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2226"/><stop offset="1" stop-color="#0b0d0e"/></linearGradient></defs>
  <rect width="480" height="258" fill="#0e1214"/><rect y="186" width="480" height="72" fill="url(#gnd)"/>
  <path d="M0 186H480" stroke="#2c3438"/><path d="M40 258L150 186M440 258L330 186" stroke="#3a4448" stroke-dasharray="10 9"/>
  <rect x="110" y="34" width="262" height="98" fill="#3a2f2a"/>
  ${Array.from({ length: 22 }, (_, k) => `<rect x="${116 + k * 11.6}" y="38" width="5" height="90" fill="#45372f"/>`).join("")}
  <rect x="122" y="44" width="104" height="20" fill="#d9ccb2"/><text x="128" y="59" font-family="JetBrains Mono" font-weight="700" font-size="12.5" fill="#1d1a17">MSKU 482193 7</text>
  <rect x="178" y="118" width="128" height="80" rx="5" fill="#53606a"/><rect x="190" y="126" width="104" height="34" rx="3" fill="#1b2328"/>
  <rect x="186" y="166" width="112" height="9" fill="#3d474e"/><rect x="214" y="178" width="56" height="15" fill="#e8e1cc"/>
  <text x="242" y="189.5" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="9.5" fill="#1d1a17">GJ12AT4471</text>
  <rect x="172" y="196" width="18" height="22" fill="#121517"/><rect x="294" y="196" width="18" height="22" fill="#121517"/>
  <circle cx="192" cy="178" r="34" fill="url(#hlg)"/><circle cx="292" cy="178" r="34" fill="url(#hlg)"/>
  <g fill="none" stroke="#ff4d3d" stroke-width="2"><rect x="116" y="38" width="116" height="30"/><rect x="208" y="172" width="68" height="27"/></g>
  <g font-family="JetBrains Mono" font-weight="600" font-size="10"><rect x="116" y="70" width="120" height="16" fill="#ff4d3d"/><text x="121" y="81.5" fill="#fff">container 0.97</text>
  <rect x="208" y="201" width="86" height="16" fill="#ff4d3d"/><text x="213" y="212.5" fill="#fff">plate 0.94</text></g>
  <rect x="0" y="0" width="480" height="3" fill="#ff4d3d" opacity=".55"><animate attributeName="y" values="0;255;0" dur="3.2s" repeatCount="indefinite"/></rect>
    </svg>
    <div class="reads"><span>GJ 12 AT 4471 in gate log</span><span>MSKU 482193 7 booked</span><small>3 frames</small></div>`
  };
  let seed = 1;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280 - 0.5;
  const j = (v, a = 1.6) => +(v + rnd() * a * 2).toFixed(1);
    
  function shot(p) {
    return `<div class="shot sh-${p.id}" style="--c:${p.c};--dk:${DK[p.id]}">${SHOTS[p.id]()}</div>`;
  }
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


  const GAP = 1180;
  const X0 = 170;
  const CAP2 = { barsiq: "match centre", custama: "help widget, live", assure: "case report", guidy: "it fills the form", port: "gate cam, 2 am" };
  const PROPS = [
    '<div class="pencil" style="left:880px;top:560px;transform:rotate(-58deg)"><i class="eraser"></i><i class="ferrule"></i><i class="body"></i><i class="tip"></i></div>',
    '<div class="ring" style="left:900px;top:380px"></div>',
    '<svg class="clips" style="left:900px;top:430px" viewBox="0 0 120 70"><g fill="none" stroke="#c9c9c4" stroke-width="3.2" stroke-linecap="round"><path d="M10 40 L70 12 a10 10 0 0 1 9 18 L27 54 a6 6 0 0 1 -5 -11 L66 23"/><path d="M40 62 L104 50 a10 10 0 0 0 -4 -20 L44 41 a6 6 0 0 0 2 12 L94 43" stroke="#a9b8c6"/></g></svg>',
    '<div class="eraser2" style="left:930px;top:420px;transform:rotate(24deg)"></div>',
    '<div class="pen" style="left:860px;top:560px;transform:rotate(-64deg)"></div>'
  ];
  const pile = (p, k) => `
  <div class="pile" style="left:${X0 + k * GAP}px;--c:${p.c};--dk:${DK[p.id]}">
    <article class="brief"><i class="clip"></i>
  <div class="bh"><span>Project brief</span><span>${pad(k + 1)} / 05</span></div>
  <h3>${p.title}</h3>
  <p class="kd">${p.n} · ${p.kind}</p>
  <p class="ld">${p.lede}</p>
  <h5>The hard part</h5>
  <p class="hd">${hl(p.hard, "")}</p>
  <p class="scrawl">${p.note}</p>
  <div class="st">${p.stack.map((s) => `<span>${s}</span>`).join("")}</div>
    </article>
    <figure class="pol"><div class="ph">${shot(p)}</div><figcaption>${CAP2[p.id]}</figcaption><i class="tp"></i></figure>
    <div class="graph"><h6>how it works</h6>${sketch(p)}</div>
    <div class="sticky ${p.id}"><b data-len="${p.res[0].length > 4 ? "l" : p.res[0].length > 2 ? "m" : "s"}">${p.res[0]}</b><span>${p.res[1]}</span></div>
    ${PROPS[k]}
  </div>`;
    
  function mount3(scene, P2, { onChange }) {
    scene.innerHTML = `
  <div class="d3">
    <div class="d3-track"><div class="wood"></div>${P2.map(pile).join("")}</div>
    <div class="d3-light"></div>
    <div class="d3-head"><h2>Projects</h2><p><span data-k>01 / 05</span><b data-n></b></p></div>
    <nav class="ruler">${P2.map((p, k) => `<button data-k="${k}" style="left:${104 + k * 190}px"><small>${pad(k + 1)}</small>${p.n}</button>`).join("")}<i class="mk"></i></nav>
  </div>`;
    const track = $(".d3-track", scene), piles = $$(".pile", scene), btns = $$(".ruler button", scene), mk = $(".ruler .mk", scene);
    const cam = { cx: 720, s: 1 };
    const apply = () => {
      track.style.transform = `translate3d(${VIEW.w / 2}px,${VIEW.h / 2}px,0) scale(${cam.s}) translate3d(${-cam.cx}px,-400px,0)`;
    };
    let cur = 0, tl = null, arr = null;
    const mark = (i) => {
      btns.forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
      $("[data-k]", scene).textContent = `${pad(i + 1)} / 05`;
      $("[data-n]", scene).textContent = P2[i].n;
    };
    function arrive(i) {
      const pl = piles[i];
      return gsap.timeline().add(drawSketch(gsap, $(".sk", pl), { dur: 1.4 }), 0).fromTo($(".sticky", pl), { scale: 1.12, rotation: -9, autoAlpha: 0, y: -16 }, { scale: 1, rotation: -4, autoAlpha: 1, y: 0, duration: 0.55, ease: "back.out(1.6)" }, 0.5);
    }
    function go(i) {
      if (i === cur || i < 0 || i >= P2.length) return;
      if (tl) tl.progress(1);
      if (arr) arr.progress(1);
      const n = Math.abs(i - cur), D = 1.1 + 0.25 * n;
      cur = i;
      onChange(i);
      mark(i);
      tl = gsap.timeline().to(cam, { cx: 720 + i * GAP, duration: D, ease: "power2.inOut", onUpdate: apply }, 0).to(cam, { s: n > 1 ? 0.62 : 0.78, duration: D / 2, ease: "power2.out", onUpdate: apply }, 0).to(cam, { s: 1, duration: D / 2, ease: "power2.inOut", onUpdate: apply }, D / 2).to(mk, { left: 104 + i * 190, duration: D, ease: "power2.inOut" }, 0).call(() => {
        arr = arrive(i);
      }, null, D - 0.35);
    }
    btns.forEach((b) => b.addEventListener("click", () => go(+b.dataset.k)));
    apply();
    mark(0);
    gsap.set(mk, { left: 104 });
    return { refresh: () => apply(), go, get i() {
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
    <article class="pd-item" style="--c:${p.c};--dk:${DK[p.id]}">
      <div class="pd-brief"><div class="bh"><span>Project brief</span><span>${pad(k + 1)} / 05</span></div>
        <h3>${p.title}</h3><p class="kd">${p.n} · ${p.kind}</p><p class="ld">${p.lede}</p>
        <h5>The hard part</h5><p class="hd">${hl(p.hard, '')}</p>
        <div class="st">${p.stack.map((s) => `<span>${s}</span>`).join('')}</div></div>
      <div class="pd-sticky"><b>${p.res[0]}</b><span>${p.res[1]}</span></div>
    </article>`).join('')}</div>`;
}

export function initWork() {
  const section = document.getElementById('work');
  const stage = document.getElementById('pdStage');
  const scene = document.getElementById('pdScene');
  if (!section || !stage || !scene) return;
  if (reduce || !matchMedia('(min-width: 900px)').matches) { scene.innerHTML = listMarkup(); return; }

  section.classList.add('is-desk');
  const api = mount3(scene, P, { onChange() {} });
  const N = P.length;

  // scale the 1440 x 800 design to the screen; the scene grows to fill any extra width/height (no letterbox)
  const fit = () => {
    const W = stage.clientWidth, H = stage.clientHeight, k = Math.min(W / 1440, H / 870); // a little headroom: the heading clears the clip, the sketch clears the ruler
    VIEW.w = W / k; VIEW.h = H / k;
    Object.assign(scene.style, { width: VIEW.w + 'px', height: VIEW.h + 'px', transform: `scale(${k})` });
    api.refresh();
  };
  new ResizeObserver(fit).observe(stage); fit();

  // pinned: one scroll step per project, scrolling up goes back
  let entered = false;
  const st = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: () => '+=' + innerHeight * (N - 1) * 0.9, pin: true, invalidateOnRefresh: true,
    onEnter: () => { if (!entered) { entered = true; api.enter(); } },
    onUpdate(self) { const i = Math.round(self.progress * (N - 1)); if (i !== api.i) api.go(i); },
  });
  // the ruler scrolls the page to that project, so the scroll position and the desk stay in step
  scene.querySelectorAll('.ruler button').forEach((b) => b.addEventListener('click', () => {
    scrollToY(st.start + (st.end - st.start) * (+b.dataset.k / (N - 1)));
  }));
}
