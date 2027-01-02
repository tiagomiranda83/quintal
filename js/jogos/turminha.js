import { cara, leFiguras } from './cara.js?v=b359f558';
import { rosto } from '../caras.js?v=b359f558';

// Personagens inventados para o Quintal: nomes e desenhos originais.
const AZUL = '#bfe0f2', ROSA = '#f8cfdc', AMARELO = '#fbe6a6', LILAS = '#d8cdf3';
const g = (nome, tipo, fundo, mais) => ({ nome, tipo, fundo, ...mais });
export const TURMINHA = [
  g('Jandira Maré', 'gente', AZUL, { pele: '#b97a50', cabelo: 'ondas', cor: '#3b2a4a', roupa: '#c9473f', chapeu: 'pirata', corChapeu: '#2b2f45', extra: ['tapa'], boca: 'dentes' }),
  g('Bruxa Jurubeba', 'gente', LILAS, { pele: '#a8d08d', cabelo: 'longo', cor: '#e07b39', roupa: '#4b2f6b', chapeu: 'bruxa', corChapeu: '#3c2a5c', oculos: 'redondo', boca: 'torta' }),
  g('Mago Tibúrcio', 'gente', AMARELO, { pele: '#f0c6a2', cabelo: undefined, cor: '#e6e8ee', roupa: '#2f6fb5', chapeu: 'mago', corChapeu: '#27589a', barba: 'longa', oculos: 'quadrado' }),
  g('Rei Batata', 'gente', ROSA, { pele: '#e3b98a', forma: 'redonda', cabelo: undefined, cor: '#7a4a2b', roupa: '#8e3b8a', chapeu: 'coroa', barba: 'cheia', capa: '#c9473f' }),
  g('Princesa Cacau', 'gente', AMARELO, { pele: '#7a4b34', cabelo: 'black', cor: '#2a2226', roupa: '#3f8f5b', chapeu: 'tiara', oculos: 'redondo', armacao: '#f5bd2e', boca: 'dentes' }),
  g('Dom Latinha', 'gente', AZUL, { pele: '#f0c6a2', cabelo: undefined, roupa: '#8796a5', chapeu: 'elmo', barba: 'bigode', cor: '#cf5a26', boca: 'seria' }),
  g('Nina Cometa', 'gente', LILAS, { pele: '#c98d61', cabelo: 'chanel', cor: '#4a2f22', roupa: '#eef2f6', chapeu: 'capacete', boca: 'dentes' }),
  g('Lupa Silva', 'gente', ROSA, { pele: '#9a6240', cabelo: 'curto', cor: '#2a2226', roupa: '#a67c45', chapeu: 'detetive', corChapeu: '#b98d52', barba: 'bigode', oculos: 'quadrado' }),
  g('Ventania', 'gente', AZUL, { pele: '#d9a077', cabelo: 'rabo', cor: '#1f6f78', roupa: '#f0a52a', capa: '#2f6fb5', extra: ['mascara'], mascara: '#d2402c', boca: 'dentes' }),
  g('Silêncio', 'gente', AMARELO, { pele: '#f0c6a2', cabelo: undefined, roupa: '#2b2f45', extra: ['pano'] }),
  g('Palhaço Fuzuê', 'gente', ROSA, { pele: '#fff1e6', cabelo: 'cachinhos', cor: '#3fa75f', roupa: '#f0a52a', chapeu: 'festa', corChapeu: '#8e5bd0', extra: ['nariz'], boca: 'dentes' }),
  g('Fada Pitomba', 'magico', LILAS, { pele: '#d9a077', cabelo: 'coque', cor: '#d65a8a', roupa: '#57b894', extra: ['asas', 'pontudas'], asa: '#e9fbff' }),
  g('Conde Jiló', 'monstro', LILAS, { pele: '#dfe3ee', cabelo: 'penteado', cor: '#20202a', roupa: '#20202a', capa: '#a3262a', extra: ['pontudas'], boca: 'presas' }),
  g('Lençolino', 'monstro', AZUL, { pele: '#ffffff', forma: 'fantasma', roupa: '#fff', boca: 'aberta' }),
  g('Múmia Tetéia', 'monstro', AMARELO, { pele: '#efe4c8', roupa: '#d9cba6', extra: ['faixas'], boca: 'seria' }),
  g('Felpudo', 'monstro', ROSA, { pele: '#e8943f', forma: 'peluda', roupa: '#c9762a', extra: ['antenas', 'nariz'], boca: 'presas' }),
  g('Pestana', 'monstro', AMARELO, { pele: '#e58fb0', cabelo: 'espetado', cor: '#6a3f8f', roupa: '#3f8f8b', olhos: 1, oculos: undefined, boca: 'aberta' }),
  g('Zuzo de Plutão', 'outro', ROSA, { pele: '#8fa3ee', forma: 'redonda', roupa: '#e8ae2c', extra: ['antenas', 'pontudas'], boca: 'aberta' }),
  g('Robô Parafuso', 'outro', AZUL, { pele: '#b9c6d3', forma: 'quadrada', roupa: '#7d8a98', extra: ['parafusos'], boca: 'seria' }),
  g('Dragão Brasinha', 'bicho', LILAS, { pele: '#e2654a', forma: 'redonda', roupa: '#c44d35', extra: ['asas', 'chifres', 'focinho'], asa: '#f6a46b', boca: 'presas' }),
  g('Dino Tapioca', 'bicho', AZUL, { pele: '#7cc06a', forma: 'redonda', roupa: '#5fa24f', extra: ['focinho'], oculos: 'sol', boca: 'dentes' }),
  g('Algodão', 'bicho', AMARELO, { pele: '#fdf6ff', cabelo: 'ondas', cor: '#a98be0', roupa: '#f3e6ff', extra: ['chifre', 'focinho', 'gatinho'] }),
  g('Gato Farofa', 'bicho', ROSA, { pele: '#e9a24b', forma: 'redonda', roupa: '#3a6ea5', extra: ['gatinho', 'focinho'], chapeu: 'cartola', corChapeu: '#2b2f45', oculos: 'redondo' }),
  g('Gelinho', 'outro', LILAS, { pele: '#f7fbff', forma: 'redonda', roupa: '#eef5fb', chapeu: 'gorro', corChapeu: '#c9473f', extra: ['cenoura', 'botoes'], boca: 'sorriso' }),
];
const tem = (...l) => (x) => l.some((k) => x.extra?.includes(k));
export const PERGS_T = {
  h: ['É gente?', (x) => x.tipo === 'gente'], a: ['É um bicho?', (x) => x.tipo === 'bicho'], m: ['É um monstro?', (x) => x.tipo === 'monstro'],
  c: ['Usa algo na cabeça (chapéu, coroa, capacete)?', (x) => !!x.chapeu], o: ['Usa óculos?', (x) => !!x.oculos], b: ['Tem barba ou bigode?', (x) => !!x.barba], k: ['Tem cabelo ou crina aparecendo?', (x) => !!x.cabelo],
  d: ['Está mostrando os dentes?', (x) => ['dentes', 'presas'].includes(x.boca)], f: ['Tem dentes pontudos?', (x) => x.boca === 'presas'], x: ['Tem chifre ou antena?', tem('chifre', 'chifres', 'antenas', 'parafusos')], w: ['Tem asas?', tem('asas')],
  2: ['Aparecem exatamente dois olhos?', (x) => !x.olhos && !tem('tapa')(x)], p: ['Usa máscara, pano ou faixas no rosto?', tem('mascara', 'pano', 'faixas')], e: ['Usa capa?', (x) => !!x.capa], v: ['Tem a pele verde?', (x) => ['#a8d08d', '#7cc06a'].includes(x.pele)],
  z: ['O fundo da carta é azul?', (x) => x.fundo === AZUL], r: ['O fundo da carta é rosa?', (x) => x.fundo === ROSA], y: ['O fundo da carta é amarelo?', (x) => x.fundo === AMARELO], l: ['O fundo da carta é lilás?', (x) => x.fundo === LILAS],
};
export default cara({
  ficha: { id: 'turminha', nome: 'Cara a cara: personagens', cor: '#C79BEA' }, ...leFiguras(TURMINHA, PERGS_T, rosto),
  fala: { um: 'um personagem', secreto: 'secreto', seu: 'o seu personagem', Seu: 'Seu personagem', desenho: true },
});
