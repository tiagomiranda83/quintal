import { NIVEL, embaralha, erro, esc, jm, semAcento, seq, sorteia } from '../util.js?v=b359f558';
import { CINCO } from '../dados/cinco.js?v=b359f558';
import { exige, nome, palavra, pronto } from '../dicionario.js?v=b359f558';

const MAX = 6, LINHAS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
// 2: letra no lugar certo, 1: existe em outro lugar, 0: não tem
export function confere(segredo, t) {
  const r = Array(5).fill(0), sobra = [...segredo];
  for (let i = 0; i < 5; i++) if (t[i] === segredo[i]) { r[i] = 2; sobra[i] = null; }
  for (let i = 0; i < 5; i++) if (!r[i]) { const k = sobra.indexOf(t[i]); if (k >= 0) { r[i] = 1; sobra[k] = null; } }
  return r;
}
const ok = (t) => t.at(-1)?.r.every((x) => x === 2);
const acabou = (e, p) => e.t[p].length >= MAX || ok(e.t[p]);
const nova = (e) => { e.pal = e.fila[e.ronda - 1]; e.t = Object.fromEntries(e.js.map((p) => [p, []])); e.fase = 'jogo'; };

const SIMPLES = CINCO.map(semAcento);
const recusa = (t) => (palavra(t) ? '' : nome(t) ? `${t} é nome próprio. Tente uma palavra comum.` : `${t} não está no dicionário.`);

export default {
  dicionario: true, id: 'termo', nome: 'Palavra secreta', cor: '#9BD0F5', min: 1, max: 12, aparelho: true, sigilo: true,
  resumo: 'Cinco letras, seis tentativas. As cores contam se você está perto.',
  regras: ['Todos procuram a mesma palavra de cinco letras, cada um na sua grade.', 'Verde: letra certa no lugar certo. Amarelo: a letra existe, mas em outro lugar. Cinza: não tem.', 'Só valem palavras do dicionário: verbo conjugado e plural pode, inventada não. Se não existir, você não perde a tentativa.', 'Não precisa pôr acento nem cedilha.', 'Quanto menos tentativas, mais pontos: 6 na primeira, 1 na última.'],
  opcoes: [{ id: 'rondas', nome: 'Palavras', padrao: 3, valores: [[1, '1'], [3, '3'], [5, '5']] }, NIVEL],
  criar(js, op) { const e = { js, ronda: 1, rondas: op.rondas, fila: embaralha(CINCO).slice(0, op.rondas), pts: Object.fromEntries(js.map((p) => [p, 0])) }; nova(e); return e; },
  vez: (e) => (e.fase === 'jogo' ? e.js.filter((p) => !acabou(e, p)) : []),
  jogar(e, pid, { p }, agora) {
    const t = semAcento(String(p ?? ''));
    if (!/^[A-Z]{5}$/.test(t)) erro('Escreva uma palavra de cinco letras.');
    if (!SIMPLES.includes(t)) { exige(); if (recusa(t)) erro(recusa(t)); } if (e.t[pid].some((x) => x.p === t)) erro(`Você já tentou ${t}.`);
    e.t[pid].push({ p: t, r: confere(semAcento(e.pal), t) });
    if (ok(e.t[pid])) e.pts[pid] += MAX + 1 - e.t[pid].length;
    if (e.js.every((x) => acabou(e, x))) { e.fase = 'mostra'; e.ate = agora + 6000; }
  },
  tick(e, agora) {
    if (e.fase !== 'mostra' || agora < e.ate) return false;
    if (e.ronda < e.rondas) { e.ronda++; nova(e); } else { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: m ? e.js.filter((p) => e.pts[p] === m) : [], texto: m ? (e.js.length === 1 ? `${m} ponto${m > 1 ? 's' : ''}!` : null) : `Ninguém descobriu: era ${e.pal}.` }; }
    return true;
  },
  visao: (e, pid) => ({ js: e.js, ronda: e.ronda, rondas: e.rondas, fase: e.fase, pts: e.pts, t: e.t[pid] || [], acabei: e.js.includes(pid) && acabou(e, pid), outros: Object.fromEntries(e.js.filter((p) => p !== pid).map((p) => [p, e.t[p].map((x) => x.r.join(''))])), pal: e.fase === 'mostra' || e.fim ? e.pal : null, fim: e.fim }),
  bot(e, pid, nivel) {
    const ts = nivel === 'facil' ? e.t[pid].slice(-1) : e.t[pid];
    const novas = SIMPLES.filter((w) => !e.t[pid].some((x) => x.p === w)), op = novas.filter((w) => ts.every((x) => confere(w, x.p).join() === x.r.join()));
    return { p: sorteia((nivel !== 'dificil' && Math.random() < 0.3) || !op.length ? novas : op) };
  },
  demora: () => 9000 + Math.random() * 9000,
  pontos: (v) => v.pts,
  status: (v, ctx) => (v.fim ? '' : v.fase === 'mostra' ? `A palavra era <b>${esc(v.pal)}</b>` : v.acabei ? 'Esperando os outros…' : `Palavra ${v.ronda} de ${v.rondas}: tentativa ${v.t.length + 1} de ${MAX}`),
  desenhar(v, ctx) {
    const joga = v.js.includes(ctx.eu) && v.fase === 'jogo' && !v.acabei && !v.fim, at = joga ? ctx.local.w || '' : '';
    const sei = {}; v.t.forEach(({ p, r }) => [...p].forEach((c, i) => { sei[c] = Math.max(sei[c] ?? -1, r[i]); }));
    return `<div class="termo"><div class="gradeT">${seq(MAX).flatMap((l) => seq(5).map((c) => { const t = v.t[l], ch = t ? t.p[c] : l === v.t.length ? at[c] || '' : ''; return `<i class="${t ? `c${t.r[c]}` : ch ? `tem ${ctx.local.treme ? 'treme' : ''}` : ''}" style="--d:${c}">${ch}</i>`; })).join('')}</div>
      ${Object.keys(v.outros).length ? `<div class="miniT">${Object.entries(v.outros).map(([p, ls]) => `<div><small>${esc(ctx.jog(p).nome)}</small>${ls.map((r) => `<span>${[...r].map((x) => `<i class="c${x}"></i>`).join('')}</span>`).join('')}</div>`).join('')}</div>` : ''}</div>
      ${joga ? `<div class="qwerty">${LINHAS.map((l, k) => `<div>${k === 2 ? '<button class="larga" data-k="kok" data-a="ok">OK</button>' : ''}${[...l].map((c) => `<button data-k="k${c}" class="${c in sei ? `c${sei[c]}` : ''}" data-a="letra" data-x="${c}">${c}</button>`).join('')}${k === 2 ? '<button class="larga" data-k="kap" data-a="apaga" aria-label="Apagar">⌫</button>' : ''}</div>`).join('')}</div><div class="linha"><button class="discreto" data-a="limpa">Limpar tudo</button></div>` : ''}`;
  },
  acoes: {
    letra(ctx, c) { const w = ctx.local.w || ''; if (w.length < 5) { ctx.local.w = w + c; ctx.redesenhar(); } },
    apaga(ctx) { ctx.local.w = (ctx.local.w || '').slice(0, -1); ctx.redesenhar(); },
    limpa(ctx) { ctx.local.w = ''; ctx.redesenhar(); },
    ok(ctx) { const w = ctx.local.w || ''; if (w.length < 5) return ctx.avisar('Faltam letras.'); const r = pronto() ? recusa(w) : ''; if (r) { ctx.avisar(r); ctx.local.treme = true; ctx.redesenhar(); return ctx.depois(450, () => { ctx.local.treme = false; }); } ctx.local.w = pronto() ? '' : w; ctx.jogar({ p: w }); },
  },
  tecla(ctx, v, k) {
    if (!ctx.minhaVez) return;
    const c = semAcento(k); if (k === 'Enter') this.acoes.ok(ctx); else if (k === 'Backspace') this.acoes.apaga(ctx); else if (/^[A-Z]$/.test(c)) this.acoes.letra(ctx, c); else return;
    return true;
  },
};
