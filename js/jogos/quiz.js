import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, seq } from '../util.js?v=838280fd';
import { PERGUNTAS } from '../dados/perguntas.js?v=838280fd';

const MOSTRA = 5000;
function conta(dificil) {
  let p, r;
  const t = acaso(dificil ? 5 : 3), x = (a, b) => a + acaso(b - a + 1);
  if (!dificil) {
    if (t === 0) { const a = x(5, 40), b = x(3, 30); p = `${a} + ${b}`; r = a + b; }
    else if (t === 1) { const b = x(2, 20), a = b + x(1, 30); p = `${a} − ${b}`; r = a - b; }
    else { const a = x(2, 6), b = x(2, 10); p = `${a} × ${b}`; r = a * b; }
  } else if (t === 0) { const a = x(6, 15), b = x(6, 12); p = `${a} × ${b}`; r = a * b; }
  else if (t === 1) { const b = x(3, 12); r = x(6, 15); p = `${b * r} ÷ ${b}`; }
  else if (t === 2) { const q = [10, 20, 25, 50, 75][acaso(5)], a = x(2, 20) * 20; p = `${q}% de ${a}`; r = (q * a) / 100; }
  else if (t === 3) { r = x(7, 20); p = `√${r * r}`; }
  else { const a = x(3, 9), b = x(2, 9), c = x(5, 30); p = `${a} × ${b} + ${c}`; r = a * b + c; }
  const erradas = new Set();
  for (const d of embaralha([1, -1, 2, -2, 10, -10, 5, 3])) if (erradas.size < 3 && r + d > 0) erradas.add(r + d);
  return [`Quanto é ${p}?`, ...[r, ...erradas].map(String)];
}
// Perguntas próprias: uma por linha, "pergunta; certa; errada; errada; errada"
export const leMinhas = (txt) => String(txt || '').split('\n').map((l) => l.split(';').map((x) => x.trim().slice(0, 140)).filter(Boolean)).filter((p) => p.length > 2 && new Set(p.slice(1, 5)).size === Math.min(4, p.length - 1)).map((p) => p.slice(0, 5));
export function monta(tema, n, minhas) {
  const crua = tema === 'contas' || tema === 'contas2' ? () => { const v = new Map(); while (v.size < n) { const c = conta(tema === 'contas2'); v.set(c[0], c); } return [...v.values()]; }
    : tema === 'minhas' ? () => embaralha(leMinhas(minhas)).slice(0, n)
    : () => embaralha(tema === 'tudo' ? Object.values(PERGUNTAS).flat() : PERGUNTAS[tema]).slice(0, n);
  return crua().map(([p, ...rs]) => { const o = embaralha(seq(rs.length)); return { p, a: o.map((k) => rs[k]), c: o.indexOf(0) }; });
}
const abre = (e, agora) => { e.fase = 'pergunta'; e.resp = {}; e.ini = agora; e.ate = agora + e.tempo; };
const fecha = (e, agora) => {
  e.fase = 'resposta'; e.ate = agora + MOSTRA;
  for (const p of e.js) {
    const r = e.resp[p], certo = r?.a === e.pergs[e.i].c;
    e.ganho[p] = certo ? 500 + Math.round(500 * Math.max(0, 1 - (r.em - e.ini) / e.tempo)) : 0;
    e.pts[p] += e.ganho[p];
  }
};

export default {
  id: 'quiz', nome: 'Quiz relâmpago', cor: '#5FD6E3', min: 1, max: 12,
  resumo: 'Todos respondem ao mesmo tempo. Quem acerta mais rápido ganha mais pontos.',
  regras: ['Todos veem a mesma pergunta e respondem no próprio aparelho.', 'Acertar vale de 500 a 1.000 pontos: quanto mais rápido, mais pontos.', 'A resposta aparece quando todos responderem ou o tempo acabar.'],
  opcoes: [
    { id: 'tema', nome: 'Tema', padrao: 'tudo', valores: [['tudo', 'Misturado'], ['bichos', 'Bichos'], ['mundo', 'Brasil e mundo'], ['ciencia', 'Ciência'], ['portugues', 'Português'], ['ingles', 'Inglês'], ['historia', 'História'], ['jovem', 'Desafio (adolescentes)'], ['contas', 'Contas fáceis'], ['contas2', 'Contas difíceis'], ['minhas', 'Minhas perguntas']] },
    { id: 'minhas', nome: 'Suas perguntas', tipo: 'texto', padrao: '', so: (op) => op.tema === 'minhas', ajuda: 'Uma por linha, com a resposta certa primeiro, separando com ponto e vírgula. Exemplo: Capital da Bahia; Salvador; Recife; Natal; Aracaju' },
    { id: 'n', nome: 'Perguntas', padrao: 8, valores: [[5, '5'], [8, '8'], [12, '12']] },
    { id: 'tempo', nome: 'Tempo', padrao: 20, valores: [[10, '10 s'], [20, '20 s'], [40, '40 s']] }, NIVEL,
  ],
  confere: (op) => (op.tema === 'minhas' && !leMinhas(op.minhas).length ? 'Escreva pelo menos uma pergunta com a resposta certa e uma errada.' : null),
  criar(js, op, agora) {
    const zero = () => Object.fromEntries(js.map((p) => [p, 0]));
    const e = { js, pergs: monta(op.tema, op.n, op.minhas), i: 0, tempo: op.tempo * 1000, pts: zero(), ganho: zero() };
    abre(e, agora);
    return e;
  },
  vez: (e) => (e.fase === 'pergunta' ? e.js.filter((p) => !e.resp[p]) : []),
  jogar(e, pid, { a, i }, agora) {
    if (i !== e.i) erro('O tempo dessa pergunta acabou.');
    if (!inteiro(a, e.pergs[i].a.length)) erro('Resposta inválida.');
    e.resp[pid] = { a, em: agora };
    if (e.js.every((p) => e.resp[p])) fecha(e, agora);
  },
  tick(e, agora) {
    if (agora < e.ate) return false;
    if (e.fase === 'pergunta') fecha(e, agora);
    else if (e.i + 1 < e.pergs.length) { e.i++; abre(e, agora); }
    else { const max = Math.max(...Object.values(e.pts)); e.fim = { venceu: max ? e.js.filter((p) => e.pts[p] === max) : [], texto: max ? null : 'Ninguém pontuou. Revanche?' }; }
    return true;
  },
  visao(e, pid, agora) {
    const { p, a, c } = e.pergs[e.i], abriu = e.fase === 'resposta';
    return { js: e.js, i: e.i, n: e.pergs.length, fase: e.fase, p, a, c: abriu ? c : null, minha: e.resp[pid]?.a ?? null, tempo: e.tempo, resta: Math.max(0, e.ate - agora), pts: e.pts, ganho: abriu ? e.ganho : null, quem: abriu ? Object.fromEntries(Object.entries(e.resp).map(([q, r]) => [q, r.a])) : null, falta: e.js.filter((q) => !e.resp[q]).length, fim: e.fim };
  },
  bot(e, pid, nivel) {
    const c = e.pergs[e.i].c, sabe = Math.random() < { facil: 0.4, medio: 0.65, dificil: 0.9 }[nivel];
    return { i: e.i, a: sabe ? c : (c + 1 + acaso(e.pergs[e.i].a.length - 1)) % e.pergs[e.i].a.length };
  },
  demora: (e) => e.tempo * (0.15 + Math.random() * 0.5),
  pontos: (v) => v.pts,
  status(v, ctx) {
    if (v.fim) return '';
    if (v.fase === 'resposta') { const g = v.ganho[ctx.eu]; return g === undefined ? 'Resposta' : g ? `Acertou! +${g} pontos` : v.minha == null ? 'O tempo acabou' : 'Não foi dessa vez'; }
    return v.js.includes(ctx.eu) && v.minha == null ? 'Responda rápido!' : `Falta${v.falta > 1 ? 'm' : ''} ${v.falta} resposta${v.falta > 1 ? 's' : ''}`;
  },
  desenhar(v, ctx) {
    const formas = ['<path d="M12 3l9.500 17h-19z"/>', '<path d="M12 2l10 10-10 10L2 12z"/>', '<circle cx="12" cy="12" r="9.500"/>', '<path d="M3 3h18v18H3z"/>'];
    const abriu = v.fase === 'resposta', joga = v.js.includes(ctx.eu);
    return `<div class="quiz"><div class="tempo ${abriu ? 'parado' : ''}" data-novo="${v.i}${v.fase}${Math.round(v.resta / 100)}" style="--resta:${v.resta}ms;--ini:${v.resta / v.tempo}"><i></i></div>
      <p class="tema">Pergunta ${v.i + 1} de ${v.n}</p><h2 class="papel">${esc(v.p)}</h2>
      <div class="respostas">${v.a.map((t, a) => {
        const cl = [abriu ? (a === v.c ? 'certa' : 'errada') : '', v.minha === a ? 'minha' : ''].join(' ');
        const quem = abriu ? Object.entries(v.quem).filter(([, r]) => r === a).map(([p]) => ctx.jog(p)?.avatar || '').map(esc).join('') : '';
        return `<button class="r${a} ${cl}" data-k="r${v.i}-${a}" ${joga && !abriu && v.minha == null ? `data-m="${jm({ a, i: v.i })}"` : 'aria-disabled="true"'}><svg viewBox="0 0 24 24" aria-hidden="true">${formas[a]}</svg><span>${esc(t)}</span><em>${quem}</em></button>`;
      }).join('')}</div></div>`;
  },
  tecla(ctx, v, k) { if (/^[1-4]$/.test(k) && ctx.minhaVez) ctx.jogar({ a: +k - 1, i: v.i }); },
};
