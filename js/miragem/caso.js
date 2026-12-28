// Gera e julga os casos. Nada aqui desenha: só regras.
// Todo caso sai por raciocínio. As complicações têm sempre um jeito de ser desmascaradas:
//   mentira   quem mente erra um fato sobre a própria cidade
//   conflito  dois destinos possíveis; mandar o parceiro a um deles tira a dúvida
//   mentora   a ligação verdadeira traz a senha certa (as letras do nome da cidade)
//   peruca    uma pista de cabelo é desmentida mais adiante
import { km } from '../dados/mapa.js?v=a1fe8491';
import { semAcento, seq } from '../util.js?v=a1fe8491';
import { CIDADES } from '../dados/cidades.js?v=a1fe8491';
import { IMAGINARIAS, LUGAR } from './imaginario.js?v=a1fe8491';

export const TRACOS = {
  cabelo: { nome: 'Cabelo', v: { ruivo: 'tinha cabelo ruivo', preto: 'tinha cabelo preto', loiro: 'tinha cabelo loiro', grisalho: 'tinha cabelo grisalho' } },
  paixao: { nome: 'Paixão', v: { violão: 'carregava um violão nas costas', xadrez: 'resolvia um problema de xadrez no guardanapo', surfe: 'perguntou se dava para surfar por perto', astronomia: 'apontava as constelações pelo nome' } },
  veiculo: { nome: 'Veículo', v: { moto: 'chegou de moto', balão: 'desceu de um balão', patins: 'veio de patins', conversível: 'estacionou um conversível' } },
  gosto: { nome: 'Gosto', v: { pimenta: 'pôs pimenta até na sobremesa', sorvete: 'pediu três bolas de sorvete', café: 'tomou cinco cafés seguidos', manga: 'comprou uma sacola de mangas' } },
};
export const AT = Object.keys(TRACOS); const VA = AT.map((k) => Object.keys(TRACOS[k].v));
const g = (nome, apelido, t, pele, jeito, roupa, capa) => ({ nome, apelido, pele, jeito, roupa, capa, ...Object.fromEntries(AT.map((k, i) => [k, VA[i][t[i]]])) });
export const GANGUE = [
  g('Vera Vulto', 'some no meio da multidão', [0, 0, 0, 0], 0, 0, '#4f8a6d'), g('Armando Cilada', 'nunca entra pela porta', [1, 1, 0, 2], 2, 1, '#8a4f5e'), g('Isadora Cofre', 'abre qualquer fechadura', [2, 2, 3, 0], 4, 3, '#4b6f9c'),
  g('Tito Meia-Noite', 'só trabalha no escuro', [3, 3, 1, 2], 3, 1, '#3f4663'), g('Marina Maresia', 'foge pelo mar', [0, 2, 1, 3], 5, 0, '#2f8c9c'), g('Caio Fumaça', 'desaparece em segundos', [1, 0, 2, 1], 1, 1, '#a0567a'),
  g('Dolores Disfarce', 'já usou trezentas perucas', [3, 1, 3, 1], 1, 3, '#7a5aa0'), g('Zeca Atalho', 'conhece todos os becos', [2, 3, 2, 3], 2, 1, '#c07a3c'), g('Lola Labirinto', 'deixa pistas falsas', [1, 2, 0, 3], 4, 2, '#b0484f'),
  g('Barão do Bigode', 'rouba com muita educação', [0, 3, 3, 2], 0, 1, '#38506b'), g('Nina Neblina', 'age em dias nublados', [2, 1, 1, 1], 5, 2, '#5b7f8c'), g('Otto Eco', 'imita qualquer voz', [3, 0, 2, 0], 3, 1, '#6b8a4a'),
  g('Madame Miragem', 'a chefe: quase ninguém a viu de verdade', [3, 2, 0, 1], 2, 3, '#4b3b78', true),
];
export const CHEFE = GANGUE.length - 1;
// quem trabalha na Agência; a escala do dia muda a cada caso
export const ESCALA = {
  turno: { nome: 'Turno', v: ['manhã', 'tarde', 'noite', 'madrugada'], f: (x, n) => `${n ? 'não ' : ''}estava no turno da ${x}` },
  sala: { nome: 'Sala', v: ['arquivo', 'laboratório', 'garagem', 'rádio'], f: (x, n) => `${n ? 'não ' : ''}tem a chave ${{ arquivo: 'do arquivo', laboratório: 'do laboratório', garagem: 'da garagem', rádio: 'da sala de rádio' }[x]}` },
  cracha: { nome: 'Crachá', v: ['azul', 'verde', 'roxo', 'branco'], f: (x, n) => `${n ? 'não ' : ''}usa crachá ${x}` },
  bebida: { nome: 'Bebida', v: ['chá', 'café', 'mate', 'suco'], f: (x, n) => `${n ? 'não toma' : 'só toma'} ${x}` },
};
export const AGENCIA = [
  ['Comissário Brandão', 'assina todas as ordens', 'grisalho', 4, 1, '#38506b'], ['Lia Lacre', 'guarda as provas', 'preto', 3, 0, '#8a4f5e'], ['Beto Rádio', 'cuida das ligações', 'ruivo', 0, 1, '#4f8a6d'], ['Nair Carimbo', 'registra os mandados', 'grisalho', 1, 3, '#7a5aa0'],
  ['Ivo Lupa', 'analisa pegadas', 'preto', 5, 1, '#c07a3c'], ['Cora Chave', 'abre e fecha o prédio', 'loiro', 0, 2, '#2f8c9c'], ['Davi Atlas', 'marca as passagens', 'loiro', 4, 1, '#a0567a'], ['Rute Rolamento', 'conserta os carros', 'ruivo', 2, 0, '#6b8a4a'],
].map(([nome, apelido, cabelo, pele, jeito, roupa]) => ({ nome, apelido, cabelo, pele, jeito, roupa }));
export const PECA = {
  metal: { nome: 'Metal', v: ['ouro', 'prata', 'cobre', 'aço azul'], f: (x) => `a verdadeira é de ${x}` },
  pedra: { nome: 'Pedra', v: ['vermelha', 'verde', 'azul', 'amarela'], f: (x) => `a pedra do meio é ${x}` },
  borda: { nome: 'Borda', v: ['lisa', 'de pontas', 'de bolinhas', 'de cordão'], f: (x) => `a borda é ${x}` },
  desenho: { nome: 'Desenho', v: ['sol', 'lua', 'estrela', 'onda'], f: (x) => `tem ${{ sol: 'um sol gravado', lua: 'luas gravadas', estrela: 'estrelas gravadas', onda: 'ondas gravadas' }[x]}` },
};
export const LUGARES = [['🏦', 'Banco', 'a gerente', 'moeda'], ['📚', 'Biblioteca', 'o bibliotecário', 'lingua'], ['🍽️', 'Restaurante', 'a cozinheira', 'comida'], ['🏛️', 'Museu', 'a guia', 'marco'], ['✈️', 'Aeroporto', 'o despachante', 'bandeira'], ['⚓', 'Porto', 'um marinheiro', 'geo'], ['🏨', 'Hotel', 'a recepcionista', 'marco'], ['🛍️', 'Mercado', 'um vendedor', 'moeda'], ['🚉', 'Estação', 'o maquinista', 'geo'], ['🎭', 'Teatro', 'a bilheteira', 'lingua']];
const para = (x) => x.geo.replace(/^perto/, 'para perto');
export const FRASE = {
  moeda: (x) => `trocou todo o dinheiro por ${x.moeda}`, lingua: (x) => `treinava frases em ${x.lingua}`, comida: (x) => `não via a hora de provar ${x.comida}`,
  marco: (x) => `queria ver de perto ${x.marco}`, bandeira: (x) => `embarcou num avião com a bandeira ${x.bandeira}`, geo: (x) => `disse que ia ${para(x)}`,
};
export const ONDE = {
  moeda: (x) => `está onde se paga com ${x.moeda}`, lingua: (x) => `está onde se fala ${x.lingua}`, comida: (x) => `está onde o prato da casa é ${x.comida}`,
  marco: (x) => `está perto de ${x.marco}`, bandeira: (x) => `está sob a bandeira ${x.bandeira}`, geo: (x) => `foi levada ${para(x)}`,
};
export const FATO = { moeda: (x) => `Aqui na cidade a gente paga em ${x.moeda}`, lingua: (x) => `Aqui na cidade se fala ${x.lingua}`, comida: (x) => `O orgulho da nossa cozinha é ${x.comida}`, bandeira: (x) => `A nossa bandeira? ${x.bandeira[0].toUpperCase()}${x.bandeira.slice(1)}` };

// ---------- relógio ----------
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const INICIO = 32, horaDe = (t) => t % 24;
export const quando = (t) => `${DIAS[Math.floor(t / 24) % 7]}, ${String(t % 24).padStart(2, '0')}h`;
export const voo = (a, b) => 2 + Math.round(km(LUGAR[a].c, LUGAR[b].c) / 1700);
export const dorme = (t) => { const h = t % 24; return h >= 23 ? t + 24 - h + 7 : h < 7 ? t + 7 - h : t; };
export const conversa = (cid) => (cid === 'selene' ? 4 : 2);
export const chega = (t, de, para) => { const x = dorme(t + voo(de, para)); return para === 'mirapasso' && x % 24 >= 18 ? x + 24 - (x % 24) + 7 : x; };
export const letras = (cid) => LUGAR[cid].nome.replace(/ /g, '').length;

// ---------- sorteio com semente: o caso do dia é igual para todos ----------
export function dados(semente) {
  let a = 2166136261; for (const x of String(semente)) a = Math.imul(a ^ x.charCodeAt(0), 16777619);
  const n = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ate = (k) => Math.floor(n() * k), mistura = (l) => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = ate(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  return { n, ate, um: (l) => l[ate(l.length)], mistura };
}
export const distinta = (a, b) => a.id !== b.id && a.pais !== b.pais && a.moeda !== b.moeda && a.lingua !== b.lingua;

export function cifra(R, nome) {
  const claro = semAcento(nome), t = R.um(['cesar', 'cesar', 'espelho', 'vogais']);
  if (t === 'espelho') return { t, txt: [...claro].reverse().join('') };
  if (t === 'vogais') return { t, txt: claro.replace(/[AEIOU]/g, '_') };
  const k = 2 + R.ate(8), m = 3 + R.ate(12);
  return { t, txt: gira(claro, k), conta: R.um([`${k + m} − ${m}`, `${k * 3} ÷ 3`, `a raiz quadrada de ${k * k}`, `metade de ${k * 2}`]) };
}
export const gira = (txt, k) => txt.replace(/[A-Z]/g, (x) => String.fromCharCode(65 + ((x.charCodeAt(0) - 65 + k + 260) % 26)));

// três lugares com pistas de tipos diferentes
const tresLugares = (R) => { const tipos = new Set(), l = []; for (const k of R.mistura(seq(LUGARES.length))) { if (l.length === 3) break; if (!tipos.has(LUGARES[k][3])) { tipos.add(LUGARES[k][3]); l.push(k); } } return l; };
const deCodigo = (def, l) => Object.fromEntries(Object.keys(def).map((k, i) => [k, def[k].v[l[i]]]));
// oito fichas, duas a duas com no máximo dois itens iguais
function fichas(R, def, n) {
  for (;;) { const l = []; for (let q = 0; q < 400 && l.length < n; q++) { const x = seq(4).map(() => R.ate(4)); if (l.every((y) => x.filter((a, i) => a === y[i]).length <= 2)) l.push(x); } if (l.length === n) return l.map((x) => deCodigo(def, x)); }
}

export function gerar(cfg, R) { return cfg.obj === 'reunir' ? gerarBusca(cfg, R) : gerarFuga(cfg, R); }

function gerarFuga(cfg, R) {
  const reg = Object.fromEntries((cfg.reg || []).map((k) => [k, true])), n = cfg.passos, c = { obj: cfg.obj, reg, voos: {}, lug: {}, gente: {}, sosia: {} };
  // caminho
  let rota;
  for (;;) {
    rota = [R.um(CIDADES)]; const imag = R.mistura(IMAGINARIAS), quer = reg.fora ? Math.min(n - 1, 4) : 0, onde = new Set(R.mistura(seq(n - 1).map((i) => i + 1)).slice(0, quer));
    for (let i = 1; i < n; i++) { const op = (onde.has(i) ? imag : CIDADES).filter((x) => rota.every((y) => distinta(x, y))); if (!op.length) break; rota.push(R.um(op)); }
    if (rota.length < n) continue;
    if (reg.fora && cfg.obj === 'prender') { // sempre há onde pedir o mandado depois de juntar as pistas
      const u = rota[n - 1], p = rota[n - 2]; if (!(u.imag && u.id !== 'ninhoalto') && !(p.imag && p.id !== 'ninhoalto')) continue;
      if (cfg.juiz && !rota.some((x) => x.id === 'ninhoalto')) continue;
    }
    break;
  }
  c.rota = rota.map((x) => x.id); c.tesouro = cfg.tesouro || rota[0].tesouro;
  const base = reg.fora ? [...CIDADES, ...IMAGINARIAS] : CIDADES;
  // quem procurar e quais pistas
  const pistas = []; // uma por cidade, menos a última
  if (cfg.obj === 'prender') {
    c.culpado = cfg.culpado ?? R.ate(CHEFE); const s = GANGUE[c.culpado], ordem = R.mistura(AT);
    if (reg.peruca) { const o = ['cabelo', ...ordem.filter((k) => k !== 'cabelo')], falso = R.um(Object.keys(TRACOS.cabelo.v).filter((x) => x !== s.cabelo)); for (let i = 0; i < n - 1; i++) pistas.push(i === 0 ? { a: 'cabelo', v: falso } : i < 4 ? { a: o[i], v: s[o[i]], ...(i === 2 ? { peruca: falso } : {}) } : { a: o[1 + (i % 3)], v: s[o[1 + (i % 3)]] }); }
    else for (let i = 0; i < n - 1; i++) pistas.push({ a: ordem[i % 4], v: s[ordem[i % 4]] });
    if (GANGUE.filter((x) => pistas.every((p) => (reg.peruca && p.a === 'cabelo') || x[p.a] === p.v)).length > 1) return gerarFuga(cfg, R);
  } else if (cfg.obj === 'autenticar') {
    const l = fichas(R, PECA, 8); c.culpado = R.ate(8); c.cat = l; const ordem = R.mistura(Object.keys(PECA)); let sobra = seq(8);
    for (let i = 0; i < n - 1; i++) { const a = ordem[i % 4]; pistas.push({ a, v: l[c.culpado][a] }); sobra = sobra.filter((j) => l[j][a] === l[c.culpado][a]); }
    if (sobra.length > 1) return gerarFuga(cfg, R);
  } else { // traidor: quase todas as pistas são do tipo "não é"
    const l = fichas(R, ESCALA, AGENCIA.length); c.culpado = cfg.culpado ?? R.ate(AGENCIA.length); c.cat = l; const s = l[c.culpado];
    const op = R.mistura(Object.keys(ESCALA).flatMap((a) => ESCALA[a].v.map((v) => ({ a, v, ...(s[a] === v ? {} : { nega: true }) })))); let sobra = seq(l.length), pos = 0;
    const passa = (p) => (j) => (l[j][p.a] === p.v) !== !!p.nega;
    for (let i = 0; i < n - 1; i++) {
      const cand = op.filter((p) => !pistas.includes(p) && (p.nega || pos < 1)).map((p) => [p, sobra.filter(passa(p)).length]).filter(([, q]) => q < sobra.length); if (!cand.length) break;
      cand.sort((a, b) => a[1] - b[1]); const p = i === n - 2 ? cand[0][0] : cand[R.ate(Math.min(3, cand.length))][0]; if (!p.nega) pos++; pistas.push(p); sobra = sobra.filter(passa(p));
    }
    if (sobra.length > 1) return gerarFuga(cfg, R); while (pistas.length < n - 1) pistas.push(pistas[0]);
  }
  // onde a trilha se divide
  const garfo = new Set(reg.conflito ? R.mistura(seq(n - 1)).slice(0, n > 5 ? 2 : 1) : []);
  const comCifra = new Set(reg.cifra ? R.mistura(seq(n - 1).filter((i) => !garfo.has(i))).slice(0, Math.max(1, Math.floor(n / 2))) : []);
  rota.forEach((x, i) => {
    const volta = i ? [rota[i - 1].id] : [], vai = rota[i + 1];
    // os destinos do mesmo mapa nunca se confundem: moeda, língua e país diferentes
    const falsos = [], perto = [x, ...(i ? [rota[i - 1]] : []), ...(vai ? [vai] : [])]; for (const y of R.mistura(base)) { if (falsos.length === (vai ? 3 - volta.length : 3)) break; if (!c.rota.includes(y.id) && !c.sosia[y.id] && [...perto, ...falsos.map((z) => LUGAR[z])].every((z) => distinta(y, z))) falsos.push(y.id); }
    c.voos[x.id] = R.mistura([...volta, ...(vai ? [vai.id] : []), ...falsos]); c.lug[x.id] = tresLugares(R);
    if (!vai) { const j = R.ate(3); c.gente[x.id] = seq(3).map((k) => ({ fim: k === j })); return; }
    const p = pistas[i], dono = R.ate(3), outros = [0, 1, 2].filter((k) => k !== dono), L = c.lug[x.id], gente = L.map((k) => ({ d: LUGARES[k][3], para: vai.id })); gente[dono].p = p;
    if (garfo.has(i)) {
      const s = falsos[0]; c.sosia[s] = vai.id; const [b, q] = R.mistura(seq(3)); gente[b].para = s; gente[[0, 1, 2].find((k) => k !== b && k !== q)] .para = vai.id; gente[q].dois = true;
      c.voos[s] = R.mistura([x.id, vai.id, ...R.mistura(base.filter((y) => !c.rota.includes(y.id) && y.id !== s && !c.sosia[y.id] && distinta(y, vai))).slice(0, 2).map((y) => y.id)]); c.lug[s] = tresLugares(R);
    } else if (reg.mentira && (cfg.sempreMente || R.n() < 0.8)) { const m = R.um(outros); gente[m].mente = true; gente[m].para = R.um(falsos); }
    if (comCifra.has(i)) { const q = R.um(seq(3).filter((k) => !gente[k].mente)); gente[q].cif = cifra(R, vai.nome); }
    if (reg.mentira) gente.forEach((w) => { const d = R.um(Object.keys(FATO)), de = w.mente ? R.um(CIDADES.filter((y) => distinta(y, x) && y.bandeira !== x.bandeira && y.comida !== x.comida)) : x; w.fato = FATO[d](de); });
    c.gente[x.id] = gente;
  });
  if (reg.mentora) { // liga em quase toda cidade; às vezes é uma imitação
    c.ligou = {}; c.rota.slice(0, -1).forEach((x, i) => { if (garfo.has(i) && R.n() < 0.5) return; if (R.n() > 0.85) return; const falsa = R.n() < 0.45, cs = c.voos[x].filter((y) => y !== c.rota[i + 1]); c.ligou[x] = { para: falsa ? R.um(cs) : c.rota[i + 1], senha: falsa ? letras(x) + R.um([-2, -1, 1, 2]) : letras(x), falsa }; });
  }
  // prazo: um bom jogador, com folga
  let t = INICIO; const marca = [INICIO]; const fala = reg.mentira ? 3 : 2;
  for (let i = 0; i < n; i++) { for (let k = 0; k < (i === n - 1 ? 2 : garfo.has(i) ? 3 : fala); k++) t = dorme(t + conversa(c.rota[i])); if (garfo.has(i)) t += 4; if (i < n - 1) { t = chega(t, c.rota[i], c.rota[i + 1]); marca.push(t); } }
  if (reg.fora && cfg.obj === 'prender') t = dorme(t + 8);
  c.ideal = t - INICIO; c.prazo = INICIO + Math.ceil(c.ideal * cfg.folga);
  if (reg.rival) { const f = (cfg.folga - 0.12); c.rival = marca.map((x) => INICIO + Math.round((x - INICIO) * f)); c.rival[0] = INICIO + 1; c.rivalFim = Math.min(c.prazo - 1, INICIO + Math.round(c.ideal * f)); }
  if (reg.pane) { const a = marca[n - 2] - 3; c.pane = [a, marca[n - 1] + 5]; }
  return c;
}

const permuta = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => permuta([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
const percurso = (de, ordem, dorminhoco = true) => { let t = INICIO, a = de; const h = []; for (const x of ordem) { t = dorminhoco ? chega(t, a, x) : t + voo(a, x); for (let k = 0; k < 2; k++) t = dorminhoco ? dorme(t + conversa(x)) : t + 2; h.push(t); a = x; } return h; };
function gerarBusca(cfg, R) {
  const reg = Object.fromEntries((cfg.reg || []).map((k) => [k, true])), m = cfg.pecas, base = R.mistura(reg.fora ? [...R.mistura(IMAGINARIAS).slice(0, 5), ...R.mistura(CIDADES).slice(0, 14)] : CIDADES), nos = [];
  const quer = m + 4; if (reg.fora) base.sort((a, b) => !!b.imag - !!a.imag);
  for (const x of base) if (nos.length < quer && nos.every((y) => distinta(x, y))) nos.push(x); if (nos.length < quer) return gerarBusca(cfg, R);
  const mist = R.mistura(nos), ini = reg.fora ? mist.find((x) => !x.imag) || mist[0] : mist[0], alvos = R.mistura(mist.filter((x) => x !== ini)).slice(0, m);
  const c = { obj: 'reunir', reg, inicio: ini.id, nos: nos.map((x) => x.id), alvos: alvos.map((x) => x.id), tesouro: cfg.tesouro, voos: {}, lug: {}, gente: {}, sosia: {} };
  for (const x of nos) { c.voos[x.id] = nos.filter((y) => y !== x).map((y) => y.id); c.lug[x.id] = tresLugares(R); const j = R.ate(3); c.gente[x.id] = seq(3).map((k) => (alvos.includes(x) ? (k === j ? { peca: true } : { em: c.lug[x.id][j] }) : {})); }
  const tipos = R.mistura(['moeda', 'lingua', 'comida', 'marco', 'bandeira', 'geo']); c.cartas = alvos.map((x, i) => (reg.cifra && i % 2 ? { cif: cifra(R, x.nome) } : { txt: ONDE[tipos[i % 6]](x) }));
  const ps = permuta(c.alvos), h = ps.map((o) => percurso(ini.id, o)), melhor = Math.min(...h.map((x) => x.at(-1))); c.meta = m; c.rota = ps[h.findIndex((x) => x.at(-1) === melhor)];
  let alvo = melhor;
  if (reg.parceiro) for (const o of ps) for (let k = 1; k < m; k++) alvo = Math.min(alvo, Math.max(percurso(ini.id, o.slice(0, k)).at(-1), percurso(ini.id, o.slice(k), false).at(-1)));
  if (reg.rival) { // o rival segue o caminho dele, à vista de todos; leva quem juntar a maioria
    c.meta = Math.ceil((m + 1) / 2); let de = ini.id, falta = [...c.alvos], t = 0; const o = [];
    while (falta.length) { const longe = falta.sort((a, b) => voo(de, a) - voo(de, b))[o.length ? 0 : Math.min(1, falta.length - 1)]; t += voo(de, longe) + 4; o.push([longe, t]); de = longe; falta = falta.filter((x) => x !== longe); }
    // velocidade ajustada para sempre existir um caminho que ganha com folga
    let f = 1; for (; f < 6; f += 0.1) { const at = Object.fromEntries(o.map(([x, q]) => [x, INICIO + Math.round(q * f)])), fim = INICIO + Math.round(o[c.meta - 1][1] * f); if (ps.some((p, i) => { let k = 0, quandoFoi = 0; p.forEach((x, j) => { if (k < c.meta && INICIO + (h[i][j] - INICIO) * 1.3 < at[x]) { k++; quandoFoi = h[i][j]; } }); return k >= c.meta && INICIO + (quandoFoi - INICIO) * 1.3 < fim; })) break; }
    if (f >= 6) return gerarBusca(cfg, R);
    c.hugo = o.map(([x, q]) => [x, INICIO + Math.round(q * f)]); alvo = Math.min(...h.map((x) => x[c.meta - 1]));
  }
  c.ideal = alvo - INICIO; c.prazo = c.hugo ? INICIO + Math.round(c.ideal * 2.4) : INICIO + Math.ceil(c.ideal * cfg.folga);
  return c;
}

// ---------- partida ----------
export const novoTime = (c) => ({ cid: c.inicio || c.rota[0], t: INICIO, visto: {}, notas: [], mandado: null, log: [], fim: null, idas: [c.inicio || c.rota[0]], achou: 0, erros: 0, itens: [], leis: [], ...(c.reg.parceiro ? { par: { cid: c.inicio || c.rota[0], em: 0, res: null } } : {}) });
const base4 = (R, c, id) => { // cidades fora do caminho também têm voos
  const de = Object.entries(c.voos).filter(([, v]) => v.includes(id)).map(([k]) => k).slice(0, 2);
  c.voos[id] = R.mistura([...de, ...R.mistura(CIDADES.filter((x) => x.id !== id && !de.includes(x.id) && !c.rota.includes(x.id) && !c.sosia[x.id])).slice(0, 4 - de.length).map((x) => x.id)]); c.lug[id] = tresLugares(R);
};
export function destinos(c, T) {
  if (!c.voos[T.cid]) base4(dados(T.cid + c.prazo), c, T.cid);
  let v = c.voos[T.cid]; const antes = T.idas.at(-2);
  if (antes && !c.rota.includes(T.cid) && !v.includes(antes)) v = [...v, antes]; // sempre dá para voltar
  return T.par?.res === 'rastro' && T.par.cid !== T.cid && !v.includes(T.par.cid) ? [...v, T.par.cid] : v;
}
export const pego = (c, T, x) => c.hugo?.find(([y, t]) => y === x && t <= T.t && !T.itens.includes(x));
export const doRival = (c, T) => (c.hugo || []).filter(([x]) => pego(c, T, x)).length;
export const fechado = (c, T, i) => { // o rival já interrogou alguém aqui (nunca quem tem a pista da pessoa)
  if (!c.rival) return false; const k = c.rota.indexOf(T.cid); if (k < 1 || k === c.rota.length - 1 || c.rival[k] > T.entrou) return false;
  if (c.gente[T.cid].some((w) => w.dois)) return false;
  const G = c.gente[T.cid], alvo = [2, 1, 0].find((q) => !G[q].p && !G[q].mente && !G[q].cif && !G[q].dois && G.filter((w, z) => z !== q && !w.mente && !w.dois && !w.cif).length); return alvo === i;
};
// O parceiro chega, olha em volta e manda notícias
export function andar(c, T) {
  const P = T.par; if (!P || !P.em || P.em > T.t) return;
  P.em = 0; const n = { par: true, cid: P.cid, t: T.t };
  if (c.obj === 'reunir') {
    if (c.alvos.includes(P.cid) && !T.itens.includes(P.cid) && !pego(c, T, P.cid)) { T.itens.push(P.cid); n.peca = true; } else n.nada = true;
  } else {
    const i = c.rota.indexOf(P.cid);
    if (i >= 0) { P.res = 'rastro'; n.rastro = true; if (i < c.rota.length - 1) { const w = c.gente[P.cid].find((x) => !x.mente && !x.dois && x.para === c.rota[i + 1]); n.dest = FRASE[w.d](LUGAR[c.rota[i + 1]]); } else n.perto = true; } else if (c.sosia[P.cid]) { P.res = 'sosia'; n.sosia = true; } else { P.res = 'nada'; n.nada = true; }
  }
  T.notas.push(n);
}
