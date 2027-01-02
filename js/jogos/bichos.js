import { cara } from './cara.js?v=b359f558';

// Cada letra é uma característica usada nas perguntas.
export const PERGS = {
  m: 'É mamífero?', a: 'É ave?', r: 'É réptil?', v: 'Sabe voar?', g: 'Vive na água ou passa muito tempo nela?', 4: 'Tem quatro patas?', h: 'Tem chifres?',
  c: 'Caça outros animais para comer?', z: 'Come principalmente plantas?', o: 'Bota ovos?', G: 'É maior que uma pessoa adulta?', f: 'É comum em fazenda?',
  e: 'É comum como bicho de estimação?', l: 'Tem listras ou manchas?', p: 'Tem o corpo coberto de pelos?',
};
export const BICHOS = [
  ['🐶', 'Cachorro', 'm4ep'], ['🐱', 'Gato', 'm4ecp'], ['🐰', 'Coelho', 'm4efzp'], ['🐂', 'Boi', 'm4hGfzp'], ['🐷', 'Porco', 'm4f'], ['🐴', 'Cavalo', 'm4Gfzp'],
  ['🐔', 'Galinha', 'aof'], ['🦁', 'Leão', 'm4cGp'], ['🐯', 'Tigre', 'm4cGlp'], ['🐘', 'Elefante', 'm4Gz'], ['🦒', 'Girafa', 'm4Ghlzp'], ['🦓', 'Zebra', 'm4Glzp'],
  ['🦇', 'Morcego', 'mvp'], ['🐍', 'Cobra', 'rco'], ['🐊', 'Jacaré', 'r4cogG'], ['🐢', 'Tartaruga', 'r4og'], ['🐸', 'Sapo', '4cog'], ['🦈', 'Tubarão', 'cgG'],
  ['🐬', 'Golfinho', 'mcgG'], ['🦅', 'Águia', 'avco'], ['🐧', 'Pinguim', 'acog'], ['🦜', 'Papagaio', 'avoez'], ['🦋', 'Borboleta', 'voz'], ['🐝', 'Abelha', 'volz'],
];

export default cara({
  ficha: { id: 'bichos', nome: 'Cara a cara: bichos', cor: '#FF8A1F' }, cartas: BICHOS, pergs: PERGS,
  fala: { um: 'um bicho', secreto: 'secreto', seu: 'o seu bicho', Seu: 'Seu bicho', minusculo: true },
});
