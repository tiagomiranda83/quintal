import { NIVEL, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=5e5e4bf9';

// Traços: primeiro os deitados ((n+1) linhas de n), depois os em pé (n linhas de n+1).
const total = (n) => 2 * n * (n + 1);
const lados = (n, q) => { const l = (q / n) | 0, c = q % n, h = n * (n + 1); return [l * n + c, (l + 1) * n + c, h + l * (n + 1) + c, h + l * (n + 1) + c + 1]; };
const quadros = (n, t) => seq(n * n).filter((q) => lados(n, q).includes(t));

export default {
  id: 'pontinhos', nome: 'Pontinhos', cor: '#FFA69E', min: 2, max: 4, aparelho: true, empate: true,
  volta: true,
  resumo: 'O clássico do caderno: ligue os pontos e feche o máximo de quadradinhos.',
  regras: ['Na sua vez, ligue dois pontos vizinhos.', 'Quem faz o quarto lado fecha o quadradinho, marca um ponto e joga de novo.', 'Cuidado para não deixar um quadradinho com três lados para o próximo!', 'Quando não sobrar traço, ganha quem fechou mais.'],
  opcoes: [{ id: 'n', nome: 'Tamanho', padrao: 5, valores: [[4, '4×4'], [5, '5×5'], [7, '7×7']] }, NIVEL],
  criar: (js, op) => ({ js, n: op.n, tr: {}, q: {}, atual: js[0], ult: null, pts: Object.fromEntries(js.map((p) => [p, 0])) }),
  vez: (e) => [e.atual],
  jogar(e, pid, { t }) {
    if (!inteiro(t, total(e.n)) || t in e.tr) erro('Esse traço já foi feito.');
    e.tr[t] = pid; e.ult = t;
    const f = quadros(e.n, t).filter((q) => lados(e.n, q).every((x) => x in e.tr));
    f.forEach((q) => { e.q[q] = pid; }); e.pts[pid] += f.length;
    if (Object.keys(e.q).length === e.n * e.n) { const m = Math.max(...Object.values(e.pts)), v = e.js.filter((p) => e.pts[p] === m); e.fim = { venceu: v.length === e.js.length ? [] : v, texto: v.length === e.js.length ? 'Empate!' : null }; } else if (!f.length) e.atual = proximo(e.js, pid);
  },
  visao: (e) => e,
  bot(e, pid, nivel) {
    const livres = seq(total(e.n)).filter((t) => !(t in e.tr)), feitos = (q) => lados(e.n, q).filter((x) => x in e.tr).length;
    const fecha = livres.filter((t) => quadros(e.n, t).some((q) => feitos(q) === 3));
    if (fecha.length && (nivel !== 'facil' || Math.random() < 0.6)) return { t: sorteia(fecha) };
    const seguros = livres.filter((t) => quadros(e.n, t).every((q) => feitos(q) < 2));
    if (seguros.length && nivel !== 'facil') return { t: sorteia(seguros) };
    if (nivel !== 'dificil') return { t: sorteia(livres) };
    // sem traço seguro: entrega a menor sequência
    const entrega = (t) => { const tr = { ...e.tr, [t]: 1 }; let k = 0; for (let m = true; m;) { m = false; for (const q of seq(e.n * e.n)) { const f = lados(e.n, q).filter((x) => !(x in tr)); if (f.length === 1) { tr[f[0]] = 1; k++; m = true; } } } return k; };
    return { t: livres.map((t) => [entrega(t), t]).sort((a, b) => a[0] - b[0])[0][1] };
  },
  pontos: (v) => v.pts,
  mostraDica: (m) => ({ casas: [m.t], txt: 'Este traço parece bom.' }),
  desenhar(v, ctx) {
    const { n } = v, h = n * (n + 1), cel = [];
    const traco = (t, em) => { const p = v.tr[t]; return `<button class="tr ${em ? 'em' : 'de'} ${p ? 'feito' : ''} ${v.ult === t ? 'ult' : ''} ${ctx.dica?.casas?.includes(t) ? 'dicaC' : ''}" ${p ? `style="--cor:${ctx.jog(p).cor}"` : ''} data-k="t${t}" ${p || !ctx.minhaVez ? 'aria-disabled="true"' : `data-m="${jm({ t })}"`} aria-label="Traço ${em ? 'em pé' : 'deitado'} ${t + 1}${p ? ', feito' : ''}"></button>`; };
    for (let l = 0; l <= n; l++) {
      for (let c = 0; c < n; c++) cel.push('<i class="pt"></i>', traco(l * n + c, false));
      cel.push('<i class="pt"></i>');
      if (l < n) { for (let c = 0; c <= n; c++) { cel.push(traco(h + l * (n + 1) + c, true)); if (c < n) { const p = v.q[l * n + c]; cel.push(`<span class="qd" ${p ? `style="--cor:${ctx.jog(p).cor}"` : ''}>${p ? esc(ctx.jog(p).avatar) : ''}</span>`); } } }
    }
    return `<div class="pontinhos" style="--n:${n}">${cel.join('')}</div>`;
  },
};
