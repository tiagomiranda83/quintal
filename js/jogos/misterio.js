import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=a4bfa590';

// Murdoku simples: uma pessoa por linha e por coluna, cada suspeito com sua pista,
// e o culpado é quem ficou sozinho com a vítima no mesmo cômodo.
// Todo caso é resolvido por dedução antes de aparecer, sem precisar de chute.
const GENTE = [['👩', 'Ana'], ['🧔', 'Beto'], ['🧑‍🎤', 'Caio'], ['👵', 'Dora'], ['👨‍🍳', 'Enzo']], VITIMA = ['👻', 'Vítima'];
const COMODOS = [['Cozinha', 'na cozinha', '#ffe3a8'], ['Sala', 'na sala', '#cfe6ff'], ['Quarto', 'no quarto', '#ecd3ff'], ['Varanda', 'na varanda', '#cdeec6'], ['Banheiro', 'no banheiro', '#c8f1ef']];
const MOVEIS = [['🪴', 'da planta'], ['📺', 'da televisão'], ['🛁', 'da banheira'], ['🧸', 'do urso'], ['🕰️', 'do relógio'], ['🎹', 'do piano']];
const PISO = [['🪑', 'numa cadeira'], ['🟥', 'num tapete vermelho']];
const NCOM = { 4: 3, 5: 4, 6: 5 }, NMOV = { 4: 3, 5: 4, 6: 5 };
const viz = (n, i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter((x) => x >= 0);

function planta(n) {
  for (;;) {
    const q = NCOM[n], com = Array(n * n).fill(-1); embaralha(seq(n * n)).slice(0, q).forEach((s, k) => { com[s] = k; });
    while (com.includes(-1)) {
      const tam = seq(q).map((k) => com.filter((x) => x === k).length);
      const op = seq(n * n).filter((i) => com[i] === -1).flatMap((i) => viz(n, i).filter((j) => com[j] >= 0).map((j) => [i, com[j], tam[com[j]] + Math.random() * 2])).sort((a, b) => a[2] - b[2])[0];
      com[op[0]] = op[1];
    }
    if (seq(q).every((k) => com.filter((x) => x === k).length >= 3)) return com;
  }
}
// Pistas verdadeiras para quem está na casa i: [texto, casas que combinam, casas em leitura folgada]
// Na leitura folgada, "ao lado" vale até através da parede: o caso tem que ter uma só resposta assim também.
function pistas({ n, com, obj, quais }, i) {
  const todas = seq(n * n).filter((x) => obj[x] === null || obj[x] >= 10), r = [];
  const poe = (peso, txt, certo, folga = certo) => r.push([peso, txt, todas.filter(certo), todas.filter(folga)]);
  poe(3, COMODOS[quais[com[i]]][1], (x) => com[x] === com[i]);
  for (const j of viz(n, i)) if (com[j] === com[i] && obj[j] !== null && obj[j] < 10) poe(5, `ao lado ${MOVEIS[obj[j]][1]}`, (x) => viz(n, x).includes(j) && com[x] === com[j], (x) => viz(n, x).includes(j));
  if (obj[i] !== null) poe(5, PISO[obj[i] - 10][1], (x) => obj[x] === obj[i]);
  const l = (i / n) | 0, c = i % n;
  if (l === 0 || l === n - 1) poe(1, l ? 'na última linha' : 'na primeira linha', (x) => ((x / n) | 0) === l);
  if (c === 0 || c === n - 1) poe(1, c ? 'na última coluna' : 'na primeira coluna', (x) => x % n === c);
  return r;
}
const ordem = (txt) => (COMODOS.some((c) => c[1] === txt) ? 0 : /linha|coluna/.test(txt) ? 2 : 1); // cômodo, coisa, linha
// Resolve como uma pessoa: só elimina o que é impossível. Devolve as posições ou null se travar.
export function deduz(n, cand) {
  const c = cand.map((x) => new Set(x));
  const eixos = [(x) => (x / n) | 0, (x) => x % n];
  for (let mudou = true; mudou;) {
    mudou = false;
    const corta = (k, fora) => { for (const x of c[k]) if (fora(x)) { c[k].delete(x); mudou = true; } };
    for (const eixo of eixos) {
      const usa = c.map((s) => new Set([...s].map(eixo)));
      usa.forEach((u, k) => { if (u.size === 1) { const [v] = u; c.forEach((_, j) => { if (j !== k) corta(j, (x) => eixo(x) === v); }); } });
      for (let v = 0; v < n; v++) { const podem = seq(n).filter((k) => [...c[k]].some((x) => eixo(x) === v)); if (podem.length === 1) corta(podem[0], (x) => eixo(x) !== v); }
      // dois presos nas mesmas duas linhas (ou colunas) fecham essas linhas para os outros
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const u = new Set([...usa[a], ...usa[b]]); if (u.size === 2) c.forEach((_, j) => { if (j !== a && j !== b) corta(j, (x) => u.has(eixo(x))); }); }
    }
    if (c.some((s) => !s.size)) return null;
  }
  return c.every((s) => s.size === 1) ? c.map((s) => [...s][0]) : null;
}
export function gera(n) {
  for (;;) {
    const com = planta(n), quais = embaralha(seq(COMODOS.length)).slice(0, NCOM[n]), obj = Array(n * n).fill(null), livres = embaralha(seq(n * n));
    let q = 0;
    for (const o of embaralha(seq(MOVEIS.length)).slice(0, NMOV[n])) obj[livres[q++]] = o;
    for (const o of [10, 11]) for (let k = 0; k < (n > 4 ? 2 : 1); k++) obj[livres[q++]] = o;
    const M = { n, com, quais, obj }, N = n - 1, cols = embaralha(seq(n)), pos = embaralha(seq(n).map((l) => l * n + cols[l]));
    if (pos.some((x) => obj[x] !== null && obj[x] < 10) || pos.filter((x) => com[x] === com[pos[N]]).length !== 2) continue;
    const todas = seq(n * n).filter((x) => obj[x] === null || obj[x] >= 10), minhas = seq(N).map((k) => pistas(M, pos[k]));
    for (let t = 0; t < 12; t++) {
      const usa = minhas.map((ps) => {
        const s = embaralha(ps.flatMap((p) => Array(p[0]).fill(p))), a = s[0], b = s.find((p) => p !== a);
        return b && Math.random() < 0.5 ? [a, b] : [a];
      });
      const junta = (k, f) => usa[k].reduce((c, p) => c.filter((x) => p[f].includes(x)), todas);
      const achou = deduz(n, [...seq(N).map((k) => junta(k, 3)), todas]);
      if (!achou || achou.join() !== pos.join()) continue;
      const culpado = seq(N).find((k) => com[pos[k]] === com[pos[N]]);
      return { ...M, pos, culpado, pistas: usa.map((u) => `Estava ${u.map((p) => p[1]).sort((a, b) => ordem(a) - ordem(b)).join(', ')}.`), cand: seq(N).map((k) => junta(k, 2)) };
    }
  }
}
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);

export default {
  id: 'misterio', nome: 'Murdoku', cor: '#C7B6F5', min: 1, max: 8,
  resumo: 'Ponha cada suspeito no lugar certo e descubra quem estava sozinho com a vítima.',
  regras: ['Só pode haver uma pessoa em cada linha e em cada coluna. A vítima também conta.', 'Cada suspeito tem uma pista. “Ao lado” é a casa encostada (não vale na diagonal), no mesmo cômodo.', 'Ninguém fica nas casas com móveis. Cadeira e tapete podem.', 'A vítima fica no lugar que sobrar.', 'O culpado é quem está sozinho com a vítima no mesmo cômodo. Com todos no lugar, acuse!', 'Todo caso tem uma única resposta e dá para resolver sem chutar.'],
  opcoes: [
    { id: 'modo', nome: 'Jeito de jogar', padrao: 'juntos', valores: [['juntos', 'Juntos'], ['corrida', 'Corrida']] },
    { id: 'n', nome: 'Tamanho', padrao: 4, valores: [[4, '4×4 fácil'], [5, '5×5 médio'], [6, '6×6 difícil']] }, NIVEL,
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
    if (m.limpa) { if (!t.some((x) => x !== null) && !xis.length) return; (e.antes ||= {})[chave(e, pid)] = { t: [...t], xis: [...xis] }; t.fill(null); xis.length = 0; return; }
    if (m.volta) { const a = e.antes?.[chave(e, pid)]; if (!a) erro('Não há o que desfazer.'); e.tabs[chave(e, pid)] = a.t; e.xis[chave(e, pid)] = a.xis; delete e.antes[chave(e, pid)]; return; }
    if (m.resposta) {
      if (e.modo !== 'juntos' && e.js.length > 1) erro('Na corrida não dá para ver a resposta.');
      e.fim = { venceu: [], texto: `Resposta: ${GENTE[culpado][1]}` };
      return;
    }
    if (m.acusa !== undefined) {
      if (!inteiro(m.acusa, n - 1)) erro('Escolha um suspeito.');
      if (t.includes(null)) erro('Coloque todos no lugar antes de acusar.');
      if (agora < (e.espera[pid] || 0)) erro(`Espere ${Math.ceil((e.espera[pid] - agora) / 1000)} segundos.`);
      const fora = pos.filter((x, k) => x !== t[k]).length;
      if (fora || m.acusa !== culpado) { e.erros[pid]++; e.espera[pid] = agora + 5000; return fora ? `Ainda há ${fora} fora do lugar.` : 'Todos estão no lugar certo, mas o culpado é outro.'; }
      e.fim = { venceu: e.modo === 'juntos' ? [...e.js] : [pid], texto: `Culpado: ${GENTE[culpado][1]}!`, comNome: e.modo !== 'juntos' };
      return;
    }
    if (!inteiro(m.p, n) || !inteiro(m.i, n * n)) erro('Escolha uma pessoa e uma casa.');
    if (obj[m.i] !== null && obj[m.i] < 10) erro('Ali tem um móvel. Escolha outra casa.');
    if (t.some((x, k) => x === m.i && k !== m.p)) erro('Já tem alguém nessa casa.');
    t[m.p] = m.i; const k = xis.indexOf(m.i); if (k >= 0) xis.splice(k, 1);
  },
  visao(e, pid) {
    const k = e.modo === 'juntos' ? 'todos' : e.js.includes(pid) ? pid : e.js[0], { pos, culpado, cand, ...caso } = e.caso, tab = e.fim ? pos : e.tabs[k];
    return { js: e.js, modo: e.modo, ...caso, tab, bate: cand.map((c, j) => (tab[j] === null ? null : c.includes(tab[j]))), culpado: e.fim ? culpado : null, xis: e.xis[k], volta: !!e.antes?.[k], erros: e.erros[pid] || 0, postos: Object.fromEntries(e.js.map((p) => [p, e.tabs[chave(e, p)].filter((x) => x !== null).length])), fim: e.fim };
  },
  bot(e, pid) {
    const { pos, culpado } = e.caso, t = e.tabs[chave(e, pid)], k = seq(pos.length).filter((x) => t[x] !== pos[x]);
    if (!k.length) return { acusa: culpado };
    const ocupa = t.findIndex((x, j) => x === pos[k[0]] && j !== k[0]);
    return ocupa >= 0 ? { tira: ocupa } : { p: k[0], i: pos[k[0]] };
  },
  demora: (e, pid, op) => ({ facil: 45000, medio: 28000, dificil: 15000 }[op.nivel]) * (0.7 + Math.random() * 0.6),
  pontos: (v) => (v.modo === 'corrida' ? v.postos : null),
  status: (v) => (v.fim ? '' : v.tab.includes(null) ? 'Quem estava sozinho com a vítima?' : 'Todos no lugar. Quem é o culpado?'),
  dica(e, pid) { const { pos, culpado } = e.caso, t = e.tabs[chave(e, pid)], k = seq(pos.length).find((x) => t[x] !== pos[x]); if (k === undefined) return { m: { acusa: culpado }, txt: '' }; const o = t.findIndex((x, j) => x === pos[k] && j !== k); return o >= 0 ? { m: { tira: o }, txt: 'Alguém estava no lugar errado: tirei do mapa.' } : { m: { p: k, i: pos[k] }, txt: `Coloquei ${k < pos.length - 1 ? GENTE[k][1] : 'a vítima'} no lugar certo.` }; },
  desenhar(v, ctx) {
    const { n } = v, joga = v.js.includes(ctx.eu) && !v.fim, sel = ctx.local.sel, todos = [...GENTE.slice(0, n - 1), VITIMA];
    const nl = v.tab.map((x) => (x === null ? -1 : (x / n) | 0)), nc = v.tab.map((x) => (x === null ? -1 : x % n));
    const briga = (k) => v.tab[k] !== null && v.tab.some((x, j) => j !== k && x !== null && (nl[j] === nl[k] || nc[j] === nc[k]));
    const primeira = {}; v.com.forEach((c, i) => { primeira[c] ??= i; });
    const coisa = (o) => (o < 10 ? MOVEIS[o] : PISO[o - 10]);
    const grade = seq(n * n).map((i) => {
      const o = v.obj[i], k = v.tab.indexOf(i), c = v.com[i], l = (i / n) | 0, cc = i % n, movel = o !== null && o < 10, nome = COMODOS[v.quais[c]][0];
      const cl = [l && v.com[i - n] !== c ? 'bt0' : '', cc && v.com[i - 1] !== c ? 'bl0' : '', movel ? 'cheia' : '', k >= 0 && (briga(k) || v.bate[k] === false) ? 'briga' : '', k >= 0 && k === v.culpado ? 'culpado' : ''].join(' ');
      return `<button class="${cl}" style="background-color:${COMODOS[v.quais[c]][2]}" data-k="m${i}" data-a="casa" data-x="${i}" ${joga && !movel ? '' : 'aria-disabled="true"'} aria-label="Linha ${l + 1}, coluna ${cc + 1}, ${nome}${o === null ? '' : `, ${coisa(o)[0]}`}${k >= 0 ? `, ${todos[k][1]}` : ''}">${primeira[c] === i ? `<small>${nome}</small>` : ''}${o === null ? '' : `<i class="${movel ? 'movel' : `chao ${k >= 0 ? 'canto' : ''}`}">${coisa(o)[0]}</i>`}${k >= 0 ? `<b>${todos[k][0]}</b>` : v.xis.includes(i) && !v.fim ? '<em>✕</em>' : ''}</button>`;
    }).join('');
    const cheio = !v.tab.includes(null);
    const linha = ([em, nome], k) => {
      const eh = k < n - 1, b = eh ? v.bate[k] : null;
      const nota = v.tab[k] === null ? '' : briga(k) ? '<u class="mal">Repete linha ou coluna</u>' : b === false ? '<u class="mal">Não combina com a pista</u>' : '';
      return `<div class="${sel === k ? 'sel' : ''} ${v.tab[k] !== null ? 'posto' : ''} ${v.culpado === k ? 'culpado' : ''}"><button data-k="g${k}" ${joga ? `data-a="pega" data-x="${k}"` : 'aria-disabled="true"'} aria-pressed="${sel === k}"><span>${em}</span><b>${nome}${v.culpado === k ? ' (culpado)' : ''}</b><small>${eh ? v.pistas[k] : 'Fica no lugar que sobrar.'} ${nota}</small></button>${joga && v.tab[k] !== null && !(cheio && eh) ? `<button class="acao" data-m="${jm({ tira: k })}">Tirar</button>` : ''}${joga && cheio && eh ? `<button class="acao acusa" data-m="${jm({ acusa: k })}">Acusar</button>` : ''}</div>`;
    };
    return `<div class="misterio"><div class="plantaM" style="--n:${n}">${grade}</div><div class="suspeitos">${todos.map(linha).join('')}</div></div>
      ${joga ? `<p class="dica">${sel == null ? 'Escolha alguém da lista e toque na casa. Sem ninguém escolhido, o toque marca ✕.' : `Agora toque na casa de ${esc(todos[sel][1])}.`}</p>
        <div class="linha">${v.tab.some((x) => x !== null) || v.xis.length ? '<button class="bt claro" data-a="limpa">Limpar tudo</button>' : v.volta ? `<button class="bt claro" data-m="${jm({ volta: 1 })}">Desfazer limpeza</button>` : ''}${v.modo === 'juntos' || v.js.length === 1 ? '<button class="discreto" data-a="resposta">Ver a resposta</button>' : ''}</div>` : ''}`;
  },
  acoes: {
    limpa(ctx) { ctx.local.sel = null; ctx.jogar({ limpa: 1 }); },
    resposta(ctx) { if (confirm('Mostrar a resposta e terminar este caso?')) ctx.jogar({ resposta: 1 }); },
    pega(ctx, x) { ctx.local.sel = ctx.local.sel === +x ? null : +x; ctx.redesenhar(); },
    casa(ctx, x, v) {
      const i = +x, k = v.tab.indexOf(i), { sel } = ctx.local;
      if (k >= 0 && sel == null) { ctx.local.sel = k; return ctx.redesenhar(); }
      if (sel == null) return ctx.jogar({ x: i });
      ctx.local.sel = null; ctx.jogar({ p: sel, i });
    },
  },
};
