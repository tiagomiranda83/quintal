import { NIVEL, acaso, erro, esc, inteiro, sorteia } from '../util.js?v=a1fe8491';

const x = (a, b) => a + acaso(b - a + 1);
const TIPOS = {
  soma: () => { const a = x(1, 10), b = x(1, 10); return [`${a} + ${b}`, a + b]; },
  mais: () => { if (acaso(2)) { const a = x(10, 60), b = x(5, 39); return [`${a} + ${b}`, a + b]; } const b = x(3, 30), a = b + x(5, 60); return [`${a} − ${b}`, a - b]; },
  tabuada: () => { const a = x(2, 10), b = x(2, 10); return [`${a} × ${b}`, a * b]; },
  divide: () => { const a = x(2, 10), b = x(2, 12); return acaso(2) ? [`${a * b} ÷ ${a}`, b] : [`${a} × ${b}`, a * b]; },
  desafio: () => [
    () => { const a = x(2, 9), r = x(-6, 12), b = x(1, 20); return [`${a}x + ${b} = ${a * r + b}, x = ?`, r]; },
    () => { const p = sorteia([5, 10, 20, 25, 50, 75]), a = x(1, 20) * 20; return [`${p}% de ${a}`, (p * a) / 100]; },
    () => { const a = x(2, 12); return [`${a}² − ${a}`, a * a - a]; },
    () => { const a = x(3, 15), b = x(4, 25); return [`${a} − ${a + b}`, -b]; },
    () => { const a = x(2, 5), b = x(2, a === 2 ? 7 : a === 3 ? 4 : 3); return [`${a}${'⁰¹²³⁴⁵⁶⁷'[b]}`, a ** b]; },
    () => { const a = x(2, 9), b = x(2, 9), c = x(2, 6); return [`${a} + ${b} × ${c}`, a + b * c]; },
    () => { const r = x(5, 20); return [`√${r * r}`, r]; },
  ][acaso(7)](),
};

export default {
  id: 'contas', nome: 'Corrida de contas', cor: '#7FD6C2', min: 1, max: 12,
  resumo: 'Cada acerto faz seu corredor andar. Da soma simples às equações.',
  regras: ['Todos recebem as mesmas contas, na mesma ordem.', 'Acertou, avança uma casa. Errou, espera 2 segundos e tenta de novo.', 'Ganha quem cruzar a linha de chegada primeiro.', 'Escolha o nível que combina com a turma: há contas para o 1º ano e para o ensino médio.'],
  opcoes: [
    { id: 'tipo', nome: 'Contas', padrao: 'mais', valores: [['soma', 'Somas até 20'], ['mais', 'Mais e menos'], ['tabuada', 'Tabuada'], ['divide', 'Vezes e dividir'], ['desafio', 'Desafio (adolescentes)']] },
    { id: 'alvo', nome: 'Chegada', padrao: 10, valores: [[10, '10 acertos'], [15, '15'], [20, '20']] }, NIVEL,
  ],
  criar(js, op) {
    const q = []; while (q.length < op.alvo) { const c = TIPOS[op.tipo](); if (c[0] !== q.at(-1)?.[0]) q.push(c); }
    const zero = () => Object.fromEntries(js.map((p) => [p, 0]));
    return { js, q, pos: zero(), erros: zero(), espera: {} };
  },
  vez: (e) => e.js,
  jogar(e, pid, { r, i }, agora) {
    if (i !== e.pos[pid]) erro('Essa conta já passou.');
    if (!Number.isInteger(r)) erro('Digite um número.');
    if (agora < (e.espera[pid] || 0)) erro('Calma! Respire e tente de novo.');
    if (r !== e.q[i][1]) { e.erros[pid]++; e.espera[pid] = agora + 2000; return `Não é ${r}. Tente de novo!`; }
    if (++e.pos[pid] === e.q.length) e.fim = { venceu: [pid], texto: e.js.length === 1 ? `Chegou com ${e.erros[pid]} erro${e.erros[pid] === 1 ? '' : 's'}!` : null };
  },
  visao: (e, pid) => ({ js: e.js, total: e.q.length, pos: e.pos, erros: e.erros, i: e.pos[pid] ?? 0, conta: e.js.includes(pid) ? e.q[e.pos[pid]]?.[0] ?? null : null, todas: e.fim ? e.q : null, fim: e.fim }),
  bot: (e, pid, nivel) => { const i = e.pos[pid], c = e.q[i][1]; return { i, r: Math.random() < { facil: 0.7, medio: 0.85, dificil: 0.96 }[nivel] ? c : c + 1 }; },
  demora: (e, pid, op) => ({ facil: 9000, medio: 6000, dificil: 3600 }[op.nivel]) * (0.7 + Math.random() * 0.6),
  status: (v) => (v.fim ? '' : 'Valendo!'),
  desenhar(v, ctx) {
    const t = ctx.local.t || '';
    return `<div class="pista">${v.js.map((p) => `<div class="${v.pos[p] / v.total > 0.5 ? 'passou' : ''}" style="--p:${v.pos[p] / v.total};--cor:${ctx.jog(p).cor}"><span>${esc(ctx.jog(p).avatar)}</span><small>${esc(ctx.jog(p).nome)}: ${v.pos[p]}</small></div>`).join('')}</div>
      ${v.conta && !v.fim ? `<div class="conta papel"><p>${esc(v.conta)}</p><output aria-live="off">${esc(t) || '&nbsp;'}</output></div>
        <div class="tecladoN">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map((k) => `<button data-k="t${k}" data-a="tecla" data-x="${k}" aria-label="${k === '⌫' ? 'Apagar' : k === '−' ? 'Menos' : k}">${k}</button>`).join('')}</div>
        <div class="linha"><button class="bt claro" data-a="limpa">Limpar</button><button class="bt" data-a="manda" ${/\d/.test(t) ? '' : 'disabled'}>Responder</button></div>` : ''}
      ${v.todas ? `<details class="papel gabarito"><summary>Ver todas as contas</summary><ul>${v.todas.map(([c, r]) => `<li>${esc(c)} <b>${r}</b></li>`).join('')}</ul></details>` : ''}`;
  },
  acoes: {
    tecla(ctx, k) { let t = ctx.local.t || ''; if (k === '⌫') t = t.slice(0, -1); else if (k === '−') t = t.startsWith('-') ? t.slice(1) : '-' + t; else if (t.length < 6) t += k; ctx.local.t = t; ctx.redesenhar(); },
    limpa(ctx) { ctx.local.t = ''; ctx.redesenhar(); },
    manda(ctx, _, v) { const r = parseInt(ctx.local.t, 10); ctx.local.t = ''; if (Number.isInteger(r)) ctx.jogar({ r, i: v.i }); },
  },
  tecla(ctx, v, k) {
    if (!v.conta) return;
    if (/^\d$/.test(k)) this.acoes.tecla(ctx, k); else if (k === '-') this.acoes.tecla(ctx, '−'); else if (k === 'Backspace') this.acoes.tecla(ctx, '⌫'); else if (k === 'Enter') this.acoes.manda(ctx, null, v); else return;
    return true;
  },
};
