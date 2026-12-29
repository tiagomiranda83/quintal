import { NIVEL, acaso, erro, esc, inteiro, jm, pintas, proximo, seq, sorteia } from '../util.js?v=5e5e4bf9';

const traco = (l, c, dl, dc, n) => seq(n).map((k) => [l + dl * k, c + dc * k]);
export const TRILHA = [...traco(6, 1, 0, 1, 5), ...traco(5, 6, -1, 0, 6), [0, 7], ...traco(0, 8, 1, 0, 6), ...traco(6, 9, 0, 1, 6), [7, 14], ...traco(8, 14, 0, -1, 6), ...traco(9, 8, 1, 0, 6), [14, 7], ...traco(14, 6, -1, 0, 6), ...traco(8, 5, 0, -1, 6), [7, 0], [6, 0]];
const CASA = [traco(7, 1, 0, 1, 5), traco(1, 7, 1, 0, 5), traco(7, 13, 0, -1, 5), traco(13, 7, -1, 0, 5)];
const BASE = [[1.5, 1.5], [1.5, 10.5], [10.5, 10.5], [10.5, 1.5]];
const FIM = 56, SEGURAS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const global = (canto, passo) => (passo >= 0 && passo <= 50 ? (canto * 13 + passo) % 52 : -1);
const movem = (e, pid) => e.pecas[pid].map((p, i) => i).filter((i) => { const p = e.pecas[pid][i]; return p === -1 ? e.dado === 6 : p < FIM && p + e.dado <= FIM; });

function anda(e, pid, i) {
  const ps = e.pecas[pid], antes = ps[i];
  ps[i] = antes === -1 ? 0 : antes + e.dado;
  const g = global(e.canto[pid], ps[i]);
  let comeu = null;
  if (g >= 0 && !SEGURAS.has(g)) for (const o of e.js) if (o !== pid) e.pecas[o].forEach((p, k) => { if (global(e.canto[o], p) === g) { e.pecas[o][k] = -1; comeu = o; } });
  const chegou = ps[i] === FIM;
  e.ult = { pid, dado: e.dado, i, comeu, chegou };
  if (ps.every((p) => p === FIM)) { e.fim = { venceu: [pid] }; return; }
  if (e.dado === 6 || comeu || chegou) { e.fase = 'rola'; e.denovo = true; } else troca(e, pid);
}
function troca(e, pid) { e.atual = proximo(e.js, pid); e.fase = 'rola'; e.seis = 0; e.denovo = false; }

export default {
  id: 'ludo', nome: 'Ludo', cor: '#FFB36B', min: 2, max: 4, aparelho: true, empate: true,
  resumo: 'Dado, corrida e captura. Escolha 2 peças para uma partida rápida ou 4 para a completa.',
  regras: ['Tire 6 para sair da base. Quem tira 6 joga de novo. Com todas as peças na base, você tem três tentativas.', 'Caiu na casa de um adversário, ele volta para a base e você joga de novo. Nas casas com estrela ninguém é capturado.', 'Três vezes 6 seguidas: perde a vez.', 'Para entrar na chegada é preciso tirar o número exato. Ganha quem levar todas as peças primeiro.'],
  opcoes: [{ id: 'n', nome: 'Peças de cada um', padrao: 2, valores: [[2, '2 (rápido)'], [4, '4 (completo)']] }, NIVEL],
  criar(js, op) {
    const cantos = js.length === 2 ? [0, 2] : [0, 1, 2, 3];
    return { js, canto: Object.fromEntries(js.map((p, i) => [p, cantos[i]])), pecas: Object.fromEntries(js.map((p) => [p, Array(op.n).fill(-1)])), atual: js[0], fase: 'rola', dado: null, seis: 0, tent: 0, ult: null };
  },
  vez: (e) => [e.atual],
  jogar(e, pid, m) {
    if (e.fase === 'rola') {
      if (!m.rola) erro('Role o dado primeiro.');
      e.dado = 1 + acaso(6); e.denovo = false;
      if (e.dado === 6 && ++e.seis === 3) { e.ult = { pid, dado: 6, perdeu: true }; troca(e, pid); return 'Três vezes 6: perdeu a vez.'; }
      if (e.dado !== 6) e.seis = 0;
      const op = movem(e, pid);
      // com todas na base, tem até três tentativas
      if (!op.length) {
        e.ult = { pid, dado: e.dado, nada: true };
        if (e.dado === 6) { e.denovo = true; return 'Nenhuma peça pode andar 6. Role de novo!'; }
        if (e.pecas[pid].every((p) => p === -1 || p === FIM) && ++e.tent < 3) { e.denovo = true; return; }
        e.tent = 0; troca(e, pid); return;
      }
      e.tent = 0;
      if (new Set(op.map((i) => e.pecas[pid][i])).size === 1) return void anda(e, pid, op[0]);
      e.fase = 'move'; e.ult = { pid, dado: e.dado };
      return;
    }
    if (!inteiro(m.i, 4) || !movem(e, pid).includes(m.i)) erro('Essa peça não pode andar.');
    anda(e, pid, m.i);
  },
  visao: (e, pid) => ({ js: e.js, canto: e.canto, pecas: e.pecas, atual: e.atual, fase: e.fase, dado: e.dado, ult: e.ult, denovo: e.denovo, fim: e.fim, op: e.fase === 'move' && pid === e.atual ? movem(e, pid) : [] }),
  bot(e, pid, nivel) {
    if (e.fase === 'rola') return { rola: 1 };
    const op = movem(e, pid);
    if (nivel === 'facil') return { i: sorteia(op) };
    const perigo = (g) => g >= 0 && !SEGURAS.has(g) && e.js.some((o) => o !== pid && e.pecas[o].some((p) => { const h = global(e.canto[o], p); return h >= 0 && (g - h + 52) % 52 < 7 && g !== h; }));
    const nota = (i) => {
      const p = e.pecas[pid][i], q = p === -1 ? 0 : p + e.dado, g = global(e.canto[pid], q);
      const come = g >= 0 && !SEGURAS.has(g) && e.js.some((o) => o !== pid && e.pecas[o].some((x) => global(e.canto[o], x) === g));
      return (come ? 100 : 0) + (q === FIM ? 60 : 0) + (p === -1 ? 50 : 0) + (perigo(global(e.canto[pid], p)) ? 30 : 0) - (perigo(g) ? 25 : 0) + (q > 50 ? 20 : 0) + q * (nivel === 'dificil' ? 0.3 : 0.1);
    };
    return { i: op.map((i) => [nota(i), i]).sort((a, b) => b[0] - a[0])[0][1] };
  },
  demora: (e) => (e.fase === 'move' ? 900 : 1100),
  status(v, ctx) {
    if (v.fim) return '';
    const u = v.ult;
    const t = !u ? '' : `${esc(ctx.nome(u.pid))} tirou ${u.dado}${u.perdeu ? ' pela terceira vez e perdeu a vez' : u.comeu ? ` e mandou ${esc(ctx.nome(u.comeu, true))} para a base` : u.chegou ? ' e chegou com uma peça' : ''}. `;
    return t + (ctx.minhaVez ? (v.fase === 'move' ? 'Escolha a peça' : v.denovo ? 'Role de novo' : 'Sua vez de rolar') : `Vez de ${esc(ctx.nome(v.atual))}`);
  },
  desenhar(v, ctx) {
    const cel = [], cor = Object.fromEntries(v.js.map((p) => [v.canto[p], ctx.jog(p).cor])), cinza = '#c9d5cf';
    TRILHA.forEach(([l, c], g) => { const inicio = g % 13 === 0; cel.push(`<rect x="${c}" y="${l}" width="1" height="1" fill="${inicio ? cor[g / 13] || cinza : '#fff'}"/>${SEGURAS.has(g) ? `<path class="estrela" transform="translate(${c} ${l})" d="M.5.18l.1.22.24.03-.18.16.05.24L.5.71l-.21.12.05-.24-.18-.16.24-.03z"/>` : ''}`); });
    CASA.forEach((t, k) => t.forEach(([l, c]) => cel.push(`<rect x="${c}" y="${l}" width="1" height="1" fill="${cor[k] || cinza}"/>`)));
    const bases = [[0, 0], [0, 9], [9, 9], [9, 0]].map(([l, c], k) => `<rect class="base" x="${c}" y="${l}" width="6" height="6" fill="${cor[k] || cinza}"/><rect x="${c + 1}" y="${l + 1}" width="4" height="4" rx=".6" fill="#fff"/>`).join('');
    const centro = ['6 6 6 9', '6 6 9 6', '9 6 9 9', '6 9 9 9'].map((q, k) => { const [a, b, c, d] = q.split(' '); return `<path d="M${a} ${b}L${c} ${d}L7.500 7.500z" fill="${cor[k] || cinza}"/>`; }).join('');
    const lugar = (pid, i) => {
      const k = v.canto[pid], p = v.pecas[pid][i], n = v.pecas[pid].length;
      if (p === -1) return [BASE[k][0] + (n === 2 ? 0.75 : (i >> 1) * 1.500) + 0.25, BASE[k][1] + (i & 1) * 1.500 + 0.25];
      if (p === FIM) return [[7, 6.200], [6.200, 7], [7, 7.800], [7.800, 7]][k].map((x, j) => x + (i - (n - 1) / 2) * 0.35 * ((k % 2 === 0) === (j === 0) ? 1 : 0));
      return p > 50 ? CASA[k][p - 51] : TRILHA[global(k, p)];
    };
    const todos = v.js.flatMap((pid) => v.pecas[pid].map((p, i) => ({ pid, i, p, l: lugar(pid, i) }))), usados = {};
    const pecas = todos.map(({ pid, i, p, l }) => {
      const q = l.join(), n = (usados[q] = (usados[q] ?? -1) + 1), pode = pid === v.atual && ctx.minhaVez && v.op.includes(i);
      return `<button class="peao ${pode ? 'pode' : ''}" style="--cor:${ctx.jog(pid).cor};left:${((l[1] + n * 0.18) / 15) * 100}%;top:${((l[0] - n * 0.18) / 15) * 100}%" ${pode ? `data-m="${jm({ i })}"` : 'disabled'} data-k="q${pid}${i}" aria-label="Peça ${i + 1} de ${esc(ctx.nome(pid, true))}, ${p === -1 ? 'na base' : p === FIM ? 'chegou' : `casa ${p}`}"></button>`;
    }).join('');
    return `<div class="ludo"><svg viewBox="0 0 15 15">${bases}${cel.join('')}${centro}</svg>${pecas}</div>
      <div class="linha dado">${v.dado ? `<svg class="${ctx.novo ? 'surge' : ''}" viewBox="0 0 32 32" role="img" aria-label="Dado: ${v.dado}"><rect x="1" y="1" width="30" height="30" rx="7"/><g transform="translate(1 1)">${pintas(v.dado)}</g></svg>` : ''}${ctx.minhaVez && v.fase === 'rola' ? `<button class="bt grande" data-k="rola" data-m="${jm({ rola: 1 })}">Rolar o dado</button>` : ''}</div>`;
  },
  tecla(ctx, v, k) { if (k === ' ' && ctx.minhaVez && v.fase === 'rola') { ctx.jogar({ rola: 1 }); return true; } },
};
