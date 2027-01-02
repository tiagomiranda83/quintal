// Rostos desenhados do zero, peça por peça. As perguntas do jogo leem estas mesmas peças,
// então a resposta do site sempre bate com o que está na figura.
const c = (x, y, r, f, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`;
const el = (x, y, a, b, f, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`;
const p = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`;
const t = (d, cor, l = 2.5) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const TINTA = '#2b2230';
// escurece ou clareia uma cor
const tom = (h, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;

const ATRAS = { // cabelo que passa por trás da cabeça
  longo: (k) => p('M21 50C16 12 84 12 79 50L83 84C72 92 28 92 17 84Z', k),
  ondas: (k) => [[24, 42, 12], [21, 57, 11], [22, 72, 11], [76, 42, 12], [79, 57, 11], [78, 72, 11], [34, 26, 13], [50, 21, 14], [66, 26, 13]].map(([x, y, r]) => c(x, y, r, k)).join(''),
  black: (k) => c(50, 39, 33, k),
  chanel: (k) => p('M21 46C17 12 83 12 79 46L80 66C72 72 28 72 20 66Z', k),
  coque: (k) => c(50, 14, 10, k) + p('M25 46C22 16 78 16 75 46Z', k),
  trancas: (k) => p('M25 46C22 14 78 14 75 46Z', k) + [22, 78].map((x) => [56, 67, 78].map((y, i) => el(x, y, 7 - i, 7, i % 2 ? tom(k, 1.18) : k)).join('') + el(x, 86, 4, 3, '#e2564a')).join(''),
  rabo: (k) => p('M68 24C92 18 96 52 84 70C82 52 80 40 66 36Z', k),
};
const FRENTE = {
  curto: (k) => p('M26 47C22 20 40 16 53 17C70 17 79 27 74 47C72 37 67 32 58 33C46 35 35 30 31 36C28 40 27 43 26 47Z', k),
  lado: (k) => p('M26 46C22 22 40 14 56 17C72 19 78 30 74 46C71 37 66 32 60 28C52 36 38 39 30 38C28 40 27 43 26 46Z', k),
  espetado: (k) => p('M26 45L22 30L31 31L31 17L41 25L49 11L56 24L68 15L68 29L79 28L74 45C69 35 60 32 50 32C40 32 31 36 26 45Z', k),
  cachos: (k) => [[29, 36, 8], [33, 26, 9], [43, 20, 9], [55, 19, 9], [66, 25, 9], [71, 36, 8]].map(([x, y, r]) => c(x, y, r, k)).join(''),
  longo: (k) => p('M26 48C24 22 38 17 50 17C62 17 76 22 74 48C69 41 59 35 50 26C41 35 31 41 26 48Z', k),
  black: (k) => p('M27 42C29 24 71 24 73 42C66 33 34 33 27 42Z', k),
  franja: (k) => p('M25 46C22 15 78 15 75 46C66 41 34 41 25 46Z', k),
  preso: (k) => p('M26 42C28 17 72 17 74 42C68 31 60 28 50 28C40 28 32 31 26 42Z', k),
};
// tipo: [atrás, frente, comprido?, crespo ou cacheado?]
const CABELO = { curto: [0, 'curto'], lado: [0, 'lado'], espetado: [0, 'espetado'], cachinhos: [0, 'cachos', 0, 1], longo: ['longo', 'longo', 1], ondas: ['ondas', 'longo', 1, 1], black: ['black', 'black', 0, 1], chanel: ['chanel', 'franja'], coque: ['coque', 'preso'], penteado: [0, 'preso'], trancas: ['trancas', 'longo', 1], rabo: ['rabo', 'lado', 1] };
export const comprido = (x) => !!CABELO[x.cabelo]?.[2], crespo = (x) => !!CABELO[x.cabelo]?.[3];
const BOCA = {
  sorriso: () => t('M42 64Q50 71 58 64', TINTA),
  dentes: () => p('M40 62H60C59 73 41 73 40 62Z', TINTA) + p('M42 62H58V65.500H42Z', '#fff'),
  seria: () => t('M43 66H57', TINTA), torta: () => t('M43 66Q50 64 57 62', TINTA), aberta: () => el(50, 66, 5, 6, '#7c2430'),
  presas: () => p('M38 62H62C60 72 40 72 38 62Z', TINTA) + p('M42 62l3 7 3-7zM52 62l3 7 3-7z', '#fff'),
};
const CHAPEU = {
  bone: (k) => p('M25 36C25 10 75 10 75 36Z', k) + p('M56 33C72 30 88 33 91 39C78 41 64 40 50 37Z', tom(k, 0.75)) + c(50, 17, 2.5, tom(k, 0.75)),
  palha: (k) => el(50, 32, 40, 7, tom(k, 0.88)) + p('M32 31C30 8 70 8 68 31Z', k) + p('M31.500 31C31 27 69 27 68.500 31L68 26H32Z', '#c9473f'),
  gorro: (k) => p('M25 35C23 8 77 8 75 35Z', k) + `<rect x="23" y="29" width="54" height="10" rx="5" fill="${tom(k, 1.3)}"/>` + c(50, 9, 6, tom(k, 1.3)),
  cartola: (k) => `<rect x="33" y="3" width="34" height="28" rx="3" fill="${k}"/><rect x="33" y="22" width="34" height="6" fill="#c9473f"/>` + el(50, 31, 30, 5, k),
  pirata: (k) => p('M14 35C22 8 78 8 86 35C66 26 34 26 14 35Z', k) + c(50, 20, 5, '#fff') + t('M44 27l12-3M56 27l-12-3', '#fff', 2),
  bruxa: (k) => p('M30 32L58 -2C60 8 66 18 70 32Z', k) + el(50, 33, 38, 6, tom(k, 0.8)) + p('M31 31L33 25H67L69.500 31Z', '#f0b429'),
  mago: (k) => p('M28 34L50 -3L72 34Z', k) + el(50, 34, 25, 4.500, tom(k, 1.3)) + p('M50 12l1.800 4 4.200.400-3.200 2.800 1 4.200-3.800-2.300-3.800 2.300 1-4.200-3.200-2.800 4.200-.400z', '#ffd54a'),
  coroa: () => p('M28 32L25 10L38 20L50 6L62 20L75 10L72 32Z', '#f5bd2e') + c(50, 24, 3, '#e2564a') + c(37, 26, 2.2, '#3fa7d6') + c(63, 26, 2.2, '#3fa7d6'),
  tiara: () => p('M30 29C40 21 60 21 70 29L66 30C58 26 42 26 34 30Z', '#f5bd2e') + p('M50 11L55 24H45Z', '#f5bd2e') + c(50, 21, 2.6, '#8e5bd0'),
  elmo: () => p('M24 62V40C24 10 76 10 76 40V62L68 66V44H32V66Z', '#aab7c4') + p('M47 13H53V44H47Z', '#8796a5') + p('M50 14C42 2 60 -4 70 2C62 4 58 8 54 14Z', '#e2564a'),
  capacete: () => `<circle cx="50" cy="46" r="38" fill="#dff1fb" fill-opacity=".32" stroke="#f4f7fa" stroke-width="6"/>` + t('M28 30Q34 20 44 17', '#fff', 4) + `<rect x="8" y="40" width="8" height="16" rx="3" fill="#e2564a"/><rect x="84" y="40" width="8" height="16" rx="3" fill="#e2564a"/>`,
  detetive: (k) => p('M26 33C26 8 74 8 74 33Z', k) + p('M12 38C20 30 32 29 50 29C68 29 80 30 88 38C76 41 24 41 12 38Z', tom(k, 0.8)) + t('M38 14V29M50 11V29M62 14V29M29 22H71', tom(k, 0.72), 1.6),
  festa: (k) => p('M35 27L50 -2L65 27Z', k) + c(50, 1, 4, '#ffd54a') + c(46, 18, 2.2, '#fff') + c(55, 21, 2.2, '#fff') + c(51, 11, 2, '#fff'),
};
const CABECA = {
  oval: (k) => el(50, 48, 24, 27, k), quadrada: (k) => `<rect x="25" y="22" width="50" height="50" rx="9" fill="${k}"/>`, redonda: (k) => c(50, 48, 28, k),
  fantasma: (k) => p('M20 100V46C20 6 80 6 80 46V100L70 91L60 100L50 91L40 100L30 91Z', k),
  peluda: (k) => p('M50 14l6 6 8-3 3 8 9 1-1 9 7 6-5 7 4 8-8 4 0 9-9 0-4 8-8-4-7 5-6-6-9 2-2-9-9-2 2-9-7-6 5-7-4-8 8-4 0-9 9 0 4-8 8 3z', k),
};
const EXTRA = {
  orelhas: (k) => [24, 76].map((x) => c(x, 50, 5.5, k)).join(''),
  chifres: () => p('M31 27C20 24 17 14 20 6C24 15 31 17 38 20Z', '#f2e3c2') + p('M69 27C80 24 83 14 80 6C76 15 69 17 62 20Z', '#f2e3c2'),
  chifre: () => p('M44 24L51 -2L57 24Z', '#ffd98a') + t('M46.500 17L55 13M48.500 9L53.500 7', '#e0a83c', 2),
  antenas: (k) => t('M40 24Q36 12 28 8M60 24Q64 12 72 8', k, 3) + c(28, 8, 4.5, '#ffd54a') + c(72, 8, 4.5, '#ffd54a'),
  asas: (k) => p('M32 82C10 88 0 70 4 50C14 52 30 62 36 76Z', k, 'stroke="rgba(43,34,48,.35)" stroke-width="1.500"') + p('M68 82C90 88 100 70 96 50C86 52 70 62 64 76Z', k, 'stroke="rgba(43,34,48,.35)" stroke-width="1.500"'),
  pontudas: (k) => p('M28 44L10 34L27 58Z', k) + p('M72 44L90 34L73 58Z', k), gatinho: (k) => p('M27 36L24 10L44 24Z', k) + p('M73 36L76 10L56 24Z', k) + p('M30 30L29 18L39 25Z', '#f7b7b2') + p('M70 30L71 18L61 25Z', '#f7b7b2'),
};
const JOIA = { brinco: () => c(25, 58, 3, '#f5bd2e') + c(75, 58, 3, '#f5bd2e') };
const OLHO = (x, y, r = 4.2) => c(x, y, r, '#fff') + c(x, y + 0.4, r * 0.62, TINTA) + c(x - 1, y - 1, r * 0.2, '#fff');

export function rosto(x) {
  const pele = x.pele, k = x.cor || '#2b2230', [tras, frente] = CABELO[x.cabelo] || [], forma = x.forma || 'oval', bicho = forma === 'fantasma', tem = (e) => x.extra?.includes(e), s = [];
  s.push(`<rect width="100" height="100" fill="${x.fundo}"/>`);
  if (tem('asas')) s.push(EXTRA.asas(x.asa || '#fff'));
  if (tras) s.push(ATRAS[tras](k));
  if (!bicho) s.push(x.capa ? p('M6 102C8 76 28 70 50 70S92 76 94 102Z', x.capa) : '', `<rect x="42" y="66" width="16" height="18" fill="${tom(pele, 0.86)}"/>`, p('M14 102C14 84 32 79 42 78Q50 87 58 78C68 79 86 84 86 102Z', x.roupa));
  for (const e of ['chifres', 'antenas', 'pontudas', 'gatinho']) if (tem(e)) s.push(EXTRA[e](pele));
  if (forma === 'oval' && !tem('pontudas') && !tem('gatinho')) s.push(EXTRA.orelhas(tom(pele, 0.92)));
  s.push(CABECA[forma](pele));
  if (tem('faixas')) s.push(t('M27 36L72 30M25 46L40 43M62 44L75 47M26 60L73 56M30 69L68 70', tom(pele, 0.72), 2.2));
  if (tem('mascara')) s.push(p('M27 42C34 35 44 38 50 41C56 38 66 35 73 42C73 55 60 56 50 50C40 56 27 55 27 42Z', x.mascara || '#d2402c'));
  if (tem('pano')) s.push(p('M25 52H75C75 74 62 76 50 76S25 74 25 52Z', x.mascara || '#2b2f45'), p('M25 20C34 10 66 10 75 20V38H25Z', x.mascara || '#2b2f45'));
  if (x.sardas) s.push([[34, 56], [38, 58.5], [34.5, 60.5], [66, 56], [62, 58.5], [65.5, 60.5]].map(([a, b]) => c(a, b, 1.3, tom(pele, 0.66))).join(''));
  if (frente) s.push(FRENTE[frente](k));
  // olhos
  if (x.olhos === 1) s.push(OLHO(50, 46, 9)); else if (x.olhos === 3) s.push(OLHO(37, 48, 5), OLHO(63, 48, 5), OLHO(50, 37, 5)); else {
    if (x.cabelo !== undefined && !tem('mascara')) s.push(t('M35 39Q40 36 44 39M56 39Q60 36 65 39', x.sobrancelha || tom(k, 0.9), 2.2));
    s.push(OLHO(40, 47)); s.push(tem('tapa') ? p('M52 41H68C69 52 64 55 60 55S51 52 52 41Z', TINTA) + t('M26 34L52 42M68 42L75 40', TINTA, 2) : OLHO(60, 47));
  }
  if (tem('focinho')) s.push(el(50, 61, 15, 11, tom(pele, 1.18)), c(45, 56, 1.8, TINTA), c(55, 56, 1.8, TINTA)); else if (tem('nariz')) s.push(c(50, 55, 5.5, '#e2402c')); else if (tem('cenoura')) s.push(p('M48 52L74 57L48 59Z', '#f08a24')); else if (!bicho && !tem('pano') && forma !== 'quadrada' && x.olhos !== 1) s.push(t('M50 50Q47.500 56 51 57', tom(pele, 0.7), 2.2));
  const b = x.barba, kb = x.corBarba || k;
  if (b === 'cheia') s.push(p('M26 50C27 84 73 84 74 50C70 60 62 59 50 59S30 60 26 50Z', kb)); else if (b === 'longa') s.push(p('M27 52C26 78 40 98 50 99C60 98 74 78 73 52C68 60 60 59 50 59S32 60 27 52Z', kb)); else if (b === 'cavanhaque') s.push(p('M42 70C44 84 56 84 58 70Q50 75 42 70Z', kb));
  if (!tem('pano')) s.push(b === 'cheia' || b === 'longa' ? p('M41 63H59C58 71 42 71 41 63Z', x.boca === 'dentes' ? '#fff' : '#7c2430') : BOCA[x.boca || 'sorriso']());
  if (b === 'bigode' || b === 'cavanhaque') s.push(p('M50 59C45 57 38 60 34 64C41 66 47 64 50 62C53 64 59 66 66 64C62 60 55 57 50 59Z', kb));
  if (x.oculos) s.push(x.oculos === 'sol' ? p('M29 42H48V48C48 56 29 56 29 47ZM52 42H71V47C71 56 52 56 52 48Z', '#20202a') + t('M47 44H53M29 44L25 46M71 44L75 46', '#20202a', 2.5) : `<g fill="#fff" fill-opacity=".25" stroke="${x.armacao || TINTA}" stroke-width="2.600">${x.oculos === 'redondo' ? '<circle cx="40" cy="47" r="8.500"/><circle cx="60" cy="47" r="8.500"/>' : '<rect x="30" y="40" width="18" height="14" rx="3"/><rect x="52" y="40" width="18" height="14" rx="3"/>'}</g>` + t('M48 46Q50 44.500 52 46M31 45L25 47M69 45L75 47', x.armacao || TINTA, 2.4));
  if (x.brinco) s.push(JOIA.brinco());
  if (tem('chifre')) s.push(EXTRA.chifre());
  if (x.chapeu) s.push(CHAPEU[x.chapeu](x.corChapeu || '#3a6ea5'));
  if (tem('botoes')) s.push(c(50, 90, 2.4, TINTA), c(50, 98, 2.4, TINTA)); if (tem('parafusos')) s.push(`<rect x="18" y="42" width="7" height="14" rx="2" fill="#7d8a98"/><rect x="75" y="42" width="7" height="14" rx="2" fill="#7d8a98"/>`, t('M50 22V12', '#7d8a98', 3), c(50, 10, 4, '#e2564a'));
  return `<svg class="rosto" viewBox="0 0 100 100" aria-hidden="true">${s.join('')}</svg>`;
}
