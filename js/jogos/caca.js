import { NIVEL, acaso, embaralha, erro, esc, inteiro, semAcento, seq, sorteia } from '../util.js?v=b359f558';
import { PALAVRAS } from '../dados/palavras.js?v=b359f558';

const DIR = { f: [[0, 1], [1, 0]], m: [[0, 1], [1, 0], [1, 1], [-1, 1]], d: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] };
const limpa = (w) => semAcento(w).replace(/[^A-Z]/g, '');
export function monta(tema, nivel) {
  const n = { f: 9, m: 11, d: 12 }[nivel], q = { f: 6, m: 8, d: 10 }[nivel];
  const banco = Object.keys(PALAVRAS).includes(tema) ? PALAVRAS[tema] : Object.values(PALAVRAS).flat();
  for (;;) {
    const g = Array(n * n).fill(''), pals = [];
    for (const w of embaralha(banco).filter((x) => limpa(x).length <= n && limpa(x).length > 3).sort((a, b) => limpa(b).length - limpa(a).length)) {
      if (pals.length === q) break;
      const s = limpa(w);
      if (pals.some((p) => limpa(p.w).includes(s) || s.includes(limpa(p.w)))) continue;
      for (let k = 0; k < 80; k++) {
        const [dl, dc] = sorteia(DIR[nivel]), l = acaso(n), c = acaso(n), fl = l + dl * (s.length - 1), fc = c + dc * (s.length - 1);
        if (fl < 0 || fc < 0 || fl >= n || fc >= n) continue;
        const cs = seq(s.length).map((i) => (l + dl * i) * n + c + dc * i);
        if (cs.every((x, i) => !g[x] || g[x] === s[i])) { cs.forEach((x, i) => { g[x] = s[i]; }); pals.push({ w, cs }); break; }
      }
    }
    if (pals.length < q) continue;
    return { n, g: g.map((x) => x || sorteia([...'AAEEIOOURSTLMNCDPBGVFH'])), pals: embaralha(pals) };
  }
}
const entre = (n, a, b) => {
  const la = (a / n) | 0, ca = a % n, lb = (b / n) | 0, cb = b % n, dl = lb - la, dc = cb - ca, t = Math.max(Math.abs(dl), Math.abs(dc));
  if (!t || (dl && dc && Math.abs(dl) !== Math.abs(dc))) return null;
  return seq(t + 1).map((k) => (la + (dl / t) * k) * n + ca + (dc / t) * k);
};

export default {
  id: 'caca', nome: 'Caça-palavras', cor: '#F7D98B', min: 1, max: 8, aparelho: true, rodizio: (m, aviso) => !aviso,
  resumo: 'Todos no mesmo quadro: quem enxergar primeiro fica com a palavra.',
  regras: ['Ache as palavras da lista escondidas no quadro.', 'Toque na primeira letra e depois na última.', 'A palavra encontrada fica com a sua cor e vale um ponto.', 'No médio há diagonais. No difícil, também de trás para a frente.'],
  opcoes: [
    { id: 'tema', nome: 'Tema', padrao: 'Bicho', valores: [['Bicho', 'Bichos'], ['Comida', 'Comidas'], ['Fruta', 'Frutas'], ['Lugar do mundo', 'Lugares'], ['Escola', 'Escola'], ['Profissão', 'Profissões'], ['tudo', 'Misturado']] },
    { id: 'dif', nome: 'Dificuldade', padrao: 'f', valores: [['f', 'Fácil'], ['m', 'Médio'], ['d', 'Difícil']] }, NIVEL,
  ],
  criar: (js, op) => ({ js, ...monta(op.tema, op.dif), dono: {}, pts: Object.fromEntries(js.map((p) => [p, 0])) }),
  vez: (e) => e.js,
  jogar(e, pid, { a, b }) {
    if (!inteiro(a, e.n * e.n) || !inteiro(b, e.n * e.n)) erro('Toque na primeira e na última letra.');
    const cs = entre(e.n, a, b); if (!cs) erro('As letras precisam estar em linha reta.');
    const s = cs.map((x) => e.g[x]).join(''), r = [...s].reverse().join('');
    const k = e.pals.findIndex((p, i) => !(i in e.dono) && [s, r].includes(limpa(p.w)));
    if (k < 0) return 'Essa não está na lista.';
    e.dono[k] = { pid, cs }; e.pts[pid]++;
    if (Object.keys(e.dono).length === e.pals.length) { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: e.js.filter((p) => e.pts[p] === m), texto: e.js.length === 1 ? 'Achou todas!' : null }; }
  },
  visao: ({ pals, ...e }) => ({ ...e, pals: pals.map((p) => p.w) }),
  bot: (e) => { const k = sorteia(seq(e.pals.length).filter((i) => !(i in e.dono))), { cs } = e.pals[k]; return { a: cs[0], b: cs.at(-1) }; },
  demora: (e, pid, op) => ({ facil: 32000, medio: 20000, dificil: 11000 }[op.nivel]) * (0.6 + Math.random() * 0.8),
  pontos: (v) => v.pts,
  status: (v) => (v.fim ? '' : `Faltam ${v.pals.length - Object.keys(v.dono).length} palavras`),
  dica(e) { return { m: this.bot(e), txt: 'Achei uma palavra para você.' }; },
  desenhar(v, ctx) {
    const cor = {}; Object.values(v.dono).forEach(({ pid, cs }) => cs.forEach((x) => { cor[x] = ctx.jog(pid).cor; })); const { a } = ctx.local, joga = v.js.includes(ctx.eu) && !v.fim;
    return `<div class="caca" style="--n:${v.n}">${v.g.map((x, i) => `<button data-k="l${i}" ${joga ? `data-a="toca" data-x="${i}"` : 'aria-disabled="true"'} class="${a === i ? 'sel' : ''} ${cor[i] ? 'achou' : ''}" ${cor[i] ? `style="--cor:${cor[i]}"` : ''} aria-label="${x}, linha ${((i / v.n) | 0) + 1}, coluna ${(i % v.n) + 1}">${x}</button>`).join('')}</div>
      <ul class="listaP">${v.pals.map((w, k) => `<li ${v.dono[k] ? `class="feita" style="--cor:${ctx.jog(v.dono[k].pid).cor}"` : ''}>${esc(w)}</li>`).join('')}</ul>${joga ? `<p class="dica">${a == null ? 'Toque na primeira letra da palavra.' : 'Agora toque na última letra.'}</p>` : ''}`;
  },
  acoes: { toca(ctx, x) { const i = +x, { a } = ctx.local; if (a == null) ctx.local.a = i; else { ctx.local.a = null; if (a !== i) ctx.jogar({ a, b: i }); } ctx.redesenhar(); } },
};
