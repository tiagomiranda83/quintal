import { NIVEL, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=0867dbbc';

const DIR = [-1, 0, 1].flatMap((l) => [-1, 0, 1].map((c) => [l, c])).filter(([l, c]) => l || c);
const viram = (b, i, v) => {
  if (b[i]) return [];
  const r = [];
  for (const [dl, dc] of DIR) {
    const g = [];
    for (let l = (i >> 3) + dl, c = (i & 7) + dc; l >= 0 && l < 8 && c >= 0 && c < 8; l += dl, c += dc) { const x = b[l * 8 + c]; if (x === -v) g.push(l * 8 + c); else { if (x === v) r.push(...g); break; } }
  }
  return r;
};
export const possiveis = (b, v) => seq(64).filter((i) => viram(b, i, v).length);
const poe = (b, i, v) => { const n = [...b]; viram(b, i, v).forEach((x) => { n[x] = v; }); n[i] = v; return n; };
const PESO = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5]; PESO.push(...[24, 16, 8, 0].flatMap((o) => PESO.slice(o, o + 8)));
const nota = (b, v) => { const vazias = b.filter((x) => !x).length; const s = b.reduce((n, x) => n + x, 0) * v; return vazias < 8 ? s * 20 : b.reduce((n, x, i) => n + x * PESO[i], 0) * v + (possiveis(b, v).length - possiveis(b, -v).length) * 4; };
function busca(b, v, p, a, z, passou) {
  if (!p) return nota(b, v);
  const ls = possiveis(b, v);
  if (!ls.length) return passou ? b.reduce((n, x) => n + x, 0) * v * 1000 : -busca(b, -v, p - 1, -z, -a, true);
  for (const i of ls) { const x = -busca(poe(b, i, v), -v, p - 1, -z, -a); if (x > a) a = x; if (a >= z) break; }
  return a;
}
const lado = (e, pid) => (pid === e.js[0] ? 1 : -1);

export default {
  id: 'reversi', nome: 'Reversi', cor: '#8FD3A8', min: 2, max: 2, aparelho: true, empate: true,
  volta: true,
  resumo: 'Cerque as peças do outro para virar a cor delas. Os cantos valem ouro.',
  regras: ['Coloque uma peça de modo a cercar peças adversárias em linha reta ou diagonal.', 'Todas as peças cercadas viram da sua cor.', 'Só valem casas que virem pelo menos uma peça: elas aparecem marcadas.', 'Quem não tem jogada passa a vez sozinho. No fim, ganha quem tiver mais peças.', 'Dica: peça no canto nunca mais é virada.'],
  opcoes: [NIVEL],
  criar(js) { const b = Array(64).fill(0); b[27] = b[36] = -1; b[28] = b[35] = 1; return { js, b, atual: js[0], ult: null, viradas: [] }; },
  vez: (e) => [e.atual],
  jogar(e, pid, { i }) {
    const v = lado(e, pid);
    if (!inteiro(i, 64) || !viram(e.b, i, v).length) erro('Aí você não vira nenhuma peça.');
    e.viradas = viram(e.b, i, v); e.b = poe(e.b, i, v); e.ult = i;
    const outro = e.js.find((p) => p !== pid);
    if (possiveis(e.b, -v).length) { e.atual = outro; return; }
    if (possiveis(e.b, v).length) return 'O outro lado não tem jogada: você joga de novo.';
    const s = e.b.reduce((n, x) => n + x, 0); e.fim = { venceu: s ? [e.js[s > 0 ? 0 : 1]] : [], texto: s ? null : 'Empate!' };
  },
  visao: (e, pid) => ({ ...e, pode: !e.fim && pid === e.atual ? possiveis(e.b, lado(e, pid)) : [] }),
  bot(e, pid, nivel) {
    const v = lado(e, pid), ls = possiveis(e.b, v);
    if (nivel === 'facil') return { i: sorteia(ls) };
    return { i: ls.map((i) => [-busca(poe(e.b, i, v), -v, nivel === 'dificil' ? 4 : 1, -1e9, 1e9) + Math.random(), i]).sort((a, b) => b[0] - a[0])[0][1] };
  },
  aceitaEmpate: (e, pid) => nota(e.b, lado(e, pid)) < -40,
  pontos: (v) => Object.fromEntries(v.js.map((p, k) => [p, v.b.filter((x) => x === (k ? -1 : 1)).length])),
  mostraDica: (m) => ({ casas: [m.i], txt: 'Experimente esta casa.' }),
  desenhar: (v, ctx) => `<div class="reversi">${v.b.map((x, i) => {
    const cor = x ? ctx.jog(v.js[x > 0 ? 0 : 1]).cor : '';
    return `<button data-k="r${i}" class="${v.pode.includes(i) && ctx.minhaVez ? 'pode' : ''} ${v.ult === i ? 'ult' : ''} ${ctx.dica?.casas?.includes(i) ? 'dicaC' : ''}" ${v.pode.includes(i) && ctx.minhaVez ? `data-m="${jm({ i })}"` : 'aria-disabled="true"'} aria-label="Linha ${(i >> 3) + 1}, coluna ${(i & 7) + 1}, ${x ? esc(ctx.jog(v.js[x > 0 ? 0 : 1]).nome) : 'vazia'}">${x ? `<b data-av="${esc(ctx.jog(v.js[x > 0 ? 0 : 1]).avatar)}" style="--cor:${cor};--d:${v.ult == null ? 0 : Math.max(Math.abs((i >> 3) - (v.ult >> 3)), Math.abs((i & 7) - (v.ult & 7)))}" class="${ctx.novo && v.viradas.includes(i) ? 'gira' : ctx.novo && v.ult === i ? 'surge' : ''}"></b>` : ''}</button>`;
  }).join('')}</div>`,
};
