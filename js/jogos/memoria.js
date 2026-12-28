import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=a4bfa590';

const FIG = { bichos: [...'🐶🐱🦊🐻🐼🐸🐵🦁🐮🐷🐙🦋🐢🐬🦉🐝🦖🐧'], comidas: [...'🍎🍌🍇🍉🍓🍍🥕🌽🍕🍔🍟🍩🍪🍦🥑🍋🥐🍒'] };
const INGLES = [['cachorro', 'dog'], ['gato', 'cat'], ['casa', 'house'], ['água', 'water'], ['livro', 'book'], ['sol', 'sun'], ['lua', 'moon'], ['árvore', 'tree'], ['escola', 'school'], ['amigo', 'friend'], ['maçã', 'apple'], ['pássaro', 'bird'], ['azul', 'blue'], ['vermelho', 'red'], ['porta', 'door'], ['cadeira', 'chair'], ['peixe', 'fish'], ['chuva', 'rain'], ['feliz', 'happy'], ['mão', 'hand']];
function pares(tema, n) {
  if (FIG[tema]) return embaralha(FIG[tema]).slice(0, n).map((x) => [x, x]);
  if (tema === 'ingles') return embaralha(INGLES).slice(0, n);
  const r = new Map();
  while (r.size < n) {
    const a = 2 + acaso(8), b = 2 + acaso(8);
    const [t, v] = tema === 'tabuada' ? [`${a} × ${b}`, a * b] : [`${a + acaso(9)}`, 0];
    if (tema === 'tabuada') { if (!r.has(v)) r.set(v, [t, String(v)]); } else { const x = +t, y = 1 + acaso(12); if (!r.has(x + y)) r.set(x + y, [`${x} + ${y}`, String(x + y)]); }
  }
  return [...r.values()];
}

export default {
  id: 'memoria', nome: 'Memória', cor: '#FFD166', min: 1, max: 6, aparelho: true,
  resumo: 'Ache os pares: figuras, contas com o resultado ou palavras em português e inglês.',
  regras: ['Na sua vez, vire duas cartas.', 'Se formarem par, você fica com elas e joga de novo.', 'Se não, elas viram de volta e a vez passa. Preste atenção nas cartas dos outros!', 'Nos temas de contas, o par é a conta com o resultado. No de inglês, a palavra com a tradução.'],
  opcoes: [
    { id: 'tema', nome: 'Tema', padrao: 'bichos', valores: [['bichos', 'Bichos'], ['comidas', 'Comidas'], ['soma', 'Somas'], ['tabuada', 'Tabuada'], ['ingles', 'Inglês']] },
    { id: 'n', nome: 'Cartas', padrao: 16, valores: [[12, '12'], [16, '16'], [24, '24'], [36, '36']] }, NIVEL,
  ],
  criar(js, op) {
    const cartas = embaralha(pares(op.tema, op.n / 2).flatMap(([a, b], p) => [{ p, t: a }, { p, t: b }]));
    return { js, cartas, dono: {}, abertas: [], vistas: [], atual: js[0], fase: 'joga', pts: Object.fromEntries(js.map((p) => [p, 0])), viradas: 0, texto: !FIG[op.tema] };
  },
  vez: (e) => (e.fase === 'joga' ? [e.atual] : []),
  jogar(e, pid, { i }, agora) {
    if (!inteiro(i, e.cartas.length) || i in e.dono || e.abertas.includes(i)) erro('Escolha uma carta fechada.');
    e.abertas.push(i); if (!e.vistas.includes(i)) e.vistas.push(i);
    if (e.abertas.length < 2) return;
    e.viradas++;
    const [a, b] = e.abertas;
    if (e.cartas[a].p !== e.cartas[b].p) { e.fase = 'mostra'; e.ate = agora + (e.texto ? 2200 : 1400); return; }
    e.dono[a] = e.dono[b] = pid; e.pts[pid]++; e.abertas = []; e.ult = [a, b];
    if (Object.keys(e.dono).length === e.cartas.length) { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: e.js.filter((p) => e.pts[p] === m), texto: e.js.length === 1 ? `Tudo achado em ${e.viradas} tentativas!` : null }; }
  },
  tick(e, agora) { if (e.fase !== 'mostra' || agora < e.ate) return false; e.fase = 'joga'; e.abertas = []; e.atual = proximo(e.js, e.atual); return true; },
  visao: (e) => ({ js: e.js, atual: e.atual, fase: e.fase, pts: e.pts, texto: e.texto, dono: e.dono, ult: e.ult, viradas: e.viradas, fim: e.fim, cartas: e.cartas.map((c, i) => (i in e.dono || e.abertas.includes(i) ? c.t : null)), abertas: e.abertas }),
  bot(e, pid, nivel) {
    const livres = seq(e.cartas.length).filter((i) => !(i in e.dono) && !e.abertas.includes(i)), lembra = { facil: 0.25, medio: 0.6, dificil: 0.92 }[nivel];
    const sei = e.vistas.filter((i) => livres.includes(i) && Math.random() < lembra);
    if (e.abertas.length) { const par = sei.find((i) => e.cartas[i].p === e.cartas[e.abertas[0]].p); if (par !== undefined) return { i: par }; } else { const a = sei.find((i) => sei.some((j) => j !== i && e.cartas[i].p === e.cartas[j].p)); if (a !== undefined) return { i: a }; }
    const novas = livres.filter((i) => !e.vistas.includes(i));
    return { i: sorteia(novas.length ? novas : livres) };
  },
  status: (v, ctx) => (v.fim ? '' : v.fase === 'mostra' ? 'Não é par. Guarde na memória!' : ctx.minhaVez && !ctx.varios ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual, true))}`),
  pontos: (v) => v.pts,
  desenhar(v, ctx) {
    const n = v.cartas.length, col = n > 24 ? 6 : n > 16 ? 6 : 4;
    return `<div class="memoria ${v.texto ? 'letras' : ''}" style="--c:${col}">${v.cartas.map((t, i) => {
      const d = v.dono[i], aberta = v.abertas.includes(i);
      return `<button class="${t !== null ? 'aberta' : ''} ${d ? 'achada' : ''} ${aberta && v.fase === 'mostra' ? 'errou' : ''}" ${d ? `style="--cor:${ctx.jog(d).cor}"` : ''} data-k="m${i}" ${t === null && ctx.minhaVez ? `data-m="${jm({ i })}"` : 'aria-disabled="true"'} aria-label="Carta ${i + 1}${t === null ? ', fechada' : `, ${esc(t)}`}"><span>${t === null ? '' : esc(t)}</span></button>`;
    }).join('')}</div>`;
  },
};
