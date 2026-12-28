// Desenhos do Rastro da Miragem que não são cidades: peças do leilão, elenco e ilhas.
const METAL = { ouro: ['#f0be4a', '#b9832a'], prata: ['#dfe4ea', '#98a3b0'], cobre: ['#dd8a5c', '#9c5230'], 'aço azul': ['#7fa0c9', '#456690'] };
const PEDRA = { vermelha: '#d63a4a', verde: '#2f9d66', azul: '#2f62d0', amarela: '#ffe14d' };
const volta = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * 360, i)).join('');
export function peca({ metal, pedra, borda, desenho }) {
  const [a, b] = METAL[metal], E = '#2b2338';
  const aro = {
    lisa: `<circle cx="60" cy="60" r="50" fill="${a}" stroke="${b}" stroke-width="5"/>`,
    'de pontas': `<path d="${volta(18, (g, i) => { const r = (g * Math.PI) / 180, s = r + Math.PI / 18; return `${i ? 'L' : 'M'}${(60 + 56 * Math.cos(r)).toFixed(1)} ${(60 + 56 * Math.sin(r)).toFixed(1)}L${(60 + 45 * Math.cos(s)).toFixed(1)} ${(60 + 45 * Math.sin(s)).toFixed(1)}`; })}z" fill="${a}" stroke="${b}" stroke-width="3" stroke-linejoin="round"/>`,
    'de bolinhas': `<circle cx="60" cy="60" r="46" fill="${a}" stroke="${b}" stroke-width="3"/>${volta(16, (g) => `<circle cx="60" cy="9" r="6.500" fill="${a}" stroke="${b}" stroke-width="2.500" transform="rotate(${g} 60 60)"/>`)}`,
    'de cordão': `<circle cx="60" cy="60" r="50" fill="${a}"/><circle cx="60" cy="60" r="50" fill="none" stroke="${b}" stroke-width="10"/><circle cx="60" cy="60" r="50" fill="none" stroke="${a}" stroke-width="7" stroke-dasharray="9 6.700"/>`,
  }[borda];
  const marca = { sol: '<circle cx="60" cy="25" r="5"/>' + volta(8, (g) => `<path d="M60 13v-3.500" transform="rotate(${g} 60 25)"/>`), lua: '<path d="M65 32a9 9 0 1 1 0-15 8 8 0 0 0 0 15z"/>', estrela: '<path d="M60 15l3 6.600 7 .8-5.200 4.800 1.400 7-6.200-3.500-6.200 3.500 1.400-7-5.200-4.800 7-.8z"/>', onda: '<path d="M48 25q6-9 12 0t12 0M50 31q5-7 10 0t10 0" fill="none"/>' }[desenho];
  return `<svg class="pecaL" viewBox="0 0 120 120" role="img" aria-label="Peça de ${metal}, pedra ${pedra}, borda ${borda}, desenho de ${desenho}">${aro}<circle cx="60" cy="60" r="40" fill="none" stroke="${b}" stroke-width="1.500"/>
    <g fill="${E}" stroke="${E}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${volta(3, (g) => `<g transform="rotate(${g} 60 60)">${marca}</g>`)}</g><circle cx="60" cy="60" r="17" fill="${PEDRA[pedra]}" stroke="${b}" stroke-width="4"/><path d="M50 56a11 11 0 0 1 9-8" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
}
export const ELENCO = {
  iris: { nome: 'Íris Valença', cabelo: 'preto', pele: 5, jeito: 3, roupa: '#2f7d74' }, hugo: { nome: 'Hugo Presságio', cabelo: 'preto', pele: 4, jeito: 1, roupa: '#8a3d3d' }, teo: { nome: 'Téo Compasso', cabelo: 'ruivo', pele: 0, jeito: 1, roupa: '#3e6fb0' },
};
// as ilhas dos países imaginários, no mapa
const FORMA = ['M-13 2c-2-8 6-12 13-11s15 1 14 8-7 10-15 9-11 1-12-6z', 'M-10-8c7-6 18-2 20 5s-3 12-11 11-7-4-13-3-6-7 4-13z', 'M-14 4c0-6 5-6 7-11s13-5 15 1 8 5 5 10-8 3-13 5-14 2-14-5z'];
export const ilha = ([x, y], i) => `<path class="ilhaM" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${FORMA[i % 3]}"/>`;
