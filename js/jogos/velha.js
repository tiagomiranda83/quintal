import { NIVEL, acaso, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=51226c78';

const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const linhaDe = (t) => LINHAS.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c]);

// Marca a casa; no modo "some", a marca mais antiga da pessoa sai do tabuleiro.
function marca(e, pid, i) {
  e.tab[i] = pid;
  e.fila[pid].push(i);
  if (e.modo === 'some' && e.fila[pid].length > 3) e.tab[e.fila[pid].shift()] = null;
}
const copia = (e) => ({ modo: e.modo, js: e.js, tab: [...e.tab], fila: Object.fromEntries(e.js.map((p) => [p, [...e.fila[p]]])) });
function valor(e, pid, prof) { // valor da posição para quem vai jogar
  if (linhaDe(e.tab)) return -10 - prof;
  const livres = seq(9).filter((i) => !e.tab[i]);
  if (!livres.length || !prof) return 0;
  let melhor = -99;
  for (const i of livres) {
    const c = copia(e); marca(c, pid, i);
    melhor = Math.max(melhor, -valor(c, proximo(e.js, pid), prof - 1));
    if (melhor > 10) break;
  }
  return melhor;
}

export default {
  id: 'velha', nome: 'Jogo da velha', cor: '#FFC21A', min: 2, max: 2, aparelho: true,
  volta: true,
  resumo: 'Três em linha. No modo “some”, a marca mais antiga desaparece e nunca dá velha.',
  regras: ['Cada pessoa marca uma casa por vez.', 'Ganha quem fizer três em linha: deitada, em pé ou na diagonal.', 'No modo “some”, cada um só tem 3 marcas: ao pôr a quarta, a mais antiga sai. Ela fica clarinha para avisar.'],
  opcoes: [{ id: 'modo', nome: 'Modo', padrao: 'classica', valores: [['classica', 'Clássico'], ['some', 'A marca some']] }, NIVEL],
  criar: (js, op) => ({ js, modo: op.modo, tab: Array(9).fill(null), fila: Object.fromEntries(js.map((p) => [p, []])), atual: js[0], lances: 0 }),
  vez: (e) => [e.atual],
  jogar(e, pid, { i }) {
    if (!inteiro(i, 9) || e.tab[i]) erro('Essa casa já está ocupada.');
    marca(e, pid, i); e.ult = i; e.lances++;
    const l = linhaDe(e.tab);
    if (l) { e.linha = l; e.fim = { venceu: [pid] }; }
    else if (e.tab.every(Boolean) || e.lances >= 80) e.fim = { venceu: [], texto: 'Deu velha!' };
    else e.atual = proximo(e.js, pid);
  },
  visao: (e) => e,
  bot(e, pid, nivel) {
    const livres = seq(9).filter((i) => !e.tab[i]);
    if (nivel === 'facil' && acaso(20) < 17) return { i: sorteia(livres) };
    if (nivel === 'medio' && acaso(10) < 3) return { i: sorteia(livres) };
    if (livres.length === 9) return { i: sorteia([0, 2, 4, 6, 8]) };
    const prof = e.modo === 'some' ? 6 : 9;
    const notas = livres.map((i) => { const c = copia(e); marca(c, pid, i); return [i, -valor(c, proximo(e.js, pid), prof - 1)]; });
    const max = Math.max(...notas.map((n) => n[1]));
    return { i: sorteia(notas.filter((n) => n[1] === max))[0] };
  },
  mostraDica: (m) => ({ casas: [m.i], txt: 'Experimente esta casa.' }),
  desenhar(v, ctx) {
    const marcas = (pid, extra = '') => v.js.indexOf(pid) === 0
      ? `<svg class="marca ${extra}" viewBox="0 0 100 100" style="color:${ctx.jog(pid).cor}"><path d="M24 24 76 76M76 24 24 76"/></svg>`
      : `<svg class="marca ${extra}" viewBox="0 0 100 100" style="color:${ctx.jog(pid).cor}"><circle cx="50" cy="50" r="29"/></svg>`;
    return `<div class="velha">${v.tab.map((p, i) => {
      const vaiSumir = v.modo === 'some' && p && v.fila[p].length === 3 && v.fila[p][0] === i && !v.fim && p === v.atual;
      const nome = p ? esc(ctx.jog(p).nome) : 'vazia';
      return `<button data-k="c${i}" data-m="${jm({ i })}" ${p || !ctx.minhaVez ? 'aria-disabled="true"' : ''} class="${v.linha?.includes(i) ? 'ganhou' : ''} ${ctx.dica?.casas?.includes(i) ? 'dicaC' : ''}" aria-label="Casa ${i + 1}, ${nome}">${p ? marcas(p, (vaiSumir ? 'some ' : '') + (ctx.novo && v.ult === i ? 'surge' : '')) : ''}</button>`;
    }).join('')}</div>`;
  },
};
