import { NIVEL, embaralha, erro, esc, inteiro, jm, semAcento, seq, sorteia } from '../util.js?v=b359f558';
import { STOP } from '../dados/stop.js?v=b359f558';
import { carrega, estranha as fora, palavra, pronto } from '../dicionario.js?v=b359f558';

const CATS = Object.keys(STOP), LETRAS = [...'ABCDEFGLMPRSTV'];
const norma = (s) => semAcento(String(s ?? '')).replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const limpa = (s) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, 24);
function nova(e, agora) {
  e.letra = e.letras[e.ronda - 1]; e.fase = 'escreve'; e.ate = agora + e.tempo; e.r = Object.fromEntries(e.js.map((p) => [p, Array(CATS.length).fill('')]));
  e.entregou = {}; e.contra = {}; e.pronto = {}; e.ganho = null; e.parou = null;
}
// fora do dicionário não vale; só nome e lugar podem ser salvos pelo voto da turma
const SALVA = new Set([CATS.indexOf('Nome'), CATS.indexOf('Lugar')]);
// nome próprio sozinho não serve de animal, comida, objeto nem profissão
const estranha = (x, k) => fora(x) || (SALVA.has(k) || palavra(x.trim().split(/[^\p{L}]+/u).filter(Boolean)[0] || '') ? '' : x.trim());
const vale = (e, p, k) => { const s = norma(e.r[p][k]); return s.length > 1 && s[0] === e.letra && (e.fora?.[p]?.[k] ? SALVA.has(k) && (e.contra[`${p}|${k}`] || []).length > (e.js.length - 1) / 2 : (e.contra[`${p}|${k}`] || []).length <= (e.js.length - 1) / 2); };
function soma(e, agora) {
  e.ganho = Object.fromEntries(e.js.map((p) => [p, 0]));
  CATS.forEach((_, k) => {
    const certos = e.js.filter((p) => vale(e, p, k));
    for (const p of certos) { const n = certos.length === 1 ? 15 : certos.some((q) => q !== p && norma(e.r[q][k]) === norma(e.r[p][k])) ? 5 : 10; e.ganho[p] += n; }
  });
  e.js.forEach((p) => { e.pts[p] += e.ganho[p]; });
  e.fase = 'mostra'; e.ate = agora + 7000;
}
const votar = (e, agora) => { e.fora = pronto() ? Object.fromEntries(e.js.map((p) => [p, e.r[p].map((x, k) => !!norma(x) && !!estranha(x, k))])) : null; e.fase = 'votar'; e.ate = agora + 90000; };

export default {
  dicionario: true, id: 'stop', nome: 'Stop!', cor: '#FFB5A7', min: 2, max: 10,
  resumo: 'Adedonha: uma letra, seis categorias e pressa. Quem terminar grita Stop!',
  regras: ['Sai uma letra. Preencha cada categoria com uma palavra que comece com ela.', 'Quem completar tudo aperta Stop! e a rodada acaba para todos.', 'Só valem palavras do dicionário. Nome ou lugar que o dicionário não conhece pode ser aceito pelo voto da turma.', 'Depois, confiram juntos: toque numa resposta para contestar. Se mais da metade dos outros contestar, ela não vale.', 'Só você respondeu a categoria: 15 pontos. Resposta única: 10. Repetida: 5.'],
  opcoes: [
    { id: 'rondas', nome: 'Rodadas', padrao: 3, valores: [[2, '2'], [3, '3'], [5, '5']] },
    { id: 'tempo', nome: 'Tempo por rodada', padrao: 90, valores: [[60, '1 min'], [90, '1 min e meio'], [150, '2 min e meio']] }, NIVEL,
  ],
  criar(js, op, agora) { const e = { js, ronda: 1, rondas: op.rondas, tempo: op.tempo * 1000, letras: embaralha(LETRAS).slice(0, op.rondas), pts: Object.fromEntries(js.map((p) => [p, 0])) }; nova(e, agora); return e; },
  vez: (e) => (e.fase === 'escreve' ? e.js.filter((p) => !e.entregou[p]) : e.fase === 'votar' ? e.js.filter((p) => !e.pronto[p]) : []),
  livre: (e) => e.fase === 'junta',
  jogar(e, pid, m, agora) {
    if (e.fase === 'escreve' || e.fase === 'junta') {
      if (inteiro(m.i, CATS.length)) { e.r[pid][m.i] = limpa(m.txt); return; }
      if (!Array.isArray(m.r) || m.r.length !== CATS.length) erro('Preencha as categorias.');
      const r = m.r.map(limpa);
      if (m.stop && e.fase === 'escreve') {
        const falta = r.findIndex((x) => norma(x).length < 2 || norma(x)[0] !== e.letra);
        e.r[pid] = r;
        if (falta >= 0) return `Falta ${CATS[falta]} com a letra ${e.letra}.`;
        if (!pronto()) carrega().catch(() => {}); else { const k = r.findIndex((x, i) => !SALVA.has(i) && estranha(x, i)); if (k >= 0) return `“${estranha(r[k], k)}” não vale: não está no dicionário. Confira ${CATS[k]}.`; }
        e.parou = pid; e.fase = 'junta'; e.ate = agora + 2000; return;
      }
      e.r[pid] = r; if (m.entrega) { e.entregou[pid] = true; if (e.js.every((p) => e.entregou[p])) votar(e, agora); }
      return;
    }
    if (m.c) {
      const [p, k] = m.c;
      if (!e.js.includes(p) || p === pid || !inteiro(k, CATS.length)) erro('Você só pode contestar a resposta dos outros.');
      const l = (e.contra[`${p}|${k}`] ||= []), i = l.indexOf(pid); if (i >= 0) l.splice(i, 1); else l.push(pid);
      return;
    }
    if (m.pronto) { e.pronto[pid] = true; if (e.js.every((p) => e.pronto[p])) soma(e, agora); }
  },
  tick(e, agora) {
    if (agora < e.ate) return false;
    if (e.fase === 'escreve') { e.fase = 'junta'; e.ate = agora + 1500; } else if (e.fase === 'junta') votar(e, agora); else if (e.fase === 'votar') soma(e, agora);
    else if (e.ronda < e.rondas) { e.ronda++; nova(e, agora); } else { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: m ? e.js.filter((p) => e.pts[p] === m) : [], texto: m ? null : 'Ninguém pontuou.' }; }
    return true;
  },
  visao(e, pid, agora) {
    const abre = !['escreve', 'junta'].includes(e.fase) || e.fim;
    return { js: e.js, ronda: e.ronda, rondas: e.rondas, letra: e.letra, fase: e.fase, resta: Math.max(0, e.ate - agora), parou: e.parou, pts: e.pts, ganho: e.ganho, minhas: e.r[pid] || null, r: abre ? e.r : null, contra: abre ? e.contra : {}, fora: abre ? e.fora || null : null, semDic: abre && !e.fora, vale: abre ? Object.fromEntries(e.js.map((p) => [p, CATS.map((_, k) => vale(e, p, k))])) : null, feitas: Object.fromEntries(e.js.map((p) => [p, e.r[p].filter((x) => norma(x)).length])), pronto: e.pronto, fim: e.fim };
  },
  bot(e, pid, nivel) {
    if (e.fase === 'votar') return { pronto: 1 };
    const sabe = { facil: 0.45, medio: 0.7, dificil: 0.92 }[nivel];
    return { entrega: 1, r: CATS.map((c) => { const op = STOP[c].filter((w) => norma(w)[0] === e.letra); return op.length && Math.random() < sabe ? sorteia(op) : ''; }) };
  },
  demora: (e) => (e.fase === 'votar' ? 1500 : e.tempo * (0.4 + Math.random() * 0.4)),
  pontos: (v) => v.pts,
  status(v, ctx) {
    if (v.fim) return '';
    return { escreve: `Rodada ${v.ronda} de ${v.rondas}`, junta: v.parou ? `${esc(ctx.nome(v.parou))} ${v.parou === ctx.eu ? 'gritou' : 'gritou'} Stop!` : 'Tempo esgotado!', votar: 'Confiram as respostas', mostra: `Você fez ${v.ganho?.[ctx.eu] ?? 0} pontos` }[v.fase];
  },
  desenhar(v, ctx) {
    const joga = v.js.includes(ctx.eu);
    const topo = `<div class="letraS"><b>${v.letra}</b>${v.fase === 'escreve' ? '<span data-conta="' + v.resta + '"></span>' : ''}</div>`;
    if (['escreve', 'junta'].includes(v.fase) && !v.fim) {
      if (!joga) return topo;
      return `${topo}<form class="papel stop" data-f="stop" data-guarda="1" data-novo="s${v.ronda}">${CATS.map((c, k) => `<label>${c}<input name="c${k}" data-k="c${k}" maxlength="24" autocomplete="off" autocapitalize="words" value="${esc(v.minhas[k])}" ${v.fase === 'junta' ? 'readonly' : ''}></label>`).join('')}<div class="linha"><button type="button" class="bt claro" data-a="limpa">Limpar tudo</button><button class="bt grande" ${v.fase === 'junta' ? 'disabled' : ''}>Stop!</button></div></form>
        <p class="dica">${v.js.filter((p) => p !== ctx.eu).map((p) => `${esc(ctx.nome(p, true))}: ${v.feitas[p]} de ${CATS.length}`).join('. ')}</p>`;
    }
    const vota = joga && v.fase === 'votar' && !v.fim && !v.pronto[ctx.eu];
    return `${v.fim ? '' : topo}<div class="tabelaS papel"><table><thead><tr><th></th>${v.js.map((p) => `<th scope="col">${esc(ctx.nome(p, true))}${v.ganho ? `<small>+${v.ganho[p]}</small>` : ''}</th>`).join('')}</tr></thead><tbody>${CATS.map((c, k) => `<tr><th scope="row">${c}</th>${v.js.map((p) => {
      const fora = v.fora?.[p]?.[k], t = v.r[p][k], ct = v.contra[`${p}|${k}`] || [], cl = `${v.vale[p][k] ? '' : 'nula'} ${ct.includes(ctx.eu) ? 'minha' : ''}`;
      return `<td>${t ? `<button class="${cl}" data-k="v${p}${k}" ${vota && p !== ctx.eu && (!fora || SALVA.has(k)) ? `data-m="${jm({ c: [p, k] })}"` : 'aria-disabled="true"'}>${esc(t)}${ct.length ? ` <small>${ct.length}${fora ? '✓' : '✗'}</small>` : ''}${fora && !v.vale[p][k] ? `<small class="foraD">fora do dicionário${SALVA.has(k) && vota && p !== ctx.eu ? '. Toque para aceitar' : ''}</small>` : ''}</button>` : '–'}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>
    ${vota ? `<p class="dica">Toque numa resposta para contestar.${v.semDic ? ' O dicionário não abriu: confiram vocês desta vez.' : ''}</p><div class="linha"><button class="bt" data-m="${jm({ pronto: 1 })}">Conferido</button></div>` : v.fase === 'votar' && joga && !v.fim ? '<p class="dica">Esperando os outros conferirem…</p>' : ''}`;
  },
  digita(ctx, el) { const i = +el.name.slice(1), T = (ctx.local.T ||= {}); clearTimeout(T[i]); T[i] = setTimeout(() => ctx.jogar({ i, txt: el.value }), 450); },
  acoes: {
    stop(ctx, d) { Object.values(ctx.local.T || {}).forEach(clearTimeout); ctx.jogar({ stop: 1, r: seq(CATS.length).map((k) => d[`c${k}`] || '') }); },
    limpa(ctx) { document.querySelectorAll('.stop input').forEach((x) => { x.value = ''; }); Object.values(ctx.local.T || {}).forEach(clearTimeout); ctx.jogar({ r: CATS.map(() => '') }); },
  },
};
