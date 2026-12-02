// Experience chapters + the month reel.
// The reel runs newest → oldest: position s = 0 is Nov 2026 (top), s = MONTHS-1 is May 2024 (bottom),
// with the months between roles left out (see REEL),
// so scrolling down goes back in time. `span` is the reel range (in s) where each chapter is shown.
// `bands` are the true date ranges as calendar month indices (0 = May 2024), drawn in two lanes
// because Turing overlapped WebOsmotic.

export const START = { y: 2024, m: 4 }; // May 2024 (0-based month)

export const CHAPTERS = [
  {
    key: 'webosmotic', span: [0, 9.5], c: '#d6c3a8', p: '#f8efe2', a: '#5a3a24', em: 'production',
    when: 'Jun 2025 → now', where: 'Surat, India',
    org: 'WebOsmotic', role: 'AI/ML Developer',
    title: 'Agents in production',
    points: [
      'Reduced median response time from 5s to 3s with Redis caching and model routing across OpenAI, Gemini and Claude.',
      'RAG pipelines with Voyage AI, Milvus and reranking, checked against a golden question set before each release.',
      'LangGraph agents with live tool calling, guardrails and role-based access.',
      'Real-time multilingual voice agents: speech to text, LLM, text to speech.',
    ],
    tags: ['LangGraph', 'Milvus', 'Claude', 'Redis', 'Voice agents'],
  },
  {
    key: 'turing', span: [9.5, 17.5], c: '#d6c3a8', p: '#f8efe2', a: '#5a3a24', em: 'frontier',
    when: 'Jul 2025 → Jan 2026', where: 'Remote · alongside WebOsmotic',
    org: 'Turing', role: 'LLM Python Developer',
    title: 'Training data for frontier models',
    points: [
      'RLHF and SFT data with chain-of-thought reasoning for frontier LLMs.',
      'Python reference solutions used directly as fine-tuning data.',
      'Ranked GPT and DeepSeek outputs and helped standardise the review rubrics.',
    ],
    tags: ['RLHF', 'SFT', 'LLM evaluation', 'Python'],
  },
  {
    key: 'ey', span: [17.5, 23], c: '#d6c3a8', p: '#f8efe2', a: '#5a3a24', em: 'port',
    when: 'May 2024 → Oct 2024', where: 'Gujarat, India',
    org: 'EY', role: 'AI Intern',
    title: 'Computer vision at the port',
    points: [
      'OpenCV system reading truck number plates and container IDs, and checking damage, across port terminals.',
      'Real-time alerts for unauthorised cargo movement, improving theft detection by 40%.',
      'Helped cut truck turnaround time by 30% by turning stakeholder interviews into measurable AI requirements.',
    ],
    tags: ['OpenCV', 'Python', 'Computer vision', 'Real-time alerts'],
  },
];

// True date ranges: [fromMonth, toMonth, lane, chapterKey] (calendar months, 0 = May 2024)
export const BANDS = [
  [0, 5, 0, 'ey'],
  [13, 30, 0, 'webosmotic'],
  [14, 20, 1, 'turing'],
];

export const monthDate = (i) => new Date(START.y, START.m + Math.round(i), 1);

// The reel only holds months inside a role: the gap between EY (ends Oct 2024) and WebOsmotic
// (starts Jun 2025) is skipped, so scrolling past the end of one role lands on the start of the next.
const LAST = 30; // Nov 2026
export const REEL = [];
for (let m = LAST; m >= 0; m--) if (BANDS.some(([a, b]) => m >= a && m <= b)) REEL.push(m);
export const MONTHS = REEL.length; // 24 rows
// reel position → calendar month, and back
export const monthAt = (s) => REEL[Math.max(0, Math.min(MONTHS - 1, Math.round(s)))];
export const sOf = (month) => REEL.indexOf(month);
// first reel row after a skipped gap (gets a small break mark)
export const isBreak = (s) => s > 0 && REEL[s - 1] - REEL[s] > 1;

