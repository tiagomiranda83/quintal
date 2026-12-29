import { NIVEL, erro, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=5e5e4bf9';

const TAM = { 2: [7, 6], 3: [9, 7], 4: [10, 7] };
const DIR = [[1, 0], [0, 1], [1, 1], [1, -1]];
const cai = (t, C, L, c) => { for (let l = L - 1; l >= 0; l--) if (!t[l * C + c]) return l * C + c; return -1; };
function quatro(t, C, L, i) {
  const p = t[i], c0 = i % C, l0 = (i / C) | 0;
  for (const [dc, dl] of DIR) {
    const g = [i];
    for (const s of [1, -1]) for (let k = 1; ; k++) {
      const c = c0 + dc * k * s, l = l0 + dl * k * s;
      if (c < 0 || l < 0 || c >= C || l >= L || t[l * C + c] !== p) break;
      g.push(l * C + c);
    }
    if (g.length >= 4) return g;
  }
  return null;
}
function nota(t, C, L, eu, ele) {
  let n = 0;
  for (let l = 0; l < L; l++) for (let c = 0; c < C; c++) for (const [dc, dl] of DIR) {
    const c3 = c + dc * 3, l3 = l + dl * 3;
    if (c3 >= C || l3 < 0 || l3 >= L) continue;
    let a = 0, b = 0;
    for (let k = 0; k < 4; k++) { const x = t[(l + dl * k) * C + c + dc * k]; if (x === eu) a++; else if (x === ele) b++; }
    if (a && !b) n += [0, 1, 6, 30][a]; else if (b && !a) n -= [0, 1, 6, 30][b];
  }
  return n;
}
const ordem = (C) => seq(C).sort((a, b) => Math.abs(a - (C - 1) / 2) - Math.abs(b - (C - 1) / 2));
function busca(t, C, L, eu, ele, prof, alfa, beta) {
  if (!prof) return nota(t, C, L, eu, ele);
  let algum = false;
  for (const c of ordem(C)) {
    const i = cai(t, C, L, c);
    if (i < 0) continue;
    algum = true;
    t[i] = eu;
    const v = quatro(t, C, L, i) ? 10000 + prof : -busca(t, C, L, ele, eu, prof - 1, -beta, -alfa);
    t[i] = null;
    if (v > alfa) alfa = v;
    if (alfa >= beta) break;
  }
  return algum ? alfa : 0;
}

export default {
  id: 'lig4', nome: 'Quatro em linha', cor: '#6FB1FF', min: 2, max: 4, aparelho: true,
  empate: true,
  volta: true,
  resumo: 'Solte as fichas e junte quatro da sua cor. Com 3 ou 4 pessoas o tabuleiro cresce.',
  regras: ['Escolha uma coluna: a ficha cai até o fundo.', 'Ganha quem juntar quatro fichas seguidas, em qualquer direção.', 'Fique de olho em quem joga logo depois de você.'],
  opcoes: [NIVEL],
  criar(js) { const [C, L] = TAM[js.length]; return { js, C, L, tab: Array(C * L).fill(null), atual: js[0], ult: null }; },
  vez: (e) => [e.atual],
  jogar(e, pid, { c }) {
    if (!inteiro(c, e.C)) erro('Coluna inválida.');
    const i = cai(e.tab, e.C, e.L, c);
    if (i < 0) erro('Essa coluna está cheia.');
    e.tab[i] = pid; e.ult = i;
    const g = quatro(e.tab, e.C, e.L, i);
    if (g) { e.linha = g; e.fim = { venceu: [pid] }; }
    else if (e.tab.every(Boolean)) e.fim = { venceu: [], texto: 'Tabuleiro cheio: empate!' };
    else e.atual = proximo(e.js, pid);
  },
  visao: (e) => e,
  bot(e, pid, nivel) {
    const { C, L } = e, t = [...e.tab], cols = ordem(C).filter((c) => cai(t, C, L, c) >= 0);
    const ganha = (p, c) => { const i = cai(t, C, L, c); t[i] = p; const g = quatro(t, C, L, i); t[i] = null; return g; };
    const ja = cols.find((c) => ganha(pid, c));
    if (ja !== undefined) return { c: ja };
    if (nivel === 'facil') return { c: sorteia(cols) };
    if (e.js.length > 2) {
      for (let p = proximo(e.js, pid); p !== pid; p = proximo(e.js, p)) { const b = cols.find((c) => ganha(p, c)); if (b !== undefined) return { c: b }; }
      return { c: sorteia(cols.slice(0, 4)) };
    }
    const ele = proximo(e.js, pid), prof = nivel === 'dificil' ? 6 : 3;
    let melhor = -1e9, boas = [];
    for (const c of cols) {
      const i = cai(t, C, L, c); t[i] = pid;
      const v = -busca(t, C, L, ele, pid, prof - 1, -1e9, 1e9); t[i] = null;
      if (v > melhor) { melhor = v; boas = [c]; } else if (v === melhor) boas.push(c);
    }
    return { c: boas[0] };
  },
  mostraDica: (m) => ({ casas: [m.c], txt: `Experimente a coluna ${m.c + 1}.` }),
  desenhar(v, ctx) {
    return `<div class="lig4" style="--c:${v.C};--l:${v.L}">${seq(v.C).map((c) =>
      `<button class="${ctx.dica?.casas?.includes(c) ? 'dicaC' : ''}" data-k="c${c}" data-m="${jm({ c })}" ${ctx.minhaVez ? '' : 'aria-disabled="true"'} aria-label="Coluna ${c + 1}">${seq(v.L).map((l) => {
        const i = l * v.C + c, p = v.tab[i];
        return `<i class="${v.linha?.includes(i) ? 'ganhou' : ''}">${p ? `<b data-av="${ctx.jog(p).avatar.replace(/[<>&"]/g, '')}" style="--cor:${ctx.jog(p).cor};--q:${l + 1}" class="${i === v.ult ? 'ult ' + (ctx.novo ? 'cai' : '') : ''}"></b>` : ''}</i>`;
      }).join('')}</button>`).join('')}</div>`;
  },
};
