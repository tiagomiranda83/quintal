import { NIVEL, acaso, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=b359f558';

const FROTAS = {
  poucos: { 8: [3, 2, 2], 10: [4, 3, 2], 12: [5, 3, 3, 2] },
  normal: { 8: [4, 3, 2, 2], 10: [5, 4, 3, 3, 2], 12: [5, 4, 4, 3, 3, 2] },
  muitos: { 8: [4, 3, 3, 2, 2, 2], 10: [5, 4, 4, 3, 3, 2, 2], 12: [5, 5, 4, 4, 3, 3, 3, 2, 2] },
};
// reforços: a cada 6 rodadas o mar ganha 2 linhas e 2 colunas (até 14) e chegam navios novos
const REFORCO = { poucos: [2], normal: [3, 2], muitos: [4, 3, 2] }, RODADAS = 6, MAX = 14;
const letra = (i, n) => `${String.fromCharCode(65 + (i % n))}${((i / n) | 0) + 1}`;
function casas(n, t, i, deitado) {
  const l = (i / n) | 0, c = i % n;
  if (deitado ? c + t > n : l + t > n) return null;
  return seq(t).map((k) => i + k * (deitado ? 1 : n));
}
export function frotaAoAcaso(n, tams, ocupadas = []) {
  for (;;) {
    const usados = new Set(ocupadas), fr = [];
    for (const t of tams) {
      for (let k = 0; k < 200; k++) {
        const cs = casas(n, t, acaso(n * n), acaso(2));
        if (cs && !cs.some((x) => usados.has(x))) { cs.forEach((x) => usados.add(x)); fr.push(cs); break; }
      }
    }
    if (fr.length === tams.length) return fr;
  }
}
function valida(n, fr, tams, ocupadas) {
  if (!Array.isArray(fr) || fr.length !== tams.length) return false;
  const usados = new Set(ocupadas);
  return tams.every((t, k) => {
    const cs = fr[k];
    if (!Array.isArray(cs) || cs.length !== t || !cs.every((x) => inteiro(x, n * n) && !usados.has(x))) return false;
    cs.forEach((x) => usados.add(x));
    return [true, false].some((d) => casas(n, t, cs[0], d)?.join() === cs.join());
  });
}
const ocupadas = (frota, tiros) => [...(frota || []).flat(), ...Object.keys(tiros || {}).map(Number)];
function reforca(e) {
  const de = e.n, n = Math.max(de, Math.min(de + 2, MAX)), muda = (i) => ((i / de) | 0) * n + (i % de);
  for (const p of e.js) { e.frota[p] = e.frota[p].map((cs) => cs.map(muda)); e.tiros[p] = Object.fromEntries(Object.entries(e.tiros[p]).map(([i, t]) => [muda(+i), t])); }
  e.ult.i = muda(e.ult.i); e.cresceu = n > de; e.n = n; e.novos = REFORCO[e.porte]; e.tams = [...e.tams, ...e.novos]; e.leva++; e.cresce--; e.faltam = RODADAS; e.ok = {}; e.fase = 'reforco';
}
const arruma = (e) => e.fase !== 'guerra';
const afundados = (fr, tiros) => fr.filter((cs) => cs.every((x) => tiros[x] === 1));

export default {
  id: 'naval', nome: 'Batalha naval', cor: '#12B5C9', min: 2, max: 2, aparelho: true, sigilo: true,
  empate: true,
  resumo: 'Esconda sua frota e descubra a do outro. Cada um vê só o próprio mar.',
  regras: ['Arrume seus navios: toque num navio e depois na casa para onde ele vai. Tocar de novo no mesmo navio gira.', 'Na sua vez, atire numa casa do mar adversário.', 'Com reforços, a cada 6 rodadas o mar aumenta e chegam navios novos: cada um esconde os seus nas casas onde ainda não caiu tiro.', 'Acertou, atira de novo (dá para desligar isso). Ganha quem afundar tudo primeiro.'],
  opcoes: [
    { id: 'n', nome: 'Mar', padrao: 8, valores: [[8, 'Pequeno (8×8)'], [10, 'Médio (10×10)'], [12, 'Grande (12×12)']] },
    { id: 'porte', nome: 'Navios', padrao: 'normal', valores: [['poucos', 'Poucos'], ['normal', 'Normal'], ['muitos', 'Muitos']] },
    { id: 'cresce', nome: 'Reforços no meio da batalha', padrao: 0, valores: [[0, 'Não'], [1, 'Uma vez'], [2, 'Duas vezes']] },
    { id: 'repete', nome: 'Acertou, atira de novo', padrao: true, valores: [[true, 'Sim'], [false, 'Não']] }, NIVEL,
  ],
  criar(js, op) {
    const porte = Object.hasOwn(FROTAS, op.porte) ? op.porte : 'normal', tams = FROTAS[porte][op.n];
    return { js, n: op.n, porte, tams, novos: tams, cresce: op.cresce || 0, faltam: RODADAS, leva: 0, ok: {}, repete: op.repete, frota: {}, tiros: Object.fromEntries(js.map((p) => [p, {}])), atual: js[0], fase: 'arrumar' };
  },
  vez: (e) => (arruma(e) ? e.js.filter((p) => !e.ok[p]) : [e.atual]),
  jogar(e, pid, m) {
    if (arruma(e)) {
      if (!valida(e.n, m.frota, e.novos, ocupadas(e.frota[pid], e.tiros[pid]))) erro('Os navios não podem se cruzar, sair do mar nem ficar onde já caiu tiro.');
      e.frota[pid] = [...(e.frota[pid] || []), ...m.frota]; e.ok[pid] = true;
      if (e.js.every((p) => e.ok[p])) e.fase = 'guerra';
      return;
    }
    const alvo = proximo(e.js, pid), t = e.tiros[alvo];
    if (!inteiro(m.i, e.n * e.n) || m.i in t) erro('Você já atirou nessa casa.');
    const navio = e.frota[alvo].find((cs) => cs.includes(m.i));
    t[m.i] = navio ? 1 : 0;
    const afundou = navio && navio.every((x) => t[x] === 1);
    e.ult = { de: pid, i: m.i, r: afundou ? 'afundou' : navio ? 'acertou' : 'agua', t: navio?.length };
    if (afundados(e.frota[alvo], t).length === e.frota[alvo].length) e.fim = { venceu: [pid] };
    else if (!navio || !e.repete) { e.atual = alvo; if (alvo === e.js[0] && e.cresce && !--e.faltam) reforca(e); }
  },
  visao(e, pid) {
    const mar = (p) => ({ tiros: e.tiros[p], afundados: e.frota[p] ? afundados(e.frota[p], e.tiros[p]) : [], frota: p === pid || e.fim ? e.frota[p] || null : null });
    return { js: e.js, n: e.n, tams: [...e.tams], novos: e.novos, leva: e.leva, cresceu: !!e.cresceu, faltam: e.cresce ? e.faltam : null, fase: e.fase, atual: e.atual, ult: e.ult, fim: e.fim, prontos: e.js.filter((p) => e.ok[p]), mares: Object.fromEntries(e.js.map((p) => [p, mar(p)])) };
  },
  bot(e, pid, nivel) {
    if (arruma(e)) return { frota: frotaAoAcaso(e.n, e.novos, ocupadas(e.frota[pid], e.tiros[pid])) };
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
    if (v.fase === 'reforco') return `${v.cresceu ? 'O mar cresceu! ' : ''}${v.prontos.includes(ctx.eu) ? 'Reforços no lugar. Esperando o outro lado…' : ctx.minhaVez ? 'Chegaram reforços: esconda os navios novos' : 'Chegaram reforços'}`;
    const u = v.ult, r = u ? { agua: 'água.', acertou: 'acertou!', afundou: `afundou um navio de ${u.t}!` }[u.r] : '';
    return `${u ? `${esc(ctx.nome(u.de))} em ${letra(u.i, v.n)}: ${r} ` : ''}${ctx.minhaVez ? 'Sua vez de atirar' : `Vez de ${esc(ctx.nome(v.atual))}`}`;
  },
  desenhar(v, ctx) {
    const n = v.n, joga = v.js.includes(ctx.eu);
    const grade = (p, { frota, tiros = {}, afund = [], botao, sel, titulo, menor, velhos = 99 }) => {
      const barco = {}; (frota || []).forEach((cs, k) => cs.forEach((x, j) => {
        const deit = cs[1] === cs[0] + 1;
        barco[x] = `<b class="barco ${deit ? 'h' : 'v'} ${j === 0 ? 'ini' : ''} ${j === cs.length - 1 ? 'fim' : ''} ${sel === k ? 'sel' : ''} ${k >= velhos ? 'chegou' : ''}"></b>`;
      }));
      const af = new Set(afund.flat());
      return `<section class="mar ${menor ? 'menor' : ''} ${n > 10 ? 'largo' : ''}"><h3>${titulo}</h3><div class="grade" style="--n:${n}">${seq(n * n).map((i) => {
        const t = tiros[i], cl = `${t === 1 ? 'fogo' : t === 0 ? 'agua' : ''} ${af.has(i) ? 'afundou' : ''} ${v.ult && v.ult.i === i && v.ult.de !== p && ctx.novo ? 'novo' : ''}`;
        const dentro = `${barco[i] || ''}<s></s>`;
        const nome = `${letra(i, n)}${t === 1 ? ', acertou' : t === 0 ? ', água' : ''}`;
        return botao ? `<button class="${cl}" data-k="${p}${i}" ${botao(i)} aria-label="${nome}">${dentro}</button>` : `<span class="${cl}">${dentro}</span>`;
      }).join('')}</div></section>`;
    };
    const frotaV = (m) => { const af = m.afundados.map((x) => x.length); return `<p class="frotaV" aria-label="Navios que faltam">${[...v.tams].sort((a, b) => b - a).map((t) => { const k = af.indexOf(t); if (k >= 0) af.splice(k, 1); return `<i class="${k >= 0 ? 'foi' : ''}" aria-label="navio de ${t}${k >= 0 ? ', afundado' : ''}">${'<u></u>'.repeat(t)}</i>`; }).join('')}</p>`; };
    if (v.fase !== 'guerra' && !v.fim) {
      if (!joga) return '<p class="dica">As frotas estão sendo escondidas.</p>';
      const meu = { frota: v.mares[ctx.eu].frota, tiros: v.mares[ctx.eu].tiros, afund: v.mares[ctx.eu].afundados };
      if (v.prontos.includes(ctx.eu)) return `<div class="mares">${grade(ctx.eu, { ...meu, titulo: 'Seu mar' })}</div>`;
      const fixas = meu.frota || [], L = ctx.local;
      if (L.leva !== v.leva) { L.leva = v.leva; L.sel = null; L.frota = frotaAoAcaso(n, v.novos, ocupadas(fixas, meu.tiros)); }
      return `<div class="mares">${grade(ctx.eu, { ...meu, frota: [...fixas, ...L.frota], velhos: v.leva ? fixas.length : 99, sel: L.sel == null ? null : fixas.length + L.sel, titulo: 'Seu mar', botao: (i) => `data-a="arruma" data-x="${i}"` })}</div>
        <div class="linha"><button class="bt claro" data-a="sorteia">Sortear posições</button><button class="bt" data-a="pronto">${v.leva ? 'Reforços prontos' : 'Frota pronta'}</button></div>
        <p class="dica">${v.leva ? 'Só os navios novos, em destaque, podem mudar de lugar. ' : ''}Toque num navio e na casa nova para mover. Toque de novo nele para girar.</p>`;
    }
    const outro = joga ? proximo(v.js, ctx.eu) : v.js[1], eu = joga ? ctx.eu : v.js[0];
    const m1 = v.mares[outro], m2 = v.mares[eu];
    return `${v.faltam && !v.fim ? `<p class="dica">Reforços chegam ${v.faltam === 1 ? 'no fim desta rodada' : `em ${v.faltam} rodadas`}.</p>` : ''}${joga ? `<div class="frotas"><span>Falta afundar:</span>${frotaV(m1)}</div>` : ''}<div class="mares">${grade(outro, { frota: m1.frota, tiros: m1.tiros, afund: m1.afundados, titulo: `Mar de ${esc(ctx.nome(outro, true))}`, botao: joga ? (i) => `data-m="${jm({ i })}" ${ctx.minhaVez && !(i in m1.tiros) ? '' : 'aria-disabled="true"'}` : null })}
      ${grade(eu, { frota: m2.frota, tiros: m2.tiros, afund: m2.afundados, titulo: joga ? 'Seu mar' : `Mar de ${esc(ctx.nome(eu, true))}`, menor: joga })}</div>`;
  },
  acoes: {
    sorteia(ctx, x, v) { ctx.local.frota = frotaAoAcaso(v.n, v.novos, ocupadas(v.mares[ctx.eu].frota, v.mares[ctx.eu].tiros)); ctx.local.sel = null; ctx.redesenhar(); },
    pronto(ctx) { ctx.jogar({ frota: ctx.local.frota }); },
    arruma(ctx, x, v) {
      const i = +x, fr = ctx.local.frota, k = fr.findIndex((cs) => cs.includes(i)), sel = ctx.local.sel, { frota: fixas, tiros } = v.mares[ctx.eu];
      const tenta = (q, cs) => {
        if (!cs) return ctx.avisar('Aí o navio sai do mar.');
        if (fr.some((o, j) => j !== q && o.some((y) => cs.includes(y)))) return ctx.avisar('Já tem um navio aí.');
        if ((fixas || []).flat().some((y) => cs.includes(y))) return ctx.avisar('Já tem um navio aí.');
        if (cs.some((y) => y in tiros)) return ctx.avisar('Aí já caiu tiro. Escolha outro lugar.');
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
