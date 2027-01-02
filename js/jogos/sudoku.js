import { NIVEL, embaralha, erro, inteiro, jm, seq, sorteia } from '../util.js?v=b359f558';

const TIPOS = {
  '4': { n: 4, bl: 2, bc: 2, vazias: 8 }, '6': { n: 6, bl: 2, bc: 3, vazias: 19 },
  '9f': { n: 9, bl: 3, bc: 3, vazias: 38 }, '9d': { n: 9, bl: 3, bc: 3, vazias: 51 },
};
const bloco = (T, i) => (((i / T.n) | 0) / T.bl | 0) * (T.n / T.bc) + ((i % T.n) / T.bc | 0);
export function podem(T, t, i) {
  let usados = 0;
  const l = (i / T.n) | 0, c = i % T.n, b = bloco(T, i);
  for (let j = 0; j < t.length; j++) if (t[j] && (((j / T.n) | 0) === l || j % T.n === c || bloco(T, j) === b)) usados |= 1 << t[j];
  return seq(T.n).map((k) => k + 1).filter((v) => !(usados & (1 << v)));
}
// conta soluções até o limite; se "acha", deixa a primeira em t
export function resolve(T, t, limite, acha) {
  let onde = -1, menor = null;
  for (let i = 0; i < t.length; i++) if (!t[i]) {
    const p = podem(T, t, i);
    if (!menor || p.length < menor.length) { onde = i; menor = p; if (p.length < 2) break; }
  }
  if (onde < 0) return 1;
  let n = 0;
  for (const v of embaralha(menor)) {
    t[onde] = v; n += resolve(T, t, limite - n, acha);
    if (n >= limite) { if (!acha) t[onde] = 0; return n; }
  }
  t[onde] = 0;
  return n;
}
export function gera(tipo) {
  const T = TIPOS[tipo], sol = Array(T.n * T.n).fill(0);
  resolve(T, sol, 1, true);
  const base = [...sol];
  let tirar = T.vazias;
  for (const i of embaralha(seq(sol.length))) {
    if (!tirar) break;
    base[i] = 0;
    if (resolve(T, [...base], 2) > 1) base[i] = sol[i]; else tirar--;
  }
  return { sol, base };
}
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);
const vazias = (t) => t.filter((x) => !x).length;

export default {
  id: 'sudoku', nome: 'Sudoku', cor: '#BFA3FF', min: 1, max: 8, aparelho: (op) => op.modo === 'juntos', rodizio: () => true,
  resumo: 'Todos no mesmo quadro, ou cada um no seu para ver quem termina primeiro.',
  regras: ['Complete com números sem repetir na linha, na coluna nem no bloco.', 'Juntos: todos preenchem o mesmo quadro e cada acerto vale um ponto.', 'Corrida: o mesmo desafio para todos, e ganha quem terminar primeiro.', 'Número errado não entra e custa 3 segundos de espera.', 'Use o lápis para anotar possibilidades. “Limpar tudo” apaga as suas anotações.'],
  opcoes: [
    { id: 'modo', nome: 'Jeito de jogar', padrao: 'juntos', valores: [['juntos', 'Juntos'], ['corrida', 'Corrida']] },
    { id: 'tipo', nome: 'Tamanho', padrao: '6', valores: [['4', '4×4'], ['6', '6×6'], ['9f', '9×9 fácil'], ['9d', '9×9 difícil']] }, NIVEL,
  ],
  criar(js, op) {
    const { n, bl, bc } = TIPOS[op.tipo], { sol, base } = gera(op.tipo), ks = op.modo === 'juntos' ? ['todos'] : js;
    return { js, modo: op.modo, n, bl, bc, sol, base, tabs: Object.fromEntries(ks.map((k) => [k, [...base]])), dono: {}, pts: Object.fromEntries(js.map((p) => [p, 0])), erros: Object.fromEntries(js.map((p) => [p, 0])), espera: {} };
  },
  vez: (e) => e.js.filter((p) => vazias(e.tabs[chave(e, p)])),
  jogar(e, pid, { i, v }, agora) {
    const t = e.tabs[chave(e, pid)];
    if (!inteiro(i, e.n * e.n) || !inteiro(v, e.n + 1) || !v) erro('Escolha uma casa e um número.');
    if (t[i]) erro('Essa casa já está preenchida.');
    if (agora < (e.espera[pid] || 0)) erro('Calma! Espere um instante para tentar de novo.');
    if (e.sol[i] !== v) { e.erros[pid]++; e.espera[pid] = agora + 3000; return `Não é ${v}. Espere 3 segundos.`; }
    t[i] = v; e.pts[pid]++;
    if (e.modo === 'juntos') e.dono[i] = pid;
    if (!vazias(t)) e.fim = e.modo === 'juntos' ? { venceu: [...e.js], texto: 'Quadro completo!' } : { venceu: [pid] };
  },
  visao(e, pid) {
    const k = e.modo === 'juntos' ? 'todos' : e.js.includes(pid) ? pid : e.js[0];
    return { js: e.js, modo: e.modo, n: e.n, bl: e.bl, bc: e.bc, base: e.base, tab: e.tabs[k], dono: e.dono, pts: e.pts, erros: e.erros[pid] || 0, total: vazias(e.base), fim: e.fim };
  },
  bot(e, pid) {
    const t = e.tabs[chave(e, pid)], T = e, livres = seq(t.length).filter((i) => !t[i]);
    livres.sort((a, b) => podem(T, t, a).length - podem(T, t, b).length);
    const i = sorteia(livres.slice(0, 2));
    return { i, v: e.sol[i] };
  },
  demora: (e, pid, op) => ({ facil: 14000, medio: 9000, dificil: 5000 }[op.nivel]) * (0.6 + Math.random() * 0.8),
  pontos: (v) => v.pts,
  status: (v) => (v.fim ? '' : v.modo === 'juntos' ? `Faltam ${vazias(v.tab)} casas` : `Corrida: faltam ${vazias(v.tab)} casas para você`),
  dica(e, pid) { const t = e.tabs[chave(e, pid)], i = seq(t.length).filter((x) => !t[x]).sort((a, b) => podem(e, t, a).length - podem(e, t, b).length)[0]; return { m: { i, v: e.sol[i] }, txt: `Linha ${((i / e.n) | 0) + 1}, coluna ${(i % e.n) + 1}: só cabe o ${e.sol[i]}.` }; },
  desenhar(v, ctx) {
    const { notas = {}, lapis } = ctx.local, { n, bl, bc } = v, sel = ctx.local.sel, T = v, val = sel != null ? v.tab[sel] : 0;
    const joga = v.js.includes(ctx.eu) && !v.fim;
    return `<div class="sudoku" style="--n:${n}">${v.tab.map((x, i) => {
      const l = (i / n) | 0, c = i % n;
      const par = sel != null && (((sel / n) | 0) === l || sel % n === c || bloco(T, sel) === bloco(T, i));
      const cl = [v.base[i] ? 'fixa' : '', sel === i ? 'sel' : par ? 'par' : '', x && x === val && sel !== i ? 'igual' : '', c % bc === bc - 1 && c < n - 1 ? 'bd' : '', l % bl === bl - 1 && l < n - 1 ? 'bb' : ''].join(' ');
      const cor = v.dono[i] ? `style="--cor:${ctx.jog(v.dono[i])?.cor}"` : '';
      return `<button class="${cl} ${v.dono[i] ? 'deles' : ''}" ${cor} data-k="s${i}" data-a="sel" data-x="${i}" aria-label="Linha ${l + 1}, coluna ${c + 1}, ${x || 'vazia'}">${x || (notas[i]?.length ? `<small>${seq(n).map((k) => (notas[i].includes(k + 1) ? k + 1 : '')).join(' ')}</small>` : '')}</button>`;
    }).join('')}</div>
    ${joga ? `<div class="numeros" style="--n:${n > 6 ? 9 : n}">${seq(n).map((k) => `<button data-k="n${k}" data-a="num" data-x="${k + 1}">${k + 1}</button>`).join('')}</div><div class="linha"><button class="bt claro" data-a="lapis" aria-pressed="${!!lapis}">✏️ Lápis ${lapis ? 'ligado' : 'desligado'}</button>${Object.values(notas).some((x) => x.length) ? '<button class="bt claro" data-a="limpa">Limpar tudo</button>' : ''}</div><p class="dica">${lapis ? 'Com o lápis, você anota possibilidades. Só você vê.' : sel == null ? 'Toque numa casa vazia e depois no número.' : `Erros seus: ${v.erros}`}</p>` : ''}`;
  },
  acoes: {
    lapis(ctx) { ctx.local.lapis = !ctx.local.lapis; ctx.redesenhar(); },
    limpa(ctx) { ctx.local.notas = {}; ctx.redesenhar(); },
    sel(ctx, x) { ctx.local.sel = +x; ctx.redesenhar(); },
    num(ctx, x, v) { if (ctx.local.sel == null || v.tab[ctx.local.sel]) return ctx.avisar('Escolha primeiro uma casa vazia.'); if (ctx.local.lapis) { const t = (ctx.local.notas ||= {}), l = (t[ctx.local.sel] ||= []), k = l.indexOf(+x); if (k >= 0) l.splice(k, 1); else l.push(+x); return ctx.redesenhar(); } ctx.jogar({ i: ctx.local.sel, v: +x }); },
  },
  tecla(ctx, v, k) {
    const s = ctx.local.sel, d = { ArrowUp: -v.n, ArrowDown: v.n, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (d) { const j = (s ?? 0) + (s == null ? 0 : d); if (j >= 0 && j < v.n * v.n) { ctx.local.sel = j; ctx.redesenhar(); } return true; }
    if (/^[1-9]$/.test(k) && +k <= v.n) this.acoes.num(ctx, k, v);
  },
};
