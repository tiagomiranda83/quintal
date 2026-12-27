import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, seq, sorteia } from '../util.js';

// No estilo Murdoku: uma pessoa por linha e por coluna, uma pista de cada um,
// e o culpado é quem ficou sozinho com o bolo no mesmo cômodo.
const GENTE = [['👩‍🍳', 'Dora', 'a'], ['🧔', 'Bento', 'o'], ['👵', 'Vó Lina', 'a'], ['🧑‍🎤', 'Nico', 'o'], ['👩‍🔬', 'Tina', 'a'], ['🤴', 'Raul', 'o']];
const COMODOS = [['Cozinha', 'na', '#ffe3a8'], ['Sala', 'na', '#cfe6ff'], ['Quarto', 'no', '#ecd3ff'], ['Varanda', 'na', '#cdeec6'], ['Escritório', 'no', '#ffd2c9'], ['Banheiro', 'no', '#c8f1ef']];
const FIXOS = [['🪴', 'uma planta'], ['📺', 'uma televisão'], ['🛁', 'uma banheira'], ['🧸', 'um urso'], ['🕰️', 'um relógio'], ['🗄️', 'um armário']];
const PISO = [['🪑', 'numa cadeira'], ['🟥', 'num tapete vermelho']];
const NCOM = { 4: 3, 5: 4, 6: 5 };
const viz = (n, i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter((x) => x >= 0);

function planta(n) {
  for (;;) {
    const q = NCOM[n], com = Array(n * n).fill(-1), sem = embaralha(seq(n * n)).slice(0, q); sem.forEach((s, k) => { com[s] = k; });
    while (com.includes(-1)) {
      const tam = seq(q).map((k) => com.filter((x) => x === k).length);
      const op = seq(n * n).filter((i) => com[i] === -1).flatMap((i) => viz(n, i).filter((j) => com[j] >= 0).map((j) => [i, com[j], tam[com[j]] + Math.random() * 2])).sort((a, b) => a[2] - b[2])[0];
      com[op[0]] = op[1];
    }
    if (seq(q).every((k) => com.filter((x) => x === k).length >= 3)) return com;
  }
}
// Cada pista tem um texto e um teste sobre a posição de todos (pos[k] = casa da pessoa k; a última é o bolo).
function pistas(M, pos, k) {
  const { n, com, obj, nomes } = M, i = pos[k], sexo = GENTE[k][2], saida = [], N = n - 1;
  const [c, prep] = [COMODOS[M.quais[com[i]]][0].toLowerCase(), COMODOS[M.quais[com[i]]][1]];
  saida.push([3, `Estava ${prep} ${c}.`, (p) => com[p[k]] === com[i]]);
  for (const j of viz(n, i)) if (com[j] === com[i] && obj[j] !== null && obj[j] < 10) { const o = obj[j]; saida.push([4, `Estava ao lado de ${FIXOS[o][1]}.`, (p) => viz(n, p[k]).some((x) => com[x] === com[p[k]] && obj[x] === o)]); }
  if (obj[i] !== null && obj[i] >= 10) { const o = obj[i]; saida.push([5, `Estava ${PISO[o - 10][1]}.`, (p) => obj[p[k]] === o]); }
  if (pos.filter((x) => com[x] === com[i]).length === 1) saida.push([3, `Estava sozinh${sexo} no cômodo.`, (p) => p.filter((x) => com[x] === com[p[k]]).length === 1]);
  for (let j = 0; j < N; j++) {
    if (j === k) continue;
    const quem = nomes[j], art = GENTE[j][2] === 'a' ? 'a ' : 'o ', de = GENTE[j][2] === 'a' ? 'da ' : 'do ', q = quem.startsWith('Vó') ? 'Vó Lina' : quem;
    if (com[pos[j]] === com[i]) saida.push([2, `Estava no mesmo cômodo que ${art}${q}.`, (p) => com[p[j]] === com[p[k]]]);
    const dl = ((i / n) | 0) - ((pos[j] / n) | 0), dc = (i % n) - (pos[j] % n);
    if (Math.abs(dl) === 1) saida.push([2, `Estava na linha logo ${dl < 0 ? 'acima' : 'abaixo'} ${de}${q}.`, (p) => ((p[k] / n) | 0) - ((p[j] / n) | 0) === dl]);
    if (Math.abs(dc) === 1) saida.push([2, `Estava na coluna logo à ${dc < 0 ? 'esquerda' : 'direita'} ${de}${q}.`, (p) => (p[k] % n) - (p[j] % n) === dc]);
  }
  const l = (i / n) | 0, col = i % n;
  if (l === 0 || l === n - 1) saida.push([1, `Estava na ${l ? 'última' : 'primeira'} linha.`, (p) => ((p[k] / n) | 0) === l]);
  if (col === 0 || col === n - 1) saida.push([1, `Estava na ${col ? 'última' : 'primeira'} coluna.`, (p) => p[k] % n === col]);
  return saida;
}
const perms = (n) => { const r = []; const f = (a, u) => { if (a.length === n) r.push(a); else for (let x = 0; x < n; x++) if (!(u & (1 << x))) f([...a, x], u | (1 << x)); }; f([], 0); return r; };
const PERMS = {};
export function solucoes(M) { // pessoa k na linha a[k] e coluna b[k]
  const { n, com, obj } = M, ps = (PERMS[n] ||= perms(n)), r = [];
  // colunas por linha: b; quem está em cada linha: a
  for (const b of ps) {
    const cel = b.map((c, l) => l * n + c);
    if (cel.some((x) => obj[x] !== null && obj[x] < 10)) continue;
    for (const a of ps) { const pos = a.map((l) => cel[l]); const bolo = com[pos[n - 1]]; if (pos.filter((x) => com[x] === bolo).length === 2) r.push(pos); }
  }
  return r;
}
export function gera(n) {
  for (;;) {
    const com = planta(n), quais = embaralha(seq(6)).slice(0, NCOM[n]), obj = Array(n * n).fill(null);
    const livres = embaralha(seq(n * n)); let q = 0;
    for (const o of embaralha(seq(FIXOS.length)).slice(0, n === 4 ? 3 : n)) obj[livres[q++]] = o;
    for (const o of [10, 11]) for (let k = 0; k < (n === 6 ? 2 : 1); k++) obj[livres[q++]] = o;
    const M = { n, com, quais, obj, nomes: GENTE.slice(0, n - 1).map((g) => g[1]) };
    let todas = solucoes(M);
    if (todas.length < 5) continue;
    const pos = sorteia(todas), N = n - 1, minhas = seq(N).map((k) => embaralha(pistas(M, pos, k)));
    const usa = seq(N).map(() => []);
    // uma pista para cada um; depois completa com a que mais ajuda
    for (const k of embaralha(seq(N))) {
      const m = minhas[k].map((p) => [p, todas.filter((s) => p[2](s)).length]).sort((a, b) => a[1] - b[1]);
      const p = m[Math.min(m.length - 1, acaso(2))][0]; usa[k].push(p); todas = todas.filter((s) => p[2](s));
    }
    for (let v = 0; v < 2 && todas.length > 1; v++) for (const k of embaralha(seq(N))) {
      if (todas.length === 1 || usa[k].length > 1) continue;
      const m = minhas[k].filter((p) => !usa[k].includes(p)).map((p) => [p, todas.filter((s) => p[2](s)).length]).sort((a, b) => a[1] - b[1])[0];
      if (m && m[1] < todas.length) { usa[k].push(m[0]); todas = todas.filter((s) => m[0][2](s)); }
    }
    if (todas.length !== 1) continue;
    const culpado = seq(N).find((k) => com[pos[k]] === com[pos[N]]);
    return { ...M, pos, culpado, pistas: usa.map((u) => u.map((p) => p[1])) };
  }
}
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);
const BOLO = ['🎂', 'Bolo'];

export default {
  id: 'misterio', nome: 'Quem comeu o bolo?', cor: '#C7B6F5', min: 1, max: 8,
  resumo: 'Mistério no estilo Murdoku: use as pistas, ponha todos no lugar e descubra o culpado.',
  regras: ['Cada linha e cada coluna tem exatamente uma pessoa, contando o bolo como uma delas.', 'Use as pistas para achar o lugar de cada um. “Ao lado” é encostado, sem ser na diagonal, e no mesmo cômodo.', 'Ninguém fica em cima de planta, televisão e outros móveis. Cadeira e tapete podem.', 'O culpado é quem ficou sozinho com o bolo no mesmo cômodo. Com todos no lugar, acuse!', 'Toque numa casa sem ninguém escolhido para marcar um ✕ e lembrar que ali não pode.', 'Acusação errada custa 10 segundos de espera.'],
  opcoes: [
    { id: 'modo', nome: 'Jeito de jogar', padrao: 'juntos', valores: [['juntos', 'Juntos'], ['corrida', 'Corrida']] },
    { id: 'n', nome: 'Tamanho', padrao: 5, valores: [[4, '4×4 fácil'], [5, '5×5'], [6, '6×6 difícil']] }, NIVEL,
  ],
  criar(js, op) {
    const caso = gera(op.n), ks = op.modo === 'juntos' ? ['todos'] : js;
    return { js, modo: op.modo, caso, tabs: Object.fromEntries(ks.map((k) => [k, Array(op.n).fill(null)])), xis: Object.fromEntries(ks.map((k) => [k, []])), erros: Object.fromEntries(js.map((p) => [p, 0])), espera: {} };
  },
  vez: (e) => e.js,
  jogar(e, pid, m, agora) {
    const { n, obj, pos, culpado } = e.caso, t = e.tabs[chave(e, pid)], xis = e.xis[chave(e, pid)];
    if (m.x !== undefined) { if (!inteiro(m.x, n * n)) erro('Casa inválida.'); const k = xis.indexOf(m.x); if (k >= 0) xis.splice(k, 1); else xis.push(m.x); return; }
    if (m.tira !== undefined) { if (!inteiro(m.tira, n)) erro('Escolha alguém.'); t[m.tira] = null; return; }
    if (m.acusa !== undefined) {
      if (!inteiro(m.acusa, n - 1)) erro('Escolha um suspeito.');
      if (t.includes(null)) erro('Coloque todos no lugar antes de acusar.');
      if (agora < (e.espera[pid] || 0)) erro(`Espere ${Math.ceil((e.espera[pid] - agora) / 1000)} segundos.`);
      const certas = pos.every((x, k) => x === t[k]);
      if (!certas || m.acusa !== culpado) { e.erros[pid]++; e.espera[pid] = agora + 10000; return certas ? 'As posições estão certas, mas o culpado é outro.' : 'Alguma posição não bate com as pistas.'; }
      e.fim = { venceu: e.modo === 'juntos' ? [...e.js] : [pid], texto: `Foi ${GENTE[culpado][2] === 'a' ? 'a' : 'o'} ${GENTE[culpado][1]}!`, comNome: e.modo !== 'juntos' };
      return;
    }
    if (!inteiro(m.p, n) || !inteiro(m.i, n * n)) erro('Escolha uma pessoa e uma casa.');
    if (obj[m.i] !== null && obj[m.i] < 10) erro('Ali tem um móvel. Escolha outra casa.');
    if (t.some((x, k) => x === m.i && k !== m.p)) erro('Já tem alguém nessa casa.');
    t[m.p] = m.i; const k = xis.indexOf(m.i); if (k >= 0) xis.splice(k, 1);
  },
  visao(e, pid) {
    const k = e.modo === 'juntos' ? 'todos' : e.js.includes(pid) ? pid : e.js[0], { pos, culpado, ...caso } = e.caso;
    return { js: e.js, modo: e.modo, ...caso, tab: e.fim ? pos : e.tabs[k], xis: e.xis[k], erros: e.erros[pid] || 0, postos: Object.fromEntries(e.js.map((p) => [p, e.tabs[chave(e, p)].filter((x) => x !== null).length])), fim: e.fim };
  },
  bot(e, pid) {
    const { pos, culpado } = e.caso, t = e.tabs[chave(e, pid)], k = seq(pos.length).filter((x) => t[x] !== pos[x]);
    if (!k.length) return { acusa: culpado };
    const ocupa = t.findIndex((x, j) => x === pos[k[0]] && j !== k[0]);
    return ocupa >= 0 ? { tira: ocupa } : { p: k[0], i: pos[k[0]] };
  },
  demora: (e, pid, op) => ({ facil: 45000, medio: 28000, dificil: 15000 }[op.nivel]) * (0.7 + Math.random() * 0.6),
  pontos: (v) => (v.modo === 'corrida' ? v.postos : null),
  status: (v) => (v.fim ? '' : v.tab.includes(null) ? 'Quem ficou sozinho com o bolo?' : 'Todos no lugar. Quem é o culpado?'),
  desenhar(v, ctx) {
    const { n } = v, joga = v.js.includes(ctx.eu) && !v.fim, sel = ctx.local.sel, todos = [...GENTE.slice(0, n - 1), BOLO];
    const nl = v.tab.map((x) => (x === null ? -1 : (x / n) | 0)), nc = v.tab.map((x) => (x === null ? -1 : x % n));
    const briga = (k) => v.tab[k] !== null && v.tab.some((x, j) => j !== k && x !== null && (nl[j] === nl[k] || nc[j] === nc[k]));
    const primeira = {}; v.com.forEach((c, i) => { primeira[c] ??= i; });
    const grade = seq(n * n).map((i) => {
      const o = v.obj[i], k = v.tab.indexOf(i), c = v.com[i], l = (i / n) | 0, cc = i % n;
      const b = [l && v.com[i - n] !== c ? 'bt0' : '', cc && v.com[i - 1] !== c ? 'bl0' : ''].join(' '), nome = COMODOS[v.quais[c]][0];
      return `<button class="${b} ${k >= 0 && briga(k) ? 'briga' : ''}" style="background:${COMODOS[v.quais[c]][2]}" data-k="m${i}" data-a="casa" data-x="${i}" ${joga ? '' : 'aria-disabled="true"'} aria-label="Linha ${l + 1}, coluna ${cc + 1}, ${nome}${o === null ? '' : `, ${(o < 10 ? FIXOS[o] : PISO[o - 10])[1]}`}${k >= 0 ? `, ${todos[k][1]}` : ''}">${primeira[c] === i ? `<small>${nome}</small>` : ''}${o === null ? '' : `<i class="${o < 10 ? 'movel' : 'chao'}">${(o < 10 ? FIXOS[o] : PISO[o - 10])[0]}</i>`}${k >= 0 ? `<b>${todos[k][0]}</b>` : v.xis.includes(i) ? '<em>✕</em>' : ''}</button>`;
    }).join('');
    const cheio = !v.tab.includes(null);
    return `<div class="misterio"><div class="plantaM" style="--n:${n}">${grade}</div>
      <div class="suspeitos">${todos.map(([em, nome], k) => `<div class="${sel === k ? 'sel' : ''} ${v.tab[k] !== null ? 'posto' : ''}"><button data-k="g${k}" ${joga ? `data-a="pega" data-x="${k}"` : 'aria-disabled="true"'} aria-pressed="${sel === k}"><span>${em}</span><b>${nome}</b><small>${k < n - 1 ? v.pistas[k].join(' ') : 'Estava num cômodo só com o culpado.'}</small></button>${joga && v.tab[k] !== null && !(cheio && k < n - 1) ? `<button class="acao" data-m="${jm({ tira: k })}">Tirar</button>` : ''}${joga && cheio && k < n - 1 ? `<button class="acao acusa" data-m="${jm({ acusa: k })}">Acusar</button>` : ''}</div>`).join('')}</div></div>
      ${joga ? `<p class="dica">${sel == null ? 'Escolha alguém da lista e toque na casa. Sem ninguém escolhido, o toque marca ✕.' : `Agora toque na casa de ${esc(todos[sel][1])}.`}${v.erros ? ` Acusações erradas: ${v.erros}.` : ''}</p>` : ''}`;
  },
  acoes: {
    pega(ctx, x) { ctx.local.sel = ctx.local.sel === +x ? null : +x; ctx.redesenhar(); },
    casa(ctx, x, v) {
      const i = +x, k = v.tab.indexOf(i), { sel } = ctx.local;
      if (k >= 0 && sel == null) { ctx.local.sel = k; return ctx.redesenhar(); }
      if (sel == null) return ctx.jogar({ x: i });
      ctx.local.sel = null; ctx.jogar({ p: sel, i });
    },
  },
};
