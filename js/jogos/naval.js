import { NIVEL, acaso, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=a1fe8491';

const MAPAS = { 8: [4, 3, 2, 2], 10: [5, 4, 3, 3, 2] };
const letra = (i, n) => `${String.fromCharCode(65 + (i % n))}${((i / n) | 0) + 1}`;
function casas(n, t, i, deitado) {
  const l = (i / n) | 0, c = i % n;
  if (deitado ? c + t > n : l + t > n) return null;
  return seq(t).map((k) => i + k * (deitado ? 1 : n));
}
export function frotaAoAcaso(n) {
  for (;;) {
    const usados = new Set(), fr = [];
    for (const t of MAPAS[n]) {
      for (let k = 0; k < 200; k++) {
        const cs = casas(n, t, acaso(n * n), acaso(2));
        if (cs && !cs.some((x) => usados.has(x))) { cs.forEach((x) => usados.add(x)); fr.push(cs); break; }
      }
    }
    if (fr.length === MAPAS[n].length) return fr;
  }
}
function valida(n, fr) {
  if (!Array.isArray(fr) || fr.length !== MAPAS[n].length) return false;
  const usados = new Set();
  return MAPAS[n].every((t, k) => {
    const cs = fr[k];
    if (!Array.isArray(cs) || cs.length !== t || !cs.every((x) => inteiro(x, n * n) && !usados.has(x))) return false;
    cs.forEach((x) => usados.add(x));
    return [true, false].some((d) => casas(n, t, cs[0], d)?.join() === cs.join());
  });
}
const afundados = (fr, tiros) => fr.filter((cs) => cs.every((x) => tiros[x] === 1));

export default {
  id: 'naval', nome: 'Batalha naval', cor: '#12B5C9', min: 2, max: 2,
  empate: true,
  resumo: 'Esconda sua frota e descubra a do outro. Cada um vê só o próprio mar.',
  regras: ['Arrume seus navios: toque num navio e depois na casa para onde ele vai. Tocar de novo no mesmo navio gira.', 'Na sua vez, atire numa casa do mar adversário.', 'Acertou, atira de novo (dá para desligar isso). Ganha quem afundar tudo primeiro.'],
  opcoes: [
    { id: 'n', nome: 'Mar', padrao: 8, valores: [[8, 'Pequeno'], [10, 'Grande']] },
    { id: 'repete', nome: 'Acertou, atira de novo', padrao: true, valores: [[true, 'Sim'], [false, 'Não']] }, NIVEL,
  ],
  criar: (js, op) => ({ js, n: op.n, repete: op.repete, frota: {}, tiros: Object.fromEntries(js.map((p) => [p, {}])), atual: js[0], fase: 'arrumar' }),
  vez: (e) => (e.fase === 'arrumar' ? e.js.filter((p) => !e.frota[p]) : [e.atual]),
  jogar(e, pid, m) {
    if (e.fase === 'arrumar') {
      if (!valida(e.n, m.frota)) erro('Os navios não podem se cruzar nem sair do mar.');
      e.frota[pid] = m.frota;
      if (e.js.every((p) => e.frota[p])) e.fase = 'guerra';
      return;
    }
    const alvo = proximo(e.js, pid), t = e.tiros[alvo];
    if (!inteiro(m.i, e.n * e.n) || m.i in t) erro('Você já atirou nessa casa.');
    const navio = e.frota[alvo].find((cs) => cs.includes(m.i));
    t[m.i] = navio ? 1 : 0;
    const afundou = navio && navio.every((x) => t[x] === 1);
    e.ult = { de: pid, i: m.i, r: afundou ? 'afundou' : navio ? 'acertou' : 'agua', t: navio?.length };
    if (afundados(e.frota[alvo], t).length === e.frota[alvo].length) e.fim = { venceu: [pid] };
    else if (!navio || !e.repete) e.atual = alvo;
  },
  visao(e, pid) {
    const mar = (p) => ({ tiros: e.tiros[p], afundados: e.frota[p] ? afundados(e.frota[p], e.tiros[p]) : [], frota: p === pid || e.fim ? e.frota[p] || null : null });
    return { js: e.js, n: e.n, fase: e.fase, atual: e.atual, ult: e.ult, fim: e.fim, prontos: e.js.filter((p) => e.frota[p]), mares: Object.fromEntries(e.js.map((p) => [p, mar(p)])) };
  },
  bot(e, pid, nivel) {
    if (e.fase === 'arrumar') return { frota: frotaAoAcaso(e.n) };
    const alvo = proximo(e.js, pid), t = e.tiros[alvo], n = e.n;
    const livres = seq(n * n).filter((i) => !(i in t));
    const af = new Set(afundados(e.frota[alvo], t).flat());
    const feridos = Object.keys(t).map(Number).filter((i) => t[i] === 1 && !af.has(i));
    const viz = (i) => [[i % n > 0, i - 1], [i % n < n - 1, i + 1], [i >= n, i - n], [i < n * n - n, i + n]].filter((x) => x[0]).map((x) => x[1]);
    if (feridos.length && (nivel !== 'facil' || acaso(2))) {
      const cand = new Set(feridos.flatMap(viz).filter((i) => !(i in t)));
      const emLinha = [...cand].filter((i) => viz(i).some((v) => feridos.includes(v) && feridos.includes(2 * v - i) && viz(v).includes(2 * v - i)));
      const lista = emLinha.length ? emLinha : [...cand];
      if (lista.length) return { i: sorteia(lista) };
    }
    if (nivel === 'dificil') {
      // conta em quantas posições possíveis cada casa aparece
      const vivos = e.frota[alvo].filter((cs) => !cs.every((x) => t[x] === 1)).map((cs) => cs.length), peso = {};
      for (const tam of vivos) for (const i of seq(n * n)) for (const d of [true, false]) {
        const cs = casas(n, tam, i, d);
        if (cs && cs.every((x) => !(x in t))) cs.forEach((x) => { peso[x] = (peso[x] || 0) + 1; });
      }
      const max = Math.max(0, ...Object.values(peso));
      if (max) return { i: sorteia(livres.filter((i) => peso[i] === max)) };
    }
    const xadrez = livres.filter((i) => ((i % n) + ((i / n) | 0)) % 2 === 0);
    return { i: sorteia(nivel !== 'facil' && xadrez.length ? xadrez : livres) };
  },
  status(v, ctx) {
    if (v.fim) return '';
    if (v.fase === 'arrumar') return v.prontos.includes(ctx.eu) ? 'Frota pronta. Esperando o outro lado…' : ctx.minhaVez ? 'Arrume a sua frota' : 'Arrumando as frotas…';
    const u = v.ult, r = u ? { agua: 'água.', acertou: 'acertou!', afundou: `afundou um navio de ${u.t}!` }[u.r] : '';
    return `${u ? `${esc(ctx.nome(u.de))} em ${letra(u.i, v.n)}: ${r} ` : ''}${ctx.minhaVez ? 'Sua vez de atirar' : `Vez de ${esc(ctx.nome(v.atual))}`}`;
  },
  desenhar(v, ctx) {
    const n = v.n, joga = v.js.includes(ctx.eu);
    const grade = (p, { frota, tiros = {}, afund = [], botao, sel, titulo, menor }) => {
      const barco = {}; (frota || []).forEach((cs, k) => cs.forEach((x, j) => {
        const deit = cs[1] === cs[0] + 1;
        barco[x] = `<b class="barco ${deit ? 'h' : 'v'} ${j === 0 ? 'ini' : ''} ${j === cs.length - 1 ? 'fim' : ''} ${sel === k ? 'sel' : ''}"></b>`;
      }));
      const af = new Set(afund.flat());
      return `<section class="mar ${menor ? 'menor' : ''}"><h3>${titulo}</h3><div class="grade" style="--n:${n}">${seq(n * n).map((i) => {
        const t = tiros[i], cl = `${t === 1 ? 'fogo' : t === 0 ? 'agua' : ''} ${af.has(i) ? 'afundou' : ''} ${v.ult && v.ult.i === i && v.ult.de !== p && ctx.novo ? 'novo' : ''}`;
        const dentro = `${barco[i] || ''}<s></s>`;
        const nome = `${letra(i, n)}${t === 1 ? ', acertou' : t === 0 ? ', água' : ''}`;
        return botao ? `<button class="${cl}" data-k="${p}${i}" ${botao(i)} aria-label="${nome}">${dentro}</button>` : `<span class="${cl}">${dentro}</span>`;
      }).join('')}</div></section>`;
    };
    if (v.fase === 'arrumar') {
      if (!joga) return '<p class="dica">As frotas estão sendo escondidas.</p>';
      if (v.prontos.includes(ctx.eu)) return `<div class="mares">${grade(ctx.eu, { frota: v.mares[ctx.eu].frota, titulo: 'Seu mar' })}</div>`;
      ctx.local.frota ||= frotaAoAcaso(n);
      return `<div class="mares">${grade(ctx.eu, { frota: ctx.local.frota, sel: ctx.local.sel, titulo: 'Seu mar', botao: (i) => `data-a="arruma" data-x="${i}"` })}</div>
        <div class="linha"><button class="bt claro" data-a="sorteia">Sortear posições</button><button class="bt" data-a="pronto">Frota pronta</button></div>
        <p class="dica">Toque num navio e na casa nova para mover. Toque de novo nele para girar.</p>`;
    }
    const outro = joga ? proximo(v.js, ctx.eu) : v.js[1], eu = joga ? ctx.eu : v.js[0];
    const m1 = v.mares[outro], m2 = v.mares[eu];
    return `<div class="mares">${grade(outro, { frota: m1.frota, tiros: m1.tiros, afund: m1.afundados, titulo: `Mar de ${esc(ctx.nome(outro, true))}`, botao: joga ? (i) => `data-m="${jm({ i })}" ${ctx.minhaVez && !(i in m1.tiros) ? '' : 'aria-disabled="true"'}` : null })}
      ${grade(eu, { frota: m2.frota, tiros: m2.tiros, afund: m2.afundados, titulo: joga ? 'Seu mar' : `Mar de ${esc(ctx.nome(eu, true))}`, menor: joga })}</div>`;
  },
  acoes: {
    sorteia(ctx, x, v) { ctx.local.frota = frotaAoAcaso(v.n); ctx.local.sel = null; ctx.redesenhar(); },
    pronto(ctx) { ctx.jogar({ frota: ctx.local.frota }); },
    arruma(ctx, x, v) {
      const i = +x, fr = ctx.local.frota, k = fr.findIndex((cs) => cs.includes(i)), sel = ctx.local.sel;
      const tenta = (q, cs) => {
        if (!cs) return ctx.avisar('Aí o navio sai do mar.');
        if (fr.some((o, j) => j !== q && o.some((y) => cs.includes(y)))) return ctx.avisar('Já tem um navio aí.');
        fr[q] = cs; ctx.redesenhar();
      };
      if (k >= 0 && k !== sel) { ctx.local.sel = k; return ctx.redesenhar(); }
      if (sel == null) return;
      const deitado = fr[sel][1] === fr[sel][0] + 1, t = fr[sel].length;
      if (k === sel) {
        // gira; perto da borda, encosta para caber
        const [l, c] = [(fr[sel][0] / v.n) | 0, fr[sel][0] % v.n];
        const ini = deitado ? Math.min(l, v.n - t) * v.n + c : l * v.n + Math.min(c, v.n - t);
        return tenta(sel, casas(v.n, t, ini, !deitado));
      }
      tenta(sel, casas(v.n, t, i, deitado));
    },
  },
};
