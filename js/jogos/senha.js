import { NIVEL, acaso, embaralha, erro, inteiro, jm, seq, sorteia } from '../util.js?v=b359f558';

const CORES = ['#E5484D', '#2F7BFF', '#F2B705', '#2BA84A', '#8A4DFF', '#FF8A1F', '#12B5C9', '#E667A8'], FORMAS = ['●', '■', '▲', '◆', '★', '✚', '♥', '☾'];
export function compara(segredo, t) {
  const certos = t.filter((x, i) => x === segredo[i]).length;
  const comum = seq(8).reduce((n, k) => n + Math.min(segredo.filter((x) => x === k).length, t.filter((x) => x === k).length), 0);
  return [certos, comum - certos];
}
const MAX = 10;
const acabou = (e, p) => e.t[p].length >= MAX || e.t[p].at(-1)?.r[0] === e.n;

export default {
  id: 'senha', nome: 'Senha', cor: '#B8E0A2', min: 1, max: 8, aparelho: true, sigilo: true,
  resumo: 'Descubra a sequência secreta de cores com as dicas de cada tentativa.',
  regras: ['O site esconde uma sequência de cores, a mesma para todos.', 'Monte um palpite e confira. Pino preto: cor certa no lugar certo. Pino branco: a cor existe, mas em outro lugar.', 'Os pinos não dizem qual cor acertou. É aí que entra a lógica!', 'São dez tentativas. Ganha quem descobrir com menos.'],
  opcoes: [{ id: 'jeito', nome: 'Dificuldade', padrao: 'f', valores: [['f', '4 cores, sem repetir'], ['m', '4 cores, pode repetir'], ['d', '5 cores, pode repetir']] }, NIVEL],
  criar(js, op) {
    const n = op.jeito === 'd' ? 5 : 4, k = op.jeito === 'd' ? 8 : 6;
    return { js, n, k, repete: op.jeito !== 'f', segredo: op.jeito === 'f' ? embaralha(seq(k)).slice(0, n) : seq(n).map(() => acaso(k)), t: Object.fromEntries(js.map((p) => [p, []])) };
  },
  vez: (e) => e.js.filter((p) => !acabou(e, p)),
  jogar(e, pid, { p }) {
    if (!Array.isArray(p) || p.length !== e.n || !p.every((x) => inteiro(x, e.k))) erro('Preencha todas as posições.');
    e.t[pid].push({ p, r: compara(e.segredo, p) });
    if (!e.js.every((x) => acabou(e, x))) return;
    const ok = e.js.filter((x) => e.t[x].at(-1).r[0] === e.n), m = Math.min(...ok.map((x) => e.t[x].length));
    e.fim = { venceu: ok.filter((x) => e.t[x].length === m), texto: ok.length ? (e.js.length === 1 ? `Senha descoberta em ${m} tentativa${m > 1 ? 's' : ''}!` : null) : 'A senha resistiu desta vez!' };
  },
  visao: (e, pid) => ({ js: e.js, n: e.n, k: e.k, repete: e.repete, t: e.t[pid] || [], conta: Object.fromEntries(e.js.map((p) => [p, e.t[p].length])), achou: e.js.filter((p) => e.t[p].at(-1)?.r[0] === e.n), acabei: e.js.includes(pid) && acabou(e, pid), segredo: e.fim || (e.js.includes(pid) && acabou(e, pid)) ? e.segredo : null, fim: e.fim }),
  bot(e, pid, nivel) {
    const um = () => (e.repete ? seq(e.n).map(() => acaso(e.k)) : embaralha(seq(e.k)).slice(0, e.n));
    if (nivel === 'facil' && Math.random() < 0.6) return { p: um() };
    const ts = nivel === 'dificil' ? e.t[pid] : e.t[pid].slice(-4);
    for (let i = 0; i < 6000; i++) { const p = um(); if (ts.every((x) => compara(p, x.p).join() === x.r.join())) return { p }; }
    return { p: um() };
  },
  demora: () => 9000 + Math.random() * 9000,
  status(v, ctx) { return v.fim ? '' : v.acabei ? (v.achou.includes(ctx.eu) ? 'Você descobriu! Esperando os outros…' : 'Acabaram suas tentativas. Esperando os outros…') : `Tentativa ${v.t.length + 1} de ${MAX}`; },
  pontos: (v) => (v.js.length > 1 ? v.conta : null),
  desenhar(v, ctx) {
    const bola = (x, extra = '') => (x == null ? '<b class="vaga"></b>' : `<b style="--cor:${CORES[x]}" ${extra}>${FORMAS[x]}\uFE0E</b>`);
    const linhas = v.t.map(({ p, r }) => `<li><span>${p.map((x) => bola(x)).join('')}</span><i role="img" aria-label="${r[0]} no lugar certo, ${r[1]} fora do lugar">${'<s class="p"></s>'.repeat(r[0])}${'<s></s>'.repeat(r[1])}</i></li>`).join('');
    const joga = v.js.includes(ctx.eu) && !v.acabei && !v.fim, at = (ctx.local.at ||= []);
    return `<div class="senha papel"><ol>${linhas || '<p class="miudo">Escolha as cores e confira o primeiro palpite.</p>'}</ol>
      ${v.segredo ? `<p class="resposta">Senha: <span>${v.segredo.map((x) => bola(x)).join('')}</span></p>` : ''}
      ${joga ? `<div class="atual">${seq(v.n).map((i) => `<button data-k="a${i}" data-a="tira" data-x="${i}" aria-label="Posição ${i + 1}">${bola(at[i])}</button>`).join('')}</div>
        <div class="cores">${seq(v.k).map((x) => `<button data-k="c${x}" data-a="poe" data-x="${x}" ${!v.repete && at.includes(x) ? 'disabled' : ''} aria-label="Cor ${x + 1}">${bola(x)}</button>`).join('')}</div>
        <div class="linha"><button class="bt claro" data-a="limpa" ${at.some((x) => x != null) ? '' : 'disabled'}>Limpar tudo</button><button class="bt" data-a="confere" ${seq(v.n).every((i) => at[i] != null) ? '' : 'disabled'}>Conferir</button></div>` : ''}</div>`;
  },
  acoes: {
    poe(ctx, x, v) { const i = seq(v.n).find((k) => ctx.local.at[k] == null); if (i !== undefined) { ctx.local.at[i] = +x; ctx.redesenhar(); } },
    tira(ctx, x) { ctx.local.at[+x] = null; ctx.redesenhar(); },
    limpa(ctx) { ctx.local.at = []; ctx.redesenhar(); },
    confere(ctx) { const p = [...ctx.local.at]; ctx.local.at = []; ctx.jogar({ p }); },
  },
};
