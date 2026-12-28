import { NIVEL, acaso, erro, inteiro, jm, seq, sorteia } from '../util.js?v=51226c78';

const pistas = (l) => { const r = []; let k = 0; for (const x of l) if (x) k++; else if (k) { r.push(k); k = 0; } if (k) r.push(k); return r.length ? r : [0]; };
const CACHE = {};
function linhas(n, p) { const ch = n + ':' + p; if (CACHE[ch]) return CACHE[ch]; const r = []; const f = (a, i) => { if (i === p.length || p[0] === 0) { r.push([...a, ...Array(n - a.length).fill(0)]); return; } const falta = p.slice(i).reduce((s, x) => s + x + 1, -1); for (let z = 0; a.length + z + falta <= n; z++) { const b = [...a, ...Array(z).fill(0), ...Array(p[i]).fill(1)]; if (b.length < n) b.push(0); f(b, i + 1); } }; f([], 0); return (CACHE[ch] = r); }
// resolve só por dedução, linha a linha; null se travar
export function deduz(n, L, C) {
  const t = Array(n * n).fill(null);
  for (let mudou = true; mudou;) { mudou = false; for (const [ps, ix] of [[L, (a, b) => a * n + b], [C, (a, b) => b * n + a]]) for (let a = 0; a < n; a++) { const op = linhas(n, ps[a]).filter((o) => o.every((x, b) => t[ix(a, b)] === null || t[ix(a, b)] === x)); if (!op.length) return null; for (let b = 0; b < n; b++) if (t[ix(a, b)] === null && op.every((o) => o[b] === op[0][b])) { t[ix(a, b)] = op[0][b]; mudou = true; } } }
  return t.includes(null) ? null : t;
}
export function gera(n) {
  for (;;) {
    const s = Array(n * n).fill(0), dens = 0.52 + Math.random() * 0.12, espelho = Math.random() < 0.7;
    for (let l = 0; l < n; l++) for (let c = 0; c < n; c++) { const viz = (l && s[(l - 1) * n + c] ? 1 : 0) + (c && s[l * n + c - 1] ? 1 : 0); s[l * n + c] = Math.random() < dens + (viz - 0.9) * 0.16 ? 1 : 0; if (espelho && c >= n / 2) s[l * n + c] = s[l * n + n - 1 - c]; }
    const L = seq(n).map((l) => pistas(s.slice(l * n, l * n + n))), C = seq(n).map((c) => pistas(seq(n).map((l) => s[l * n + c])));
    if (L.concat(C).filter((p) => p[0] === 0).length > 1) continue;
    if (deduz(n, L, C)) return { L, C, s };
  }
}
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);
const certo = (e, t) => e.s.every((x, i) => (t[i] === 1) === !!x);
export default {
  id: 'nono', nome: 'Desenho secreto', cor: '#7C9BD6', min: 1, max: 8,
  resumo: 'Os números contam quantas casas pintar em cada linha e coluna. Revele o desenho escondido.',
  regras: ['Cada número é um grupo de casas pintadas seguidas naquela linha ou coluna.', 'Vários números: vários grupos, na mesma ordem, com pelo menos uma casa vazia entre eles.', 'Use o ✕ para marcar onde com certeza não pinta.', 'Comece pelas linhas com números grandes. Dá para resolver tudo sem chutar.'],
  opcoes: [{ id: 'modo', nome: 'Jeito de jogar', padrao: 'juntos', valores: [['juntos', 'Juntos'], ['corrida', 'Corrida']] }, { id: 'n', nome: 'Tamanho', padrao: 5, valores: [[5, '5×5'], [8, '8×8'], [10, '10×10']] }, NIVEL],
  criar(js, op) { const { L, C, s } = gera(op.n), ks = op.modo === 'juntos' ? ['todos'] : js; return { js, modo: op.modo, n: op.n, L, C, s, tabs: Object.fromEntries(ks.map((k) => [k, Array(op.n * op.n).fill(null)])), cor: acaso(6) }; },
  vez: (e) => e.js,
  jogar(e, pid, m) {
    const k = chave(e, pid), t = e.tabs[k];
    if (m.limpa) { (e.antes ||= {})[k] = [...t]; t.fill(null); return; }
    if (m.volta) { if (!e.antes?.[k]) erro('Não há o que desfazer.'); e.tabs[k] = e.antes[k]; delete e.antes[k]; return; }
    if (!inteiro(m.i, e.n * e.n) || ![1, 0, null].includes(m.v)) erro('Casa inválida.');
    t[m.i] = m.v;
    if (certo(e, t)) e.fim = e.modo === 'juntos' ? { venceu: [...e.js], texto: 'Desenho revelado!' } : { venceu: [pid] };
  },
  visao(e, pid) { const k = e.modo === 'juntos' ? 'todos' : e.js.includes(pid) ? pid : e.js[0], tot = e.s.filter(Boolean).length; return { js: e.js, modo: e.modo, n: e.n, L: e.L, C: e.C, t: e.fim ? e.s.map((x) => (x ? 1 : null)) : e.tabs[k], volta: !!e.antes?.[k], andam: Object.fromEntries(e.js.map((p) => [p, Math.min(99, Math.round((e.tabs[chave(e, p)].filter((x) => x === 1).length / tot) * 100))])), fim: e.fim }; },
  dica(e, pid) { const t = e.tabs[chave(e, pid)], errada = seq(t.length).filter((i) => t[i] !== null && (t[i] === 1) !== !!e.s[i]); if (errada.length) return { m: { i: errada[0], v: e.s[errada[0]] }, txt: 'Havia um engano: corrigi uma casa.' }; const i = sorteia(seq(t.length).filter((x) => t[x] === null && e.s[x])); return { m: { i, v: 1 }, txt: 'Pintei uma casa certa para você.' }; },
  bot(e, pid) { const t = e.tabs[chave(e, pid)], op = seq(t.length).filter((i) => (t[i] === 1) !== !!e.s[i]); return { i: op[0], v: e.s[op[0]] ? 1 : 0 }; },
  demora: (e, pid, op) => ({ facil: 9000, medio: 5500, dificil: 3000 }[op.nivel]) * (0.7 + Math.random() * 0.6),
  status: (v) => (v.fim ? '' : 'Pinte as casas certas'),
  desenhar(v, ctx) {
    const { n } = v, joga = v.js.includes(ctx.eu) && !v.fim, xis = !!ctx.local.xis, ok = (p, l) => pistas(l.map((x) => x === 1)).join() === p.join();
    const num = (p, feito, cl) => `<span class="${cl} ${feito ? 'feito' : ''}">${p.map((x) => `<b>${x}</b>`).join('')}</span>`;
    return `<div class="nono" style="--n:${n}"><i></i>${v.C.map((p, c) => num(p, ok(p, seq(n).map((l) => v.t[l * n + c])), 'cimaN')).join('')}${v.L.map((p, l) => num(p, ok(p, v.t.slice(l * n, l * n + n)), 'ladoN') + seq(n).map((c) => { const i = l * n + c, x = v.t[i], quer = xis ? 0 : 1; return `<button data-k="i${i}" class="${x === 1 ? 'pinta' : ''} ${c % 5 === 4 && c < n - 1 ? 'bd' : ''} ${l % 5 === 4 && l < n - 1 ? 'bb' : ''}" ${joga ? `data-m="${jm({ i, v: x === quer ? null : quer })}"` : 'aria-disabled="true"'} aria-label="Linha ${l + 1}, coluna ${c + 1}, ${x === 1 ? 'pintada' : x === 0 ? 'marcada com x' : 'vazia'}">${x === 0 ? '✕' : ''}</button>`; }).join('')).join('')}</div>
      ${joga ? `<div class="linha"><button class="bt ${xis ? 'claro' : ''}" data-a="modo" data-x="" aria-pressed="${!xis}">Pintar</button><button class="bt ${xis ? '' : 'claro'}" data-a="modo" data-x="1" aria-pressed="${xis}">Marcar ✕</button>${v.t.some((x) => x !== null) ? `<button class="bt claro" data-m="${jm({ limpa: 1 })}">Limpar tudo</button>` : v.volta ? `<button class="bt claro" data-m="${jm({ volta: 1 })}">Desfazer limpeza</button>` : ''}</div>` : ''}`;
  },
  acoes: { modo(ctx, x) { ctx.local.xis = !!x; ctx.redesenhar(); } },
};
