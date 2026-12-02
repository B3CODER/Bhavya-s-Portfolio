// The four-tile mark: B, S, an agent graph and a voice waveform.
// multi = paint-coloured tiles (loader); otherwise all tiles use `tile` (nav, inverted by blend mode).
export function logo(tile, shape, id, multi) {
  const T = multi ? ['#7ebec0', '#ecb83e', '#f2ae9c', '#d83a2e'] : [tile, tile, tile, tile];
  const S = 'M76 24H40a13 13 0 0 0 0 26h20a13 13 0 0 1 0 26H24';
  const wave = [24, 50, 70, 42, 28]
    .map((h, i) => `<rect class="wv" data-h="${h}" x="${15 + i * 15}" y="${50 - h / 2}" width="10" height="${h}" rx="5" fill="${shape}"/>`)
    .join('');
  return `<svg viewBox="0 0 206 206" ${id ? `id="${id}"` : ''} aria-hidden="true" overflow="visible">
 <g class="t"><rect width="100" height="100" rx="6" fill="${T[0]}"/><rect x="22" y="16" width="18" height="68" fill="${shape}"/><path d="M40 16h14a17 17 0 0 1 0 34h-14z" fill="${shape}"/><path d="M40 50h18a17 17 0 0 1 0 34h-18z" fill="${shape}"/></g>
 <g class="t" transform="translate(106 0)"><rect width="100" height="100" rx="6" fill="${T[1]}"/><path class="s-path" d="${S}" fill="none" stroke="${shape}" stroke-width="14"/></g>
 <g class="t" transform="translate(0 106)"><rect width="100" height="100" rx="6" fill="${T[2]}"/><g><path class="g-path" d="M26 74L50 26L76 72Z" fill="none" stroke="${shape}" stroke-width="7" stroke-linejoin="round"/><circle cx="26" cy="74" r="11" fill="${shape}"/><circle cx="50" cy="26" r="11" fill="${shape}"/><circle cx="76" cy="72" r="11" fill="${shape}"/></g></g>
 <g class="t" transform="translate(106 106)"><rect width="100" height="100" rx="6" fill="${T[3]}"/>${wave}</g>
</svg>`;
}
