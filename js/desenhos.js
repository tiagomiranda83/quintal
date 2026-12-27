// Desenhos das casas da amarelinha (traço escuro, preenchimento branco).
const D = {
  velha: '<path d="M24 8v48M40 8v48M8 24h48M8 40h48"/><path d="M11 11l8 8M19 11l-8 8"/><circle cx="32" cy="32" r="5" fill="#fff"/><path d="M45 45l8 8M53 45l-8 8"/>',
  lig4: '<rect x="6" y="10" width="52" height="44" rx="5" fill="#fff"/><g fill="currentColor"><circle cx="17" cy="43" r="4.500"/><circle cx="27" cy="36" r="4.500"/><circle cx="37" cy="29" r="4.500"/><circle cx="47" cy="21" r="4.500"/></g><g><circle cx="27" cy="45" r="3"/><circle cx="37" cy="45" r="3"/><circle cx="47" cy="45" r="3"/><circle cx="47" cy="33" r="3"/></g>',
  damas: '<ellipse cx="32" cy="46" rx="21" ry="9" fill="currentColor"/><path d="M11 32v6c0 5 9.400 9 21 9s21-4 21-9v-6" fill="#fff"/><ellipse cx="32" cy="32" rx="21" ry="9" fill="#fff"/><path d="M24 26l-2-14 6 5 4-8 4 8 6-5-2 14z" fill="#fff"/>',
  naval: '<path d="M6 38h52l-7 14H13z" fill="#fff"/><path d="M18 38V27h22v11M26 27V16h8v11M40 31h12" fill="#fff"/><path d="M4 58c5-4 9-4 14 0s9 4 14 0 9-4 14 0 9 4 14 0"/>',
  forca: '<ellipse cx="22" cy="22" rx="12" ry="15" fill="#fff"/><path d="M22 37c0 8 8 8 9 22M31 59c0-12 2-14 9-16"/><path d="M42 12l4 7M56 16l-6 5M58 30l-8-3M46 38l1-8M36 26l7-1"/>',
  sudoku: '<rect x="8" y="8" width="48" height="48" rx="3" fill="#fff"/><path d="M24 8v48M40 8v48M8 24h48M8 40h48"/><g fill="currentColor" stroke="none" font-family="inherit" font-weight="800" font-size="14" text-anchor="middle"><text x="16" y="21">5</text><text x="32" y="37">3</text><text x="48" y="53">7</text><text x="48" y="21">1</text></g>',
  bichos: '<path d="M14 26L10 8l14 8M50 26l4-18-14 8" fill="#fff"/><path d="M10 34c0-13 9-20 22-20s22 7 22 20-9 22-22 22-22-9-22-22z" fill="#fff"/><path d="M29 38h6l-3 4zM32 42v4M2 36l13 2M4 46l12-3M62 36l-13 2M60 46l-12-3"/><g fill="currentColor"><circle cx="24" cy="31" r="2"/><circle cx="40" cy="31" r="2"/></g>',
  quiz: '<path d="M37 4L12 36h16l-5 24 29-34H35z" fill="#fff"/>',
  cidade: '<path d="M44 6a13 13 0 1 0 12 19A14 14 0 0 1 44 6z" fill="#fff"/><path d="M6 58V34l12-9 12 9v24zM30 58V42h22v16z" fill="#fff"/><path d="M15 58V46h6v12M38 49h6"/>',
};
export const desenho = (id) => `<svg class="desenho" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[id] || ''}</svg>`;
