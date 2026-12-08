// Experience: newest first. `text` is the summary shown at rest; `points` replace it while a role is pointed at (`{…}` is
// set in orange). Phones show the points all the time.
export const ROLES = [
  { key: 'webosmotic', org: 'WebOsmotic', role: 'AI/ML Developer', when: 'Jun 2025 – Dec 2026',
    text: 'Design and deploy production-grade generative AI solutions, from RAG and agentic systems to voice assistants.',
    points: [
      'Engineered {RAG pipelines} with {document parsing, OCR, vector search} and {reranking} for accurate answers',
      'Developed {agentic systems} with {tool calling}, intent routing and guardrails, connected to live data',
      'Built {multi-step LLM workflows} that turn lengthy documents into structured reports',
      'Optimised response speed with {Redis caching} and {model routing} across OpenAI, Gemini and Claude',
    ] },
  { key: 'turing', org: 'Turing', role: 'LLM Python Developer', when: 'Jul 2025 – Jan 2026',
    text: 'Contributed to the training and evaluation of large language models, improving their reasoning, coding and response quality.',
    points: [
      'Produced {RLHF and SFT datasets} with {chain-of-thought reasoning} to strengthen model performance',
      'Evaluated and ranked {LLM responses} for accuracy, safety and instruction-following',
      'Standardised {evaluation rubrics} with reviewers, improving consistency and reducing rework',
    ] },
  { key: 'ey', org: 'EY', role: 'AI Intern', when: 'May 2024 – Oct 2024',
    text: 'Built computer vision for port terminals, where cameras check trucks and containers automatically and help stop cargo theft.',
    points: [
      'Built an {OpenCV system} that reads truck number plates and container IDs and checks for damage',
      'Added {real-time alerts} for unauthorised cargo movement, improving theft detection accuracy by {40%}',
      'Studied port operations and interviewed the people involved, helping cut truck turnaround time by {30%}',
    ] },
];
