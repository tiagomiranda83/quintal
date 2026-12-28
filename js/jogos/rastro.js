import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=a4bfa590';
import { CIDADE, CIDADES } from '../dados/cidades.js?v=a4bfa590';
import { FRONTEIRAS, TERRA, km, ponto } from '../dados/mapa.js?v=a4bfa590';
import { ceu, cidade as cenaCidade, retrato } from '../cenario.js?v=a4bfa590';

// Rastro da Miragem: siga o ladrão pelo mundo com pistas de geografia,
// descubra quem é pelos hábitos e chegue com o mandado certo antes do prazo.
export const TRACOS = {
  cabelo: { nome: 'Cabelo', v: { ruivo: 'tinha cabelo ruivo', preto: 'tinha cabelo preto', loiro: 'tinha cabelo loiro', grisalho: 'tinha cabelo grisalho' } },
  paixao: { nome: 'Paixão', v: { violão: 'carregava um violão nas costas', xadrez: 'resolvia um problema de xadrez no guardanapo', surfe: 'perguntou se dava para surfar por perto', astronomia: 'apontava as constelações pelo nome' } },
  veiculo: { nome: 'Veículo', v: { moto: 'chegou de moto', balão: 'desceu de um balão', patins: 'veio de patins', conversível: 'estacionou um conversível' } },
  gosto: { nome: 'Gosto', v: { pimenta: 'pôs pimenta até na sobremesa', sorvete: 'pediu três bolas de sorvete', café: 'tomou cinco cafés seguidos', manga: 'comprou uma sacola de mangas' } },
};
const AT = Object.keys(TRACOS), VA = AT.map((k) => Object.keys(TRACOS[k].v));
const g = (nome, apelido, t, pele, jeito, roupa, capa) => ({ nome, apelido, pele, jeito, roupa, capa, ...Object.fromEntries(AT.map((k, i) => [k, VA[i][t[i]]])) });
export const GANGUE = [
  g('Vera Vulto', 'some no meio da multidão', [0, 0, 0, 0], 0, 0, '#4f8a6d'), g('Armando Cilada', 'nunca entra pela porta', [1, 1, 0, 2], 2, 1, '#8a4f5e'), g('Isadora Cofre', 'abre qualquer fechadura', [2, 2, 3, 0], 4, 3, '#4b6f9c'),
  g('Tito Meia-Noite', 'só trabalha no escuro', [3, 3, 1, 2], 3, 1, '#3f4663'), g('Marina Maresia', 'foge pelo mar', [0, 2, 1, 3], 5, 0, '#2f8c9c'), g('Caio Fumaça', 'desaparece em segundos', [1, 0, 2, 1], 1, 1, '#a0567a'),
  g('Dolores Disfarce', 'já usou trezentas perucas', [3, 1, 3, 1], 1, 3, '#7a5aa0'), g('Zeca Atalho', 'conhece todos os becos', [2, 3, 2, 3], 2, 1, '#c07a3c'), g('Lola Labirinto', 'deixa pistas falsas', [1, 2, 0, 3], 4, 2, '#b0484f'),
  g('Barão do Bigode', 'rouba com muita educação', [0, 3, 3, 2], 0, 1, '#38506b'), g('Nina Neblina', 'age em dias nublados', [2, 1, 1, 1], 5, 2, '#5b7f8c'), g('Otto Eco', 'imita qualquer voz', [3, 0, 2, 0], 3, 1, '#6b8a4a'),
  g('Madame Miragem', 'a chefe: quase ninguém a viu de verdade', [3, 2, 0, 1], 2, 3, '#4b3b78', true),
];
const CHEFE = GANGUE.length - 1;
const LUGARES = [['🏦', 'Banco', 'a gerente', 'moeda'], ['📚', 'Biblioteca', 'o bibliotecário', 'lingua'], ['🍽️', 'Restaurante', 'a cozinheira', 'comida'], ['🏛️', 'Museu', 'a guia', 'marco'], ['✈️', 'Aeroporto', 'o despachante', 'bandeira'], ['⚓', 'Porto', 'um marinheiro', 'geo'], ['🏨', 'Hotel', 'a recepcionista', 'marco'], ['🛍️', 'Mercado', 'um vendedor', 'moeda'], ['🚉', 'Estação', 'o maquinista', 'geo'], ['🎭', 'Teatro', 'a bilheteira', 'lingua']];
const FRASE = {
  moeda: (x) => `trocou todo o dinheiro por ${x.moeda}`, lingua: (x) => `treinava frases em ${x.lingua}`, comida: (x) => `não via a hora de provar ${x.comida}`,
  marco: (x) => `queria ver de perto ${x.marco}`, bandeira: (x) => `embarcou num avião com a bandeira ${x.bandeira}`, geo: (x) => `disse que ia ${x.geo}`,
};
const NIVEIS = { recruta: { passos: 4, folga: 1.9 }, agente: { passos: 5, folga: 1.6 }, lenda: { passos: 7, folga: 1.42 } };
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const horaDe = (t) => t % 24;
export const quando = (t) => `${DIAS[Math.floor(t / 24) % 7]}, ${String(t % 24).padStart(2, '0')}h`;
const voo = (a, b) => 2 + Math.round(km(CIDADE[a].c, CIDADE[b].c) / 1700);
const dorme = (t) => { const h = t % 24; return h >= 23 ? t + 24 - h + 7 : h < 7 ? t + 7 - h : t; };
const distinta = (a, b) => a.id !== b.id && a.pais !== b.pais && a.moeda !== b.moeda && a.lingua !== b.lingua;

function novoCaso(nivel) {
  const { passos, folga } = NIVEIS[nivel];
  let rota;
  do { rota = [sorteia(CIDADES)]; while (rota.length < passos) { const op = CIDADES.filter((x) => rota.every((y) => distinta(x, y))); if (!op.length) break; rota.push(sorteia(op)); } } while (rota.length < passos);
  const culpado = nivel === 'lenda' && Math.random() < 0.5 ? CHEFE : acaso(CHEFE), c = { rota: rota.map((x) => x.id), culpado, tesouro: rota[0].tesouro, voos: {}, lug: {}, testemunha: {} };
  const ordem = embaralha(AT);
  rota.forEach((x, i) => {
    const volta = i ? [rota[i - 1].id] : [], vai = rota[i + 1];
    // os outros destinos nunca combinam com as pistas do certo
    const falsos = vai ? embaralha(CIDADES.filter((y) => distinta(y, vai) && y.id !== x.id && !volta.includes(y.id) && !c.rota.includes(y.id))).slice(0, 4 - volta.length - 1).map((y) => y.id) : embaralha(CIDADES.filter((y) => !c.rota.includes(y.id))).slice(0, 3).map((y) => y.id);
    c.voos[x.id] = embaralha([...volta, ...(vai ? [vai.id] : []), ...falsos]);
    const op = embaralha(LUGARES.map((_, k) => k)), tipos = new Set(), esc3 = [];
    for (const k of op) { if (esc3.length === 3) break; if (!tipos.has(LUGARES[k][3])) { tipos.add(LUGARES[k][3]); esc3.push(k); } }
    c.lug[x.id] = esc3;
    const traco = vai ? ordem[i % 4] : null, onde = acaso(3);
    c.testemunha[x.id] = esc3.map((k, j) => (vai ? { d: LUGARES[k][3], a: j === onde ? traco : null } : { fim: j === onde }));
  });
  // prazo: caminho ideal com duas conversas por cidade, mais uma folga
  let t = 24 + 8; const ini = t;
  for (let i = 0; i < rota.length; i++) { t = dorme(t + 4); if (i + 1 < rota.length) t = dorme(t + voo(rota[i].id, rota[i + 1].id)); }
  c.prazo = ini + Math.ceil((t - ini) * folga);
  return c;
}
const chave = (e, pid) => (e.modo === 'juntos' ? 'todos' : pid);
const novoTime = (c) => ({ cid: c.rota[0], t: 32, visto: {}, notas: [], mandado: null, log: [], fim: null, idas: [c.rota[0]], achou: 0 });
function conexoes(e, id) { // cidades fora da rota também têm voos
  const c = e.caso;
  if (!c.voos[id]) {
    const de = Object.entries(c.voos).filter(([, v]) => v.includes(id)).map(([k]) => k).slice(0, 2);
    c.voos[id] = embaralha([...de, ...embaralha(CIDADES.filter((x) => x.id !== id && !de.includes(x.id) && !c.rota.includes(x.id))).slice(0, 4 - de.length).map((x) => x.id)]);
    c.lug[id] = embaralha(LUGARES.map((_, k) => k)).slice(0, 3);
  }
  return c.voos[id];
}
function encerra(e, pid, time, como, agora) {
  time.fim = como;
  if (e.modo === 'juntos') { e.fim = { venceu: como === 'preso' ? [...e.js] : [], texto: { preso: 'Caso resolvido!', errado: 'O ladrão escapou!', prazo: 'O prazo acabou!' }[como] }; return; }
  if (como === 'preso') e.fim = { venceu: [pid] };
  else if (e.js.every((p) => e.times[p].fim)) e.fim = { venceu: [], texto: 'Ninguém prendeu o ladrão desta vez.' };
}

export default {
  id: 'rastro', nome: 'Rastro da Miragem', cor: '#6B4FB0', min: 1, max: 8, semGente: true,
  resumo: 'Um tesouro sumiu. Siga o ladrão por 32 cidades, decifre as pistas e prenda a pessoa certa a tempo.',
  regras: ['Em cada cidade, converse com as testemunhas. Elas contam para onde o ladrão foi e como ele é.', 'As pistas são de geografia: moeda, língua, bandeira, comida, monumentos. Ficou em dúvida? Abra o Almanaque.', 'Voe para a cidade que combina com as pistas. Se ninguém viu nada, você errou o caminho: volte!', 'Use as características para achar o suspeito e emita o mandado antes de chegar à última cidade.', 'Conversar leva 2 horas; voar depende da distância; à noite você dorme. Fique de olho no prazo.', 'Resolva casos para subir de patente e carimbar seu passaporte.'],
  opcoes: [
    { id: 'nivel2', nome: 'Caso', padrao: 'recruta', valores: [['recruta', 'Recruta (4 cidades)'], ['agente', 'Agente (5 cidades)'], ['lenda', 'Lenda (7 cidades)']] },
    { id: 'modo', nome: 'Com mais gente', padrao: 'juntos', valores: [['juntos', 'Mesma equipe'], ['corrida', 'Quem prende primeiro']] }, NIVEL,
  ],
  criar(js, op) { const caso = novoCaso(op.nivel2), ks = op.modo === 'juntos' ? ['todos'] : js; return { js, modo: op.modo, n: 100 + acaso(900), caso, times: Object.fromEntries(ks.map((k) => [k, novoTime(caso)])) }; },
  vez: (e) => (e.modo === 'juntos' ? e.js : e.js.filter((p) => !e.times[p].fim)),
  jogar(e, pid, m) {
    const c = e.caso, T = e.times[chave(e, pid)], i = c.rota.indexOf(T.cid), ultimo = c.rota.length - 1;
    if (m.mand !== undefined) { if (!inteiro(m.mand, GANGUE.length)) erro('Escolha um suspeito.'); T.mandado = m.mand; T.log.push({ pid, m: m.mand }); return `Mandado emitido para ${GANGUE[m.mand].nome}.`; }
    if (m.inv !== undefined) {
      if (!inteiro(m.inv, 3)) erro('Escolha um lugar.');
      const vistos = (T.visto[T.cid] ||= []); if (vistos.includes(m.inv)) erro('Você já conversou aqui.');
      conexoes(e, T.cid); vistos.push(m.inv); T.t = dorme(T.t + 2);
      const k = c.lug[T.cid][m.inv], w = i >= 0 ? c.testemunha[T.cid][m.inv] : null, nota = { cid: T.cid, k, pid };
      if (!w) nota.nada = true;
      else if (w.fim !== undefined) {
        if (w.fim) { T.notas.push({ ...nota, achou: true }); return void encerra(e, pid, T, T.mandado === c.culpado ? 'preso' : 'errado'); }
        nota.perto = true;
      } else { nota.d = w.d; nota.dest = FRASE[w.d](CIDADE[c.rota[i + 1]]); if (w.a) { nota.a = w.a; nota.v = GANGUE[c.culpado][w.a]; } }
      T.notas.push(nota);
    } else {
      const d = conexoes(e, T.cid); if (!inteiro(m.voa, d.length)) erro('Escolha um destino.');
      const de = T.cid; T.cid = d[m.voa]; T.t = dorme(T.t + voo(de, T.cid)); T.idas.push(T.cid); conexoes(e, T.cid);
      T.log.push({ pid, voo: T.cid }); T.achou = Math.max(T.achou, c.rota.indexOf(T.cid)); T.sinal = c.rota.indexOf(T.cid) > 0 && c.rota.indexOf(T.cid) === i + 1 && i >= 0;
    }
    if (!T.fim && T.t > c.prazo) encerra(e, pid, T, 'prazo');
    void ultimo;
  },
  visao(e, pid) {
    const c = e.caso, T = e.times[chave(e, pid)] || e.times[Object.keys(e.times)[0]], abre = !!e.fim || !!T.fim;
    return {
      js: e.js, modo: e.modo, n: e.n, tesouro: c.tesouro, inicio: c.rota[0], cid: T.cid, t: T.t, prazo: c.prazo, notas: T.notas, mandado: T.mandado, idas: T.idas, sinal: T.sinal, meu: T.fim, ult: T.log.at(-1) || null,
      lug: c.lug[T.cid], visto: T.visto[T.cid] || [], voos: conexoes(e, T.cid).map((x) => [x, voo(T.cid, x)]), total: c.rota.length,
      outros: e.modo === 'corrida' ? Object.fromEntries(e.js.map((p) => [p, e.times[p].fim === 'preso' ? 'prendeu!' : e.times[p].fim ? 'fora' : `${e.times[p].achou + 1} de ${c.rota.length}`])) : null,
      culpado: abre ? c.culpado : null, rota: abre ? c.rota : null, fim: e.fim,
    };
  },
  bot(e, pid, nivel) {
    const c = e.caso, T = e.times[chave(e, pid)], i = c.rota.indexOf(T.cid), vistos = T.visto[T.cid] || [], livre = seq(3).filter((x) => !vistos.includes(x)), sabe = { facil: 0.55, medio: 0.78, dificil: 0.95 }[nivel];
    const d = conexoes(e, T.cid);
    if (i < 0) { const v = d.findIndex((x) => c.rota.includes(x)); return { voa: v >= 0 ? v : 0 }; }
    if (i === c.rota.length - 1) { if (T.mandado === null) return { mand: Math.random() < sabe ? c.culpado : acaso(12) }; return { inv: livre.length ? sorteia(livre) : 0 }; }
    if (vistos.length < (nivel === 'dificil' ? 2 : 1 + acaso(2)) && livre.length) return { inv: sorteia(livre) };
    const certo = d.indexOf(c.rota[i + 1]); return { voa: Math.random() < sabe ? certo : acaso(d.length) };
  },
  demora: (e, pid, op) => ({ facil: 14000, medio: 10000, dificil: 7000 }[op.nivel] || 9000) * (0.7 + Math.random() * 0.6),
  pontos: () => null,
  status: (v) => (v.fim ? '' : v.meu ? 'Seu caso terminou. Acompanhe os outros!' : null),
  // guarda a carreira neste aparelho
  terminou(v, ctx, guarda) {
    if (!v.js.includes(ctx.eu)) return;
    const c = guarda.ler('quintal-carreira') || { casos: 0, selos: [], presos: [] };
    c.selos = [...new Set([...c.selos, ...v.idas])]; if (v.meu === 'preso') { c.casos++; c.presos = [...new Set([...c.presos, v.culpado])]; }
    guarda.por('quintal-carreira', c);
  },
  desenhar(v, ctx) {
    const L = ctx.local, cid = CIDADE[v.cid], joga = v.js.includes(ctx.eu) && !v.meu && !v.fim, h = horaDe(v.t);
    if (v.meu || v.fim) return jornal(v, ctx);
    if (!L.viu) return briefing(v, ctx);
    if (ctx.novo && L.cid && L.cid !== v.cid) { L.voo = { de: L.cid, para: v.cid, k: v.idas.length }; ctx.depois(2600, () => { L.voo = null; }); ctx.toca([330, 392, 494, 587]); L.aba = 'cidade'; L.fala = null; }
    if (ctx.novo && L.nn !== undefined && v.notas.length > L.nn) { L.fala = v.notas.length - 1; ctx.toca([740, 880]); }
    L.cid = v.cid; L.nn = v.notas.length;
    if (L.voo) return `<div class="rastro">${mapa({ de: L.voo.de, para: [[L.voo.para, 0]], voa: true, k: L.voo.k })}<p class="legendaV">Voando para <b>${cid.nome}</b>…</p></div>`;
    const aba = L.aba || 'cidade', gasto = Math.max(0, Math.min(1, (v.t - 32) / (v.prazo - 32))), falta = v.prazo - v.t;
    const abas = [['cidade', '🔎', 'Cidade'], ['mapa', '✈️', 'Viajar'], ['caderno', '📓', `Pistas${v.notas.length ? ` (${v.notas.length})` : ''}`], ['suspeitos', '🕵️', 'Suspeitos'], ['almanaque', '🌍', 'Almanaque']];
    const corpo = { cidade: () => paginaCidade(v, ctx, joga, cid), mapa: () => paginaMapa(v, joga), caderno: () => paginaCaderno(v, ctx), suspeitos: () => paginaSuspeitos(v, ctx, joga), almanaque: () => paginaAlmanaque(v, ctx) }[aba]();
    return `<div class="rastro">
      <div class="painelR"><div class="quadroC">${cenaCidade(cid, h)}<div class="placaC"><img src="img/bandeiras/${cid.iso}.svg" alt="Bandeira: ${cid.pais}"><div><b>${cid.nome}</b><small>${cid.pais}</small></div></div>${v.sinal && !v.visto.length ? '<p class="vulto">Um vulto de capa vira a esquina. Você está na pista certa!</p>' : ''}
        <div class="relogioR"><b>${quando(v.t)}</b><span class="barraT ${falta < 14 ? 'pouco' : ''}"><i style="--p:${gasto}"></i></span><small>Prazo: ${quando(v.prazo)}</small></div></div>
      <nav class="abasR" role="tablist">${abas.map(([k, ic, n]) => `<button role="tab" aria-selected="${aba === k}" data-k="ab${k}" data-a="aba" data-x="${k}"><span aria-hidden="true">${ic}</span>${n}</button>`).join('')}</nav>
      <div class="corpoR">${corpo}</div></div>
      ${v.outros ? `<p class="dica">${v.js.map((p) => `${esc(ctx.nome(p, true))}: ${v.outros[p]}`).join('. ')}</p>` : v.ult && v.js.length > 1 ? `<p class="dica">${esc(ctx.nome(v.ult.pid))} ${v.ult.voo ? `escolheu voar para ${CIDADE[v.ult.voo].nome}` : `pediu mandado para ${GANGUE[v.ult.m].nome}`}.</p>` : ''}</div>`;
  },
  acoes: {
    comeca(ctx) { ctx.local.viu = true; ctx.redesenhar(); },
    aba(ctx, x) { ctx.local.aba = x; ctx.local.fala = null; ctx.redesenhar(); },
    filtro(ctx, x) { const [k, val] = x.split(':'), f = (ctx.local.f ||= {}); f[k] = f[k] === val ? null : val; ctx.redesenhar(); },
    limpa(ctx) { ctx.local.f = {}; ctx.redesenhar(); },
    usa(ctx, x, v) { ctx.local.f = Object.fromEntries(v.notas.filter((n) => n.a).map((n) => [n.a, n.v])); ctx.redesenhar(); },
    ver(ctx, x) { ctx.local.alm = ctx.local.alm === x ? null : x; ctx.redesenhar(); },
    fecha(ctx) { ctx.local.fala = null; ctx.redesenhar(); },
  },
};
const PATENTES = [[0, 'Recruta'], [2, 'Agente'], [5, 'Detetive'], [10, 'Inspetor'], [18, 'Comissário'], [30, 'Lenda da Agência']];
export const patente = (casos) => PATENTES.filter(([n]) => casos >= n).at(-1)[1];

function briefing(v, ctx) {
  const c = CIDADE[v.inicio];
  return `<div class="rastro"><article class="briefing"><div class="quadroC">${cenaCidade(c, 21)}</div><div class="textoB"><h2>Caso ${v.n}</h2><p class="chamada">Roubaram ${esc(v.tesouro)}!</p><p>Aconteceu em <b>${c.nome}</b>, ${c.pais}. Testemunhas viram alguém da quadrilha da <b>Madame Miragem</b> saindo às pressas.</p><p>Você tem até <b>${quando(v.prazo)}</b> para seguir o rastro por ${v.total} cidades, descobrir quem foi e chegar com o mandado certo.</p><button class="bt grande" data-a="comeca" data-k="comeca">Aceitar o caso</button></div></article></div>`;
}
function falaDe(n, ctx) {
  const [ic, , quem] = LUGARES[n.k];
  const txt = n.nada ? 'Não vi ninguém estranho por aqui. Acho que você está na cidade errada.' : n.perto ? 'Cuidado! Vi alguém suspeito aqui perto agora mesmo. Está na cidade!' : `Vi, sim. ${n.dest[0].toUpperCase()}${n.dest.slice(1)}.${n.a ? ` Ah, e ${TRACOS[n.a].v[n.v]}.` : ''}`;
  void ctx; return `<b>${ic} ${quem[0].toUpperCase()}${quem.slice(1)}:</b> “${txt}”`;
}
function paginaCidade(v, ctx, joga, cid) {
  const n = ctx.local.fala != null ? v.notas[ctx.local.fala] : null;
  return `${n ? `<div class="fala" data-novo="f${ctx.local.fala}"><p>${falaDe(n, ctx)}</p></div>` : `<p class="sabia"><b>Você sabia?</b> ${cid.sabia}</p>`}
    <div class="lugares">${v.lug.map((k, i) => { const [ic, nome] = LUGARES[k], ja = v.visto.includes(i); return `<button data-k="l${i}" ${joga && !ja ? `data-m="${jm({ inv: i })}"` : 'aria-disabled="true"'} class="${ja ? 'ja' : ''}"><span>${ic}</span><b>${nome}</b><small>${ja ? 'conversa anotada' : 'investigar, 2 horas'}</small></button>`; }).join('')}</div>
    ${v.visto.length ? '<div class="linha"><button class="bt" data-a="aba" data-x="mapa">Escolher o próximo voo</button></div>' : ''}`;
}
// Mapa recortado em volta dos pontos que interessam
export function mapa({ de, para, voa, k = 0, nomes = true }) {
  const A = ponto(...CIDADE[de].c), P = para.map(([x]) => ponto(...CIDADE[x].c)), xs = [A[0], ...P.map((q) => q[0])], ys = [A[1], ...P.map((q) => q[1])];
  let w = Math.max(260, Math.max(...xs) - Math.min(...xs) + 130), h = Math.max(130, Math.max(...ys) - Math.min(...ys) + 90); if (w / h < 2) w = h * 2; else h = w / 2; if (w > 1000) { w = 1000; h = 500; }
  const x0 = Math.max(0, Math.min(1000 - w, (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2)), y0 = Math.max(0, Math.min(500 - h, (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2)), e = w / 1000;
  const arco = (q) => { const mx = (A[0] + q[0]) / 2, my = (A[1] + q[1]) / 2 - Math.hypot(q[0] - A[0], q[1] - A[1]) * 0.22; return `M${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  const nome = (q, t, c) => { const fim = (q[0] - x0) / w > 0.8; return `<text class="${c}" x="${q[0] + (fim ? -12 : 12) * e}" y="${q[1] + 5 * e}" font-size="${23 * e}" text-anchor="${fim ? 'end' : 'start'}" stroke-width="${5 * e}">${t}</text>`; };
  return `<svg class="mapaR" data-novo="${voa ? `v${k}` : `m${de}`}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" role="img" aria-label="Mapa com ${CIDADE[de].nome} e os destinos"><path class="terra" d="${TERRA}"/><path class="front" d="${FRONTEIRAS}" stroke-width="${1.1 * e}"/>
    ${P.map((q) => `<path class="rotaV" d="${arco(q)}" stroke-width="${3.5 * e}" stroke-dasharray="${9 * e} ${8 * e}"/>`).join('')}<circle class="aquiM" cx="${A[0]}" cy="${A[1]}" r="${8 * e}" stroke-width="${3 * e}"/>${P.map((q) => `<circle class="destM" cx="${q[0]}" cy="${q[1]}" r="${8 * e}" stroke-width="${3 * e}"/>`).join('')}
    ${nomes ? nome(A, CIDADE[de].nome, 'aquiT') + para.map(([x], i) => nome(P[i], CIDADE[x].nome, '')).join('') : ''}
    ${voa ? `<g><path class="aviao" d="M14 0L-6 -4 -11 -13h-4l3 13-3 13h4l5-9z" transform="scale(${1.7 * e})"/><animateMotion dur="2.300s" fill="freeze" rotate="auto" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .3 1" path="${arco(P[0])}"/></g>` : ''}</svg>`;
}
function paginaMapa(v, joga) {
  return `${mapa({ de: v.cid, para: v.voos })}<div class="voos">${v.voos.map(([x, hs], i) => { const c = CIDADE[x]; return `<button data-k="v${i}" ${joga ? `data-m="${jm({ voa: i })}"` : 'aria-disabled="true"'}><b>${c.nome}</b><small>${c.pais}, ${hs} horas de voo${v.idas.includes(x) ? ', já visitada' : ''}</small></button>`; }).join('')}</div>`;
}
function paginaCaderno(v, ctx) {
  if (!v.notas.length) return '<p class="vazioR">Seu caderno está em branco. Converse com as testemunhas da cidade.</p>';
  const tr = v.notas.filter((n) => n.a);
  return `${tr.length ? `<p class="perfilR"><b>O que já se sabe:</b> ${tr.map((n) => `${TRACOS[n.a].nome.toLowerCase()}: <b>${n.v}</b>`).join(', ')}</p>` : ''}<ol class="notas">${[...v.notas].reverse().map((n) => `<li><small>${CIDADE[n.cid].nome}, ${LUGARES[n.k][1].toLowerCase()}</small>${falaDe(n, ctx)}</li>`).join('')}</ol>`;
}
function paginaSuspeitos(v, ctx, joga) {
  const f = ctx.local.f || {}, bate = (s) => AT.every((k) => !f[k] || s[k] === f[k]), sabe = v.notas.some((n) => n.a);
  return `<div class="filtros">${AT.map((k) => `<div><b>${TRACOS[k].nome}</b>${Object.keys(TRACOS[k].v).map((x) => `<button data-k="f${k}${x}" data-a="filtro" data-x="${k}:${x}" aria-pressed="${f[k] === x}">${x}</button>`).join('')}</div>`).join('')}</div>
    <div class="linha">${sabe ? '<button class="bt claro" data-a="usa">Usar minhas pistas</button>' : ''}<button class="discreto" data-a="limpa">Limpar tudo</button></div>
    <div class="ganguE">${GANGUE.map((s, i) => `<article class="${bate(s) ? '' : 'fora'} ${v.mandado === i ? 'mandado' : ''}">${retrato(s)}<div><b>${s.nome}</b><small>${s.apelido}</small><small>${AT.map((k) => s[k]).join(', ')}</small>${v.mandado === i ? '<strong>Mandado emitido</strong>' : `<button data-k="s${i}" ${joga && bate(s) ? `data-m="${jm({ mand: i })}"` : 'disabled'}>Emitir mandado</button>`}</div></article>`).join('')}</div>`;
}
function paginaAlmanaque(v, ctx) {
  const ab = ctx.local.alm, perto = new Set(v.voos.map(([x]) => x)), lista = [...CIDADES].sort((a, b) => perto.has(b.id) - perto.has(a.id) || a.nome.localeCompare(b.nome));
  return `<p class="vazioR">Compare as pistas com cada cidade. Os destinos com voo saindo daqui vêm primeiro.</p><div class="almanaque">${lista.map((c) => `<div class="${perto.has(c.id) ? 'perto' : ''}"><button data-k="c${c.id}" data-a="ver" data-x="${c.id}" aria-expanded="${ab === c.id}"><img src="img/bandeiras/${c.iso}.svg" alt="" loading="lazy"><b>${c.nome}</b><small>${c.pais}</small></button>${ab === c.id ? `<dl><dt>Moeda</dt><dd>${c.moeda}</dd><dt>Língua</dt><dd>${c.lingua}</dd><dt>Bandeira</dt><dd>${c.bandeira}</dd><dt>Comida</dt><dd>${c.comida}</dd><dt>Para ver</dt><dd>${c.marco}</dd><dt>Curiosidade</dt><dd>${c.sabia}</dd></dl>` : ''}</div>`).join('')}</div>`;
}
function jornal(v, ctx) {
  const s = v.culpado != null ? GANGUE[v.culpado] : null, bom = v.meu === 'preso' || (v.modo === 'juntos' && v.fim?.venceu.length > 0), c = CIDADE[v.cid];
  const manchete = bom ? `${s.nome} é presa em flagrante!`.replace('presa', /^(Armando|Tito|Caio|Zeca|Barão|Otto)/.test(s.nome) ? 'preso' : 'presa') : v.meu === 'errado' ? 'Mandado errado: a polícia teve de soltar a pessoa' : v.meu === 'prazo' ? 'Tempo esgotado: o rastro esfriou' : 'Outro detetive chegou primeiro';
  const car = ctx.guarda?.ler('quintal-carreira');
  return `<div class="rastro"><article class="jornal"><header><b>A Gazeta do Mundo</b><small>${quando(v.t)}, edição extra</small></header><h2>${manchete}</h2><div class="fotoJ">${cenaCidade(c, horaDe(v.t))}<span>${retrato(s)}</span></div>
    <p>${bom ? `A Agência recuperou ${esc(v.tesouro)} em ${c.nome}. ` : `${esc(v.tesouro[0].toUpperCase() + v.tesouro.slice(1))} continua sumido. `}${v.meu === 'errado' ? (v.mandado == null ? 'Sem mandado, não houve prisão. ' : `O mandado estava em nome de ${GANGUE[v.mandado].nome}. `) : ''}Quem fez isso foi <b>${s.nome}</b>: ${AT.map((k) => s[k]).join(', ')}.</p>
    <p><b>O caminho da fuga:</b> ${v.rota.map((x) => CIDADE[x].nome).join(', ')}.</p>
    ${car ? `<p class="carreira"><b>${patente(car.casos)}</b> ${car.casos} caso${car.casos === 1 ? '' : 's'} resolvido${car.casos === 1 ? '' : 's'}, ${car.selos.length} de ${CIDADES.length} carimbos no passaporte, ${car.presos.length} de ${GANGUE.length} da quadrilha presos.</p>` : ''}</article></div>`;
}
void ceu;
