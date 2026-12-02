// Projects shown in the work list. `art` is the SVG drawn on each preview card (400×300 viewBox).
const INK = '#17181d', W = '#ffffff';

export const PROJECTS = [
  { n: 'barsiq ai', c: 'Agentic tool calling', bg: '#ecb83e', m: '27 live tools', s: 'Claude · AWS Bedrock · Opta', art: `
  <rect x="50" y="40" width="300" height="190" rx="10" fill="none" stroke="${INK}" stroke-width="4"/><line x1="200" y1="40" x2="200" y2="230" stroke="${INK}" stroke-width="4"/>
  <circle cx="200" cy="135" r="38" fill="none" stroke="${INK}" stroke-width="4"/><rect x="50" y="95" width="40" height="80" fill="none" stroke="${INK}" stroke-width="4"/><rect x="310" y="95" width="40" height="80" fill="none" stroke="${INK}" stroke-width="4"/>
  <g stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"><line x1="200" y1="135" x2="96" y2="62"/><line x1="200" y1="135" x2="312" y2="70"/><line x1="200" y1="135" x2="300" y2="206"/></g>
  <circle cx="200" cy="135" r="22" fill="${W}" stroke="${INK}" stroke-width="4"/><path d="M200 124l9 7-3 10h-12l-3-10z" fill="${INK}"/>
  ${[[96, 62, 'fixtures()'], [312, 70, 'live_score()'], [300, 206, 'player_stats()']].map(([x, y, t]) => `<rect x="${x - 46}" y="${y - 13}" width="92" height="26" rx="13" fill="${INK}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="JetBrains Mono" font-size="11" font-weight="600" fill="${W}">${t}</text>`).join('')}` },
  { n: 'custama', c: 'RAG pipeline', bg: '#f2ae9c', m: '10 min → 3 min', s: 'Voyage AI · Milvus · Playwright', art: `
  ${[0, 1, 2].map((i) => `<g transform="translate(${70 + i * 16} ${70 + i * 14}) rotate(${-6 + i * 5})"><rect width="110" height="140" rx="8" fill="${W}" stroke="${INK}" stroke-width="4"/>${[0, 1, 2, 3, 4].map((j) => `<rect x="16" y="${22 + j * 20}" width="${78 - (j % 2) * 24}" height="7" rx="3" fill="${INK}" opacity=".8"/>`).join('')}</g>`).join('')}
  <path d="M218 145h34m-12-12l12 12-12 12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  ${Array.from({ length: 30 }, (_, k) => { const x = 275 + (k % 5) * 18, y = 78 + Math.floor(k / 5) * 22, hi = [3, 8, 14, 21, 27].includes(k); return `<circle cx="${x}" cy="${y}" r="${hi ? 7 : 5}" fill="${INK}" opacity="${hi ? 1 : 0.55}"/>`; }).join('')}` },
  { n: 'assure ai', c: 'Document agents', bg: '#7ebec0', m: 'Case files → report', s: 'Bedrock · OCR · multi-step agents', art: `
  <rect x="120" y="70" width="140" height="170" rx="8" fill="${W}" stroke="${INK}" stroke-width="4" transform="rotate(-8 190 155)"/>
  <rect x="140" y="60" width="140" height="170" rx="8" fill="${W}" stroke="${INK}" stroke-width="4"/>
  ${[0, 1, 2, 3, 4, 5].map((j) => `<rect x="158" y="${84 + j * 20}" width="${100 - (j % 3) * 22}" height="7" rx="3" fill="${INK}" opacity=".75"/>`).join('')}
  <path d="M95 120h70l14 16h110v118H95z" fill="${INK}"/><circle cx="292" cy="96" r="30" fill="${INK}"/><path d="M279 96l9 9 17-18" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` },
  { n: 'guidy', c: 'Voice + RAG guide', bg: '#f8d2c8', m: 'Talks, navigates, fills forms', s: 'STT · TTS · Gemini · Redis', art: `
  ${[30, 62, 96, 54, 120, 80, 44, 104, 66, 36, 88, 50].map((h, i) => `<rect x="${58 + i * 14}" y="${150 - h / 2}" width="8" height="${h}" rx="4" fill="${INK}"/>`).join('')}
  <circle cx="300" cy="130" r="58" fill="${W}" stroke="${INK}" stroke-width="4"/><path d="M300 84l14 46-14 46-14-46z" fill="${INK}"/><circle cx="300" cy="130" r="6" fill="${W}"/>
  <rect x="210" y="40" width="120" height="34" rx="17" fill="${INK}"/><text x="270" y="62" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="${W}">こんにちは!</text>` },
  { n: 'port vision', c: 'Computer vision · EY', bg: '#d83a2e', m: 'Plates + container IDs', s: 'OpenCV · real-time alerts', art: `
  ${[0, 1, 2].map((i) => `<rect x="${60 + i * 8}" y="${60 + i * 44}" width="150" height="38" rx="3" fill="${INK}" opacity="${i === 1 ? 1 : 0.85}"/>`).join('')}
  <rect x="210" y="118" width="150" height="54" rx="6" fill="${W}" stroke="${INK}" stroke-width="4"/><text x="285" y="152" text-anchor="middle" font-family="JetBrains Mono" font-weight="600" font-size="17" fill="${INK}">GJ 06 AB 1234</text>
  <g fill="none" stroke="${INK}" stroke-width="5"><path d="M198 108v-12h18"/><path d="M354 96h18v12"/><path d="M372 182v12h-18"/><path d="M216 194h-18v-12"/></g>
  <text x="285" y="222" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="${INK}">plate · 0.97</text>` },
];
