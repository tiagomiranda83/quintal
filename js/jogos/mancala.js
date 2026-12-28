import { NIVEL, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=838280fd';

// Casas 0..5 e depósito 6 de quem começa; 7..12 e depósito 13 do outro. Regra Kalah.
export function semeia(b, i) {
  const n = [...b], eu = i < 7 ? 0 : 1, dep = eu ? 13 : 6, dele = eu ? 6 : 13; let k = n[i], p = i; n[i] = 0;
  while (k) { p = (p + 1) % 14; if (p === dele) continue; n[p]++; k--; }
  let comeu = 0; if (p !== dep && n[p] === 1 && (p < 7 ? 0 : 1) === eu && n[12 - p]) { comeu = n[12 - p] + 1; n[dep] += comeu; n[p] = n[12 - p] = 0; }
  return { n, denovo: p === dep, comeu, p };
}
const casas = (eu) => seq(6).map((k) => k + eu * 7), vazio = (b, eu) => casas(eu).every((i) => !b[i]);
const varre = (b) => { const n = [...b]; for (const eu of [0, 1]) for (const i of casas(eu)) { n[eu ? 13 : 6] += n[i]; n[i] = 0; } return n; };
function busca(b, eu, p, a, z) { if (vazio(b, 0) || vazio(b, 1)) { const f = varre(b); return (f[eu ? 13 : 6] - f[eu ? 6 : 13]) * 10; } if (!p) return (b[eu ? 13 : 6] - b[eu ? 6 : 13]) * 10; for (const i of casas(eu)) { if (!b[i]) continue; const r = semeia(b, i), v = r.denovo ? busca(r.n, eu, p - 1, a, z) : -busca(r.n, 1 - eu, p - 1, -z, -a); if (v > a) a = v; if (a >= z) break; } return a; }
const lado = (e, pid) => (pid === e.js[0] ? 0 : 1);
export default {
  id: 'mancala', nome: 'Mancala', cor: '#C99A6B', min: 2, max: 2, aparelho: true, empate: true, volta: true,
  resumo: 'Um dos jogos mais antigos do mundo, nascido na África: semeie, colha e planeje.',
  regras: ['Escolha uma casa do seu lado: as sementes são distribuídas uma a uma, no sentido anti-horário.', 'Ao passar pelo seu depósito, deixe uma semente. O depósito do outro é pulado.', 'A última semente caiu no seu depósito: jogue de novo.', 'Caiu numa casa sua que estava vazia: você colhe essa semente e todas da casa em frente.', 'Quando um lado esvazia, cada um recolhe o que é seu. Ganha quem tiver mais sementes.'],
  opcoes: [NIVEL],
  criar: (js) => ({ js, b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], atual: js[0], ult: null }),
  vez: (e) => [e.atual],
  jogar(e, pid, { i }) {
    const eu = lado(e, pid); if (!inteiro(i, 14) || !casas(eu).includes(i) || !e.b[i]) erro('Escolha uma casa sua com sementes.');
    const r = semeia(e.b, i); e.b = r.n; e.ult = { i, p: r.p, comeu: r.comeu, denovo: r.denovo, pid };
    if (vazio(e.b, 0) || vazio(e.b, 1)) { e.b = varre(e.b); const d = e.b[6] - e.b[13]; e.fim = { venceu: d ? [e.js[d > 0 ? 0 : 1]] : [], texto: d ? null : 'Empate!' }; } else if (!r.denovo) e.atual = e.js[1 - eu];
  },
  visao: (e) => e,
  bot(e, pid, nivel) { const eu = lado(e, pid), op = casas(eu).filter((i) => e.b[i]); if (nivel === 'facil' && Math.random() < 0.6) return { i: sorteia(op) }; const p = { facil: 1, medio: 3, dificil: 7 }[nivel]; return { i: op.map((i) => { const r = semeia(e.b, i); return [(r.denovo ? busca(r.n, eu, p, -1e9, 1e9) : -busca(r.n, 1 - eu, p, -1e9, 1e9)) + Math.random(), i]; }).sort((a, b) => b[0] - a[0])[0][1] }; },
  mostraDica: (m) => ({ casas: [m.i], txt: 'Experimente esta casa.' }),
  aceitaEmpate: (e, pid) => e.b[lado(e, pid) ? 13 : 6] < e.b[lado(e, pid) ? 6 : 13] - 3,
  demora: () => 1300,
  pontos: (v) => ({ [v.js[0]]: v.b[6], [v.js[1]]: v.b[13] }),
  status: (v, ctx) => (v.fim ? '' : `${v.ult?.comeu ? `${esc(ctx.nome(v.ult.pid))} colheu ${v.ult.comeu} sementes. ` : ''}${ctx.minhaVez && !ctx.varios ? (v.ult?.denovo && v.ult.pid === ctx.eu ? 'Jogue de novo!' : 'Sua vez') : `Vez de ${esc(ctx.nome(v.atual, true))}`}`),
  desloca(v, a) {
    const i = v.ult?.i, n = i == null ? 0 : a.b[i]; if (!n || v.b.reduce((x, y) => x + y) !== a.b.reduce((x, y) => x + y) || (v.b[i] && n < 13)) return [];
    const l = [], pula = i < 6 ? 13 : 6; for (let k = i; l.length < n;) { k = (k + 1) % 14; if (k !== pula) l.push(`[data-k=b${k}]`); }
    return [{ bolinhas: l, de: `[data-k=b${i}]` }];
  },
  desenhar(v, ctx) {
    const eu = ctx.eu === v.js[1] && !ctx.varios ? 1 : 0, meu = v.atual === v.js[0] ? 0 : 1, dc = ctx.dica?.casas || [];
    const sem = (n, i) => seq(Math.min(n, 18)).map((k) => { const a = k * 2.4 + i, r = Math.sqrt(k + 0.4) * 9.5; return `<s style="left:${50 + Math.cos(a) * r}%;top:${50 + Math.sin(a) * r}%;--h:${(k * 47 + i * 31) % 360}"></s>`; }).join('');
    const casa = (i) => { const minha = casas(meu).includes(i) && ctx.minhaVez && v.b[i]; return `<button data-k="b${i}" class="${minha ? 'pode' : ''} ${v.ult?.p === i ? 'ult' : ''} ${dc.includes(i) ? 'dicaC' : ''}" ${minha ? `data-m="${jm({ i })}"` : 'aria-disabled="true"'} aria-label="Casa com ${v.b[i]} sementes">${sem(v.b[i], i)}<b>${v.b[i]}</b></button>`; };
    const dep = (i) => `<div class="deposito" data-k="b${i}" style="--cor:${ctx.jog(v.js[i === 6 ? 0 : 1]).cor}">${sem(v.b[i], i)}<b>${v.b[i]}</b></div>`;
    return `<div class="mancala">${dep(eu ? 6 : 13)}<div class="fileira">${casas(1 - eu).reverse().map(casa).join('')}</div><div class="fileira">${casas(eu).map(casa).join('')}</div>${dep(eu ? 13 : 6)}</div>`;
  },
};
