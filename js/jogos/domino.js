import { NIVEL, embaralha, erro, esc, inteiro, jm, lista, pintas, seq } from '../util.js?v=b359f558';

const soma = (m) => m.reduce((n, [a, b]) => n + a + b, 0);
const time = (e, pid) => (e.duplas ? e.js.indexOf(pid) % 2 : e.js.indexOf(pid));
const pontas = (mesa) => (mesa.length ? [mesa[0][0], mesa.at(-1)[1]] : null);
export function valorPontas(mesa) {
  if (mesa.length === 1) return mesa[0][0] + mesa[0][1];
  const [x, y] = [mesa[0], mesa.at(-1)];
  return x[0] * (x[0] === x[1] ? 2 : 1) + y[1] * (y[0] === y[1] ? 2 : 1);
}
const lados = (e, [a, b]) => {
  if (!e.mesa.length) return !e.abre || (e.abre[0] === a && e.abre[1] === b) ? ['d'] : [];
  const [L, R] = pontas(e.mesa);
  return [...(a === L || b === L ? ['e'] : []), ...(a === R || b === R ? ['d'] : [])];
};
const podeJogar = (e, pid) => e.mao[pid].some((p) => lados(e, p).length);
const poe = (mesa, [a, b], lado) => {
  if (!mesa.length) return [[a, b]];
  const [L, R] = pontas(mesa);
  return lado === 'e' ? [b === L ? [a, b] : [b, a], ...mesa] : [...mesa, a === R ? [a, b] : [b, a]];
};
function distribui(e, comeca) {
  const pedras = embaralha(seq(7).flatMap((a) => seq(a + 1).map((b) => [b, a])));
  e.mao = Object.fromEntries(e.js.map((p) => [p, pedras.splice(0, 7).sort((x, y) => x[0] - y[0] || x[1] - y[1])]));
  e.monte = pedras; e.mesa = []; e.esq = 0; e.passes = 0; e.fase = 'jogo'; e.res = null; e.ult = null; e.abre = null;
  if (comeca) { e.atual = comeca; return; }
  // na primeira rodada sai a maior carroça; sem carroça, a pedra mais alta
  let melhor = -1;
  for (const p of e.js) for (const [a, b] of e.mao[p]) { const n = a === b ? 100 + a : a + b; if (n > melhor) { melhor = n; e.atual = p; e.abre = [a, b]; } }
}
const da = (e, pid, n) => e.js.filter((p) => time(e, p) === time(e, pid)).forEach((p) => { e.pts[p] += n; });
function acabaRodada(e, bateu, agora) {
  let quem = bateu;
  if (!quem) {
    const total = {}; e.js.forEach((p) => { total[time(e, p)] = (total[time(e, p)] || 0) + soma(e.mao[p]); });
    const min = Math.min(...Object.values(total)), ts = Object.keys(total).filter((t) => total[t] === min);
    quem = ts.length === 1 ? e.js.find((p) => time(e, p) === +ts[0]) : null;
  }
  let n = 0;
  if (quem) {
    n = e.js.filter((p) => time(e, p) !== time(e, quem)).reduce((x, p) => x + soma(e.mao[p]), 0);
    if (e.estilo === 'cinco') n -= n % 5;
    da(e, quem, n);
  }
  e.res = { quem, bateu: !!bateu, n };
  const max = Math.max(...Object.values(e.pts)), lider = e.js.filter((p) => e.pts[p] === max);
  if (!e.alvo) {
    const v = e.estilo === 'cinco' ? (max ? lider : []) : quem ? e.js.filter((p) => time(e, p) === time(e, quem)) : [];
    e.fim = { venceu: new Set(v.map((p) => time(e, p))).size > 1 ? [] : v, texto: null };
    if (!e.fim.venceu.length) e.fim.texto = 'Fechou empatado!';
  } else if (max >= e.alvo && new Set(lider.map((p) => time(e, p))).size === 1) e.fim = { venceu: lider };
  else { e.fase = 'mostra'; e.ate = agora + 8000; e.sai = quem || e.js[(e.js.indexOf(e.atual) + 1) % e.js.length]; }
}
// Desenho da mesa: a primeira pedra fica no meio; cada ponta anda na horizontal e, perto da borda,
// uma pedra em pé faz a curva. A ponta direita desce, a esquerda sobe. Medidas em meias-pedras.
export function arranja(mesa, esq, L) {
  if (!mesa.length) return [];
  const k0 = Math.min(esq || 0, mesa.length - 1), r = [], poeR = (i, x, y, w, h, m, n) => r.push({ i, x, y, w, h, p: [m, n] });
  const dupla = ([a, b]) => a === b, m0 = mesa[k0], ini = dupla(m0) ? 0.5 : 1;
  poeR(k0, -ini, dupla(m0) ? -1 : -0.5, ini * 2, dupla(m0) ? 2 : 1, ...m0);
  const braco = (idx, s) => { // s = 1: direita e para baixo; -1: a mesma conta, girada meia-volta
    const solta = (i, x, y, w, h, m, n) => (s > 0 ? poeR(i, x, y, w, h, m, n) : poeR(i, -x - w, -y - h, w, h, n, m));
    let x = ini, y = 0, d = 1, curva = false; // x é a beirada livre, d o sentido
    for (const i of idx) {
      const [a, b] = s > 0 ? mesa[i] : [...mesa[i]].reverse(), du = a === b; // a encosta, b fica livre
      if (curva) { // logo depois da pedra em pé, a próxima começa embaixo dela
        curva = false;
        if (du) { solta(i, x - 1, y - 0.5, 2, 1, a, b); x += d; } else { solta(i, d > 0 ? x - 0.5 : x - 1.5, y - 0.5, 2, 1, ...(d > 0 ? [a, b] : [b, a])); x += d * 1.5; }
      } else if (du) { solta(i, d > 0 ? x : x - 1, y - 1, 1, 2, a, b); x += d; } else if (d * x + 2 <= L) { solta(i, d > 0 ? x : x - 2, y - 0.5, 2, 1, ...(d > 0 ? [a, b] : [b, a])); x += 2 * d; } else {
        solta(i, d > 0 ? x : x - 1, y - 0.5, 1, 2, a, b); x += d * 0.5; y += 2; d = -d; curva = true;
      }
    }
  };
  braco(seq(mesa.length - k0 - 1).map((k) => k0 + 1 + k), 1); braco(seq(k0).map((k) => k0 - 1 - k), -1);
  return r.sort((a, b) => a.i - b.i);
}
const passaVez = (e) => { e.atual = e.js[(e.js.indexOf(e.atual) + 1) % e.js.length]; };

const pedra = ([a, b], { deitada = false, classe = '' } = {}) => (deitada
  ? `<svg class="pedraD h ${classe}" viewBox="0 0 62 32"><rect x="1" y="1" width="60" height="30" rx="5"/><path d="M31 5v22"/><g transform="translate(1 1)">${pintas(a)}</g><g transform="translate(31 1)">${pintas(b)}</g></svg>`
  : `<svg class="pedraD v ${classe}" viewBox="0 0 32 62"><rect x="1" y="1" width="30" height="60" rx="5"/><path d="M5 31h22"/><g transform="translate(1 1)">${pintas(a)}</g><g transform="translate(1 31)">${pintas(b)}</g></svg>`);

export default {
  id: 'domino', nome: 'Dominó', cor: '#A8D86E', min: 2, max: 4, aparelho: true, sigilo: true, lacre: (e) => e.ronda, empate: true,
  resumo: 'Três estilos: com compra, sem compra ou pontas de cinco. Com 4 pessoas, dá para jogar em duplas.',
  regras: ['Cada pessoa recebe 7 pedras. Na primeira rodada sai a maior carroça.', 'Com compra: quem não tem pedra compra do monte até ter. Sem compra: passa a vez.', 'Pontas de cinco: se as duas pontas somarem um múltiplo de 5, você ganha essa soma em pontos. Carroça na ponta conta dobrado.', 'Quem bate soma os pontos das pedras dos adversários. Se o jogo fechar, ganha quem tiver menos pontos na mão.', 'Em duplas, joga junto com você a pessoa da frente. Os pontos são da dupla.'],
  opcoes: [
    { id: 'estilo', nome: 'Estilo', padrao: 'compra', valores: [['compra', 'Com compra'], ['passa', 'Sem compra'], ['cinco', 'Pontas de cinco']] },
    { id: 'alvo', nome: 'Vai até', padrao: 0, valores: [[0, '1 rodada'], [50, '50 pontos'], [100, '100 pontos']] },
    { id: 'duplas', nome: 'Duplas (só com 4 pessoas)', padrao: false, valores: [[false, 'Não'], [true, 'Sim']] }, NIVEL,
  ],
  criar(js, op) {
    const e = { js, estilo: op.estilo, alvo: op.alvo, duplas: !!op.duplas && js.length === 4, ronda: 1, pts: Object.fromEntries(js.map((p) => [p, 0])) };
    distribui(e);
    return e;
  },
  vez: (e) => (e.fase === 'jogo' ? [e.atual] : []),
  jogar(e, pid, m, agora) {
    const mao = e.mao[pid];
    if (m.compra) {
      if (podeJogar(e, pid)) erro('Você tem pedra para jogar.');
      if (e.estilo === 'passa' || !e.monte.length) erro('Não há pedras para comprar.');
      mao.push(e.monte.pop()); e.ult = { pid, t: 'comprou' };
      return;
    }
    if (m.passa) {
      if (podeJogar(e, pid)) erro('Você tem pedra para jogar.');
      if (e.estilo !== 'passa' && e.monte.length) erro('Compre uma pedra antes de passar.');
      e.ult = { pid, t: 'passou' }; e.passes++;
      if (e.passes >= e.js.length) return void acabaRodada(e, null, agora);
      return void passaVez(e);
    }
    const p = mao[m.i];
    if (!inteiro(m.i, 28) || !p) erro('Escolha uma pedra.');
    const ls = lados(e, p);
    if (!ls.length) erro(e.abre && !e.mesa.length ? `Comece com a pedra ${e.abre.join('-')}.` : 'Essa pedra não encaixa.');
    const lado = ls.includes(m.lado) ? m.lado : ls[0];
    if (e.mesa.length && lado === 'e') e.esq = (e.esq || 0) + 1; e.mesa = poe(e.mesa, p, lado); mao.splice(m.i, 1); e.passes = 0; e.abre = null;
    let n = 0;
    if (e.estilo === 'cinco') { n = valorPontas(e.mesa); n = n % 5 ? 0 : n; if (n) da(e, pid, n); }
    e.ult = { pid, t: 'jogou', lado, n };
    if (!mao.length) return void acabaRodada(e, pid, agora);
    passaVez(e);
  },
  tick(e, agora) { if (e.fase !== 'mostra' || agora < e.ate) return false; e.ronda++; distribui(e, e.sai); return true; },
  visao(e, pid) {
    const abriu = e.fase === 'mostra' || e.fim;
    return {
      js: e.js, estilo: e.estilo, alvo: e.alvo, duplas: e.duplas, ronda: e.ronda, pts: e.pts, mesa: e.mesa, esq: e.esq || 0, atual: e.atual, fase: e.fase, ult: e.ult, res: e.res, fim: e.fim, monte: e.monte.length,
      n: Object.fromEntries(e.js.map((p) => [p, e.mao[p].length])), mao: e.mao[pid] || null, pode: e.fase === 'jogo' && !e.fim && pid === e.atual ? e.mao[pid].map((p) => lados(e, p)) : [], todas: abriu ? e.mao : null,
    };
  },
  bot(e, pid, nivel) {
    const op = e.mao[pid].flatMap((p, i) => lados(e, p).map((lado) => ({ i, lado, p })));
    if (!op.length) return e.estilo !== 'passa' && e.monte.length ? { compra: 1 } : { passa: 1 };
    const nota = ({ i, lado, p }) => {
      if (nivel === 'facil') return Math.random();
      const mesa = poe(e.mesa, p, lado), resto = e.mao[pid].filter((_, k) => k !== i), pt = pontas(mesa), v = valorPontas(mesa);
      const casam = resto.filter(([a, b]) => pt.includes(a) || pt.includes(b)).length;
      return soma([p]) + (p[0] === p[1] ? 4 : 0) + (nivel === 'dificil' ? casam * 4 : 0) + (e.estilo === 'cinco' && v % 5 === 0 ? v * 3 : 0);
    };
    const { i, lado } = op.map((o) => [nota(o), o]).sort((a, b) => b[0] - a[0])[0][1];
    return { i, lado };
  },
  demora: (e) => (e.ult?.t === 'comprou' ? 500 : 1300),
  pontos: (v) => (v.alvo || v.estilo === 'cinco' ? v.pts : null),
  status(v, ctx) {
    if (v.fim) return '';
    if (v.fase === 'mostra') return v.res.quem ? `${esc(ctx.nome(v.res.quem))} ${v.res.bateu ? 'bateu' : 'ganhou no jogo fechado'}: +${v.res.n}. Já vem outra rodada.` : 'Fechou empatado. Já vem outra rodada.';
    const u = v.ult;
    return `${u ? `${esc(ctx.nome(u.pid))} ${u.t}${u.n ? ` e fez ${u.n} pontos` : ''}. ` : ''}${ctx.minhaVez ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual))}`}`;
  },
  desloca(v, a, ctx) {
    const l = [], p = v.ult?.pid, meu = p === ctx.eu && a.mao;
    if (v.mesa.length === a.mesa.length + 1 && p) { const x = v.ult.lado === 'e' ? v.mesa[0] : v.mesa.at(-1), k = a.mao?.find((y) => y.join('') === x.join('') || [...y].reverse().join('') === x.join('')); l.push({ alvo: '.mesaD .nova', de: meu && k ? `[data-k=p${k.join('')}]` : `[data-p=${p}]`, dur: 340 }); }
    if (a.mao && v.mao && v.ronda === a.ronda) v.mao.filter((x) => !a.mao.some((y) => y.join() === x.join())).forEach((x) => l.push({ alvo: `[data-k=p${x.join('')}] .pedraD`, de: '.domino-outros', dur: 320 }));
    return l;
  },
  desenhar(v, ctx) {
    const { ponta: sel } = ctx.local, pt = pontas(v.mesa);
    const outros = v.js.filter((p) => p !== ctx.eu).map((p) => `<span>${esc(ctx.nome(p, true))}${v.duplas && v.mao && v.js.indexOf(p) % 2 === v.js.indexOf(ctx.eu) % 2 ? ' (sua dupla)' : ''}: ${v.todas ? (v.todas[p].map((x) => pedra(x, { deitada: true })).join('') || 'bateu!') : `${v.n[p]} pedra${v.n[p] === 1 ? '' : 's'}`}</span>`).join('');
    const L = (globalThis.innerWidth || 390) < 700 ? 4 : 9, W = (L + 2.5) * 2, ps = arranja(v.mesa, v.esq, L), y0 = Math.min(-2, ...ps.map((q) => q.y)) - 0.4, H = Math.max(2, ...ps.map((q) => q.y + q.h)) + 0.4 - y0;
    const lugar = (q) => `left:${((q.x + W / 2) / W) * 100}%;top:${((q.y - y0) / H) * 100}%;width:${(q.w / W) * 100}%;height:${(q.h / H) * 100}%`;
    const escolhe = sel != null && ctx.minhaVez && v.pode[sel]?.length > 1, fimD = v.mesa.length - 1, gira = ctx.local.gira;
    const nada = ctx.minhaVez && !v.pode.some((l) => l.length);
    return `<div class="faixa domino-outros">${outros}${v.estilo !== 'passa' ? `<span>Monte: ${v.monte}</span>` : ''}</div>
      <div class="mesaD">${v.mesa.length ? `<div class="trilhaD" style="aspect-ratio:${W}/${H.toFixed(2)}">${ps.map((q) => `<div class="lugarD" style="${lugar(q)}">${pedra(q.p, { deitada: q.w > q.h, classe: (q.i === 0 && v.ult?.lado === 'e') || (q.i === fimD && v.ult?.lado === 'd') ? 'nova' : '' })}</div>`).join('')}${escolhe ? [['e', 0], ['d', fimD]].map(([lado, i]) => `<button class="alvoD" style="${lugar(ps[i])}" data-m="${jm({ i: sel, lado })}" aria-label="Encostar na ponta ${pt[lado === 'e' ? 0 : 1]}"></button>`).join('') : ''}</div>` : '<p>A mesa está vazia.</p>'}</div>
      ${pt ? `<p class="dica">Pontas abertas: <b>${pt[0]}</b> e <b>${pt[1]}</b>${v.estilo === 'cinco' ? `. Somam ${valorPontas(v.mesa)}` : ''}</p>` : ''}
      ${escolhe ? `<p class="dica">Toque na ponta onde quer encostar.</p><div class="linha"><button class="bt" data-m="${jm({ i: sel, lado: 'e' })}">Na ponta ${pt[0]}</button><button class="bt" data-m="${jm({ i: sel, lado: 'd' })}">Na ponta ${pt[1]}</button></div>` : ''}
      ${v.mao ? `<div class="mao">${v.mao.map((p, i) => `<button data-k="p${p.join('')}" data-a="pega" data-x="${i}" class="${ctx.minhaVez ? (v.pode[i].length ? 'pode' : 'naoPode') : ''} ${sel === i ? 'sel' : ''}" ${ctx.minhaVez && v.pode[i].length ? '' : 'aria-disabled="true"'} aria-label="Pedra ${p.join(' e ')}">${pedra(gira ? [p[1], p[0]] : p)}</button>`).join('')}</div>${v.mao.length && !v.fim ? '<div class="linha"><button class="discreto" data-k="gira" data-a="gira">Girar as pedras de cabeça para baixo</button></div>' : ''}` : ''}
      ${nada ? `<div class="linha">${v.estilo !== 'passa' && v.monte ? `<button class="bt" data-m="${jm({ compra: 1 })}">Comprar pedra</button>` : `<button class="bt" data-m="${jm({ passa: 1 })}">Passar a vez</button>`}</div>` : ''}`;
  },
  acoes: {
    gira(ctx) { ctx.local.gira = !ctx.local.gira; ctx.redesenhar(); },
    pega(ctx, x, v) {
      const i = +x, l = v.pode[i], pt = pontas(v.mesa);
      if (l.length > 1 && pt[0] !== pt[1]) { ctx.local.ponta = ctx.local.ponta === i ? null : i; return ctx.redesenhar(); }
      ctx.local.ponta = null; ctx.jogar({ i, lado: l[0] });
    },
  },
};
