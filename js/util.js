// Funções pequenas usadas por todos os jogos.
export class Aviso extends Error {}
export const erro = (msg) => { throw new Aviso(msg); };

export const CORES = ['#FF5A4E', '#2F7BFF', '#FFC21A', '#8A4DFF', '#FF6FB5', '#12B5C9', '#FF8A1F', '#3A4A5C', '#7CB518', '#B5651D', '#5B2A86', '#0E7C66'];
const nomeia = (t) => t.split('|').map((x) => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)]);
export const BICHINHOS = nomeia('🦊 Raposa|🐼 Panda|🦁 Leão|🐯 Tigre|🐶 Cachorro|🐱 Gato|🐰 Coelho|🐹 Hamster|🐭 Ratinho|🐻 Urso|🐨 Coala|🐵 Macaco|🦍 Gorila|🦥 Preguiça|🐷 Porco|🐮 Vaca|🐴 Cavalo|🦓 Zebra|🦒 Girafa|🐘 Elefante|🦛 Hipopótamo|🦏 Rinoceronte|🦘 Canguru|🦙 Lhama|🐺 Lobo|🦝 Guaxinim|🦔 Ouriço|🦦 Lontra|🐿️ Esquilo|🦇 Morcego|🦉 Coruja|🦅 Águia|🦜 Papagaio|🐧 Pinguim|🦚 Pavão|🦩 Flamingo|🦆 Pato|🐔 Galinha|🐥 Pintinho|🐢 Jabuti|🐊 Jacaré|🦎 Lagarto|🐍 Cobra|🐸 Sapo|🦖 Dinossauro|🐲 Dragão|🦄 Unicórnio|🐳 Baleia|🐬 Golfinho|🦈 Tubarão|🐙 Polvo|🦀 Caranguejo|🐠 Peixe|🦋 Borboleta|🐝 Abelha|🐞 Joaninha|🐌 Caracol|🐜 Formiga');
export const OUTROS = nomeia('🚀 Foguete|⚽ Bola|🎸 Guitarra|🍉 Melancia|👽 Extraterrestre|👑 Coroa|🌵 Cacto|🌈 Arco-íris|⚡ Raio|🍕 Pizza|🎮 Videogame|🛹 Skate');
export const AVATARES = [...BICHINHOS, ...OUTROS].map(([a]) => a);
export const REACOES = ['👏', '😂', '😮', '😭', '🔥', '❤️'];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const jm = (m) => esc(JSON.stringify(m)); // jogada dentro de um atributo HTML
export const acaso = (n) => Math.floor(Math.random() * n);
export const sorteia = (lista) => lista[acaso(lista.length)];
export const embaralha = (lista) => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = acaso(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const seq = (n) => Array.from({ length: n }, (_, i) => i);
export const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
export const inteiro = (x, max) => Number.isInteger(x) && x >= 0 && x < max;
export const proximo = (js, pid) => js[(js.indexOf(pid) + 1) % js.length];
export const lista = (nomes) => nomes.length < 2 ? (nomes[0] || '') : nomes.slice(0, -1).join(', ') + ' e ' + nomes.at(-1);

export const NIVEL = {
  id: 'nivel', nome: 'Computador', padrao: 'medio', soComPc: true,
  valores: [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']],
};

// Pintas de dado e dominó num quadrado de 30x30
const PINTAS = { 0: [], 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
export const pintas = (n, y = 0) => PINTAS[n].map((p) => `<circle cx="${7 + (p % 3) * 8}" cy="${y + 7 + ((p / 3) | 0) * 8}" r="3"/>`).join('');
