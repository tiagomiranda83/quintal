import { cara, leFiguras } from './cara.js?v=b359f558';
import { comprido, crespo, rosto } from '../caras.js?v=b359f558';

const PRETO = '#2a2226', CASTANHO = '#7a4a2b', LOIRO = '#e9bd55', RUIVO = '#cf5a26', BRANCO = '#dcdde2';
const AZUL = '#2f6fb5', VERMELHA = '#c9473f', VERDE = '#3f8f5b', AMARELA = '#e8ae2c';
const A = '#f6d3b5', B = '#e8b48c', C = '#c98d61', D = '#9a6240', E = '#6f4430';
const F = ['#cfe3ea', '#f3dfc4', '#dcd6ee', '#d5e8d0'];
const g = (nome, pele, cabelo, cor, roupa, mais = {}) => ({ nome, pele, cabelo, cor, roupa, ...mais });
export const PESSOAS = [
  g('Ana', B, 'longo', CASTANHO, AZUL, { oculos: 'redondo', boca: 'dentes' }), g('Bento', E, 'curto', PRETO, VERDE, { barba: 'cheia' }),
  g('Cecília', A, 'trancas', RUIVO, AMARELA, { sardas: 1, boca: 'dentes' }), g('Davi', D, 'black', PRETO, VERMELHA, { oculos: 'quadrado' }),
  g('Elza', A, 'coque', BRANCO, VERDE, { oculos: 'redondo', brinco: 1 }), g('Fábio', B, undefined, CASTANHO, AZUL, { barba: 'bigode' }),
  g('Gabi', E, 'black', PRETO, AMARELA, { brinco: 1, boca: 'dentes' }), g('Heitor', A, 'espetado', LOIRO, VERMELHA, { boca: 'dentes' }),
  g('Iara', C, 'longo', PRETO, VERDE, { brinco: 1 }), g('João', B, 'curto', CASTANHO, VERDE, { chapeu: 'palha', corChapeu: '#e7c46c', barba: 'cavanhaque' }),
  g('Kátia', D, 'ondas', PRETO, VERMELHA, { oculos: 'sol' }), g('Léo', A, 'cachinhos', RUIVO, AZUL, { sardas: 1, oculos: 'quadrado' }),
  g('Marta', E, 'coque', BRANCO, AMARELA, { brinco: 1, boca: 'seria' }), g('Nico', C, 'lado', PRETO, AZUL, { chapeu: 'bone', corChapeu: '#c9473f', boca: 'dentes' }),
  g('Olga', A, 'chanel', LOIRO, VERMELHA, { brinco: 1, oculos: 'quadrado' }), g('Paulo', D, undefined, PRETO, AMARELA, { oculos: 'redondo', barba: 'cheia', boca: 'dentes' }),
  g('Queila', B, 'ondas', RUIVO, VERDE, { boca: 'seria' }), g('Raul', A, 'lado', BRANCO, VERMELHA, { barba: 'bigode', boca: 'seria' }),
  g('Sofia', C, 'rabo', CASTANHO, AMARELA, { chapeu: 'bone', corChapeu: '#3f8f5b', sardas: 1 }), g('Tomé', E, 'cachinhos', PRETO, AZUL, { chapeu: 'gorro', corChapeu: '#d9822b', boca: 'seria' }),
  g('Ugo', B, undefined, BRANCO, VERDE, { barba: 'longa', oculos: 'quadrado' }), g('Vera', D, 'trancas', PRETO, AZUL, { chapeu: 'palha', corChapeu: '#efd48a', boca: 'dentes' }),
  g('Wilma', A, 'longo', LOIRO, AZUL, { chapeu: 'gorro', corChapeu: '#b0508d', sardas: 1, boca: 'seria' }), g('Zeca', C, 'curto', CASTANHO, VERMELHA, { barba: 'cheia', oculos: 'sol', boca: 'dentes' }),
].map((x, i) => ({ ...x, fundo: F[(i + (i >> 2)) % 4] }));
export const PERGS_P = {
  o: ['Usa óculos?', (x) => !!x.oculos], c: ['Usa chapéu, boné ou gorro?', (x) => !!x.chapeu], b: ['Tem barba ou bigode?', (x) => !!x.barba], r: ['Usa brinco?', (x) => !!x.brinco],
  s: ['Tem sardas?', (x) => !!x.sardas], d: ['Está mostrando os dentes?', (x) => x.boca === 'dentes'], k: ['É careca?', (x) => !x.cabelo], l: ['Tem cabelo comprido?', comprido], e: ['Tem cabelo crespo ou cacheado?', crespo],
  p: ['Tem cabelo preto?', (x) => !!x.cabelo && x.cor === PRETO], t: ['Tem cabelo castanho?', (x) => !!x.cabelo && x.cor === CASTANHO], y: ['Tem cabelo loiro?', (x) => x.cor === LOIRO], u: ['Tem cabelo ruivo?', (x) => x.cor === RUIVO], w: ['Tem cabelo branco?', (x) => !!x.cabelo && x.cor === BRANCO],
  a: ['Está de roupa azul?', (x) => x.roupa === AZUL], v: ['Está de roupa vermelha?', (x) => x.roupa === VERMELHA], g: ['Está de roupa verde?', (x) => x.roupa === VERDE], m: ['Está de roupa amarela?', (x) => x.roupa === AMARELA],
};
export default cara({
  ficha: { id: 'pessoas', nome: 'Cara a cara: pessoas', cor: '#7CC6E8' }, ...leFiguras(PESSOAS, PERGS_P, rosto),
  fala: { um: 'uma pessoa', secreto: 'secreta', seu: 'a sua pessoa', Seu: 'Sua pessoa', desenho: true },
});
