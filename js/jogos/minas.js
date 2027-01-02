import { NIVEL, embaralha, erro, inteiro, jm, seq, sorteia } from '../util.js?v=b359f558';

const TAM = { f: [8, 8, 9], m: [9, 11, 17], d: [10, 14, 28] };
const viz = (C, L, i) => { const c = i % C, l = (i / C) | 0, r = []; for (let y = l - 1; y <= l + 1; y++) for (let x = c - 1; x <= c + 1; x++) if ((x !== c || y !== l) && x >= 0 && y >= 0 && x < C && y < L) r.push(y * C + x); return r; };
const num = (e, i) => viz(e.C, e.L, i).filter((x) => e.minas.includes(x)).length;
function abre(e, t, i) { const f = [i]; for (const x of f) { if (t[x] !== null && t[x] !== 'f') continue; t[x] = num(e, x); if (!t[x]) f.push(...viz(e.C, e.L, x).filter((y) => t[y] === null)); } }
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);
const faltam = (e, t) => t.filter((x, i) => (x === null || x === 'f') && !e.minas.includes(i)).length;

export default {
  id: 'minas', nome: 'Campo minado', cor: '#A9C7D8', min: 1, max: 8, aparelho: (op) => op.modo === 'juntos', rodizio: (m) => m.i !== undefined,
  resumo: 'Cada número conta as minas em volta. Abra tudo que é seguro, em equipe ou em corrida.',
  regras: ['O número diz quantas minas há nas oito casas ao redor.', 'Use “Cavar” para abrir e “Bandeira” para marcar onde você acha que tem mina.', 'Juntos: o grupo tem três vidas. Corrida: pisar numa mina custa 5 segundos parado.', 'O campo já começa com uma parte aberta, igual para todos.'],
  opcoes: [
    { id: 'modo', nome: 'Jeito de jogar', padrao: 'juntos', valores: [['juntos', 'Juntos'], ['corrida', 'Corrida']] },
    { id: 'tam', nome: 'Campo', padrao: 'f', valores: [['f', 'Pequeno'], ['m', 'Médio'], ['d', 'Grande']] }, NIVEL,
  ],
  criar(js, op) {
    const [C, L, q] = TAM[op.tam], ini = ((L >> 1) * C) + (C >> 1), perto = [ini, ...viz(C, L, ini)];
    const e = { js, modo: op.modo, C, L, minas: embaralha(seq(C * L).filter((i) => !perto.includes(i))).slice(0, q), vidas: 3, espera: {}, pts: Object.fromEntries(js.map((p) => [p, 0])) };
    e.tabs = Object.fromEntries((op.modo === 'juntos' ? ['todos'] : js).map((k) => { const t = Array(C * L).fill(null); abre(e, t, ini); return [k, t]; }));
    return e;
  },
  vez: (e) => e.js,
  jogar(e, pid, m, agora) {
    const t = e.tabs[chave(e, pid)];
    if (m.limpa) { t.forEach((x, i) => { if (x === 'f') t[i] = null; }); return; }
    if (agora < (e.espera[pid] || 0)) erro('Você pisou numa mina. Espere um pouco.');
    if (m.b !== undefined) { if (!inteiro(m.b, t.length) || (t[m.b] !== null && t[m.b] !== 'f')) erro('Essa casa já está aberta.'); t[m.b] = t[m.b] === 'f' ? null : 'f'; return; }
    if (!inteiro(m.i, t.length) || t[m.i] !== null) erro(t[m.i] === 'f' ? 'Tire a bandeira antes de cavar.' : 'Escolha uma casa fechada.');
    if (e.minas.includes(m.i)) {
      t[m.i] = 'x';
      if (e.modo === 'juntos') { if (!--e.vidas) e.fim = { venceu: [], texto: 'As três vidas acabaram. Tentem de novo!' }; return e.vidas ? `Era uma mina! Vidas: ${e.vidas}` : undefined; }
      e.espera[pid] = agora + 5000; return 'Era uma mina! Espere 5 segundos.';
    }
    const antes = faltam(e, t); abre(e, t, m.i); e.pts[pid] += antes - faltam(e, t);
    if (!faltam(e, t)) e.fim = e.modo === 'juntos' ? { venceu: [...e.js], texto: 'Campo limpo! Todos venceram.' } : { venceu: [pid] };
  },
  visao(e, pid) {
    const k = e.modo === 'juntos' ? 'todos' : e.js.includes(pid) ? pid : e.js[0], t = e.tabs[k];
    return { js: e.js, modo: e.modo, C: e.C, L: e.L, t: e.fim ? t.map((x, i) => (e.minas.includes(i) && x !== 'x' ? 'm' : x)) : t, minas: e.minas.length, vidas: e.vidas, pts: e.pts, falta: faltam(e, t), fim: e.fim };
  },
  bot(e, pid) { const t = e.tabs[chave(e, pid)], op = seq(t.length).filter((i) => t[i] === null && !e.minas.includes(i)); const borda = op.filter((i) => viz(e.C, e.L, i).some((x) => typeof t[x] === 'number')); if (borda.length || op.length) return { i: sorteia(borda.length ? borda : op) }; const f = seq(t.length).find((i) => t[i] === 'f' && !e.minas.includes(i)); return { b: f }; },
  demora: (e, pid, op) => ({ facil: 9000, medio: 5500, dificil: 3000 }[op.nivel]) * (0.6 + Math.random() * 0.8),
  pontos: (v) => v.pts,
  status: (v) => (v.fim ? '' : `${v.modo === 'juntos' ? `Vidas: ${'❤️'.repeat(v.vidas)} ` : ''}Minas: ${v.minas - v.t.filter((x) => x === 'f' || x === 'x').length}. Faltam ${v.falta} casas`),
  dica(e, pid) { const m = this.bot(e, pid); return { m, txt: m.i !== undefined ? 'Abri uma casa segura para você.' : 'Tirei uma bandeira que estava errada.' }; },
  desenhar(v, ctx) {
    const joga = v.js.includes(ctx.eu) && !v.fim, band = !!ctx.local.band;
    return `<div class="minas" style="--c:${v.C};--l:${v.L}">${v.t.map((x, i) => {
      const fech = x === null || x === 'f';
      return `<button data-k="i${i}" class="${fech ? 'fechada' : ''} ${x === 'x' ? 'boom' : ''} n${x}" ${joga && fech ? `data-m="${jm(band ? { b: i } : { i })}"` : 'aria-disabled="true"'} aria-label="Linha ${((i / v.C) | 0) + 1}, coluna ${(i % v.C) + 1}, ${x === null ? 'fechada' : x === 'f' ? 'bandeira' : x === 'x' || x === 'm' ? 'mina' : x}">${x === 'f' ? '🚩' : x === 'x' ? '💥' : x === 'm' ? '💣' : x || ''}</button>`;
    }).join('')}</div>
    ${joga ? `<div class="linha"><button class="bt ${band ? 'claro' : ''}" data-a="modo" data-x="" aria-pressed="${!band}">⛏️ Cavar</button><button class="bt ${band ? '' : 'claro'}" data-a="modo" data-x="1" aria-pressed="${band}">🚩 Bandeira</button></div>${v.t.includes('f') ? `<div class="linha"><button class="discreto" data-m="${jm({ limpa: 1 })}">Limpar bandeiras</button></div>` : ''}` : ''}`;
  },
  acoes: { modo(ctx, x) { ctx.local.band = !!x; ctx.redesenhar(); } },
};
