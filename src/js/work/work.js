import { reduce } from '../env.js';

const projects = [
  ['AI voice agent', 'Handles inbound and outbound customer calls and brings every conversation into one dashboard.', 'Vobiz / Sarvam AI / LLM'],
  ['Voice RAG', 'Ask questions about your documents out loud and follow up in the same conversation.', 'Deepgram / Milvus / Gemini / RAG'],
  ['Phone detection', 'Checks heads and hands in live CCTV footage to spot phone use in real time. Runs on a CPU.', 'YOLO / SigLIP2 / OpenCV'],
  ['Skin cancer detection', 'Classifies images of skin lesions and shows possible treatments and next steps for each result.', 'CNN / Transfer learning / Web scraping'],
  ['Clustering analysis', 'Compares spectral and hierarchical clustering across small and large datasets using three evaluation scores.', 'Python / scikit-learn / SciPy'],
  ['pgmpy', 'Contributed example models for discrete Bayesian networks and improved error messages for get_cpds().', 'Python / Bayesian networks / Unit tests'],
];

const number = n => String(n).padStart(2, '0');
const clamp = n => Math.min(1, Math.max(0, n));
const ease = n => n * n * (3 - 2 * n);

// Keep the illustration from the design proof, with live HTML for all typography.
const voice = `<svg class="pj-voice" viewBox="530 112 1142 829" aria-hidden="true">
  <defs><clipPath id="pj-crop">
    <path d="M610 112H1672V941H530V781L563 720V620L600 489Z"/>
  </clipPath></defs>
  <image href="/img/projects/voice.jpg" width="1672" height="941" clip-path="url(#pj-crop)"/>
  <g fill="#d73a13">${Array.from({length: 13}, (_, i) =>
    `<rect x="${775 + i * 17.5}" y="450" width="9" height="18" rx="5"/>`).join('')}</g>
</svg>`;

function slide([title, description, tools], i) {
  const art = i === 0 ? voice : `<img src="/img/projects/b${i}.webp" width="1040" height="780" decoding="async" fetchpriority="low" alt="">`;
  return `<article>
    <div class="pj-copy"><h3>${title}<span>.</span></h3><p>${description}</p><div>${tools}</div></div>
    <div class="pj-art">${art}</div>
  </article>`;
}

export let openProject = () => null;

export function initWork() {
  const section = document.getElementById('work');
  if (!section) return;
  section.innerHTML = `<div class="pj-stage">
    <div class="pj-head"><h2>Projects</h2><div aria-hidden="true"><span></span>
    ${projects.map(() => '<i></i>').join('')}</div></div>
    <div class="pj-track">
      ${projects.map(slide).join('')}
      <svg class="pj-line" aria-hidden="true"><path/>
        <path class="pj-pressure"/><path class="pj-pressure"/><path class="pj-pressure"/>
        <circle r="4" fill="#cf3716" visibility="hidden"/>
        ${[1, 3, 5].map(i => `<g class="pj-drop" data-slide="${i}" visibility="hidden" fill="#b33115">
          <g style="transform: translate(-3px,1.8px); opacity: .9">
            <ellipse rx="1.35" ry="1.18" opacity=".17"/>
            <ellipse rx="1.05" ry=".92" opacity=".84"/>
            <circle cx="1.73" cy=".68" r=".31" opacity=".74"/>
            <circle cx="-.87" cy="1.42" r=".19" opacity=".67"/>
          </g>
        </g>`).join('')}
      </svg>
    </div>
    <div class="pj-scroll" aria-hidden="true">&#8595; Scroll</div>
  </div>`;

  // Start decoding before the horizontal track comes on screen.
  const drawings = [...section.querySelectorAll('img')];
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    drawings.forEach(image => image.decode().catch(() => {}));
  }, { rootMargin: '150% 0px' }).observe(section);

  const stage = section.querySelector('.pj-stage');
  const track = section.querySelector('.pj-track');
  const slides = [...track.querySelectorAll('article')];
  const marks = section.querySelectorAll('.pj-head i');
  const counter = section.querySelector('.pj-head span');
  const bars = section.querySelectorAll('.pj-voice rect');
  const line = section.querySelector('.pj-line path');
  const hint = section.querySelector('.pj-scroll');
  const compact = matchMedia('(max-height: 530px), (max-width: 700px) and (max-height: 640px)');
  const last = slides.length - 1;
  section.style.setProperty('--steps', last);
  let still, active = -1, frame = 0, previous = -1;

  // Draw in track coordinates so reversing or pausing never resets the stroke.
  // Only measure on layout changes, including font swaps and phone rotation.
  const stacked = matchMedia('(max-width: 700px), (max-aspect-ratio: 9/10)');
  const illustration = track.querySelector('.pj-voice');
  const copies = slides.map(slide => slide.querySelector('.pj-copy'));
  const tip = section.querySelector('.pj-line circle');
  const pressure = [...section.querySelectorAll('.pj-pressure')];
  let thickness, inkLength = 0, inkTime = 0;
  const measure = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const arrivals = [0];
  const departures = [0];
  const bends = [];
  const drops = [...section.querySelectorAll('.pj-drop')].map(element => ({
    element, index: Number(element.dataset.slide), visible: false,
  }));
  function traceLine() {
    if (still) return;
    const row = track.getBoundingClientRect();
    const art = illustration.getBoundingClientRect();
    const width = row.width;
    const scale = Math.min(art.width / 1142, art.height / 829);
    // Match the red stroke leaving the laptop in the original 1672 x 941 image.
    const exitX = art.left - row.left + art.width / 2 + 571 * scale;
    const exitY = art.top - row.top + art.height / 2 - 38 * scale;
    const boxes = copies.map(copy => copy.getBoundingClientRect());
    const lanes = boxes.map(box => stacked.matches
      ? box.top - row.top - row.height * 0.013
      : Math.max(row.height * 0.87, box.bottom - row.top + 15));
    const bend = Math.min(row.height * 0.105, width * 0.115);
    let path = `M ${exitX - scale} ${exitY + scale / 2}`;
    // Measure the actual curves once per layout. Each chapter has a travelling
    // stroke and a flourish drawn while its illustration holds still.
    function checkpoint() {
      measure.setAttribute('d', path);
      return measure.getTotalLength();
    }
    path += ` C ${exitX + width * 0.026} ${exitY - width * 0.013}
      ${width * 0.94} ${lanes[1]} ${width * 1.02} ${lanes[1]}`;
    // Carry the printed line down from the laptop during the first waveform pulse.
    departures[0] = checkpoint() * 0.84;
    for (let i = 1; i <= last; i++) {
      const x = fraction => (i + fraction) * width;
      const y = lanes[i];
      const next = lanes[i + 1] ?? y;
      const lift = bend * [0, 1, 0.68, 1.12, 0.85, 1][i];
      const turn = i % 2 ? 0.59 : 0.68;
      const dip = Math.min(bend * 0.36, (boxes[i].top - row.top - y + 6) * 0.7);
      const low = stacked.matches ? dip : bend * 0.32;
      path += ` C ${x(0.15)} ${y - low} ${x(0.28)} ${y + low} ${x(0.43)} ${y}`;
      arrivals[i] = checkpoint();
      // Wind back into a loop, then sweep out towards the next project.
      path += ` C ${x(turn)} ${y - low} ${x(turn + 0.12)} ${y - lift * 1.65} ${x(turn)} ${y - lift}`;
      bends[i] = checkpoint();
      path += ` C ${x(turn - 0.1)} ${y - lift * 0.45} ${x(turn - 0.025)} ${y + low} ${x(0.84)} ${y}`;
      if (i === last) path += ` Q ${x(0.9)} ${y - low} ${x(0.94)} ${y - lift * 0.55}`;
      departures[i] = checkpoint();
      if (i < last) {
        path += ` C ${x(0.91)} ${y - low} ${x(0.97)} ${next + low} ${x(1.02)} ${next}`;
      }
    }
    line.setAttribute('d', path);
    thickness = Math.max(2.3, Math.min(5, scale * 5.5));
    pressure.forEach(stroke => stroke.setAttribute('d', path));
    line.style.strokeWidth = thickness;
    drops.forEach(({ element, index }) => {
      const point = measure.getPointAtLength(bends[index]);
      const size = thickness * (index === 3 ? 0.96 : 1.18);
      element.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${index * 13}) scale(${size})`);
    });
    inkTime = 0;
    previous = -1;
  }

  function updateDrops() {
    for (const drop of drops) {
      const visible = inkLength >= bends[drop.index];
      if (visible === drop.visible) continue;
      drop.visible = visible;
      drop.element.setAttribute('visibility', visible ? 'visible' : 'hidden');
      drop.animation?.cancel();
      if (!visible || inkLength - bends[drop.index] > thickness * 30) continue;
      // Start at the nib, then let the stain spread even when scrolling stops.
      drop.animation = drop.element.firstElementChild.animate([
        { transform: 'translate(0,0) scale(.18)', opacity: 1 },
        { transform: 'translate(-2px,1px) scale(.55)', opacity: 1, offset: 0.28 },
        { transform: 'translate(-3px,1.8px) scale(1)', opacity: 0.9 },
      ], { duration: 420, easing: 'cubic-bezier(.25,.65,.35,1)', fill: 'forwards' });
    }
  }

  function drawInk(index, phase, travel, now) {
    const arrive = arrivals[index];
    const leave = departures[index];
    const flourish = ease(clamp(phase / (index === last ? 0.5 : 0.38)));
    const next = arrivals[index + 1] ?? leave;
    // Let the laptop move in from the right before extending its printed line.
    const crossing = index === 0 ? travel * travel : travel;
    // Ease through the measured apex, with enough speed to keep the pen moving.
    let progress = flourish;
    if (index > 0) {
      const pivot = (bends[index] - arrive) / (leave - arrive);
      const span = flourish < pivot ? pivot : 1 - pivot;
      const distance = (flourish - pivot) / span;
      progress = pivot + span * distance * (0.58 + 0.42 * Math.abs(distance));
    }
    const target = arrive + (leave - arrive) * progress + (next - leave) * crossing;
    // A short, time-based follow-through keeps the nib moving after a wheel step.
    // Snap on navigation jumps or reflow so the nib stays with the current spread.
    const delta = target - inkLength;
    if (!inkTime || Math.abs(delta) > 85 * thickness || Math.abs(delta) < 0.2) {
      inkLength = target;
    } else {
      const elapsed = Math.max(1, now - inkTime);
      inkLength += delta * (1 - Math.exp(-elapsed / 62));
    }
    inkTime = now;
    if (inkLength !== target) schedule();

    // A thicker downstroke trails the nib, tapering back to the dry ink width.
    const gap = departures[last] + 1;
    line.style.strokeDasharray = `${inkLength} ${gap}`;
    updateDrops();
    const turn = index === 0 ? Math.sin(Math.PI * flourish)
      : Math.exp(-(((inkLength - bends[index]) / ((leave - arrive) * 0.19)) ** 2));
    const weight = 0.45 + 0.65 * turn + 0.22 * Math.sin(Math.PI * crossing);
    pressure.forEach((stroke, i) => {
      const reach = Math.min(inkLength, thickness * [19, 11, 5][i]);
      stroke.style.strokeDasharray = `${reach} ${gap}`;
      stroke.style.strokeDashoffset = reach - inkLength;
      stroke.style.strokeWidth = thickness * (1 + weight * (i + 1) / 3);
      stroke.style.visibility = inkLength > 0 ? 'visible' : 'hidden';
    });
    const point = measure.getPointAtLength(inkLength);
    tip.setAttribute('r', thickness * (0.75 + weight * 0.5));
    tip.setAttribute('cx', point.x);
    tip.setAttribute('cy', point.y);
    tip.setAttribute('visibility', inkLength > 0 ? 'visible' : 'hidden');
    line.style.visibility = inkLength > 0 ? 'visible' : 'hidden';
  }

  function render(now = performance.now()) {
    frame = 0;
    if (still) return;
    const top = section.getBoundingClientRect().top;
    const distance = section.offsetHeight - stage.offsetHeight;
    const position = clamp(-top / Math.max(1, distance)) * (last + 0.5);


    // Rest on each spread before the next scroll-driven transition.
    const index = Math.min(last, Math.floor(position));
    const phase = position - index;
    const travel = index === last ? 0 : ease(clamp((phase - 0.38) / 0.62));
    drawInk(index, phase, travel, now);
    if (position === previous) return;
    previous = position;
    const current = index + Math.round(travel);
    if (current !== active) {
      active = current;
      counter.textContent = `${number(active + 1)} / ${number(slides.length)}`;
      marks.forEach((mark, i) => mark.classList.toggle('on', i === active));
      hint.hidden = active === last;
    }
    track.style.transform = `translate3d(${-100 * (index + travel)}%,0,0)`;

    if (index === 0) {
      const reveal = ease(clamp(phase / 0.32));
      bars.forEach((bar, i) => {
        const pulse = Math.sin(i * 0.83 + phase * 35) ** 2;
        const scale = 1 + 5 * pulse * Math.sin(i * Math.PI / 12) * Math.sin(reveal * Math.PI);
        bar.style.transform = `scaleY(${scale})`;
      });
    }
    slides.forEach((slide, i) => {
      const visible = i === index || i === index + 1;
      slide.style.visibility = visible ? 'visible' : 'hidden';
      if (visible && i > 0) slide.style.setProperty('--grey', i === index ? 0 : 1 - travel ** 3);
    });
  }

  function schedule() {
    if (!frame && !still) frame = requestAnimationFrame(render);
  }
  function layout() {
    still = reduce || compact.matches;
    section.classList.toggle('is-still', still);
    previous = -1;
    if (still) {
      track.style.transform = '';
      slides.forEach(slide => slide.removeAttribute('style'));
      bars.forEach(bar => bar.removeAttribute('style'));
    } else {
      traceLine();
      render();
    }
  }
  layout();
  compact.addEventListener('change', layout);
  // Only listen while the sticky section is near the viewport.
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      addEventListener('scroll', schedule, { passive: true });
    } else {
      removeEventListener('scroll', schedule);
    }
    schedule();
  }, { rootMargin: '100% 0px' }).observe(section);
  const geometry = new ResizeObserver(() => {
    traceLine();
    schedule();
  });
  [stage, track, illustration, ...copies].forEach(element => geometry.observe(element));
  stacked.addEventListener('change', () => {
    traceLine();
    schedule();
  });
  openProject = i => {
    if (still) return slides[i].getBoundingClientRect().top + scrollY - 80;
    const start = section.getBoundingClientRect().top + scrollY;
    return start + (i + 0.33) / (last + 0.5) * (section.offsetHeight - stage.offsetHeight);
  };
}
