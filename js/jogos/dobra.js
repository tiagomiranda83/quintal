import { NIVEL, erro, esc, jm, seq, sorteia } from '../util.js?v=51226c78';

const nasce = (t) => { const v = seq(16).filter((i) => !t[i]); if (v.length) t[sorteia(v)] = Math.random() < 0.9 ? 2 : 4; };
const LIN = { e: seq(4).map((l) => seq(4).map((c) => l * 4 + c)), c: seq(4).map((c) => seq(4).map((l) => l * 4 + c)) }; LIN.d = LIN.e.map((x) => [...x].reverse()); LIN.b = LIN.c.map((x) => [...x].reverse());
export function move(t, d) {
  const n = Array(16).fill(0); let g = 0, mudou = false;
  for (const cs of LIN[d]) { const v = cs.map((i) => t[i]).filter(Boolean), r = []; for (let i = 0; i < v.length; i++) if (v[i] === v[i + 1]) { r.push(v[i] * 2); g += v[i] * 2; i++; } else r.push(v[i]); r.forEach((x, i) => { n[cs[i]] = x; }); }
  if (n.some((x, i) => x !== t[i])) mudou = true;
  return { n, g, mudou };
}
const pode = (t) => ['e', 'd', 'c', 'b'].filter((d) => move(t, d).mudou);
const nota = (t) => { let s = t.filter((x) => !x).length * 12; const P = [15, 14, 13, 12, 8, 9, 10, 11, 7, 6, 5, 4, 0, 1, 2, 3]; t.forEach((x, i) => { if (x) s += Math.log2(x) * P[i] * 0.6; }); return s; };
function busca(t, p) { let m = -1e9; for (const d of ['e', 'd', 'c', 'b']) { const r = move(t, d); if (!r.mudou) continue; let v = nota(r.n) + r.g * 0.05; if (p) { const l = seq(16).filter((i) => !r.n[i]).slice(0, 5); v = l.reduce((s, i) => { const c = [...r.n]; c[i] = 2; return s + busca(c, p - 1); }, 0) / (l.length || 1); } if (v > m) m = v; } return m === -1e9 ? -500 : m; }

export default {
  id: 'dobra', nome: 'Dobradinha', cor: '#E3A857', min: 1, max: 8,
  resumo: 'Deslize, junte números iguais e dobre. Cada um no seu quadro, contra o relógio ou até travar.',
  regras: ['Deslize o dedo (ou use as setas) para empurrar todas as peças.', 'Duas peças iguais que se encontram viram uma só, com o dobro do valor.', 'A cada jogada nasce uma peça nova. Se não houver movimento, seu quadro trava.', 'Dica: guarde a maior peça num canto e construa em volta dela.', 'No fim do tempo, ganha quem somou mais pontos.'],
  opcoes: [{ id: 'min', nome: 'Tempo', padrao: 3, valores: [[2, '2 min'], [3, '3 min'], [5, '5 min'], [0, 'Sem relógio']] }, NIVEL],
  criar(js, op, agora) { const novo = () => { const t = Array(16).fill(0); nasce(t); nasce(t); return t; }; return { js, t: Object.fromEntries(js.map((p) => [p, novo()])), pts: Object.fromEntries(js.map((p) => [p, 0])), ate: op.min ? agora + op.min * 60000 : null }; },
  vez: (e) => e.js.filter((p) => pode(e.t[p]).length),
  jogar(e, pid, { d }) {
    if (!['e', 'd', 'c', 'b'].includes(d)) erro('Movimento inválido.');
    const r = move(e.t[pid], d); if (!r.mudou) return;
    nasce(r.n); e.t[pid] = r.n; e.pts[pid] += r.g;
    if (!e.js.some((p) => pode(e.t[p]).length)) this.acaba(e);
  },
  acaba(e) { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: e.js.filter((p) => e.pts[p] === m), texto: e.js.length === 1 ? `${m.toLocaleString('pt-BR')} pontos! Maior peça: ${Math.max(...e.t[e.js[0]])}` : null }; },
  tick(e, agora) { if (!e.ate || agora < e.ate) return false; this.acaba(e); return true; },
  visao: (e, pid, agora) => ({ js: e.js, t: e.t[pid] || e.t[e.js[0]], travou: !pode(e.t[pid] || e.t[e.js[0]]).length, maior: Object.fromEntries(e.js.map((p) => [p, Math.max(...e.t[p])])), pts: e.pts, resta: e.ate ? Math.max(0, e.ate - agora) : null, fim: e.fim }),
  bot(e, pid, nivel) { const t = e.t[pid], op = pode(t); if (nivel === 'facil') return { d: sorteia(op) }; return { d: op.map((d) => [busca(move(t, d).n, nivel === 'dificil' ? 1 : 0), d]).sort((a, b) => b[0] - a[0])[0][1] }; },
  demora: (e, pid, op) => ({ facil: 1500, medio: 1000, dificil: 650 }[op.nivel]) * (0.7 + Math.random() * 0.6),
  pontos: (v) => v.pts,
  status: (v, ctx) => (v.fim ? '' : v.travou && v.js.includes(ctx.eu) ? 'Seu quadro travou. Torça para a pontuação segurar!' : 'Deslize para juntar os iguais'),
  desenhar(v, ctx) {
    return `<div class="dobra" data-desliza="1">${v.t.map((x) => `<i class="${x ? `n${Math.min(x, 4096)} ${x > 999 ? 'pq' : ''}` : ''}">${x || ''}</i>`).join('')}</div>${v.resta != null && !v.fim ? `<p class="tema">Tempo: <b data-conta="${v.resta}"></b></p>` : ''}
      ${v.js.includes(ctx.eu) && !v.fim && !v.travou ? `<div class="setas">${[['c', '▲', 'Para cima'], ['e', '◀', 'Para a esquerda'], ['d', '▶', 'Para a direita'], ['b', '▼', 'Para baixo']].map(([d, s, n]) => `<button class="s-${d}" data-k="s${d}" data-m="${jm({ d })}" aria-label="${n}">${s}\uFE0E</button>`).join('')}</div>` : ''}
      ${v.js.length > 1 ? `<p class="dica">${v.js.filter((p) => p !== ctx.eu).map((p) => `${esc(ctx.nome(p, true))}: maior peça ${v.maior[p]}`).join('. ')}</p>` : ''}`;
  },
  desliza(ctx, v, d) { if (ctx.minhaVez) ctx.jogar({ d }); },
  tecla(ctx, v, k) { const d = { ArrowUp: 'c', ArrowDown: 'b', ArrowLeft: 'e', ArrowRight: 'd' }[k]; if (d) { if (ctx.minhaVez) ctx.jogar({ d }); return true; } },
};
