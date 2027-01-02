import { NIVEL, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=b359f558';
import { visual } from '../aparencia.js?v=b359f558';

// Casas 0..63 a partir de a8. Peças: 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei; pretas negativas.
const CAV = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const RETA = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], TODAS = [...RETA, ...DIAG];
const NOMES = ['', 'peão', 'cavalo', 'bispo', 'torre', 'dama', 'rei'];
const s = Math.sign, dentro = (l, c) => l >= 0 && l < 8 && c >= 0 && c < 8;
const casa = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 3));
const FILA = [4, 2, 3, 5, 6, 3, 2, 4];
export const inicio = () => ({ b: [...FILA.map((x) => -x), ...Array(8).fill(-1), ...Array(32).fill(0), ...Array(8).fill(1), ...FILA], v: 1, r: 15, ep: -1 });

export function atacada(b, i, por) {
  const l = i >> 3, c = i & 7;
  for (const dc of [-1, 1]) if (dentro(l + por, c + dc) && b[(l + por) * 8 + c + dc] === por) return true;
  for (const [dl, dc] of CAV) if (dentro(l + dl, c + dc) && b[(l + dl) * 8 + c + dc] === 2 * por) return true;
  for (let k = 0; k < 8; k++) {
    const [dl, dc] = TODAS[k], reta = k < 4;
    for (let n = 1, y = l + dl, x = c + dc; dentro(y, x); n++, y += dl, x += dc) {
      const p = b[y * 8 + x] * por;
      if (!p) continue;
      if (p === 5 || p === (reta ? 4 : 3) || (p === 6 && n === 1)) return true;
      break;
    }
  }
  return false;
}
export const emXeque = (p, lado = p.v) => atacada(p.b, p.b.indexOf(6 * lado), -lado);
export function faz(p, [de, para, pr]) {
  const b = p.b.slice(), x = b[de], v = p.v, t = Math.abs(x);
  let { r } = p, ep = -1;
  b[para] = x; b[de] = 0;
  if (t === 1) {
    if (para === p.ep) b[para + 8 * v] = 0;
    if (Math.abs(para - de) === 16) ep = (para + de) / 2;
    if (para < 8 || para > 55) b[para] = (pr || 5) * v;
  }
  if (t === 6) {
    if (para - de === 2) { b[para - 1] = b[para + 1]; b[para + 1] = 0; }
    if (de - para === 2) { b[para + 1] = b[para - 2]; b[para - 2] = 0; }
    r &= v === 1 ? ~3 : ~12;
  }
  for (const q of [de, para]) { if (q === 63) r &= ~1; if (q === 56) r &= ~2; if (q === 7) r &= ~4; if (q === 0) r &= ~8; }
  return { b, v: -v, r, ep };
}
export function lances(p, soCaptura = false) {
  const { b, v } = p, saida = [];
  const poe = (de, para, pr) => {
    const n = faz(p, [de, para, pr]);
    if (!atacada(n.b, n.b.indexOf(6 * v), -v)) saida.push(pr ? [de, para, pr] : [de, para]);
  };
  const peao = (de, para) => { if (para < 8 || para > 55) for (const pr of soCaptura ? [5] : [5, 4, 3, 2]) poe(de, para, pr); else poe(de, para); };
  for (let i = 0; i < 64; i++) {
    const t = b[i] * v;
    if (t <= 0) continue;
    const l = i >> 3, c = i & 7;
    if (t === 1) {
      const f = i - 8 * v;
      if (!b[f] && (!soCaptura || f < 8 || f > 55)) { peao(i, f); if (!soCaptura && l === (v === 1 ? 6 : 1) && !b[f - 8 * v]) poe(i, f - 8 * v); }
      for (const dc of [-1, 1]) if (dentro(l - v, c + dc)) { const q = f + dc; if (s(b[q]) === -v || q === p.ep) peao(i, q); }
    } else if (t === 2 || t === 6) {
      for (const [dl, dc] of t === 2 ? CAV : TODAS) if (dentro(l + dl, c + dc)) { const q = (l + dl) * 8 + c + dc; if (s(b[q]) !== v && (!soCaptura || b[q])) poe(i, q); }
      if (t === 6 && !soCaptura && (p.r & (v === 1 ? 3 : 12)) && !atacada(b, i, -v)) {
        if (p.r & (v === 1 ? 1 : 4) && !b[i + 1] && !b[i + 2] && !atacada(b, i + 1, -v)) poe(i, i + 2);
        if (p.r & (v === 1 ? 2 : 8) && !b[i - 1] && !b[i - 2] && !b[i - 3] && !atacada(b, i - 1, -v)) poe(i, i - 2);
      }
    } else for (const [dl, dc] of t === 3 ? DIAG : t === 4 ? RETA : TODAS) {
      for (let y = l + dl, x = c + dc; dentro(y, x); y += dl, x += dc) {
        const q = y * 8 + x;
        if (s(b[q]) === v) break;
        if (!soCaptura || b[q]) poe(i, q);
        if (b[q]) break;
      }
    }
  }
  return saida;
}
const VALOR = [0, 100, 320, 330, 500, 900, 0];
export function avalia({ b, v }) {
  let n = 0, pesadas = 0;
  for (let i = 0; i < 64; i++) { const t = Math.abs(b[i]); if (t > 1 && t < 6) pesadas += VALOR[t]; }
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p) continue;
    const t = Math.abs(p), lado = s(p), l = lado === 1 ? 7 - (i >> 3) : i >> 3, c = i & 7;
    const centro = 3.5 - Math.max(Math.abs(l - 3.5), Math.abs(c - 3.5));
    let x = VALOR[t];
    if (t === 1) x += l * 5 + (l > 4 ? (l - 4) * 15 : 0) + (c > 2 && c < 5 ? l * 5 : 0);
    else if (t === 2) x += centro * 14 - 20;
    else if (t === 3) x += centro * 7 - (l === 0 ? 10 : 0);
    else if (t === 4) x += l === 6 ? 20 : 0;
    else if (t === 5) x += centro * 3;
    else x += pesadas > 2600 ? (l === 0 ? 10 : -25 * l) + (c > 5 || c < 3 ? 22 : 0) : centro * 12;
    n += x * lado;
  }
  return n * v;
}
let fimDoTempo = 0, nos = 0; class Tempo extends Error {}
const ordena = (p, ls) => ls.sort((a, b) => Math.abs(p.b[b[1]]) * 10 - Math.abs(p.b[b[0]]) + (b[2] || 0) * 9 - (Math.abs(p.b[a[1]]) * 10 - Math.abs(p.b[a[0]]) + (a[2] || 0) * 9));
function calma(p, alfa, beta, prof = 0) {
  if ((++nos & 255) === 0 && Date.now() > fimDoTempo) throw new Tempo();
  const v = avalia(p);
  if (v >= beta || prof > 5) return v;
  if (v > alfa) alfa = v;
  for (const m of ordena(p, lances(p, true))) { const x = -calma(faz(p, m), -beta, -alfa, prof + 1); if (x > alfa) alfa = x; if (alfa >= beta) break; }
  return alfa;
}
function busca(p, prof, alfa, beta) {
  if (prof <= 0) return calma(p, alfa, beta);
  const ls = lances(p);
  if (!ls.length) return emXeque(p) ? -20000 - prof : 0;
  for (const m of ordena(p, ls)) { const x = -busca(faz(p, m), prof - 1, -beta, -alfa); if (x > alfa) alfa = x; if (alfa >= beta) break; }
  return alfa;
}
const chave = (p) => p.b.join('') + p.v + '.' + p.r + '.' + p.ep;
function pensa(p, hist, nivel, ms) {
  let ls = lances(p).sort(() => Math.random() - 0.5), melhor = ls[0], nota = 0;
  if (nivel === 'facil' && Math.random() < 0.35) return { m: melhor, nota: 0 };
  fimDoTempo = Date.now() + ms; nos = 0;
  try {
    for (let prof = 1; prof <= { facil: 1, medio: 2, dificil: 6 }[nivel]; prof++) {
      const notas = []; let alfa = -1e9;
      for (const m of ls) {
        const n = faz(p, m), rep = hist[chave(n)] ? 60 : 0;
        const x = -busca(n, prof - 1, -1e9, -(alfa - 1)) - rep;
        notas.push([m, x]); if (x > alfa) alfa = x;
      }
      notas.sort((a, b) => b[1] - a[1]); ls = notas.map((n) => n[0]); [melhor, nota] = notas[0];
      if (Math.abs(nota) > 15000) break;
    }
  } catch (err) { if (!(err instanceof Tempo)) throw err; }
  return { m: melhor, nota };
}
const semForca = (b) => { const r = b.filter((x) => x && Math.abs(x) !== 6).map(Math.abs); return !r.length || (r.length === 1 && (r[0] === 2 || r[0] === 3)); };

const F = {
  1: '<circle cx="22.500" cy="14" r="6"/><path d="M15 36l4-15h7l4 15z"/>',
  2: '<path d="M14 36c0-9 8-10 7-16-3 3-6 3-8 6-3 1-5-1-4-4 2-5 5-8 8-11l1-5 5 4c8 2 11 11 10 26z"/><circle class="olho" cx="19" cy="15" r="1.300"/>',
  3: '<circle cx="22.500" cy="7" r="2.800"/><path d="M22.500 10c7 5 9 10 7 15l-3 4 2 7h-12l2-7-3-4c-2-5 0-10 7-15z"/><path class="risco" d="M22.500 15v8M18.500 19h8"/>',
  4: '<path d="M12 8h5v4h3V8h5v4h3V8h5v9l-4 3v10l3 6H13l3-6V20l-4-3z"/>',
  5: '<path d="M9 13l6 11 1-14 6.500 12L29 10l1 14 6-11-5 23H14z"/><circle cx="9" cy="12" r="2.300"/><circle cx="16" cy="8.500" r="2.300"/><circle cx="29" cy="8.500" r="2.300"/><circle cx="36" cy="12" r="2.300"/>',
  6: '<path class="risco" d="M22.500 3v9M18.500 7h8"/><path d="M22.500 12c4 0 5 4 3 8 5-6 12-1 10 5-1 4-5 6-5 11h-16c0-5-4-7-5-11-2-6 5-11 10-5-2-4-1-8 3-8z"/>',
};
// Segundo desenho, mais geométrico
const F2 = {
  1: '<circle cx="22.500" cy="16" r="6.500"/><path d="M16.500 36c0-7 2-10 6-13 4 3 6 6 6 13z"/>', 2: '<path d="M14 36V22L24 9l3 5 7 4v7l-9-1-3 5v7z"/><circle class="olho" cx="25.500" cy="17.500" r="1.400"/>',
  3: '<path d="M22.500 6L32 21l-5 7v8h-9v-8l-5-7z"/><path class="risco" d="M22.500 13v11"/>', 4: '<path d="M13 9h5v5h2.500V9h4v5H27V9h5v11h-3v16H16V20h-3z"/>',
  5: '<path d="M10 11l7 9 5.500-13L28 20l7-9-4 25H14z"/><circle cx="22.500" cy="27" r="2.500" class="olho"/>', 6: '<path d="M20.500 4h4v4h4v4h-4v4h7l3 7-5 13h-14l-5-13 3-7h7v-4h-4V8h4z"/>',
};
export const peca = (p, forma = visual.forma) => {
  const t = Math.abs(p), c = p > 0 ? 'branca' : 'preta';
  if (forma === 'letras') return `<svg class="xp ${c}" viewBox="0 0 45 45"><circle cx="22.500" cy="23" r="16.500"/><text x="22.500" y="31" text-anchor="middle">${' PCBTDR'[t]}</text></svg>`;
  return `<svg class="xp ${c}" viewBox="0 0 45 45">${(forma === 'moderno' ? F2 : F)[t]}<path d="M10 36h25v5H10z"/></svg>`;
};

// relógio: [segundos de cada um, acréscimo por lance] ou [segundos por lance, 'lance']
const RELOGIOS = { m1: [60, 0], m3: [180, 2], m5: [300, 0], m10: [600, 0], m15: [900, 10], m30: [1800, 0], l30: [30, 'lance'], l60: [60, 'lance'] };
const MIN = 60000;
// Formato inteiro do relógio. mais: acréscimo; modo: 'soma' ao relógio ou 'espera' antes de descontar;
// quando: desde já, depois de certo tempo usado ('min') ou a partir de um lance; etapas: tempo extra ao completar um lance.
function relogio(op) {
  const id = op?.relogio, t = Object.hasOwn(RELOGIOS, id) ? RELOGIOS[id] : null, n = (k, a, b, p) => { const x = Math.round(+op[k]); return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : p; };
  const pronto = (x) => ({ mais: 0, modo: 'soma', quando: 'ja', qv: 0, etapas: [], para: false, lance: false, ...x, r: [x.base, x.base], usado: [0, 0], n: [0, 0], desde: null });
  if (t) return pronto(t[1] === 'lance' ? { base: t[0] * 1000, lance: true } : { base: t[0] * 1000, mais: t[1] * 1000 });
  if (id === 't90') return pronto({ base: 90 * MIN, mais: 30000, etapas: [{ lance: 40, ms: 30 * MIN }] });
  if (id !== 'meu') return null;
  const tem = op.acr !== 'nao', quando = op.quando;
  return pronto({
    base: n('tMin', 1, 180, 10) * MIN, mais: tem ? n('acS', 1, 120, 5) * 1000 : 0, modo: op.acr === 'espera' ? 'espera' : 'soma',
    quando, qv: quando === 'min' ? n('qMin', 1, 180, 5) * MIN : quando === 'lance' ? n('qLance', 2, 100, 20) : 0,
    etapas: [[1, 'l1', 'm1', 40, 30], [2, 'l2', 'm2', 60, 15]].filter(([k]) => op.etapas >= k).map(([, l, m, a, b]) => ({ lance: n(l, 2, 150, a), ms: n(m, 1, 120, b) * MIN })), para: op.etapas > 0 && tem && op.noFim === 'para',
  });
}
function descreve(rel) {
  const min = (ms) => `${ms / MIN} min`;
  if (rel.lance) return `${rel.base / 1000} segundos por lance.`;
  const s = [`${min(rel.base)} para cada um`];
  if (rel.mais) s.push(`${rel.modo === 'espera' ? `${rel.mais / 1000} s de espera antes de o tempo descer, em cada lance` : `+${rel.mais / 1000} s por lance`}${rel.quando === 'min' ? `, só depois de a pessoa usar ${min(rel.qv)}` : rel.quando === 'lance' ? `, a partir do lance ${rel.qv}` : ''}`);
  for (const x of rel.etapas) s.push(`+${min(x.ms)} ao completar o lance ${x.lance}`);
  s.push(!rel.mais ? 'sem acréscimo: nocaute, zerou perdeu' : rel.para ? `depois do lance ${rel.etapas.at(-1).lance}, nocaute sem acréscimo` : 'zerou, perdeu');
  return `${s.join('; ')}.`;
}
const vale = (rel, k, lance) => !!rel.mais && !(rel.para && lance > rel.etapas.at(-1).lance) && (rel.quando === 'min' ? rel.usado[k] >= rel.qv : rel.quando === 'lance' ? lance >= rel.qv : true);
const folga = (rel, k) => (rel.modo === 'espera' && vale(rel, k, rel.n[k] + 1) ? rel.mais : 0);
function resta(e, agora) { const k = e.js.indexOf(e.atual), { rel } = e; return rel.r[k] + (rel.desde == null ? 0 : folga(rel, k) - (agora - rel.desde)); }
// bate o relógio: desconta o que foi usado e soma o que o formato manda
function bate(e, agora) {
  const { rel } = e, k = e.js.indexOf(e.atual), corria = rel.desde != null, sobra = resta(e, agora); let aviso;
  if (corria) rel.usado[k] += agora - rel.desde;
  rel.n[k]++;
  if (rel.lance) rel.r[k] = rel.base;
  else {
    rel.r[k] = Math.min(rel.r[k], sobra);
    if (corria && rel.modo === 'soma' && vale(rel, k, rel.n[k])) rel.r[k] += rel.mais;
    const x = rel.etapas.find((y) => y.lance === rel.n[k]); if (x) { rel.r[k] += x.ms; aviso = `Lance ${x.lance} completo: mais ${x.ms / MIN} min no seu relógio.`; }
  }
  rel.desde = agora; return aviso;
}
const hora = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; };
function esgotou(e) {
  const k = e.js.indexOf(e.atual), outro = e.js[1 - k]; e.rel.r[k] = 0; e.rel.desde = null;
  // só com o rei não se dá mate: aí o tempo esgotado vale empate
  const so = !e.p.b.some((x) => x * (k ? 1 : -1) > 0 && Math.abs(x) !== 6);
  e.fim = so ? { venceu: [], texto: 'O tempo acabou, mas só com o rei não se ganha: empate.' } : { venceu: [outro], texto: 'O tempo do outro lado acabou!', comNome: true };
}

const meu = (op) => op.relogio === 'meu', comAc = (op) => meu(op) && op.acr !== 'nao';

export default {
  id: 'xadrez', nome: 'Xadrez', cor: '#E8C9A0', min: 2, max: 2, aparelho: true, empate: true,
  volta: true,
  resumo: 'O clássico, com roque, en passant e promoção. Dá para oferecer empate.',
  regras: ['As brancas começam. Quem começa muda a cada partida.', 'Toque numa peça para ver aonde ela pode ir.', 'Roque: mova o rei duas casas para o lado da torre.', 'Peão que chega à última fileira, andando ou capturando, é promovido: você escolhe dama, torre, bispo ou cavalo.', 'Com relógio, seu tempo só corre na sua vez e começa depois do primeiro lance das brancas. “3 min + 2 s” quer dizer 3 minutos para cada um, ganhando 2 segundos a cada lance. Zerou, perdeu. Em “Montar o meu” você escolhe tempo, acréscimo, a partir de quando ele vale e tempo extra depois de certo lance.', 'Empata por afogamento, falta de peças para o mate, posição repetida três vezes, 50 lances sem captura nem peão, ou acordo.'],
  opcoes: [{ id: 'relogio', nome: 'Relógio', padrao: 'nao', valores: [['nao', 'Sem relógio'], ['m1', '1 min (bala)'], ['m3', '3 min + 2 s'], ['m5', '5 min (blitz)'], ['m10', '10 min (rápida)'], ['m15', '15 min + 10 s'], ['m30', '30 min (clássica)'], ['t90', '90 min + 30 no lance 40, + 30 s'], ['l30', '30 s por lance'], ['l60', '1 min por lance'], ['meu', 'Montar o meu']] },
    { id: 'tMin', nome: 'Tempo de cada um', tipo: 'num', padrao: 10, min: 1, max: 180, un: 'min', so: meu },
    { id: 'acr', nome: 'Acréscimo por lance', padrao: 'soma', valores: [['nao', 'Sem acréscimo (nocaute)'], ['soma', 'Soma ao relógio'], ['espera', 'Espera antes de descontar']], so: meu },
    { id: 'acS', nome: 'Quanto por lance', tipo: 'num', padrao: 5, min: 1, max: 120, un: 's', so: comAc },
    { id: 'quando', nome: 'O acréscimo vale', padrao: 'ja', valores: [['ja', 'Desde o começo'], ['min', 'Nocaute até certo minuto, depois acréscimo'], ['lance', 'A partir de certo lance']], so: comAc },
    { id: 'qMin', nome: 'Começa depois de a pessoa usar', tipo: 'num', padrao: 5, min: 1, max: 180, un: 'min', so: (op) => comAc(op) && op.quando === 'min' },
    { id: 'qLance', nome: 'Começa no lance', tipo: 'num', padrao: 20, min: 2, max: 100, un: '', so: (op) => comAc(op) && op.quando === 'lance' },
    { id: 'etapas', nome: 'Tempo extra por lances completados', padrao: 0, valores: [[0, 'Não'], [1, 'Uma vez'], [2, 'Duas vezes']], so: meu },
    { id: 'l1', nome: 'Ao completar o lance', tipo: 'num', padrao: 40, min: 2, max: 150, passo: 5, un: '', so: (op) => meu(op) && op.etapas > 0 }, { id: 'm1', nome: 'cada um ganha mais', tipo: 'num', padrao: 30, min: 1, max: 120, passo: 5, un: 'min', so: (op) => meu(op) && op.etapas > 0 },
    { id: 'l2', nome: 'Ao completar o lance', tipo: 'num', padrao: 60, min: 2, max: 150, passo: 5, un: '', so: (op) => meu(op) && op.etapas > 1 }, { id: 'm2', nome: 'cada um ganha mais', tipo: 'num', padrao: 15, min: 1, max: 120, passo: 5, un: 'min', so: (op) => meu(op) && op.etapas > 1 },
    { id: 'noFim', nome: 'Depois do último tempo extra', padrao: 'segue', valores: [['segue', 'O acréscimo continua'], ['para', 'Nocaute, sem acréscimo']], so: (op) => comAc(op) && op.etapas > 0 }, NIVEL],
  resumoOp(op) { const r = relogio(op); return r ? descreve(r) : ''; },
  confere(op) {
    if (op.relogio !== 'meu') return '';
    const r = relogio(op), [a, b] = r.etapas;
    if (b && b.lance <= a.lance) return `O segundo tempo extra precisa vir depois do lance ${a.lance}.`;
    if (r.quando === 'min' && r.mais && r.qv >= r.base + r.etapas.reduce((t, x) => t + x.ms, 0)) return 'O acréscimo começaria depois de o tempo acabar. Diminua esse minuto.';
    if (r.para && r.quando === 'lance' && r.qv > r.etapas.at(-1).lance) return 'O acréscimo começaria depois do último tempo extra, quando já é nocaute.';
    return '';
  },
  criar(js, op) {
    return { js, p: inicio(), meio: 0, hist: {}, ult: null, atual: js[0], n: 0, rel: relogio(op) };
  },
  vez: (e) => [e.atual],
  jogar(e, pid, { m }, agora) {
    if (e.rel && resta(e, agora) <= 0) return void esgotou(e);
    if (!Array.isArray(m) || !inteiro(m[0], 64) || !inteiro(m[1], 64)) erro('Jogada inválida.');
    const l = lances(e.p).find((x) => x[0] === m[0] && x[1] === m[1] && (x[2] || 0) === (m[2] || 0));
    if (!l) erro(emXeque(e.p) ? 'Seu rei está em xeque: proteja-o.' : 'Essa peça não pode ir para aí.');
    const come = e.p.b[l[1]] || l[1] === e.p.ep, peao = Math.abs(e.p.b[l[0]]) === 1;
    const aviso = e.rel ? bate(e, agora) : undefined;
    e.p = faz(e.p, l); e.ult = l; e.n++;
    if (come || peao) { e.meio = 0; e.hist = {}; } else e.meio++;
    const k = chave(e.p); e.hist[k] = (e.hist[k] || 0) + 1;
    const outro = e.js.find((x) => x !== pid);
    e.xeque = emXeque(e.p);
    if (!lances(e.p).length) e.fim = e.xeque ? { venceu: [pid], texto: 'Xeque-mate!', comNome: true } : { venceu: [], texto: 'Empate: rei afogado.' };
    else if (semForca(e.p.b)) e.fim = { venceu: [], texto: 'Empate: não há peças para dar mate.' };
    else if (e.hist[k] >= 3) e.fim = { venceu: [], texto: 'Empate: posição repetida três vezes.' };
    else if (e.meio >= 100) e.fim = { venceu: [], texto: 'Empate: 50 lances sem captura nem peão.' };
    else e.atual = outro;
    return e.fim ? undefined : aviso;
  },
  tick(e, agora) { if (!e.rel || e.rel.desde == null || resta(e, agora) > 0) return false; esgotou(e); return true; },
  // depois de desfazer um lance ou de o aparelho dormir, o relógio recomeça de onde estava
  retoma(e, agora, parado) { if (e.rel?.desde != null) e.rel.desde = parado ? Math.min(agora, e.rel.desde + parado) : agora; },
  visao: (e, pid, agora) => ({ ...(e.rel && { tempos: e.rel.r, porLance: e.rel.lance, formato: descreve(e.rel), feitos: e.rel.n, etapas: e.rel.etapas, corre: !e.fim && e.rel.desde != null ? e.js.indexOf(e.atual) : -1, resta: Math.max(0, resta(e, agora)) }), js: e.js, b: e.p.b, ult: e.ult, atual: e.atual, xeque: e.xeque, fim: e.fim, lances: !e.fim && pid === e.atual ? lances(e.p) : [] }),
  bot: (e, pid, nivel, ms = 600) => ({ m: pensa(e.p, e.hist, nivel, e.rel ? Math.min(ms, Math.max(40, e.rel.r[e.js.indexOf(pid)] / 50)) : ms).m }),
  aceitaEmpate(e, pid) { const lado = pid === e.js[0] ? 1 : -1, n = avalia(e.p) * e.p.v * lado; return n < -80 || (e.n > 60 && n < 40); },
  demora: (e, pid) => (e.rel && e.rel.r[e.js.indexOf(pid)] < 30000 ? 120 : 500),
  status(v, ctx) {
    if (v.fim) return '';
    const cor = v.atual === v.js[0] ? 'brancas' : 'pretas';
    return `${v.xeque ? '<b>Xeque!</b> ' : ''}${ctx.minhaVez && !ctx.varios ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual, true))}`} (${cor})`;
  },
  mostraDica: ({ m }, e) => ({ casas: m.slice(0, 2), txt: `Pense em mover: ${NOMES[Math.abs(e.p.b[m[0]])]} de ${casa(m[0])} para ${casa(m[1])}.` }),
  desloca(v, a) {
    const [f, t] = v.ult || []; if (f === undefined || !a.b[f] || v.b[f]) return []; // desfazer não anima
    const l = [{ alvo: `[data-k=x${t}] .xp`, de: `[data-k=x${f}]` }], p = Math.abs(a.b[f]);
    if (a.b[t]) l.push({ some: `[data-k=x${t}] .xp`, atraso: 120 }); else if (p === 1 && (f & 7) !== (t & 7)) l.push({ some: `[data-k=x${(f & 56) + (t & 7)}] .xp`, atraso: 120 });
    if (p === 6 && Math.abs(f - t) === 2) l.push({ alvo: `[data-k=x${(f + t) / 2}] .xp`, de: `[data-k=x${t > f ? t + 1 : t - 2}]`, atraso: 90 });
    return l;
  },
  desenhar(v, ctx) {
    const vira = ctx.eu === v.js[1] && !ctx.varios, { sel, promo } = ctx.local;
    const meus = ctx.minhaVez ? v.lances : [], alvos = new Set(meus.filter((m) => m[0] === sel).map((m) => m[1]));
    const rei = v.xeque ? v.b.indexOf(6 * (v.atual === v.js[0] ? 1 : -1)) : -1;
    const conta = (p) => v.b.filter((x) => x === p).length;
    const perdidas = (lado) => [5, 4, 3, 2, 1].map((t) => peca(t * lado).repeat(Math.max(0, [0, 8, 2, 2, 2, 1][t] - conta(t * lado)))).join('');
    const cima = vira ? 1 : -1, quem = v.js.indexOf(v.atual), proxima = !v.fim && v.etapas?.find((x) => x.lance > v.feitos[quem]);
    const lado = (l) => { const k = l > 0 ? 0 : 1, c = v.corre === k; return `<div class="ladoX"><div class="perdidas">${perdidas(l)}</div>${v.tempos ? `<b class="relX ${k ? 'pr' : 'br'} ${c ? 'corre' : ''}" role="timer" aria-label="Tempo das ${k ? 'pretas' : 'brancas'}" ${c ? `data-conta="${v.resta}"` : ''}>${hora(c ? v.resta : v.tempos[k])}</b>` : ''}</div>`; };
    return `${lado(cima)}<div class="tabX"><div class="xadrez">${(vira ? seq(64).reverse() : seq(64)).map((i, k) => {
      const p = v.b[i], esc2 = ((i >> 3) + (i & 7)) % 2;
      const cl = [esc2 ? 'e' : 'c', sel === i ? 'sel' : '', alvos.has(i) ? (p ? 'come' : 'alvo') : '', v.ult && (v.ult[0] === i || v.ult[1] === i) ? 'ult' : '', rei === i ? 'xeque' : '', ctx.dica?.casas?.includes(i) ? 'dicaC' : ''].join(' ');
      return `<button class="${cl}" data-k="x${i}" data-a="casa" data-x="${i}" ${ctx.minhaVez ? '' : 'aria-disabled="true"'} aria-label="${casa(i)}, ${p ? `${NOMES[Math.abs(p)]} ${p > 0 ? 'branco' : 'preto'}` : 'vazia'}">${k % 8 === 0 ? `<i class="num">${8 - (i >> 3)}</i>` : ''}${k > 55 ? `<i class="let">${'abcdefgh'[i & 7]}</i>` : ''}${p ? peca(p) : ''}</button>`;
    }).join('')}</div>
    ${promo && ctx.minhaVez ? `<div class="veu"><div class="papel promo" role="dialog" aria-label="Promoção do peão"><p><b>Promoção!</b> Seu peão vira:</p>${[5, 4, 3, 2].map((t) => `<button data-m="${jm({ m: [...promo, t] })}" aria-label="${NOMES[t]}">${peca(t * (v.atual === v.js[0] ? 1 : -1))}<small>${NOMES[t]}</small></button>`).join('')}<button class="volta" data-a="desfaz">Escolher outro lance</button></div></div>` : ''}</div>${lado(-cima)}${v.tempos ? `<p class="dica formatoR">${v.formato}${proxima ? ` <b>Faltam ${proxima.lance - v.feitos[quem]} lance${proxima.lance - v.feitos[quem] === 1 ? '' : 's'} para ${v.atual === v.js[0] ? 'as brancas' : 'as pretas'} ganharem +${proxima.ms / MIN} min.</b>` : ''}</p>` : ''}`;
  },
  acoes: {
    desfaz(ctx) { ctx.local.promo = ctx.local.sel = null; ctx.redesenhar(); },
    casa(ctx, x, v) {
      if (!ctx.minhaVez) return;
      const i = +x, { sel } = ctx.local, m = v.lances.filter((l) => l[0] === sel && l[1] === i);
      ctx.local.promo = null;
      if (m.length > 1) { ctx.local.promo = [sel, i]; return ctx.redesenhar(); }
      if (m.length) { ctx.local.sel = null; return ctx.jogar({ m: m[0] }); }
      ctx.local.sel = v.lances.some((l) => l[0] === i) && sel !== i ? i : null;
      ctx.redesenhar();
    },
  },
};
