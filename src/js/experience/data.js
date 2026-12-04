// Experience: the roles, oldest first (the handscroll unrolls from left to right in time).
// `{…}` in a point marks the words set in bold. `out` are the outcomes shown large: [value, caption].
// A value like "−30%" or "+40%" counts up as the role scrolls in.

const NOW = new Date();
// months from (year, 0-based month) to now, counting the current month
const monthsSince = (y, m) => (NOW.getFullYear() - y) * 12 + NOW.getMonth() - m + 1;
const duration = (n) => [Math.floor(n / 12) && `${Math.floor(n / 12)} yr`, n % 12 && `${n % 12} mo`].filter(Boolean).join(' ');

export const ROLES = [
  {
    key: 'ey', year: '2024',
    org: 'EY', role: 'AI Intern', where: 'Gujarat, India',
    when: 'May 2024 → Oct 2024', len: '6 mo',
    title: 'Computer vision at the port',
    out: [['−30%', 'truck turnaround time'], ['+40%', 'theft detection']],
    note: 'the 30% came from listening first',
    points: [
      'An OpenCV system that reads truck number plates and container IDs, and checks containers for damage, across port terminals.',
      'Real-time alerts for unauthorised cargo movement, improving {theft detection by 40%}.',
      'Helped {cut truck turnaround time by 30%} by turning stakeholder interviews into measurable AI requirements.',
    ],
    tags: ['OpenCV', 'Python', 'computer vision', 'real-time alerts'],
  },
  {
    key: 'turing', year: '2025',
    org: 'Turing', role: 'LLM Python Developer', where: 'Remote, alongside WebOsmotic',
    when: 'Jul 2025 → Jan 2026', len: '7 mo',
    title: 'Training data for frontier models',
    out: [['RLHF · SFT', 'training data, with chain-of-thought reasoning, for frontier LLMs']],
    note: 'my code became training data',
    points: [
      'RLHF and SFT data with chain-of-thought reasoning for frontier LLMs.',
      'Python reference solutions {used directly as fine-tuning data}.',
      'Ranked GPT and DeepSeek outputs and {helped standardise the review rubrics}.',
    ],
    tags: ['Python', 'RLHF', 'SFT', 'LLM evaluation'],
  },
  {
    key: 'webosmotic', year: '2025 – today',
    org: 'WebOsmotic', role: 'AI/ML Developer', where: 'Surat, India',
    when: 'Jun 2025 → today', len: duration(monthsSince(2025, 5)),
    title: 'Agents in production',
    out: [['5s → 3s', 'median response time, with Redis caching and model routing']],
    note: 'nothing ships without passing the golden set',
    points: [
      'Reduced median response time {from 5s to 3s} with Redis caching and model routing across OpenAI, Gemini and Claude.',
      'RAG pipelines with Voyage AI, Milvus and reranking, {checked against a golden question set} before each release.',
      'LangGraph agents with live tool calling, guardrails and role-based access.',
      'Real-time multilingual voice agents: speech to text, LLM, text to speech.',
    ],
    tags: ['LangGraph', 'Milvus', 'Claude', 'Redis', 'voice agents'],
  },
];

export const bold = (s) => s.replace(/\{([^}]+)\}/g, '<b>$1</b>');

// every tool once, with the roles that used it (for "the kit")
export const KIT = (() => {
  const m = new Map();
  ROLES.forEach((r, i) => r.tags.forEach((t) => {
    const k = t.toLowerCase();
    if (!m.has(k)) m.set(k, { t, by: [] });
    m.get(k).by.push(i);
  }));
  return [...m.values()];
})();
