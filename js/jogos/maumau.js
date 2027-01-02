import { NIVEL, embaralha, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=b359f558';

const NAIPE = ['♠', '♥', '♦', '♣'], NNAIPE = ['espadas', 'copas', 'ouros', 'paus'], VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const n = (c) => ((c / 13) | 0), r = (c) => c % 13;
const AS = 0, SETE = 6, VALETE = 10, DAMA = 11;
const topo = (e) => e.desc.at(-1);
const vale = (e, c) => (e.pena ? r(c) === SETE : r(c) === VALETE || n(c) === e.naipe || r(c) === r(topo(e)));
const depois = (e, pid, k = 1) => { const t = e.js.length; return e.js[(((e.js.indexOf(pid) + e.dir * k) % t) + t) % t]; };
function compra(e, pid, q) {
  let k = 0;
  for (; k < q; k++) {
    if (!e.monte.length) { const t = e.desc.pop(); e.monte = embaralha(e.desc); e.desc = [t]; }
    if (!e.monte.length) break;
    e.mao[pid].push(e.monte.pop());
  }
  e.mao[pid].sort((a, b) => a - b);
  return k;
}
const carta = (c, extra = '') => `<span class="cartaB ${n(c) === 1 || n(c) === 2 ? 'verm' : ''} ${extra}"><b>${VAL[r(c)]}</b><i>${NAIPE[n(c)]}\uFE0E</i></span>`;

export default {
  id: 'maumau', nome: 'Mau-mau', cor: '#F58FA8', min: 2, max: 6, aparelho: true, sigilo: true, empate: true,
  resumo: 'Cartas: combine naipe ou número, use as especiais e livre-se da mão primeiro.',
  regras: ['Na sua vez, jogue uma carta do mesmo naipe ou do mesmo valor da que está na mesa.', '7: o próximo compra duas. Se ele também tiver um 7, joga e a conta passa adiante.', 'Ás: pula a vez do próximo. Dama: inverte o sentido.', 'Valete: vale sempre, e você escolhe o naipe.', 'Sem carta que sirva, compre uma. Se ela servir, pode jogar. Ganha quem ficar sem cartas.'],
  opcoes: [NIVEL],
  criar(js) {
    const b = embaralha(seq(52)), q = js.length > 4 ? 5 : 7, mao = Object.fromEntries(js.map((p) => [p, b.splice(0, q).sort((x, y) => x - y)]));
    const k = b.findIndex((c) => ![AS, SETE, VALETE, DAMA].includes(r(c))), [t] = b.splice(k, 1);
    return { js, mao, monte: b, desc: [t], naipe: n(t), dir: 1, pena: 0, comprou: false, atual: js[0], lances: 0, ult: null };
  },
  vez: (e) => [e.atual],
  jogar(e, pid, m) {
    if (++e.lances > 1500) { const min = Math.min(...e.js.map((p) => e.mao[p].length)); e.fim = { venceu: e.js.filter((p) => e.mao[p].length === min) }; return; }
    if (m.compra) {
      if (e.comprou) erro('Você já comprou: jogue ou passe.');
      if (e.pena) { const k = compra(e, pid, e.pena); e.ult = { pid, t: `comprou ${k} cartas` }; e.pena = 0; e.atual = depois(e, pid); return; }
      const antes = new Set(e.mao[pid]); compra(e, pid, 1);
      const nova = e.mao[pid].find((c) => !antes.has(c));
      e.ult = { pid, t: 'comprou uma carta' };
      if (nova === undefined || !vale(e, nova)) { e.atual = depois(e, pid); return nova === undefined ? 'Acabaram as cartas do monte.' : `Veio ${VAL[r(nova)]} de ${NNAIPE[n(nova)]}, que não serve.`; }
      e.comprou = true; e.nova = nova;
      return `Veio ${VAL[r(nova)]} de ${NNAIPE[n(nova)]}: pode jogar!`;
    }
    if (m.passa) { if (!e.comprou) erro('Compre uma carta antes de passar.'); e.comprou = false; e.ult = { pid, t: 'comprou e passou' }; e.atual = depois(e, pid); return; }
    if (!inteiro(m.c, 52) || !e.mao[pid].includes(m.c)) erro('Você não tem essa carta.');
    if (!vale(e, m.c)) erro(e.pena ? 'Jogue um 7 ou compre as cartas.' : 'Essa carta não combina.');
    if (r(m.c) === VALETE && !inteiro(m.n, 4)) erro('Escolha o naipe.');
    e.mao[pid] = e.mao[pid].filter((c) => c !== m.c); e.desc.push(m.c); e.comprou = false;
    e.naipe = r(m.c) === VALETE ? m.n : n(m.c);
    e.ult = { pid, t: `jogou ${VAL[r(m.c)]} de ${NNAIPE[n(m.c)]}${r(m.c) === VALETE ? ` e pediu ${NNAIPE[m.n]}` : ''}` };
    if (!e.mao[pid].length) { e.fim = { venceu: [pid] }; return; }
    let k = 1;
    if (r(m.c) === AS) k = 2;
    if (r(m.c) === DAMA) { e.dir *= -1; if (e.js.length === 2) k = 2; }
    if (r(m.c) === SETE) e.pena += 2;
    e.atual = depois(e, pid, k);
  },
  visao: (e, pid) => ({ js: e.js, topo: topo(e), naipe: e.naipe, dir: e.dir, pena: e.pena, comprou: e.comprou, atual: e.atual, ult: e.ult, fim: e.fim, monte: e.monte.length, n: Object.fromEntries(e.js.map((p) => [p, e.mao[p].length])), mao: e.mao[pid] || null, vale: pid === e.atual && !e.fim ? e.mao[pid].filter((c) => vale(e, c)) : [] }),
  bot(e, pid, nivel) {
    const op = e.mao[pid].filter((c) => vale(e, c));
    if (!op.length) return e.comprou ? { passa: 1 } : { compra: 1 };
    const conta = [0, 0, 0, 0]; e.mao[pid].forEach((c) => { if (r(c) !== VALETE) conta[n(c)]++; });
    const naipe = conta.indexOf(Math.max(...conta));
    if (nivel === 'facil') { const c = sorteia(op); return r(c) === VALETE ? { c, n: naipe } : { c }; }
    const aperto = e.mao[depois(e, pid)].length < 3;
    const nota = (c) => (r(c) === VALETE ? -5 : conta[n(c)]) + ([SETE, AS, DAMA].includes(r(c)) ? (aperto ? 12 : nivel === 'dificil' ? -2 : 1) : 0);
    const c = op.sort((a, b) => nota(b) - nota(a))[0];
    return r(c) === VALETE ? { c, n: naipe } : { c };
  },
  demora: () => 1400,
  status(v, ctx) {
    if (v.fim) return '';
    const mau = v.js.filter((p) => v.n[p] === 1).map((p) => `${esc(ctx.nome(p, true))}: mau-mau!`).join(' ');
    return `${v.ult ? `${esc(ctx.nome(v.ult.pid))} ${v.ult.t}. ` : ''}${mau} ${ctx.minhaVez ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual))}`}`;
  },
  desloca(v, a, ctx) {
    const l = [], p = v.ult?.pid; if (v.topo !== a.topo && p) l.push({ alvo: '.mesaC > div:nth-child(2) .cartaB', de: p === ctx.eu && a.mao ? `[data-k=c${v.topo}]` : `[data-p=${p}]`, gira: 26, dur: 340 });
    if (a.mao && v.mao) v.mao.filter((c) => !a.mao.includes(c)).forEach((c, i) => l.push({ alvo: `[data-k=c${c}] .cartaB`, de: '.mesaC .verso', atraso: i * 90, gira: -14, dur: 320 }));
    return l;
  },
  desenhar(v, ctx) {
    const { val } = ctx.local, ordem = v.dir === 1 ? v.js : [...v.js].reverse();
    return `<div class="faixa">${ordem.map((p) => `<span class="${p === v.atual ? 'secreto' : ''}">${esc(ctx.nome(p, true))}: ${v.n[p]} carta${v.n[p] === 1 ? '' : 's'}</span>`).join('')}</div>
      <div class="mesaC"><div><span class="cartaB verso"></span><small>Monte: ${v.monte}</small></div><div>${carta(v.topo, ctx.novo ? 'surge' : '')}<small>Naipe: ${NAIPE[v.naipe]}\uFE0E ${NNAIPE[v.naipe]}</small></div></div>
      ${v.pena ? `<p class="dica"><b>${ctx.minhaVez ? `Jogue um 7 ou compre ${v.pena} cartas.` : `Valendo ${v.pena} cartas!`}</b></p>` : ''}
      ${val != null && ctx.minhaVez && v.vale.includes(val) ? `<div class="papel promo"><p>Qual naipe?</p>${NAIPE.map((x, i) => `<button class="naipe ${i === 1 || i === 2 ? 'verm' : ''}" data-m="${jm({ c: val, n: i })}" aria-label="${NNAIPE[i]}">${x}\uFE0E</button>`).join('')}</div>` : ''}
      ${v.mao ? `<div class="mao">${v.mao.map((c) => { const pode = ctx.minhaVez && v.vale.includes(c); return `<button data-k="c${c}" class="${ctx.minhaVez ? (pode ? 'pode' : 'naoPode') : ''}" ${pode ? (r(c) === VALETE ? `data-a="valete" data-x="${c}"` : `data-m="${jm({ c })}"`) : 'aria-disabled="true"'} aria-label="${VAL[r(c)]} de ${NNAIPE[n(c)]}">${carta(c)}</button>`; }).join('')}</div>` : ''}
      ${ctx.minhaVez ? `<div class="linha">${v.comprou ? `<button class="bt claro" data-m="${jm({ passa: 1 })}">Passar</button>` : `<button class="bt ${v.vale.length ? 'claro' : ''}" data-m="${jm({ compra: 1 })}">Comprar ${v.pena || 'uma'}</button>`}</div>` : ''}`;
  },
  acoes: { valete(ctx, x) { ctx.local.val = ctx.local.val === +x ? null : +x; ctx.redesenhar(); } },
};
