import { NIVEL, acaso, erro, esc, inteiro, jm, pintas, proximo, seq } from '../util.js?v=a1fe8491';

const conta = (d) => seq(7).map((n) => d.filter((x) => x === n).length);
export const JOGADAS = [...seq(6).map((k) => [`Tudo ${k + 1}`, (d) => d.filter((x) => x === k + 1).length * (k + 1)]),
  ['Sequência', (d) => (/12345|23456/.test([...new Set(d)].sort().join('')) ? 20 : 0)], ['Full', (d) => { const c = conta(d); return (c.includes(3) && c.includes(2)) || c.includes(5) ? 30 : 0; }],
  ['Quadra', (d) => (Math.max(...conta(d)) >= 4 ? 40 : 0)], ['General', (d) => (Math.max(...conta(d)) === 5 ? 50 : 0)]];
const MEDIA = [2, 4, 6, 8.5, 10.5, 12.5, 12, 11, 11, 3];
const melhor = (e, pid, d) => JOGADAS.map(([, f], k) => [e.q[pid][k] === null ? f(d) - MEDIA[k] + (k > 5 && f(d) ? 12 : 0) : -1e9, k]).sort((a, b) => b[0] - a[0])[0];
export default {
  id: 'general', nome: 'General', cor: '#E58B7B', min: 1, max: 6, aparelho: true,
  resumo: 'Cinco dados, três chances. Escolha bem o que guardar e onde marcar.',
  regras: ['Na sua vez, role os cinco dados. Toque nos que quer guardar e role os outros, até três vezes.', 'Depois, marque uma jogada na tabela. Cada linha só pode ser usada uma vez.', 'Tudo 1 a 6: soma dos dados daquele número. Sequência: 20. Full (trinca e par): 30. Quadra: 40. General (cinco iguais): 50.', 'Não deu nada? Você terá de riscar uma linha com zero. Escolha a que menos dói.'],
  opcoes: [NIVEL],
  criar: (js) => ({ js, q: Object.fromEntries(js.map((p) => [p, Array(10).fill(null)])), atual: js[0], d: null, g: [], vezes: 0 }),
  vez: (e) => [e.atual],
  jogar(e, pid, m) {
    if (m.rola) {
      if (e.vezes === 3) erro('Já rolou três vezes: marque uma jogada.'); const g = Array.isArray(m.g) ? m.g.filter((i) => inteiro(i, 5)) : [];
      if (e.vezes && new Set(g).size === 5) erro('Solte pelo menos um dado para rolar.');
      e.d = seq(5).map((i) => (e.vezes && g.includes(i) ? e.d[i] : 1 + acaso(6))); e.g = e.vezes ? g : []; e.vezes++; return;
    }
    if (!e.vezes) erro('Role os dados primeiro.'); if (!inteiro(m.k, 10) || e.q[pid][m.k] !== null) erro('Essa linha já foi usada.');
    e.q[pid][m.k] = JOGADAS[m.k][1](e.d); e.ult = { pid, k: m.k, n: e.q[pid][m.k] }; e.vezes = 0; e.d = null; e.g = []; e.atual = proximo(e.js, pid);
    if (e.js.every((p) => !e.q[p].includes(null))) { const s = Object.fromEntries(e.js.map((p) => [p, e.q[p].reduce((a, b) => a + b, 0)])), mx = Math.max(...Object.values(s)); e.fim = { venceu: e.js.filter((p) => s[p] === mx), texto: e.js.length === 1 ? `${mx} pontos!` : null }; }
  },
  visao: (e) => e,
  bot(e, pid, nivel) {
    if (!e.vezes) return { rola: 1 }; const [v, k] = melhor(e, pid, e.d); if (e.vezes === 3 || (k > 5 && v > 0)) return { k };
    const c = conta(e.d), livre = e.q[pid]; let alvo = 0, mx = -1; for (let n = 1; n < 7; n++) { const s = c[n] * 10 + (livre[n - 1] === null ? n + 3 : 0); if (s > mx) { mx = s; alvo = n; } }
    if (nivel === 'facil' && Math.random() < 0.4) return { rola: 1, g: seq(5).filter(() => Math.random() < 0.5).slice(0, 4) };
    if (livre[6] === null && nivel === 'dificil') { const u = [...new Set(e.d)].sort(); if (/1234|2345|3456/.test(u.join(''))) { const s = u.join('').match(/1234|2345|3456/)[0]; return { rola: 1, g: [...s].map((x) => e.d.indexOf(+x)) }; } }
    const g = seq(5).filter((i) => e.d[i] === alvo); return g.length === 5 ? { k } : { rola: 1, g };
  },
  demora: () => 1300,
  pontos: (v) => Object.fromEntries(v.js.map((p) => [p, v.q[p].reduce((a, b) => a + (b || 0), 0)])),
  status: (v, ctx) => (v.fim ? '' : `${v.ult ? `${esc(ctx.nome(v.ult.pid))} marcou ${v.ult.n} em ${JOGADAS[v.ult.k][0]}. ` : ''}${ctx.minhaVez ? (v.vezes ? (v.vezes < 3 ? 'Guarde dados e role, ou marque' : 'Marque uma jogada') : `Vez de ${esc(ctx.nome(v.atual, true))}: role os dados`) : `Vez de ${esc(ctx.nome(v.atual))}`}`),
  desenhar(v, ctx) {
    const L = ctx.local, minha = ctx.minhaVez; if (L.vz !== `${v.atual}${v.vezes}`) { L.vz = `${v.atual}${v.vezes}`; L.g = v.vezes ? [...v.g] : []; } const g = L.g || [];
    return `<div class="dadosG">${seq(5).map((i) => { const n = v.d?.[i], gd = minha ? g.includes(i) : v.g.includes(i); return `<button data-k="d${i}" class="${gd ? 'guarda' : ''} ${ctx.novo && n && !v.g.includes(i) ? 'gira' : ''}" ${minha && v.vezes && v.vezes < 3 ? `data-a="guarda" data-x="${i}"` : 'aria-disabled="true"'} aria-pressed="${gd}" aria-label="Dado ${i + 1}: ${n || 'não rolado'}"><svg viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="7"/><g transform="translate(1 1)">${n ? pintas(n) : ''}</g></svg></button>`; }).join('')}</div>
      ${minha && v.vezes < 3 ? `<div class="linha"><button class="bt grande" data-k="rola" data-m="${jm({ rola: 1, g })}">${v.vezes ? `Rolar de novo (${3 - v.vezes})` : 'Rolar os dados'}</button></div>` : ''}
      <div class="tabelaS papel"><table class="tabG"><thead><tr><th></th>${v.js.map((p) => `<th scope="col">${esc(ctx.nome(p, true))}</th>`).join('')}</tr></thead><tbody>${JOGADAS.map(([nome, f], k) => `<tr><th scope="row">${nome}</th>${v.js.map((p) => { const x = v.q[p][k], pode = minha && p === ctx.eu && v.vezes && x === null, n = pode ? f(v.d) : 0; return `<td>${pode ? `<button data-k="j${k}" class="${n ? 'boa' : ''}" data-m="${jm({ k })}">${n ? `marcar ${n}` : 'riscar'}</button>` : x ?? ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  },
  acoes: { guarda(ctx, x) { const g = ctx.local.g, i = g.indexOf(+x); if (i >= 0) g.splice(i, 1); else g.push(+x); ctx.redesenhar(); } },
  tecla(ctx, v, k) { if (k === ' ' && ctx.minhaVez && v.vezes < 3) { ctx.jogar({ rola: 1, g: ctx.local.g || [] }); return true; } },
};
