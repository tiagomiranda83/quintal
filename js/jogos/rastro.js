import { NIVEL, acaso, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=a1fe8491';
import { CIDADES } from '../dados/cidades.js?v=a1fe8491';
import { FRONTEIRAS, TERRA, ponto } from '../dados/mapa.js?v=a1fe8491';
import { cidade as cenaCidade, retrato } from '../cenario.js?v=a1fe8491';
import { IMAGINARIAS, LUGAR, TODAS } from '../miragem/imaginario.js?v=a1fe8491';
import { AGENCIA, AT, ESCALA, FRASE, GANGUE, INICIO, LUGARES, PECA, TRACOS, andar, chega, conversa, dados, destinos, doRival, dorme, fechado, gerar, gira, horaDe, letras, novoTime, pego, quando, voo } from '../miragem/caso.js?v=a1fe8491';
import { CAPITULOS, HISTORIA, OBJ, REGRAS, TEMPORADAS, avulso } from '../miragem/campanha.js?v=a1fe8491';
import { ELENCO, ilha, peca } from '../miragem/arte.js?v=a1fe8491';

// Rastro da Miragem: campanha de detetive em temporadas, caso do dia e casos sem fim.
// As regras dos casos ficam em miragem/caso.js; a história, em miragem/campanha.js.
export { GANGUE, TRACOS };
const FICHAS = { prender: TRACOS, autenticar: PECA, traidor: ESCALA };
const quem = (c) => (c.obj === 'prender' ? GANGUE : c.cat);
const FIM = { ok: { prender: 'Caso resolvido!', autenticar: 'Peça recuperada!', reunir: 'Coleção completa!', traidor: 'Traidor descoberto!' }, errado: 'Escolha errada: o caso escapou!', prazo: 'O prazo acabou!', rival: 'Hugo chegou primeiro!' };
const lerCarreira = () => { try { return JSON.parse(localStorage.getItem('quintal-carreira')) || {}; } catch { return {}; } };
export const proximoCap = (car) => Math.min(HISTORIA, Math.max(0, ...Object.keys(car?.est || {}).map((x) => +x + 1)));
const hoje = (agora) => { const d = new Date(agora || Date.now()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

function comeca(e, cfg, semente) {
  if (cfg.evita !== undefined) cfg = { ...cfg, culpado: 1 + acaso(AGENCIA.length - 1) };
  const R = dados(semente), c = gerar({ ...cfg, sempreMente: cfg.sempre }, R);
  c.tribunal = !!(c.reg.fora && c.obj === 'prender'); c.tesouro = cfg.tesouro || c.tesouro;
  e.caso = c; e.fase = 'caso'; const ks = e.modo === 'juntos' ? ['todos'] : e.js; e.times = Object.fromEntries(ks.map((k) => [k, novoTime(c)]));
}
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);
function encerra(e, pid, T, como) {
  T.fim = como;
  if (como === 'ok') { const c = e.caso, p = (T.t - INICIO) / (c.prazo - INICIO), q = (T.t - INICIO) / c.ideal; T.estrelas = c.obj === 'reunir' ? (q <= 1.2 ? 3 : q <= 1.5 ? 2 : 1) : 1 + (T.erros ? 0 : 1) + (p <= 0.62 ? 1 : 0); }
  if (e.modo === 'juntos') { e.fim = { venceu: como === 'ok' ? [...e.js] : [], texto: como === 'ok' ? FIM.ok[e.caso.obj] : FIM[como] }; return; }
  if (como === 'ok') e.fim = { venceu: [pid] };
  else if (e.js.every((p) => e.times[p].fim)) e.fim = { venceu: [], texto: 'Ninguém resolveu o caso desta vez.' };
}
const aprende = (T, x) => { if (!T.leis.includes(x)) T.leis.push(x); };
// Pedir o mandado (ou acusar) depende de onde e de quando
function mandado(e, T, m, pid) {
  const c = e.caso, q = quem(c)[m], id = T.cid, h = horaDe(T.t);
  const recusa = (horas, txt, lei) => { T.t = dorme(T.t + horas); if (lei) { aprende(T, id); T.notas.push({ lei: id }); } return txt; };
  if (c.pane && T.t >= c.pane[0] && T.t < c.pane[1]) return recusa(1, `Sistema fora do ar. Previsão de volta: ${quando(c.pane[1])}.`);
  if (c.tribunal) {
    if (!LUGAR[id].imag) erro('Aqui não dá: neste caso, o mandado só vale se for pedido num país fora do mapa.');
    if (id === 'ninhoalto') { T.erros++; T.mandado = null; return recusa(6, 'O juiz avisou a quadrilha! O mandado não vale, e lá se foram 6 horas.', true); }
    if (id === 'portobruma' && h >= 14) return recusa(1, 'O tribunal de Porto Bruma já desligou o sistema hoje.', true);
    if (id === 'santelmo' && new Set(T.notas.filter((n) => n.a).map((n) => n.a)).size < 3) return recusa(2, 'A juíza de Santelmo quer pelo menos três provas.', true);
    if (id === 'altavigia') { aprende(T, id); }
  }
  T.mandado = m; T.log.push({ pid, m }); return c.obj === 'prender' ? `Mandado emitido para ${q.nome}.` : `Acusação registrada: ${AGENCIA[m].nome}.`;
}
function investiga(e, T, i, pid) {
  const c = e.caso, id = T.cid, vistos = (T.visto[id] ||= []); if (vistos.includes(i)) erro('Você já conversou aqui.'); if (fechado(c, T, i)) erro('Hugo passou antes: esta testemunha já foi embora.');
  destinos(c, T); vistos.push(i); T.t = dorme(T.t + conversa(id)); if (id === 'selene') aprende(T, id);
  const w = c.gente[id]?.[i], nota = { cid: id, k: c.lug[id][i], pid }; T.notas.push(nota);
  if (c.obj === 'reunir') {
    if (w.peca) { if (pego(c, T, id)) nota.levou = true; else if (T.itens.includes(id)) nota.nada = true; else { T.itens.push(id); nota.peca = true; } } else if (w.em !== undefined && !T.itens.includes(id)) nota.em = w.em; else nota.nada = true;
    return;
  }
  if (!w) { if (c.sosia[id]) { nota.sosia = true; nota.dest = FRASE[LUGARES[nota.k][3]](LUGAR[c.sosia[id]]); } else nota.nada = true; return; }
  if (w.fim !== undefined) {
    if (!w.fim) { nota.perto = true; return; }
    nota.achou = true; if (c.obj === 'autenticar') { T.leilao = true; return; }
    return encerra(e, pid, T, T.mandado === c.culpado ? 'ok' : 'errado');
  }
  if (w.fato) nota.fato = w.fato; if (w.dois) nota.dois = true; else if (w.cif) nota.cif = w.cif; else nota.dest = FRASE[w.d](LUGAR[w.para]);
  if (w.p) { nota.a = w.p.a; nota.v = w.p.v; if (w.p.nega) nota.nega = true; if (w.p.peruca) nota.peruca = w.p.peruca; }
}
const confere = (e, pid, T) => { // relógio, parceiro, rival e metas
  const c = e.caso; if (T.fim) return; andar(c, T); if (T.leilao) return;
  if (c.obj === 'reunir') { if (T.itens.length >= c.meta) return encerra(e, pid, T, 'ok'); if (c.hugo && doRival(c, T) >= c.meta) return encerra(e, pid, T, 'rival'); }
  if (c.rivalFim && T.t >= c.rivalFim) return encerra(e, pid, T, 'rival');
  if (T.t > c.prazo) encerra(e, pid, T, 'prazo');
};

export default {
  id: 'rastro', nome: 'Rastro da Miragem', cor: '#6B4FB0', min: 1, max: 8, semGente: true,
  resumo: `Uma história em cinco temporadas e ${HISTORIA} capítulos. Siga pistas, desconfie de testemunhas e descubra quem é a Madame Miragem.`,
  regras: ['Escolha o capítulo no Quartel-General. Cada temporada tem um objetivo: prender, reunir, autenticar ou desmascarar.', 'Em cada cidade, converse com as testemunhas. As pistas são de geografia: moeda, língua, bandeira, comida, monumentos. Na dúvida, abra o Almanaque.', 'Voe para a cidade que combina com as pistas. Se ninguém viu nada, você errou o caminho: volte.', 'Peça o mandado, ou acuse, antes de achar a pessoa na última cidade.', 'Conversar leva 2 horas, voar depende da distância, e à noite você dorme. Fique de olho no prazo.', 'Novidades aparecem ao longo da história: mentiras, códigos, rivais, parceiros, países fora do mapa. O começo do capítulo explica cada uma.'],
  opcoes: [
    { id: 'tipo', nome: 'O que jogar', padrao: 'campanha', valores: [['campanha', 'História'], ['dia', 'Caso do dia'], ['livre', 'Casos sem fim']], ajuda: 'O caso do dia é igual para todo mundo. Os casos sem fim misturam tudo.' },
    { id: 'nivel2', nome: 'Dificuldade', padrao: 'recruta', valores: [['recruta', 'Recruta'], ['agente', 'Agente'], ['lenda', 'Lenda']], so: (op) => op.tipo === 'livre' },
    { id: 'modo', nome: 'Com mais gente', padrao: 'juntos', valores: [['juntos', 'Mesma equipe'], ['corrida', 'Quem resolve primeiro']] },
    { id: 'memo', nome: 'Leis dos países imaginários', padrao: 'eu', valores: [['eu', 'Eu que lembre'], ['agencia', 'A Agência anota']], so: (op) => op.tipo !== 'dia' },
    { id: 'ordem', nome: 'Capítulos', padrao: 'ordem', valores: [['ordem', 'Abrir pela ordem'], ['todos', 'Todos abertos']], so: (op) => op.tipo === 'campanha' }, NIVEL,
  ],
  criar(js, op, agora) {
    const e = { v2: true, js, modo: op.modo, tipo: op.tipo || 'campanha', memo: op.memo, n: 100 + acaso(900), times: {}, fase: 'qg' };
    if (e.tipo === 'dia') { const d = hoje(agora), R = dados('dia' + d); e.dia = d; e.cfg = avulso(R.um(['recruta', 'agente', 'agente', 'lenda']), R); comeca(e, e.cfg, 'caso' + d); }
    else if (e.tipo === 'livre') { const s = `${agora}${Math.random()}`; e.cfg = avulso(op.nivel2, dados(s)); comeca(e, e.cfg, s + 'x'); }
    else { e.aberto = op.ordem === 'todos' ? HISTORIA - 1 : Math.min(HISTORIA - 1, proximoCap(lerCarreira())); e.prox = Math.min(HISTORIA - 1, proximoCap(lerCarreira())); }
    return e;
  },
  vez: (e) => (e.fase === 'qg' || e.modo === 'juntos' ? e.js : e.js.filter((p) => !e.times[p].fim)),
  jogar(e, pid, m) {
    if (e.fase === 'qg') { if (!inteiro(m.cap, e.aberto + 1)) erro('Esse capítulo ainda está fechado.'); e.cap = m.cap; comeca(e, CAPITULOS[m.cap], `${e.n}${Math.random()}`); return; }
    if (m.cap !== undefined) return;
    const c = e.caso, T = e.times[chave(e, pid)]; let aviso;
    if (m.mand !== undefined) {
      if (c.obj === 'reunir' || !inteiro(m.mand, quem(c).length)) erro('Escolha alguém da lista.');
      if (c.obj === 'autenticar') { if (!T.leilao) erro('Primeiro encontre o leilão, na última cidade.'); T.mandado = m.mand; encerra(e, pid, T, m.mand === c.culpado ? 'ok' : 'errado'); return; }
      aviso = mandado(e, T, m.mand, pid);
    } else if (m.inv !== undefined) { if (!inteiro(m.inv, 3)) erro('Escolha um lugar.'); if (T.leilao) erro('O leilão começou: escolha a peça.'); investiga(e, T, m.inv, pid); }
    else if (m.manda !== undefined) {
      const d = destinos(c, T), P = T.par; if (!P || !inteiro(m.manda, d.length)) erro('Escolha um destino.'); if (P.em) erro('Téo ainda está viajando.');
      const x = d[m.manda]; if (x === P.cid) erro('Téo já está lá.'); Object.assign(P, { em: T.t + voo(P.cid, x) + (c.obj === 'reunir' ? 4 : 1), cid: x, res: null }); T.log.push({ pid, par: x }); aviso = `Téo embarcou para ${LUGAR[x].nome}.`;
    } else if (m.espera !== undefined) { T.t = dorme(T.t + 3); }
    else {
      const d = destinos(c, T); if (!inteiro(m.voa, d.length)) erro('Escolha um destino.'); if (T.leilao) erro('O leilão começou: escolha a peça.');
      const de = T.cid, i = c.rota.indexOf(de), x = d[m.voa], direto = dorme(T.t + voo(de, x)); T.t = chega(T.t, de, x); T.cid = x; T.idas.push(x); T.entrou = T.t; if (T.par && T.par.cid === x && !T.par.em) T.par.res = null;
      if (T.t > direto) { aprende(T, x); T.notas.push({ lei: x }); aviso = 'A fronteira de Mirapasso estava fechada. Você esperou até as 7h.'; }
      destinos(c, T); T.log.push({ pid, voo: x }); const k = c.rota.indexOf(x);
      if (c.obj !== 'reunir') { if (k < 0) T.erros++; T.sinal = k > 0 && (k === i + 1 || (i < 0 && k === T.achou + 1)); T.achou = Math.max(T.achou, k); }
    }
    confere(e, pid, T); return aviso;
  },
  visao(e, pid) {
    if (!e.v2) throw new Error('caso de uma versão antiga');
    const geral = { fase: e.fase, js: e.js, modo: e.modo, n: e.n, tipo: e.tipo, memo: e.memo, dia: e.dia };
    if (e.fase === 'qg') return { ...geral, aberto: e.aberto, prox: e.prox };
    const c = e.caso, T = e.times[chave(e, pid)] || e.times[Object.keys(e.times)[0]], abre = !!e.fim || !!T.fim, L = c.ligou?.[T.cid];
    return {
      ...geral, cap: e.cap, obj: c.obj, reg: Object.keys(c.reg), tribunal: c.tribunal, tesouro: c.tesouro, inicio: c.inicio || c.rota[0], cid: T.cid, t: T.t, prazo: c.prazo, notas: T.notas, mandado: T.mandado, idas: T.idas, sinal: T.sinal, meu: T.fim, ult: T.log.at(-1) || null, leilao: !!T.leilao, erros: T.erros, leis: T.leis,
      lug: c.lug[T.cid], visto: T.visto[T.cid] || [], fechado: seq(3).filter((i) => !(T.visto[T.cid] || []).includes(i) && fechado(c, T, i)), voos: destinos(c, T).map((x) => [x, voo(T.cid, x)]), total: c.rota.length, cat: c.cat || null,
      par: T.par ? { cid: T.par.cid, em: T.par.em, horas: destinos(c, T).map((x) => voo(T.par.cid, x)) } : null, ligou: L ? { para: L.para, senha: L.senha } : null, pane: c.pane && T.t >= c.pane[0] && T.t < c.pane[1] ? c.pane[1] : null,
      hugo: c.rival ? { cidade: c.rival.filter((x) => x <= T.t).length } : c.hugo ? { tem: doRival(c, T), vai: c.hugo.find(([, t]) => t > T.t) || null, levou: c.hugo.filter(([x]) => pego(c, T, x)).map(([x]) => x) } : null,
      cartas: c.cartas || null, itens: T.itens, meta: c.meta,
      outros: e.modo === 'corrida' ? Object.fromEntries(e.js.map((p) => [p, e.times[p].fim === 'ok' ? 'resolveu!' : e.times[p].fim ? 'fora' : c.obj === 'reunir' ? `${e.times[p].itens.length} de ${c.meta}` : `cidade ${e.times[p].achou + 1} de ${c.rota.length}`])) : null,
      culpado: abre ? c.culpado ?? null : null, rota: abre ? c.rota : null, estrelas: abre ? T.estrelas || 0 : null, ideal: abre ? c.ideal : null,
      mentiras: abre && c.gente ? T.notas.filter((n) => n.fato && c.gente[n.cid]?.find((w) => w.mente && w.fato === n.fato)).map((n) => ({ cid: n.cid, k: n.k, fato: n.fato })) : null, falsas: abre && c.ligou ? T.idas.filter((x, i, l) => l.indexOf(x) === i && c.ligou[x]?.falsa) : null, fim: e.fim,
    };
  },
  bot(e, pid, nivel) {
    if (e.fase === 'qg') return { cap: Math.min(e.prox, e.aberto) };
    const c = e.caso, T = e.times[chave(e, pid)], i = c.rota.indexOf(T.cid), vistos = T.visto[T.cid] || [], livre = seq(3).filter((x) => !vistos.includes(x) && !fechado(c, T, x)), sabe = { facil: 0.55, medio: 0.78, dificil: 0.95 }[nivel], d = destinos(c, T), chuta = (n) => (Math.random() < sabe ? c.culpado : acaso(n));
    if (T.leilao) return { mand: chuta(8) };
    if (c.obj === 'reunir') {
      const falta = c.rota.filter((x) => !T.itens.includes(x) && !pego(c, T, x));
      if (falta.includes(T.cid) && livre.length) { const certo = seq(3).find((k) => c.gente[T.cid][k].peca); return { inv: livre.includes(certo) && Math.random() < sabe ? certo : sorteia(livre) }; }
      const x = falta.filter((y) => y !== T.cid)[0]; return { voa: x && Math.random() < sabe ? d.indexOf(x) : acaso(d.length) };
    }
    if (i < 0) { const v = d.findIndex((x) => c.rota.includes(x)); return { voa: v >= 0 ? v : 0 }; }
    const ultimo = i === c.rota.length - 1, bom = !c.pane || T.t < c.pane[0] || T.t >= c.pane[1], lei = !c.tribunal || (LUGAR[T.cid].imag && T.cid !== 'ninhoalto' && !(T.cid === 'portobruma' && horaDe(T.t) >= 14) && !(T.cid === 'santelmo' && i < 3));
    if (c.obj !== 'autenticar' && T.mandado === null && i >= c.rota.length - 2 && lei) return bom ? { mand: chuta(quem(c).length) } : { espera: 1 };
    if (ultimo) return { inv: livre.length ? sorteia(livre) : 0 };
    if (vistos.length < (nivel === 'dificil' ? 2 : 1 + acaso(2)) && livre.length) return { inv: sorteia(livre) };
    return { voa: Math.random() < sabe ? d.indexOf(c.rota[i + 1]) : acaso(d.length) };
  },
  demora: (e, pid, op) => (e.fase === 'qg' ? 60000 : ({ facil: 14000, medio: 10000, dificil: 7000 }[op.nivel] || 9000) * (0.7 + Math.random() * 0.6)),
  pontos: () => null,
  status: (v) => (v.fim ? '' : v.meu ? 'Seu caso terminou. Acompanhe os outros!' : null),
  denovo: (v) => (v.tipo !== 'campanha' ? null : v.fim?.venceu.length ? (v.cap + 1 < HISTORIA ? 'Continuar a história' : 'Voltar ao Quartel-General') : 'Tentar outra vez'),
  // guarda a carreira neste aparelho
  terminou(v, ctx, guarda) {
    if (!v.js.includes(ctx.eu) || v.fase !== 'caso') return;
    const c = { casos: 0, selos: [], presos: [], est: {}, leis: [], ...(guarda.ler('quintal-carreira') || {}) };
    c.selos = [...new Set([...c.selos, ...v.idas])]; c.leis = [...new Set([...c.leis, ...v.leis])];
    if (v.meu === 'ok') { c.casos++; if (v.obj === 'prender') c.presos = [...new Set([...c.presos, v.culpado])]; if (v.cap !== undefined && v.cap !== null) c.est = { ...c.est, [v.cap]: Math.max(c.est[v.cap] || 0, v.estrelas) }; }
    guarda.por('quintal-carreira', c);
  },
  desenhar(v, ctx) {
    if (v.fase === 'qg') return quartel(v, ctx);
    const L = ctx.local, cid = LUGAR[v.cid], joga = v.js.includes(ctx.eu) && !v.meu && !v.fim, h = horaDe(v.t);
    if (v.meu || v.fim) return jornal(v, ctx);
    if (!L.viu) return briefing(v, ctx);
    if (ctx.novo && L.cid && L.cid !== v.cid) { L.voo = { de: L.cid, para: v.cid, k: v.idas.length }; ctx.depois(2600, () => { L.voo = null; }); ctx.toca([330, 392, 494, 587]); L.aba = 'cidade'; L.fala = null; }
    if (ctx.novo && L.nn !== undefined && v.notas.length > L.nn) { L.fala = v.notas.length - 1; if (!v.notas.at(-1).par || L.aba === undefined) L.aba = 'cidade'; ctx.toca([740, 880]); }
    if (ctx.novo && v.leilao && !L.leiloou) { L.leiloou = true; L.aba = 'suspeitos'; }
    L.cid = v.cid; L.nn = v.notas.length;
    if (L.voo) return `<div class="rastro">${mapa({ de: L.voo.de, para: [[L.voo.para, 0]], voa: true, k: L.voo.k, fora: v.reg.includes('fora') })}<p class="legendaV">Voando para <b>${cid.nome}</b>…</p></div>`;
    const aba = L.aba || 'cidade', gasto = Math.max(0, Math.min(1, (v.t - INICIO) / (v.prazo - INICIO))), falta = v.prazo - v.t;
    const abas = [['cidade', '🔎', 'Cidade'], ['mapa', '✈️', 'Viajar'], ['caderno', '📓', `Pistas${v.notas.length ? ` (${v.notas.length})` : ''}`], ['suspeitos', ...{ prender: ['🕵️', 'Suspeitos'], autenticar: ['🏅', 'Peças'], reunir: ['🧩', 'Coleção'], traidor: ['🏢', 'Agência'] }[v.obj]], ['almanaque', '🌍', 'Almanaque']];
    const corpo = { cidade: () => paginaCidade(v, ctx, joga, cid), mapa: () => paginaMapa(v, ctx, joga), caderno: () => paginaCaderno(v, ctx), suspeitos: () => paginaSuspeitos(v, ctx, joga), almanaque: () => paginaAlmanaque(v, ctx) }[aba]();
    const extras = [v.pane && `<p class="alerta">📡 Sistema de mandados fora do ar até ${quando(v.pane)}.</p>`, v.hugo && `<p>🏁 <b>Hugo</b> ${v.hugo.cidade ? `está na cidade ${v.hugo.cidade} de ${v.total}` : `tem ${v.hugo.tem} de ${v.meta}${v.hugo.vai ? ` e vai para <b>${LUGAR[v.hugo.vai[0]].nome}</b> (${quando(v.hugo.vai[1])})` : ''}`}</p>`, v.par && `<p>🧭 <b>Téo</b> ${v.par.em ? `chega a ${LUGAR[v.par.cid].nome} e dá notícias ${quando(v.par.em)}` : `está livre em ${LUGAR[v.par.cid].nome}`}</p>`, v.obj === 'reunir' && `<p>🧩 Você tem <b>${v.itens.length} de ${v.meta}</b></p>`].filter(Boolean);
    return `<div class="rastro">
      <div class="painelR"><div class="quadroC">${cenaCidade(cid, h)}<div class="placaC"><img src="img/bandeiras/${cid.iso}.svg" alt="Bandeira: ${cid.pais}"><div><b>${cid.nome}</b><small>${cid.pais}</small></div></div>${v.sinal && !v.visto.length ? '<p class="vulto">Um vulto de capa vira a esquina. Você está na pista certa!</p>' : ''}
        <div class="relogioR"><b>${quando(v.t)}</b><span class="barraT ${falta < 14 ? 'pouco' : ''}"><i style="--p:${gasto}"></i></span><small>Prazo: ${quando(v.prazo)}</small></div></div>
      ${extras.length ? `<div class="extrasR">${extras.join('')}</div>` : ''}
      <nav class="abasR" role="tablist">${abas.map(([k, ic, n]) => `<button role="tab" aria-selected="${aba === k}" data-k="ab${k}" data-a="aba" data-x="${k}"><span aria-hidden="true">${ic}</span>${n}</button>`).join('')}</nav>
      <div class="corpoR">${corpo}</div></div>
      ${v.outros ? `<p class="dica">${v.js.map((p) => `${esc(ctx.nome(p, true))}: ${v.outros[p]}`).join('. ')}</p>` : v.ult && v.js.length > 1 ? `<p class="dica">${esc(ctx.nome(v.ult.pid))} ${v.ult.voo ? `escolheu voar para ${LUGAR[v.ult.voo].nome}` : v.ult.par ? `mandou Téo para ${LUGAR[v.ult.par].nome}` : `escolheu ${(v.obj === 'prender' ? GANGUE : AGENCIA)[v.ult.m].nome}`}.</p>` : ''}</div>`;
  },
  acoes: {
    comeca(ctx) { ctx.local.viu = true; ctx.redesenhar(); },
    aba(ctx, x) { ctx.local.aba = x; ctx.local.fala = null; ctx.redesenhar(); },
    temp(ctx, x) { ctx.local.temp = +x; ctx.redesenhar(); },
    filtro(ctx, x) { const f = (ctx.local.f ||= {}); f[x] = { undefined: 's', s: 'n', n: undefined }[f[x]]; ctx.redesenhar(); },
    limpa(ctx) { ctx.local.f = {}; ctx.redesenhar(); },
    usa(ctx, x, v) { const f = {}, r = ctx.local.risca || {}; v.notas.forEach((n, i) => { if (n.a && !r[i]) f[`${n.a}:${n.v}`] = n.nega ? 'n' : 's'; }); ctx.local.f = f; ctx.redesenhar(); },
    ver(ctx, x) { ctx.local.alm = ctx.local.alm === x ? null : x; ctx.redesenhar(); },
    risca(ctx, x) { const r = (ctx.local.risca ||= {}); r[x] = !r[x]; ctx.redesenhar(); },
    roda(ctx, x) { const [id, d] = x.split(':'), r = (ctx.local.roda ||= {}); r[id] = ((r[id] || 0) + +d + 26) % 26; ctx.redesenhar(); },
    async copia(ctx, x, v) { const txt = `🕵️ Rastro da Miragem, caso do dia ${v.dia.split('-').reverse().join('/')}: ${v.meu === 'ok' ? `${'⭐'.repeat(v.estrelas)} em ${duracao(v.t - INICIO)}` : 'escapou!'}\n${location.origin}${location.pathname}`; try { await navigator.clipboard.writeText(txt); ctx.avisar('Resultado copiado. É só colar no grupo.'); } catch { prompt('Copie o resultado:', txt); } },
  },
  digita(ctx, el) { if (el.dataset.nota) ctx.guarda.por('quintal-anotacoes', el.value.slice(0, 4000)); },
};
const duracao = (h) => `${h >= 24 ? `${Math.floor(h / 24)} dia${h >= 48 ? 's' : ''}` : ''}${h >= 24 && h % 24 ? ' e ' : ''}${h % 24 || h < 24 ? `${h % 24} h` : ''}`;
const PATENTES = [[0, 'Recruta'], [2, 'Agente'], [5, 'Detetive'], [10, 'Inspetor'], [18, 'Comissário'], [30, 'Lenda da Agência']];
export const patente = (casos) => PATENTES.filter(([n]) => casos >= n).at(-1)[1];
const maiu = (s) => s[0].toUpperCase() + s.slice(1);
const estrelas = (n) => `<span class="estrelas" aria-label="${n} de 3 estrelas">${seq(3).map((i) => `<i class="${i < n ? 'tem' : ''}">★</i>`).join('')}</span>`;
const fala = (p, txt) => `<div class="balao">${retrato(ELENCO[p])}<p><b>${ELENCO[p].nome}</b>${txt.replace(/"([^"=]*)"/g, '‘$1’')}</p></div>`;

// ---------- Quartel-General ----------
function quartel(v, ctx) {
  const car = { est: {}, presos: [], selos: [], casos: 0, leis: [], ...(ctx.guarda.ler('quintal-carreira') || {}) }, prox = v.prox, P = CAPITULOS[prox], aba = ctx.local.temp ?? P.temp, S = TEMPORADAS[aba], tudo = proximoCap(car) >= HISTORIA, joga = v.js.includes(ctx.eu);
  const caps = CAPITULOS.map((c, i) => [c, i]).filter(([c]) => c.temp === aba);
  return `<div class="rastro qg"><section class="heroiQ"><div class="quadroC">${cenaCidade(LUGAR[['paris', 'agra', 'istambul', 'altavigia', 'londres'][P.temp]], 19)}</div><div class="textoQ"><p>${tudo ? 'História completa. Escolha um capítulo para jogar de novo.' : `Temporada ${P.temp + 1}, capítulo ${caps.length && CAPITULOS.filter((c, i) => c.temp === P.temp && i <= prox).length}`}</p><h2>${P.t}</h2><p>${OBJ[P.obj][1]}</p>${joga ? `<button class="bt grande" data-k="cont" data-m="${jm({ cap: prox })}">${prox ? 'Continuar a história' : 'Começar a história'}</button>` : ''}</div></section>
    <nav class="temporadas" role="tablist" aria-label="Temporadas">${TEMPORADAS.map((s, i) => { const ids = CAPITULOS.map((c, j) => [c, j]).filter(([c]) => c.temp === i), fechada = ids[0][1] > v.aberto, n = ids.filter(([, j]) => car.est[j]).length; return `<button role="tab" data-k="t${i}" data-a="temp" data-x="${i}" aria-selected="${aba === i}" style="--cor:var(--${s.cor})" class="${fechada ? 'fechada' : ''}"><small>Temporada ${i + 1}</small><b>${fechada ? 'Ainda fechada' : s.nome}</b><span>${fechada ? '🔒' : `${n} de ${ids.length}`}</span></button>`; }).join('')}</nav>
    <section class="papel capitulos" style="--cor:var(--${S.cor})"><h3>${caps[0][1] > v.aberto ? 'Continue a história para abrir esta temporada.' : S.frase}</h3><ol>${caps.map(([c, i], n) => { const ab = i <= v.aberto; return `<li class="${ab ? '' : 'fechado'} ${i === prox ? 'agora' : ''}">${ab && joga ? `<button data-k="cap${i}" data-m="${jm({ cap: i })}">` : '<div>'}<i>${n + 1}</i><span><b>${ab ? c.t : 'Capítulo fechado'}</b><small>${ab ? OBJ[c.obj][0] : ''}${ab && c.novo ? ', com novidade' : ''}</small></span>${ab ? estrelas(car.est[i] || 0) : '<em>🔒</em>'}${ab && joga ? '</button>' : '</div>'}</li>`; }).join('')}</ol></section>
    <section class="papel salaT"><h3>Sala de troféus</h3><p><b>${patente(car.casos)}</b>, ${car.casos} caso${car.casos === 1 ? '' : 's'} resolvido${car.casos === 1 ? '' : 's'}, ${Object.values(car.est).reduce((a, b) => a + b, 0)} de ${HISTORIA * 3} estrelas, ${car.selos.length} de ${TODAS.length} carimbos no passaporte</p><div class="presosQ">${GANGUE.map((s, i) => `<figure class="${car.presos.includes(i) ? '' : 'solto'}">${car.presos.includes(i) ? retrato(s) : '<span class="retrato">?</span>'}<figcaption>${car.presos.includes(i) ? s.nome : 'à solta'}</figcaption></figure>`).join('')}</div>
      <div class="pecasQ">${CAPITULOS.map((c, i) => (c.obj !== 'prender' && car.est[i] ? `<span>${c.tesouro}</span>` : '')).join('')}</div></section></div>`;
}
function briefing(v, ctx) {
  const c = LUGAR[v.inicio], C = v.cap != null ? CAPITULOS[v.cap] : null, regs = [...v.reg, ...(v.tribunal ? ['juiz'] : [])], novos = new Set(C?.novo || []);
  const o = { prender: `Roubaram ${v.tesouro}!`, autenticar: `Em jogo: ${v.tesouro}`, reunir: `Para reunir: ${v.tesouro}`, traidor: 'Alguém nos traiu' }[v.obj];
  return `<div class="rastro"><article class="briefing"><div class="quadroC">${cenaCidade(c, 21)}</div><div class="textoB"><h2>${C ? `${TEMPORADAS[C.temp].nome}: ${C.t}` : v.tipo === 'dia' ? `Caso do dia, ${v.dia.split('-').reverse().join('/')}` : `Caso ${v.n}`}</h2><p class="chamada">${o}</p>${C ? fala('iris', `“${C.abre}”`) : ''}
    <p><b>${OBJ[v.obj][0]}.</b> ${OBJ[v.obj][1]} ${novos.has(v.obj) ? '<mark>Novo</mark>' : ''}</p><p>Você começa em <b>${c.nome}</b> e tem até <b>${quando(v.prazo)}</b>.</p>
    ${regs.length ? `<ul class="regrasB">${regs.sort((a, b) => novos.has(b) - novos.has(a)).map((r) => `<li class="${novos.has(r) ? 'nova' : ''}"><i>${REGRAS[r][0]}</i><p><b>${REGRAS[r][1]}</b>${novos.has(r) ? ' <mark>Novo</mark>' : ''}<br>${REGRAS[r][2]}</p></li>`).join('')}</ul>` : ''}
    <button class="bt grande" data-a="comeca" data-k="comeca">Aceitar o caso</button></div></article></div>`;
}
// ---------- pistas ----------
function caixaCifra(cif, id, ctx) {
  const k = ctx.local.roda?.[id] || 0;
  const como = { cesar: `Cada letra andou para a frente no alfabeto. Quantas casas? <b>${cif.conta}</b>.`, espelho: 'Este bilhete só faz sentido diante de um espelho.', vogais: 'Alguém comeu as vogais.' }[cif.t];
  return `<div class="cifra"><code>${cif.txt}</code><p>${como}</p>${cif.t === 'cesar' ? `<div class="rodaC"><button data-k="r-${id}" data-a="roda" data-x="${id}:-1" aria-label="Voltar uma casa">−</button><b>${k}</b><button data-k="r+${id}" data-a="roda" data-x="${id}:1" aria-label="Avançar uma casa">+</button><output>${gira(cif.txt, -k)}</output></div>` : ''}</div>`;
}
function textoNota(n, i, v, ctx) {
  if (n.lei) return `⚖️ <b>${LUGAR[n.lei].nome}:</b> ${LUGAR[n.lei].lei}`;
  if (n.par) return `🧭 <b>Téo, de ${LUGAR[n.cid].nome}:</b> “${n.peca ? 'Achei! A peça está comigo.' : n.rastro ? `É por aqui! ${n.perto ? 'A pessoa está nesta cidade.' : `Já vai sair: ${n.dest}.`} Venha para cá.` : n.sosia ? 'Era só um sósia! O caminho certo é o outro.' : v.obj === 'reunir' ? 'Revirei tudo. Não há nada aqui.' : 'Ninguém viu nada por aqui.'}”`;
  const [ic, , q] = LUGARES[n.k], F = FICHAS[v.obj], alvo = v.obj === 'reunir';
  const traco = n.a ? (v.obj === 'prender' ? `Ah, e ${TRACOS[n.a].v[n.v]}.` : v.obj === 'autenticar' ? `Sei como é: ${F[n.a].f(n.v)}.` : `Quem vazou ${F[n.a].f(n.v, n.nega)}.`) : '';
  const txt = [n.fato && `${n.fato}.`, n.peca && 'Era você que vinha buscar? Está aqui, pode levar!', n.levou && 'Tarde demais: Hugo Presságio já levou.', n.em !== undefined && `Não está comigo, mas vi esconderem: ${LUGARES[n.em][1]}.`, n.nada && (alvo ? 'Não sei de nada disso por aqui.' : 'Não vi ninguém estranho por aqui. Acho que você está na cidade errada.'), n.perto && 'Cuidado! Vi alguém suspeito aqui perto agora mesmo. Está na cidade!', n.achou && 'O leilão é aqui. Entre e escolha.', n.sosia && `Vi alguém de capa, mas era um sósia! Ele riu e contou que o outro ${n.dest}.`, n.dois && 'Vi duas pessoas iguais, uma para cada lado! Não sei qual era a verdadeira.', n.cif && 'Deixou cair este bilhete:', n.dest && !n.sosia && `Vi, sim. ${maiu(n.dest)}.`, traco, n.peruca && `E veja o que achei no lixo: uma peruca. Cabelo ${n.peruca}!`].filter(Boolean).join(' ');
  return `<b>${ic} ${maiu(q)}:</b> “${txt}”${n.cif ? caixaCifra(n.cif, `n${i}`, ctx) : ''}`;
}
function paginaCidade(v, ctx, joga, cid) {
  const i = ctx.local.fala, n = i != null ? v.notas[i] : null, espera = v.par?.em || v.pane || v.tribunal;
  return `${n ? `<div class="fala" data-novo="f${i}"><div>${textoNota(n, i, v, ctx)}</div></div>` : `<p class="sabia"><b>Você sabia?</b> ${cid.sabia}${cid.imag ? ' <small>(País imaginário.)</small>' : ''}</p>`}
    ${v.ligou ? fala('iris', `<em>ao telefone</em> “O caminho é ${LUGAR[v.ligou.para].nome}. Senha: ${v.ligou.senha}.”`) : ''}
    ${v.leilao ? '<div class="linha"><button class="bt grande" data-a="aba" data-x="suspeitos">Escolher a peça verdadeira</button></div>' : `<div class="lugares">${v.lug.map((k, j) => { const [ic, nome] = LUGARES[k], ja = v.visto.includes(j), foi = v.fechado.includes(j); return `<button data-k="l${j}" ${joga && !ja && !foi ? `data-m="${jm({ inv: j })}"` : 'aria-disabled="true"'} class="${ja || foi ? 'ja' : ''}"><span>${ic}</span><b>${nome}</b><small>${ja ? 'conversa anotada' : foi ? 'Hugo passou antes' : `investigar, ${conversa(v.cid)} horas`}</small></button>`; }).join('')}</div>`}
    <div class="linha">${v.visto.length && !v.leilao ? '<button class="bt" data-a="aba" data-x="mapa">Escolher o próximo voo</button>' : ''}${espera && joga && !v.leilao ? `<button class="bt claro" data-k="espera" data-m="${jm({ espera: 1 })}">Esperar 3 horas</button>` : ''}</div>`;
}
// Mapa recortado em volta dos pontos que interessam
export function mapa({ de, para, voa, k = 0, nomes = true, fora = false, tem = [] }) {
  const A = ponto(...LUGAR[de].c), P = para.map(([x]) => ponto(...LUGAR[x].c)), xs = [A[0], ...P.map((q) => q[0])], ys = [A[1], ...P.map((q) => q[1])];
  let w = Math.max(260, Math.max(...xs) - Math.min(...xs) + 130), h = Math.max(130, Math.max(...ys) - Math.min(...ys) + 90); if (w / h < 2) w = h * 2; else h = w / 2; if (w > 1000) { w = 1000; h = 500; }
  const x0 = Math.max(0, Math.min(1000 - w, (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2)), y0 = Math.max(0, Math.min(500 - h, (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2)), e = w / 1000;
  const arco = (q) => { const mx = (A[0] + q[0]) / 2, my = (A[1] + q[1]) / 2 - Math.hypot(q[0] - A[0], q[1] - A[1]) * 0.22; return `M${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  const nome = (q, t, c) => { const fim = (q[0] - x0) / w > 0.8; return `<text class="${c}" x="${q[0] + (fim ? -12 : 12) * e}" y="${q[1] + 5 * e}" font-size="${23 * e}" text-anchor="${fim ? 'end' : 'start'}" stroke-width="${5 * e}">${t}</text>`; };
  return `<svg class="mapaR" data-novo="${voa ? `v${k}` : `m${de}`}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" role="img" aria-label="Mapa com ${LUGAR[de].nome} e os destinos"><path class="terra" d="${TERRA}"/><path class="front" d="${FRONTEIRAS}" stroke-width="${1.1 * e}"/>${fora ? IMAGINARIAS.map((x, i) => ilha(ponto(...x.c), i)).join('') : ''}
    ${P.map((q) => `<path class="rotaV" d="${arco(q)}" stroke-width="${3.5 * e}" stroke-dasharray="${9 * e} ${8 * e}"/>`).join('')}<circle class="aquiM" cx="${A[0]}" cy="${A[1]}" r="${8 * e}" stroke-width="${3 * e}"/>${P.map((q, i) => `<circle class="destM ${tem.includes(para[i][0]) ? 'temM' : ''}" cx="${q[0]}" cy="${q[1]}" r="${8 * e}" stroke-width="${3 * e}"/>`).join('')}
    ${nomes ? nome(A, LUGAR[de].nome, 'aquiT') + para.map(([x], i) => nome(P[i], LUGAR[x].nome, '')).join('') : ''}
    ${voa ? `<g><path class="aviao" d="M14 0L-6 -4 -11 -13h-4l3 13-3 13h4l5-9z" transform="scale(${1.7 * e})"/><animateMotion dur="2.300s" fill="freeze" rotate="auto" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .3 1" path="${arco(P[0])}"/></g>` : ''}</svg>`;
}
const cartas = (v, ctx) => `<ol class="cartas">${v.cartas.map((c, i) => `<li><b>Carta ${i + 1}</b>${c.cif ? caixaCifra(c.cif, `c${i}`, ctx) : `<p>A peça ${c.txt}.</p>`}</li>`).join('')}</ol>`;
function paginaMapa(v, ctx, joga) {
  return `${mapa({ de: v.cid, para: v.voos, fora: v.reg.includes('fora'), tem: v.itens })}${v.obj === 'reunir' ? cartas(v, ctx) : ''}<div class="voos">${v.voos.map(([x, hs], i) => { const c = LUGAR[x], est = v.itens.includes(x) ? ', peça recolhida' : v.hugo?.levou?.includes(x) ? ', Hugo levou' : v.idas.includes(x) ? ', já visitada' : ''; return `<div class="vooL"><button data-k="v${i}" ${joga && !v.leilao ? `data-m="${jm({ voa: i })}"` : 'aria-disabled="true"'}><b>${c.nome}</b><small>${c.pais}, ${hs} horas de voo${est}</small></button>${v.par && !v.par.em && x !== v.par.cid && joga && !v.leilao ? `<button class="mandaT" data-k="p${i}" data-m="${jm({ manda: i })}">Mandar Téo<small>${v.par.horas[i]} h</small></button>` : ''}</div>`; }).join('')}</div>`;
}
const ACHADO = (v, n) => `${FICHAS[v.obj][n.a].nome.toLowerCase()}: <b>${n.nega ? 'não é ' : ''}${n.v}</b>`;
function paginaCaderno(v, ctx) {
  const r = ctx.local.risca || {}, tr = v.notas.filter((n, i) => n.a && !r[i]);
  return `${tr.length ? `<p class="perfilR"><b>O que já se sabe:</b> ${tr.map((n) => ACHADO(v, n)).join(', ')}</p>` : ''}${v.obj === 'reunir' ? cartas(v, ctx) : ''}
    ${v.notas.length ? `<ol class="notas">${v.notas.map((n, i) => [n, i]).reverse().map(([n, i]) => `<li class="${r[i] ? 'riscada' : ''}"><small>${n.par || n.lei ? 'Recado' : `${LUGAR[n.cid].nome}, ${LUGARES[n.k][1].toLowerCase()}`}</small><div>${textoNota(n, i, v, ctx)}</div>${n.lei ? '' : `<button class="discreto" data-k="ri${i}" data-a="risca" data-x="${i}" aria-pressed="${!!r[i]}">${r[i] ? 'Voltar a confiar' : 'Não confio nesta'}</button>`}</li>`).join('')}</ol>` : v.obj === 'reunir' ? '' : '<p class="vazioR">Seu caderno está em branco. Converse com as testemunhas da cidade.</p>'}
    <label class="anota"><b>Minhas anotações</b><small>Ficam guardadas neste aparelho de um caso para o outro.</small><textarea data-nota="1" data-k="anota" rows="4" maxlength="4000" placeholder="O que vale a pena lembrar?">${esc(ctx.guarda.ler('quintal-anotacoes') || '')}</textarea></label>`;
}
function paginaSuspeitos(v, ctx, joga) {
  if (v.obj === 'reunir') return `<p class="vazioR">Você tem <b>${v.itens.length} de ${v.meta}</b>${v.hugo ? `. Quem juntar ${v.meta} primeiro fica com o caso. Hugo tem ${v.hugo.tem}.` : '.'}</p>${cartas(v, ctx)}<div class="recolhidas">${v.itens.map((x) => `<figure><div class="quadroC">${cenaCidade(LUGAR[x], 11)}</div><figcaption>🧩 ${LUGAR[x].nome}</figcaption></figure>`).join('')}</div>`;
  if (v.obj === 'autenticar') { const tr = v.notas.filter((n, i) => n.a && !ctx.local.risca?.[i]); return `<p class="perfilR">${tr.length ? `<b>A verdadeira:</b> ${tr.map((n) => ACHADO(v, n)).join(', ')}` : 'Junte pistas de como é a peça verdadeira. Depois, olhe com atenção.'}</p><div class="pecas">${v.cat.map((p, i) => `<div>${peca(p)}${v.leilao && joga ? `<button class="bt" data-k="s${i}" data-m="${jm({ mand: i })}">É esta</button>` : `<small>Lote ${i + 1}</small>`}</div>`).join('')}</div>`; }
  const F = FICHAS[v.obj], f = ctx.local.f || {}, ks = Object.keys(F), lista = v.obj === 'prender' ? GANGUE : AGENCIA.map((a, i) => ({ ...a, ficha: v.cat[i] })), val = (s, k) => (s.ficha || s)[k], bate = (s) => Object.entries(f).every(([x, q]) => { if (!q) return true; const [k, y] = x.split(':'); return q === 's' ? val(s, k) === y : val(s, k) !== y; });
  const ver = v.obj === 'prender' ? ['Emitir mandado', 'Mandado emitido'] : ['Acusar', 'Acusação registrada'];
  return `<p class="miudo">Toque uma vez para “tem”, duas para “não tem”.</p><div class="filtros">${ks.map((k) => `<div><b>${F[k].nome}</b>${(Array.isArray(F[k].v) ? F[k].v : Object.keys(F[k].v)).map((x) => { const q = f[`${k}:${x}`]; return `<button data-k="f${k}${x}" data-a="filtro" data-x="${k}:${x}" aria-pressed="${q === 's'}" class="${q === 'n' ? 'nao' : ''}" ${q === 'n' ? `aria-label="não ${x}"` : ''}>${x}</button>`; }).join('')}</div>`).join('')}</div>
    <div class="linha">${v.notas.some((n) => n.a) ? '<button class="bt claro" data-a="usa">Usar minhas pistas</button>' : ''}<button class="discreto" data-a="limpa">Limpar tudo</button></div>
    ${v.tribunal ? `<p class="perfilR">⚖️ Pedindo aqui: tribunal de <b>${LUGAR[v.cid].nome}</b>, ${LUGAR[v.cid].pais}.</p>` : ''}
    <div class="ganguE">${lista.map((s, i) => `<article class="${bate(s) ? '' : 'fora'} ${v.mandado === i ? 'mandado' : ''}">${retrato(s)}<div><b>${s.nome}</b><small>${s.apelido}</small><small>${ks.map((k) => val(s, k)).join(', ')}</small>${v.mandado === i ? `<strong>${ver[1]}</strong>` : `<button data-k="s${i}" ${joga && bate(s) ? `data-m="${jm({ mand: i })}"` : 'disabled'}>${ver[0]}</button>`}</div></article>`).join('')}</div>`;
}
function paginaAlmanaque(v, ctx) {
  const ab = ctx.local.alm, perto = new Set(v.voos.map(([x]) => x)), fora = v.reg.includes('fora'), sabidas = new Set(v.memo === 'agencia' ? [...(ctx.guarda.ler('quintal-carreira')?.leis || []), ...v.leis] : []);
  const ordem = (x) => (x.id === v.cid ? 2 : perto.has(x.id) ? 1 : 0), l = (fora ? [...TODAS] : [...CIDADES]).sort((a, b) => ordem(b) - ordem(a) || a.nome.localeCompare(b.nome));
  return `<p class="vazioR">Primeiro, a cidade em que você está. Depois, os destinos com voo saindo daqui.</p><div class="almanaque">${l.map((c) => `<div class="${perto.has(c.id) ? 'perto' : c.id === v.cid ? 'aquiA' : ''}"><button data-k="c${c.id}" data-a="ver" data-x="${c.id}" aria-expanded="${ab === c.id}"><img src="img/bandeiras/${c.iso}.svg" alt="" loading="lazy"><b>${c.nome}</b><small>${c.pais}${c.imag ? ', imaginário' : ''}${c.id === v.cid ? ', você está aqui' : ''}</small></button>${ab === c.id ? `<dl><dt>Moeda</dt><dd>${c.moeda}</dd><dt>Língua</dt><dd>${c.lingua}</dd><dt>Bandeira</dt><dd>${c.bandeira}</dd><dt>Comida</dt><dd>${c.comida}</dd><dt>Para ver</dt><dd>${c.marco}</dd><dt>Curiosidade</dt><dd>${c.sabia}</dd>${sabidas.has(c.id) ? `<dt>Lei</dt><dd>${c.lei}</dd>` : ''}</dl>` : ''}</div>`).join('')}</div>`;
}
// ---------- fim ----------
function jornal(v, ctx) {
  const bom = v.meu === 'ok', c = LUGAR[v.cid], C = v.cap != null ? CAPITULOS[v.cap] : null, s = v.obj === 'prender' ? GANGUE[v.culpado] : v.obj === 'traidor' ? AGENCIA[v.culpado] : null, ele = s && /^(Armando|Tito|Caio|Zeca|Barão|Otto|Comissário|Beto|Ivo|Davi)/.test(s.nome);
  const manchete = bom ? { prender: `${s?.nome} é ${ele ? 'preso' : 'presa'} em flagrante!`, traidor: `${s?.nome} é ${ele ? 'desmascarado' : 'desmascarada'}!`, autenticar: 'A peça verdadeira está salva', reunir: 'As peças estão juntas outra vez' }[v.obj] : { errado: v.obj === 'autenticar' ? 'Levaram a peça errada do leilão' : v.mandado == null ? 'Sem mandado, sem prisão' : 'Nome errado: a pessoa foi solta', prazo: 'Tempo esgotado: o rastro esfriou', rival: 'Hugo Presságio resolve o caso' }[v.meu] || 'Outro detetive chegou primeiro';
  const ultimo = C && (v.cap + 1 === HISTORIA || CAPITULOS[v.cap + 1].temp !== C.temp), corpo = {
    prender: () => `${bom ? `A Agência recuperou ${esc(v.tesouro)} em ${c.nome}. ` : `${esc(maiu(v.tesouro))} continua sumido. `}Quem fez isso foi <b>${s.nome}</b>: ${AT.map((k) => s[k]).join(', ')}.`,
    traidor: () => `Quem passava as informações era <b>${s.nome}</b>: ${Object.values(v.cat[v.culpado]).join(', ')}.`, autenticar: () => `A verdadeira era o lote ${v.culpado + 1}: ${v.cat[v.culpado].metal}, pedra ${v.cat[v.culpado].pedra}, borda ${v.cat[v.culpado].borda}, com desenho de ${v.cat[v.culpado].desenho}.`,
    reunir: () => `Você juntou ${v.itens.length} de ${v.meta}. As peças estavam em ${v.rota.map((x) => LUGAR[x].nome).join(', ')}.${v.hugo ? '' : ` Uma ordem de viagem excelente leva cerca de ${duracao(v.ideal)}; a sua levou ${duracao(v.t - INICIO)}.`}` }[v.obj]();
  return `<div class="rastro"><article class="jornal"><header><b>A Gazeta do Mundo</b><small>${quando(v.t)}, edição extra</small></header><h2>${manchete}</h2>${bom ? estrelas(v.estrelas) : ''}<div class="fotoJ">${cenaCidade(c, horaDe(v.t))}<span>${s ? retrato(s) : v.obj === 'autenticar' ? peca(v.cat[v.culpado]) : ''}</span></div>
    <p>${corpo}</p>${v.obj === 'reunir' ? '' : `<p><b>O caminho:</b> ${v.rota.map((x) => LUGAR[x].nome).join(', ')}.</p>`}
    ${v.mentiras?.length ? `<p><b>Quem mentiu para você:</b> ${v.mentiras.map((m) => `${LUGARES[m.k][2]} em ${LUGAR[m.cid].nome} (“${m.fato}”)`).join('; ')}.</p>` : ''}${v.falsas?.length ? `<p><b>Ligações falsas:</b> ${v.falsas.map((x) => `${LUGAR[x].nome} tem ${letras(x)} letras`).join('; ')}.</p>` : ''}
    ${C && bom ? fala('iris', `“${C.fecha}”`) : ''}${C && bom && ultimo ? `<p class="carreira"><b>${v.cap + 1 === HISTORIA ? 'Fim da história. Mas os casos não acabam: experimente os casos sem fim e o caso do dia.' : `Fim da temporada “${TEMPORADAS[C.temp].nome}”. A próxima se chama “${TEMPORADAS[C.temp + 1].nome}”.`}</b></p>` : ''}
    ${v.tipo === 'dia' ? '<div class="linha"><button class="bt" data-livre="1" data-a="copia" data-k="copia">Copiar resultado</button></div>' : ''}</article></div>`;
}
