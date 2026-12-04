// Experience: the roles, oldest first (the handscroll unrolls from left to right in time).
// `{…}` in a point marks the words set in bold. `out` are the outcomes shown large: [value, caption].
// Keep points to three short lines that do not repeat the outcomes. `tags` are not shown on the role itself;
// they feed the kit board at the end of the strip.
// A value like "−30%" or "+40%" counts up as the role scrolls in.

export const ROLES = [
  {
    key: 'ey', year: '2024',
    org: 'EY', role: 'AI Intern', where: 'Gujarat, India',
    when: 'May 2024 → Oct 2024', len: '6 mo',
    title: 'Computer vision at the port',
    out: [['−30%', 'truck turnaround time'], ['+40%', 'theft detection']],
    note: 'the 30% came from listening first',
    points: [
      'Read truck plates and container IDs at the gate with {OpenCV}.',
      'Flagged damage and {unauthorised cargo} in real time.',
      'Turned stakeholder interviews into {measurable AI requirements}.',
    ],
    tags: ['OpenCV', 'Python', 'computer vision', 'real-time alerts'],
  },
  {
    key: 'turing', year: '2025',
    org: 'Turing', role: 'LLM Python Developer', where: 'Remote, alongside WebOsmotic',
    when: 'Jul 2025 → Jan 2026', len: '7 mo',
    title: 'Training data for frontier models',
    out: [['RLHF · SFT', 'training data for frontier LLMs']],
    note: 'my code became training data',
    points: [
      'Python solutions {used directly as fine-tuning data}.',
      'Ranked GPT and DeepSeek answers, with {chain-of-thought}.',
      'Helped {standardise the review rubrics}.',
    ],
    tags: ['Python', 'RLHF', 'SFT', 'LLM evaluation'],
  },
  {
    key: 'webosmotic', year: '2025 – 2026',
    org: 'WebOsmotic', role: 'AI/ML Developer', where: 'Surat, India',
    when: 'Jun 2025 → Dec 2026', len: '1 yr 7 mo',
    title: 'Agents in production',
    out: [['5s → 3s', 'median response time']],
    note: 'nothing ships without passing the golden set',
    points: [
      'Redis caching and {model routing} across OpenAI, Gemini and Claude.',
      'RAG on Milvus, {tested on a golden set} before every release.',
      'LangGraph agents with tool calling, and {real-time voice agents}.',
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
