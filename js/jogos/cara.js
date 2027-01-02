// O jogo de adivinhar quem é, usado pelos três baralhos: bichos, pessoas e personagens.
// cartas: [figura, nome, características]; pergs: { característica: pergunta }; fala: as palavras de cada baralho.
import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=b359f558';

export function cara({ ficha, cartas, pergs, fala }) {
  const N = cartas.length, tem = (i, k) => cartas[i][2].includes(k), nomeDe = (i) => (fala.minusculo ? cartas[i][1].toLowerCase() : cartas[i][1]);
  const restam = (e, pid) => seq(N).filter((i) => !e.baixos[pid].includes(i));
  return {
    min: 2, max: 2, empate: true, aparelho: true, sigilo: true,
    resumo: `Cada um tem ${fala.um} ${fala.secreto}. Pergunte, abaixe as cartas e adivinhe.`,
    regras: [`Cada pessoa escolhe ${fala.um} ${fala.secreto} (ou o site sorteia).`, 'Na sua vez, faça uma pergunta. O site responde pelo outro, sem errar.', 'Abaixe as cartas que não combinam com a resposta (ou deixe o site abaixar).', 'Abaixou uma carta que ainda pode ser? Ela fica marcada em vermelho e o site diz qual resposta não combina (dá para desligar).', 'Quando tiver certeza, dê o palpite. Se errar, perde a vez. No sorteio os dois segredos são diferentes; escolhendo, podem até ser iguais.', 'Dois no mesmo celular: entre uma vez e outra a tela se fecha e avisa para quem passar.'],
    opcoes: [{ id: 'secreto', nome: 'O segredo', padrao: 'escolhe', valores: [['escolhe', 'Cada um escolhe o seu'], ['sorteio', 'O site sorteia']] }, { id: 'auto', nome: 'Abaixar as cartas', padrao: false, valores: [[false, 'Eu abaixo, e o site avisa erros'], ['livre', 'Eu abaixo, sem aviso'], [true, 'O site abaixa']] }, NIVEL],
    ...ficha,
    criar(js, op) {
      const s = embaralha(seq(N)), escolhe = op.secreto === 'escolhe', cada = (f) => Object.fromEntries(js.map((p, i) => [p, f(i)]));
      return { js, escolhe, fase: escolhe ? 'escolher' : 'jogo', auto: op.auto === true, avisa: op.auto === false, segredo: cada((i) => (escolhe ? null : s[i])), baixos: cada(() => []), feitas: cada(() => []), sabe: cada(() => seq(N)), atual: js[0], ult: null };
    },
    vez: (e) => (e.fase === 'escolher' ? e.js.filter((p) => e.segredo[p] === null) : [e.atual]),
    livre: (e, pid, m) => e.fase !== 'escolher' && (m.vira !== undefined || !!m.limpa), // abaixar carta pode a qualquer hora
    jogar(e, pid, m) {
      const outro = proximo(e.js, pid), alvo = e.segredo[outro];
      if (e.fase === 'escolher') {
        if (!inteiro(m.escolhe, N)) erro(`Escolha ${fala.seu} ${fala.secreto}.`);
        e.segredo[pid] = m.escolhe; if (e.js.every((p) => e.segredo[p] !== null)) e.fase = 'jogo';
        return;
      }
      if (m.limpa) { e.baixos[pid] = []; return; }
      if (m.vira !== undefined) {
        if (!inteiro(m.vira, N)) erro('Carta inválida.');
        const b = e.baixos[pid], k = b.indexOf(m.vira);
        if (k >= 0) b.splice(k, 1); else b.push(m.vira);
        if (!e.avisa || (!e.escolhe && m.vira === e.segredo[pid])) return;
        const i = m.vira, n = cartas[i][1], fs = e.feitas[pid], diz = (f) => `“${pergs[f.q]} ${f.sim ? 'Sim' : 'Não'}”`;
        if (k < 0 && e.sabe[pid].includes(i)) return fs.length ? `Opa! ${n} combina com ${fs.length > 1 ? 'todas as respostas, até com ' : ''}${diz(fs.at(-1))}. Ainda pode ser.` : `Você ainda não perguntou nada: ${n} pode ser.`;
        const f = k >= 0 && fs.find((x) => tem(i, x.q) !== x.sim);
        return f ? `${n} não combina com ${diz(f)}. Pode deixar abaixada.` : undefined;
      }
      if (m.palpite !== undefined) {
        if (!inteiro(m.palpite, N)) erro(`Escolha ${fala.um}.`);
        const certo = m.palpite === alvo;
        e.ult = { pid, palpite: m.palpite, sim: certo };
        if (certo) { e.fim = { venceu: [pid], texto: `Era ${nomeDe(alvo)}!`, comNome: true }; return; }
        if (!e.baixos[pid].includes(m.palpite)) e.baixos[pid].push(m.palpite);
        e.sabe[pid] = e.sabe[pid].filter((i) => i !== m.palpite);
      } else {
        if (typeof m.q !== 'string' || !Object.hasOwn(pergs, m.q)) erro('Pergunta inválida.');
        if (e.feitas[pid].some((f) => f.q === m.q)) erro('Você já fez essa pergunta.');
        const sim = tem(alvo, m.q);
        e.feitas[pid].push({ q: m.q, sim }); e.ult = { pid, q: m.q, sim };
        e.sabe[pid] = e.sabe[pid].filter((i) => tem(i, m.q) === sim);
        if (e.auto) e.baixos[pid] = seq(N).filter((i) => !e.sabe[pid].includes(i));
      }
      e.atual = outro;
    },
    visao(e, pid) {
      const joga = e.js.includes(pid), ps = joga && e.avisa && !e.fim && e.fase !== 'escolher' ? e.sabe[pid] : null, b = e.baixos[pid];
      return { erradas: ps ? b.filter((i) => ps.includes(i) && (e.escolhe || i !== e.segredo[pid])) : [], sobram: ps && e.feitas[pid].length ? seq(N).filter((i) => !ps.includes(i) && !b.includes(i)).length : 0, js: e.js, fase: e.fase, prontos: e.js.filter((p) => e.segredo[p] !== null), auto: e.auto, atual: e.atual, ult: e.ult, fim: e.fim, meu: joga ? e.segredo[pid] : null, baixos: joga ? e.baixos[pid] : [], feitas: joga ? e.feitas[pid] : [], restam: Object.fromEntries(e.js.map((p) => [p, restam(e, p).length])), segredos: e.fim ? e.segredo : null };
    },
    bot(e, pid, nivel) {
      if (e.fase === 'escolher') return { escolhe: acaso(N) };
      const r = e.sabe[pid];
      if (r.length === 1 || (r.length === 2 && nivel !== 'dificil')) return { palpite: sorteia(r) };
      const livres = Object.keys(pergs).filter((q) => !e.feitas[pid].some((f) => f.q === q));
      const uteis = livres.map((q) => [q, Math.abs(r.filter((i) => tem(i, q)).length - r.length / 2)]).filter(([, d]) => d < r.length / 2).sort((a, b) => a[1] - b[1]);
      if (!uteis.length) return { palpite: sorteia(r) };
      if (nivel === 'facil') return { q: sorteia(uteis)[0] };
      return { q: uteis[nivel === 'dificil' ? 0 : acaso(Math.min(3, uteis.length))][0] };
    },
    demora: () => 2200 + Math.random() * 1200,
    status(v, ctx) {
      if (v.fase === 'escolher') return v.prontos.includes(ctx.eu) ? 'Segredo guardado. Falta o outro lado escolher' : ctx.minhaVez ? `${ctx.varios ? `${esc(ctx.nome(ctx.eu))}, escolha` : 'Escolha'} ${fala.seu} ${fala.secreto}` : 'Os segredos estão sendo escolhidos';
      const u = v.ult;
      const r = u ? (u.q ? `${esc(ctx.nome(u.pid))} perguntou: ${pergs[u.q]} <b>${u.sim ? 'Sim' : 'Não'}.</b> ` : `${esc(ctx.nome(u.pid))} arriscou ${nomeDe(u.palpite)} e ${u.sim ? 'acertou' : 'errou'}. `) : '';
      return v.fim ? r : r + (ctx.minhaVez && !ctx.varios ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual))}`);
    },
    desenhar(v, ctx) {
      const joga = v.js.includes(ctx.eu), modo = ctx.local.palpite && ctx.minhaVez, mostra = (i) => `${cartas[i][0]} ${cartas[i][1]}`, grande = fala.desenho ? 'rostos' : '';
      if (!joga) return v.fase === 'escolher' ? '<p class="dica">Cada um está guardando o seu segredo.</p>' : `<p class="dica">${v.js.map((p) => `${esc(ctx.nome(p))}: ${v.restam[p]} cartas em pé`).join('. ')}.</p>${v.segredos ? `<div class="linha">${v.js.map((p) => `<span class="secreto">${mostra(v.segredos[p])}</span>`).join('')}</div>` : ''}`;
      if (v.fase === 'escolher') {
        if (v.meu !== null) return `<div class="faixa"><span class="secreto">${fala.Seu}: <b>${mostra(v.meu)}</b></span></div><p class="dica">Guarde bem esse segredo.</p>`;
        return `<div class="cartas mira ${grande}">${cartas.map(([em, nome], i) => `<button class="carta" data-k="b${i}" data-m="${jm({ escolhe: i })}"><span>${em}</span>${nome}</button>`).join('')}</div><div class="linha"><button class="discreto" data-a="sorteia" data-k="sorteia">Escolher por mim</button></div>`;
      }
      const outro = proximo(v.js, ctx.eu);
      return `<div class="faixa"><span class="secreto">${fala.Seu}: <b>${mostra(v.meu)}</b></span><span>${esc(ctx.nome(outro))}: ${v.segredos ? `era ${mostra(v.segredos[outro])}` : `${v.restam[outro]} cartas em pé`}</span></div>
      <div class="cartas ${grande} ${modo ? 'mira' : ''}">${cartas.map(([em, nome], i) => {
        const b = v.baixos.includes(i);
        const x = v.erradas.includes(i);
        return `<button class="carta ${b ? 'baixa' : ''} ${x ? 'errada' : ''}" ${x ? `aria-label="${nome}: abaixada por engano, ainda pode ser"` : ''} data-k="b${i}" ${v.fim ? 'aria-disabled="true"' : `data-m="${jm(modo ? { palpite: i } : { vira: i })}"`} aria-pressed="${b}"><span>${em}</span>${nome}${x ? '<i>ainda pode ser</i>' : ''}</button>`;
      }).join('')}</div>
      ${v.erradas.length || v.sobram ? `<p class="dica" role="status">${v.erradas.length ? `<b class="ops">${v.erradas.length === 1 ? '1 carta abaixada por engano' : `${v.erradas.length} cartas abaixadas por engano`}: toque para levantar.</b> ` : ''}${v.sobram ? `${v.sobram === 1 ? 'Ainda dá para abaixar 1 carta' : `Ainda dá para abaixar ${v.sobram} cartas`} com as respostas que você tem.` : ''}</p>` : ''}
      ${!v.auto && v.baixos.length && !v.fim ? `<div class="linha"><button class="discreto" data-m="${jm({ limpa: 1 })}">Limpar tudo (levantar as cartas)</button></div>` : ''}
      ${ctx.minhaVez ? `<div class="linha"><button class="bt ${modo ? 'claro' : ''}" data-a="palpite">${modo ? 'Voltar às perguntas' : 'Dar palpite'}</button></div>
        ${modo ? `<p class="dica">Toque em quem você acha que é.</p>` : `<div class="perguntas">${Object.entries(pergs).map(([q, t]) => {
          const f = v.feitas.find((x) => x.q === q);
          return `<button data-k="q${q}" ${f ? 'disabled' : ''} data-m="${jm({ q })}">${t}${f ? ` <b>${f.sim ? 'Sim' : 'Não'}</b>` : ''}</button>`;
        }).join('')}</div>`}` : v.fim ? '' : `<p class="dica">${v.auto ? 'Aguarde a sua vez.' : ctx.varios ? 'Abaixe as cartas que não combinam e depois passe o celular.' : 'Enquanto espera, toque nas cartas para abaixar ou levantar.'}</p>`}
      ${v.feitas.length && !ctx.minhaVez ? `<ul class="feitas">${v.feitas.map((f) => `<li>${pergs[f.q]} <b>${f.sim ? 'Sim' : 'Não'}</b></li>`).join('')}</ul>` : ''}`;
    },
    acoes: { palpite(ctx) { ctx.local.palpite = !ctx.local.palpite; ctx.redesenhar(); }, sorteia(ctx) { ctx.jogar({ escolhe: acaso(N) }); } },
  };
}
// características lidas da própria figura: { letra: [pergunta, teste] }
export const leFiguras = (gente, pergs, desenha) => ({
  cartas: gente.map((x) => [desenha(x), x.nome, Object.entries(pergs).filter(([, [, f]]) => f(x)).map(([k]) => k).join('')]),
  pergs: Object.fromEntries(Object.entries(pergs).map(([k, [txt]]) => [k, txt])),
});
