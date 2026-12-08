// Experience: newest first. `text` is the two lines shown at rest; `points` replace them while a role is pointed at
// (keep each to one line, about 52 characters; `{…}` is set in orange). Phones show the points all the time.
export const ROLES = [
  { key: 'webosmotic', org: 'WebOsmotic', role: 'AI/ML Developer', when: 'Jun 2025 – Dec 2026',
    text: 'Building production generative AI: RAG pipelines, AI agents and real-time voice assistants.',
    points: ['{RAG pipelines} with Milvus, embeddings and reranking', '{LangGraph agents} with tool calling and guardrails', 'Cut LLM latency by {40%} with Redis and model routing'] },
  { key: 'turing', org: 'Turing', role: 'LLM Python Developer', when: 'Jul 2025 – Jan 2026',
    text: 'Training and evaluating frontier language models with Python and human feedback.',
    points: ['{RLHF and SFT} training data for frontier LLMs', '{Python} solutions with chain-of-thought reasoning', '{LLM evaluation}: ranked GPT and DeepSeek outputs'] },
  { key: 'ey', org: 'EY', role: 'AI Intern', when: 'May 2024 – Oct 2024',
    text: 'Computer vision for port terminals: trucks, containers and cargo security.',
    points: ['{OpenCV} number-plate and container ID recognition', 'Real-time alerts: {40%} better cargo-theft detection', 'Helped cut truck turnaround time by {30%}'] },
];
