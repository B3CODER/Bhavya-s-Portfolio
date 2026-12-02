// Tech stack content. c = background (the walnut desk, same as Projects), p = pill paint colour, f = text colour.
// Icon names are Lucide ids (see src/js/icons.js).
export const STACK = [
  { t: 'Languages', l: 'core / query / typed', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['Python', 'code-xml'], ['SQL', 'database'], ['TypeScript', 'braces']] },
  { t: 'AI Systems', l: 'agents / rag / evaluation', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['Generative AI', 'sparkles'], ['Agentic AI', 'bot'], ['RAG', 'layers'], ['Tool Calling', 'wrench'], ['MCP', 'plug'],
      ['LLM Evaluation', 'list-checks'], ['Guardrails', 'shield-check'], ['Prompt Engineering', 'terminal'], ['NLP', 'languages']] },
  { t: 'LLMs & Frameworks', l: 'models / orchestration / serving', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['OpenAI (GPT)', 'message-square'], ['Claude', 'messages-square'], ['Gemini', 'sparkles'], ['LangChain', 'link'],
      ['LangGraph', 'git-branch'], ['LlamaIndex', 'table'], ['HF Transformers', 'repeat'], ['vLLM', 'gauge']] },
  { t: 'Voice & Real-time', l: 'speech / streaming / live data', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['Voice Agents', 'mic'], ['Real-time Speech-to-Text', 'audio-waveform'], ['VAD', 'activity'], ['TTS', 'waves'],
      ['WebSockets', 'arrow-left-right'], ['Socket.IO', 'radio'], ['SSE', 'zap'], ['Async Python', 'refresh-cw']] },
  { t: 'Backend & Cloud', l: 'apis / containers / aws', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['FastAPI', 'zap'], ['Node.js', 'server'], ['React', 'atom'], ['REST APIs', 'webhook'], ['Docker', 'container'],
      ['CI/CD', 'rocket'], ['AWS (Bedrock, Lambda, SQS, S3, EC2)', 'cloud']] },
  { t: 'Databases', l: 'sql / nosql / cache / vector search', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['PostgreSQL', 'database'], ['MongoDB', 'hard-drive'], ['Redis', 'layers'], ['Milvus', 'network'], ['Pinecone', 'atom'], ['FAISS', 'search']] },
  { t: 'Fine-tuning', l: 'training / alignment / adapters', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['PyTorch', 'flame'], ['SFT', 'graduation-cap'], ['DPO', 'scale'], ['LoRA / QLoRA', 'sliders-horizontal'], ['Unsloth', 'rocket']] },
  { t: 'Deep Learning / CV', l: 'neural nets / vision / language models', c: '#2f1d12', p: '#4a3324', f: '#f3e9da',
    items: [['TensorFlow', 'cpu'], ['OpenCV', 'eye'], ['MediaPipe', 'scan-text'], ['RoBERTa', 'brain']] },
];
