import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, proximo, seq, sorteia } from '../util.js?v=0867dbbc';

// Cada letra é uma característica usada nas perguntas.
export const PERGS = {
  m: 'É mamífero?', a: 'É ave?', r: 'É réptil?', v: 'Sabe voar?', g: 'Vive na água ou passa muito tempo nela?', 4: 'Tem quatro patas?', h: 'Tem chifres?',
  c: 'Caça outros animais para comer?', z: 'Come principalmente plantas?', o: 'Bota ovos?', G: 'É maior que uma pessoa adulta?', f: 'É comum em fazenda?',
  e: 'É comum como bicho de estimação?', l: 'Tem listras ou manchas?', p: 'Tem o corpo coberto de pelos?',
};
export const BICHOS = [
  ['🐶', 'Cachorro', 'm4ep'], ['🐱', 'Gato', 'm4ecp'], ['🐰', 'Coelho', 'm4efzp'], ['🐂', 'Boi', 'm4hGfzp'], ['🐷', 'Porco', 'm4f'], ['🐴', 'Cavalo', 'm4Gfzp'],
  ['🐔', 'Galinha', 'aof'], ['🦁', 'Leão', 'm4cGp'], ['🐯', 'Tigre', 'm4cGlp'], ['🐘', 'Elefante', 'm4Gz'], ['🦒', 'Girafa', 'm4Ghlzp'], ['🦓', 'Zebra', 'm4Glzp'],
  ['🦇', 'Morcego', 'mvp'], ['🐍', 'Cobra', 'rco'], ['🐊', 'Jacaré', 'r4cogG'], ['🐢', 'Tartaruga', 'r4og'], ['🐸', 'Sapo', '4cog'], ['🦈', 'Tubarão', 'cgG'],
  ['🐬', 'Golfinho', 'mcgG'], ['🦅', 'Águia', 'avco'], ['🐧', 'Pinguim', 'acog'], ['🦜', 'Papagaio', 'avoez'], ['🦋', 'Borboleta', 'voz'], ['🐝', 'Abelha', 'volz'],
];
const N = BICHOS.length;
const tem = (i, k) => BICHOS[i][2].includes(k);
const restam = (e, pid) => seq(N).filter((i) => !e.baixos[pid].includes(i));

export default {
  id: 'bichos', nome: 'Cara a cara: bichos', cor: '#FF8A1F', min: 2, max: 2,
  empate: true,
  resumo: 'Cada um tem um bicho secreto. Pergunte, abaixe as cartas e adivinhe.',
  regras: ['Cada pessoa recebe um bicho secreto.', 'Na sua vez, faça uma pergunta. O site responde pelo outro, sem errar.', 'Abaixe as cartas que não combinam com a resposta (ou deixe o site abaixar).', 'Abaixou uma carta que ainda pode ser? Ela fica marcada em vermelho e o site diz qual resposta não combina (dá para desligar).', 'Os dois bichos secretos são sempre diferentes. Quando tiver certeza, dê o palpite. Se errar, perde a vez.'],
  opcoes: [{ id: 'auto', nome: 'Abaixar as cartas', padrao: false, valores: [[false, 'Eu abaixo, e o site avisa erros'], ['livre', 'Eu abaixo, sem aviso'], [true, 'O site abaixa']] }, NIVEL],
  criar(js, op) {
    const s = embaralha(seq(N));
    return { js, auto: op.auto === true, avisa: op.auto === false, segredo: { [js[0]]: s[0], [js[1]]: s[1] }, baixos: { [js[0]]: [], [js[1]]: [] }, feitas: { [js[0]]: [], [js[1]]: [] }, sabe: { [js[0]]: seq(N), [js[1]]: seq(N) }, atual: js[0], ult: null };
  },
  vez: (e) => [e.atual],
  livre: (e, pid, m) => m.vira !== undefined || !!m.limpa, // abaixar carta pode a qualquer hora
  jogar(e, pid, m) {
    const outro = proximo(e.js, pid), alvo = e.segredo[outro];
    if (m.limpa) { e.baixos[pid] = []; return; }
    if (m.vira !== undefined) {
      if (!inteiro(m.vira, N)) erro('Carta inválida.');
      const b = e.baixos[pid], k = b.indexOf(m.vira);
      if (k >= 0) b.splice(k, 1); else b.push(m.vira);
      if (!e.avisa || m.vira === e.segredo[pid]) return;
      const i = m.vira, n = BICHOS[i][1], fs = e.feitas[pid], diz = (f) => `“${PERGS[f.q]} ${f.sim ? 'Sim' : 'Não'}”`;
      if (k < 0 && e.sabe[pid].includes(i)) return fs.length ? `Opa! ${n} combina com ${fs.length > 1 ? 'todas as respostas, até com ' : ''}${diz(fs.at(-1))}. Ainda pode ser.` : `Você ainda não perguntou nada: ${n} pode ser.`;
      const f = k >= 0 && fs.find((x) => tem(i, x.q) !== x.sim);
      return f ? `${n} não combina com ${diz(f)}. Pode deixar abaixada.` : undefined;
    }
    if (m.palpite !== undefined) {
      if (!inteiro(m.palpite, N)) erro('Escolha um bicho.');
      const certo = m.palpite === alvo;
      e.ult = { pid, palpite: m.palpite, sim: certo };
      if (certo) { e.fim = { venceu: [pid], texto: `Era ${BICHOS[alvo][1].toLowerCase()}!`, comNome: true }; return; }
      if (!e.baixos[pid].includes(m.palpite)) e.baixos[pid].push(m.palpite);
      e.sabe[pid] = e.sabe[pid].filter((i) => i !== m.palpite);
    } else {
      if (typeof m.q !== 'string' || !Object.hasOwn(PERGS, m.q)) erro('Pergunta inválida.');
      if (e.feitas[pid].some((f) => f.q === m.q)) erro('Você já fez essa pergunta.');
      const sim = tem(alvo, m.q);
      e.feitas[pid].push({ q: m.q, sim }); e.ult = { pid, q: m.q, sim };
      e.sabe[pid] = e.sabe[pid].filter((i) => tem(i, m.q) === sim);
      if (e.auto) e.baixos[pid] = seq(N).filter((i) => !e.sabe[pid].includes(i));
    }
    e.atual = outro;
  },
  visao(e, pid) {
    const joga = e.js.includes(pid);
    const ps = joga && e.avisa && !e.fim ? e.sabe[pid] : null, b = e.baixos[pid];
    return { erradas: ps ? b.filter((i) => ps.includes(i) && i !== e.segredo[pid]) : [], sobram: ps && e.feitas[pid].length ? seq(N).filter((i) => !ps.includes(i) && !b.includes(i)).length : 0, js: e.js, auto: e.auto, atual: e.atual, ult: e.ult, fim: e.fim, meu: joga ? e.segredo[pid] : null, baixos: joga ? e.baixos[pid] : [], feitas: joga ? e.feitas[pid] : [], restam: Object.fromEntries(e.js.map((p) => [p, restam(e, p).length])), segredos: e.fim ? e.segredo : null };
  },
  bot(e, pid, nivel) {
    const r = e.sabe[pid];
    if (r.length === 1 || (r.length === 2 && nivel !== 'dificil')) return { palpite: sorteia(r) };
    const livres = Object.keys(PERGS).filter((q) => !e.feitas[pid].some((f) => f.q === q));
    const uteis = livres.map((q) => [q, Math.abs(r.filter((i) => tem(i, q)).length - r.length / 2)]).filter(([, d]) => d < r.length / 2).sort((a, b) => a[1] - b[1]);
    if (!uteis.length) return { palpite: sorteia(r) };
    if (nivel === 'facil') return { q: sorteia(uteis)[0] };
    return { q: uteis[nivel === 'dificil' ? 0 : acaso(Math.min(3, uteis.length))][0] };
  },
  demora: () => 2200 + Math.random() * 1200,
  status(v, ctx) {
    const u = v.ult;
    const r = u ? (u.q ? `${esc(ctx.nome(u.pid))} perguntou: ${PERGS[u.q]} <b>${u.sim ? 'Sim' : 'Não'}.</b> ` : `${esc(ctx.nome(u.pid))} arriscou ${BICHOS[u.palpite][1].toLowerCase()} e ${u.sim ? 'acertou' : 'errou'}. `) : '';
    return v.fim ? r : r + (ctx.minhaVez ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual))}`);
  },
  desenhar(v, ctx) {
    const joga = v.js.includes(ctx.eu), modo = ctx.local.palpite && ctx.minhaVez;
    if (!joga) return `<p class="dica">${v.js.map((p) => `${esc(ctx.nome(p))}: ${v.restam[p]} cartas em pé`).join('. ')}.</p>${v.segredos ? `<div class="linha">${v.js.map((p) => `<span class="secreto">${BICHOS[v.segredos[p]][0]} ${BICHOS[v.segredos[p]][1]}</span>`).join('')}</div>` : ''}`;
    const outro = proximo(v.js, ctx.eu);
    return `<div class="faixa"><span class="secreto">Seu bicho: <b>${BICHOS[v.meu][0]} ${BICHOS[v.meu][1]}</b></span><span>${esc(ctx.nome(outro))}: ${v.segredos ? `era ${BICHOS[v.segredos[outro]][0]}` : `${v.restam[outro]} cartas em pé`}</span></div>
      <div class="cartas ${modo ? 'mira' : ''}">${BICHOS.map(([em, nome], i) => {
        const b = v.baixos.includes(i);
        const x = v.erradas.includes(i);
        return `<button class="carta ${b ? 'baixa' : ''} ${x ? 'errada' : ''}" ${x ? `aria-label="${nome}: abaixada por engano, ainda pode ser"` : ''} data-k="b${i}" ${v.fim ? 'aria-disabled="true"' : `data-m="${jm(modo ? { palpite: i } : { vira: i })}"`} aria-pressed="${b}"><span>${em}</span>${nome}${x ? '<i>ainda pode ser</i>' : ''}</button>`;
      }).join('')}</div>
      ${v.erradas.length || v.sobram ? `<p class="dica" role="status">${v.erradas.length ? `<b class="ops">${v.erradas.length === 1 ? '1 carta abaixada por engano' : `${v.erradas.length} cartas abaixadas por engano`}: toque para levantar.</b> ` : ''}${v.sobram ? `${v.sobram === 1 ? 'Ainda dá para abaixar 1 carta' : `Ainda dá para abaixar ${v.sobram} cartas`} com as respostas que você tem.` : ''}</p>` : ''}
      ${!v.auto && v.baixos.length && !v.fim ? `<div class="linha"><button class="discreto" data-m="${jm({ limpa: 1 })}">Limpar tudo (levantar as cartas)</button></div>` : ''}
      ${ctx.minhaVez ? `<div class="linha"><button class="bt ${modo ? 'claro' : ''}" data-a="palpite">${modo ? 'Voltar às perguntas' : 'Dar palpite'}</button></div>
        ${modo ? '<p class="dica">Toque no bicho que você acha que é.</p>' : `<div class="perguntas">${Object.entries(PERGS).map(([q, t]) => {
          const f = v.feitas.find((x) => x.q === q);
          return `<button data-k="q${q}" ${f ? 'disabled' : ''} data-m="${jm({ q })}">${t}${f ? ` <b>${f.sim ? 'Sim' : 'Não'}</b>` : ''}</button>`;
        }).join('')}</div>`}` : v.fim ? '' : `<p class="dica">${v.auto ? 'Aguarde a sua vez.' : 'Enquanto espera, toque nas cartas para abaixar ou levantar.'}</p>`}
      ${v.feitas.length && !ctx.minhaVez ? `<ul class="feitas">${v.feitas.map((f) => `<li>${PERGS[f.q]} <b>${f.sim ? 'Sim' : 'Não'}</b></li>`).join('')}</ul>` : ''}`;
  },
  acoes: { palpite(ctx) { ctx.local.palpite = !ctx.local.palpite; ctx.redesenhar(); } },
};
