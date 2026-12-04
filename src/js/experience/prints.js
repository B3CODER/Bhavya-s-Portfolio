// The "prints" taped onto the handscroll: one small scene of the work per role, drawn in a 960 x 600 space
// (scaled to the sheet by experience.js) and played once when the role scrolls in.
import { gsap } from '../env.js';

export const PRINT_W = 960;
export const PRINT_H = 600;

const code = [
  ['k', 'def '], ['f', 'median'], ['', '(xs: list[float]) -> float:\n'],
  ['c', '    # sort a copy, leave the input alone\n'],
  ['', '    s = sorted(xs)\n    n = len(s)\n'],
  ['c', '    # odd length: the middle value\n'],
  ['', '    '], ['k', 'if '], ['', 'n % 2: '], ['k', 'return '], ['', 's[n // 2]\n'],
  ['c', '    # even: mean of the two middle values\n'],
  ['', '    '], ['k', 'return '], ['', '(s[n//2 - 1] + s[n//2]) / 2'],
];

export const PRINTS = {
  // EY: the gate camera finds the plate and reads it
  ey: () => `
    <p class="xs-h"><span>Gate camera · port terminal</span><b>REC</b></p>
    <div class="xs-body">
      <div class="xs-cam"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i>
        <svg viewBox="0 0 320 170" aria-hidden="true">
          <rect x="150" y="18" width="160" height="104" rx="3" class="ctr"/><path d="M168 30v80M190 30v80M212 30v80M234 30v80M256 30v80M278 30v80" class="rib"/>
          <rect x="34" y="40" width="112" height="82" rx="8" class="cab"/><rect x="46" y="50" width="88" height="34" rx="4" class="glass"/>
          <rect x="54" y="96" width="72" height="16" rx="2" class="plate"/>
          <rect x="20" y="118" width="292" height="10" rx="3" class="chassis"/>
          <circle cx="66" cy="138" r="17" class="wheel"/><circle cx="230" cy="138" r="17" class="wheel"/><circle cx="270" cy="138" r="17" class="wheel"/>
          <rect class="box" x="48" y="91" width="84" height="26" rx="2"/>
        </svg>
      </div>
      <dl class="xs-reads"><div><dt>Plate</dt><dd data-to="GJ 06 AB 1234"></dd></div><div><dt>Container</dt><dd data-to="MSCU 482913 0"></dd></div><div><dt>Gate</dt><dd data-to="Cleared, no alert"></dd></div></dl>
    </div>`,

  // Turing: a training example is typed out, then graded on the rubric
  turing: () => `
    <p class="xs-h"><span>One training example</span><b>PYTHON · RLHF</b></p>
    <div class="xs-body">
      <pre class="xs-code"><code>${code.map(([c, t]) => `<span class="${c}">${t}</span>`).join('')}</code></pre>
      <div class="xs-rub">
        <table><thead><tr><th>Rubric</th><th>A</th><th>B</th></tr></thead>
          <tbody><tr><td>Correct</td><td data-v="1"></td><td data-v="1"></td></tr><tr><td>Shows reasoning</td><td data-v="1"></td><td data-v="0"></td></tr><tr><td>Empty input</td><td data-v="0"></td><td data-v="0"></td></tr></tbody></table>
        <p class="xs-pick">Preferred: <b>Answer A</b></p>
      </div>
    </div>`,

  // WebOsmotic: the same question, timed before and now, and the route it takes
  webosmotic: () => `
    <p class="xs-h"><span>The same question, before and now</span><b>MEDIAN</b></p>
    <div class="xs-body xs-one">
      <p class="xs-q">“Which plan includes voice support?”</p>
      <div class="xs-lane"><span>Before</span><div class="xs-bar"><i data-s="5"></i></div><b>0.0 s</b></div>
      <div class="xs-lane now"><span>Now</span><div class="xs-bar"><i data-s="3"></i></div><b>0.0 s</b></div>
      <p class="xs-route"><span>Redis cache</span><em>→</em><span>Model router</span><em>→</em><span>OpenAI · Gemini · Claude</span></p>
    </div>`,
};

// Plays a print's scene from the start. With `finished`, jumps straight to the end state.
export function playPrint(el, key, finished = false) {
  const tl = gsap.timeline();

  if (key === 'webosmotic') {
    const bars = [...el.querySelectorAll('.xs-bar i')];
    const nums = [...el.querySelectorAll('.xs-lane b')];
    const hops = [...el.querySelectorAll('.xs-route span')];
    const now = el.querySelector('.xs-lane.now');
    now.classList.remove('done');
    hops.forEach((h) => h.classList.remove('on'));
    gsap.set(bars, { scaleX: 0 });
    bars.forEach((bar, i) => {
      const s = +bar.dataset.s;
      const t = { v: 0 };
      tl.to(bar, { scaleX: s / 5, duration: s * 0.5, ease: 'none' }, 0.3)
        .to(t, { v: s, duration: s * 0.5, ease: 'none', onUpdate: () => { nums[i].textContent = `${t.v.toFixed(1)} s`; } }, 0.3);
    });
    hops.forEach((h, i) => tl.call(() => h.classList.add('on'), null, 0.45 + i * 0.4));
    tl.call(() => now.classList.add('done'), null, 1.8);
  } else if (key === 'turing') {
    const spans = [...el.querySelectorAll('pre span')];
    const cells = [...el.querySelectorAll('td[data-v]')];
    const pick = el.querySelector('.xs-pick');
    const texts = spans.map((s) => (s.dataset.t ??= s.textContent));
    spans.forEach((s) => { s.textContent = ''; });
    cells.forEach((c) => { c.textContent = ''; c.className = ''; });
    gsap.set(pick, { opacity: 0 });
    const total = texts.join('').length;
    const t = { v: 0 };
    tl.to(t, {
      v: total, duration: 2.2, ease: 'none',
      onUpdate: () => {
        let left = Math.round(t.v);
        spans.forEach((s, i) => {
          const n = Math.max(0, Math.min(texts[i].length, left));
          s.textContent = texts[i].slice(0, n);
          left -= n;
        });
      },
    }, 0.2);
    cells.forEach((c, i) => tl.call(() => {
      const yes = c.dataset.v === '1';
      c.textContent = yes ? '✓' : '–';
      c.className = yes ? 'y' : 'n';
    }, null, 2.5 + i * 0.14));
    tl.to(pick, { opacity: 1, duration: 0.4 }, 3.4);
  } else {
    const box = el.querySelector('.box');
    const reads = [...el.querySelectorAll('.xs-reads dd')];
    reads.forEach((d) => { d.textContent = ''; d.classList.remove('ok'); });
    tl.fromTo(box, { attr: { x: 8, y: 8, width: 304, height: 152 }, opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.2)
      .to(box, { attr: { x: 48, y: 91, width: 84, height: 26 }, duration: 0.8, ease: 'power3.inOut' }, 0.4);
    reads.forEach((d, i) => {
      const full = d.dataset.to;
      const t = { v: 0 };
      tl.to(t, { v: full.length, duration: 0.5, ease: 'none', onUpdate: () => { d.textContent = full.slice(0, Math.round(t.v)); } }, 1.3 + i * 0.55)
        .call(() => d.classList.add('ok'), null, 1.8 + i * 0.55);
    });
  }

  if (finished) tl.progress(1);
  return tl;
}
