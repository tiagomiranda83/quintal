import { NIVEL, erro, esc, jm, seq, sorteia } from '../util.js?v=0867dbbc';

// Regras brasileiras: tabuleiro 8x8, dama voadora, captura obrigatória e pela maioria.
// Casas 0..63. Peças: 1 pedra / 2 dama de quem começa; -1 / -2 do outro lado.
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const dentro = (l, c) => l >= 0 && l < 8 && c >= 0 && c < 8;
const s = Math.sign;

function capturas(b, de) {
  const p = b[de], lado = s(p), saida = [];
  const segue = (pos, caminho, presas) => {
    const l0 = pos >> 3, c0 = pos & 7;
    let achou = false;
    const livre = (l, c) => dentro(l, c) && (!b[l * 8 + c] || l * 8 + c === de);
    for (const [dl, dc] of DIAG) {
      let l = l0 + dl, c = c0 + dc;
      if (Math.abs(p) === 2) while (livre(l, c)) { l += dl; c += dc; }
      if (!dentro(l, c)) continue;
      const v = l * 8 + c;
      if (v === de || s(b[v]) !== -lado || presas.includes(v)) continue;
      l += dl; c += dc;
      while (livre(l, c)) {
        achou = true;
        segue(l * 8 + c, [...caminho, l * 8 + c], [...presas, v]);
        if (Math.abs(p) === 1) break;
        l += dl; c += dc;
      }
    }
    if (!achou && presas.length) saida.push({ caminho, presas });
  };
  segue(de, [de], []);
  return saida;
}
export function lancesDe(b, lado) {
  let caps = [];
  for (let i = 0; i < 64; i++) if (s(b[i]) === lado) caps.push(...capturas(b, i));
  if (caps.length) { const m = Math.max(...caps.map((x) => x.presas.length)); return caps.filter((x) => x.presas.length === m); }
  const r = [];
  for (let i = 0; i < 64; i++) {
    if (s(b[i]) !== lado) continue;
    const l0 = i >> 3, c0 = i & 7;
    for (const [dl, dc] of DIAG) {
      if (Math.abs(b[i]) === 1 && dl !== -lado) continue; // quem começa sobe o tabuleiro
      let l = l0 + dl, c = c0 + dc;
      while (dentro(l, c) && !b[l * 8 + c]) {
        r.push({ caminho: [i, l * 8 + c], presas: [] });
        if (Math.abs(b[i]) === 1) break;
        l += dl; c += dc;
      }
    }
  }
  return r;
}
export function aplica(b, { caminho, presas }) {
  const n = [...b], de = caminho[0], para = caminho.at(-1);
  let p = n[de];
  n[de] = 0; presas.forEach((x) => { n[x] = 0; });
  if (p === 1 && para < 8) p = 2;
  if (p === -1 && para >= 56) p = -2;
  n[para] = p;
  return n;
}
function avalia(b, lado) {
  let n = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p) continue;
    const l = i >> 3, c = i & 7;
    n += p === 1 ? 100 + (7 - l) * 3 + (l === 7 ? 8 : 0) : p === -1 ? -100 - l * 3 - (l === 0 ? 8 : 0) : p * 160;
    if (c > 1 && c < 6 && l > 1 && l < 6) n += s(p) * 3;
  }
  return n * lado;
}
function busca(b, lado, prof, alfa, beta) {
  const ls = lancesDe(b, lado);
  if (!ls.length) return -9000 - prof;
  if (prof <= 0 && !ls[0].presas.length) return avalia(b, lado);
  if (prof < -6) return avalia(b, lado);
  for (const m of ls) {
    const v = -busca(aplica(b, m), -lado, prof - 1, -beta, -alfa);
    if (v > alfa) alfa = v;
    if (alfa >= beta) break;
  }
  return alfa;
}
const inicio = () => seq(64).map((i) => ((i >> 3) + (i & 7)) % 2 === 0 ? 0 : (i >> 3) < 3 ? -1 : (i >> 3) > 4 ? 1 : 0);
const lado = (e, pid) => (pid === e.js[0] ? 1 : -1);

export default {
  id: 'damas', nome: 'Damas', cor: '#FF8477', min: 2, max: 2, aparelho: true,
  empate: true,
  volta: true,
  resumo: 'Regras brasileiras: comer é obrigatório, e a dama anda a diagonal toda.',
  regras: ['As pedras andam uma casa na diagonal, só para a frente.', 'Se der para comer, tem que comer — e pelo caminho que come mais peças. Pedra também come para trás.', 'Chegou à última linha, virou dama. A dama anda e come de longe.', 'Perde quem ficar sem peças ou sem jogada. Vinte lances de cada lado só com damas, sem comer, dá empate.'],
  opcoes: [NIVEL],
  criar: (js) => ({ js, b: inicio(), atual: js[0], parado: 0, ult: [], hist: {} }),
  vez: (e) => [e.atual],
  jogar(e, pid, { caminho }) {
    const l = lancesDe(e.b, lado(e, pid));
    const m = Array.isArray(caminho) && l.find((x) => x.caminho.join() === caminho.join());
    if (!m) erro(l[0]?.presas.length ? 'Você precisa comer — e pelo caminho que come mais.' : 'Essa peça não pode ir para aí.');
    const eraDama = Math.abs(e.b[m.caminho[0]]) === 2;
    e.b = aplica(e.b, m); e.ult = m.caminho;
    e.parado = eraDama && !m.presas.length ? e.parado + 1 : 0;
    const outro = e.js.find((p) => p !== pid);
    if (!e.parado) e.hist = {};
    const chave = e.b.join('') + outro; e.hist[chave] = (e.hist[chave] || 0) + 1;
    if (!lancesDe(e.b, lado(e, outro)).length) e.fim = { venceu: [pid] };
    else if (e.parado >= 40 || e.hist[chave] >= 3) e.fim = { venceu: [], texto: 'Empate!' };
    else e.atual = outro;
  },
  visao: ({ hist, ...e }, pid) => ({ ...e, lances: !e.fim && pid === e.atual ? lancesDe(e.b, lado(e, pid)) : [] }),
  bot(e, pid, nivel) {
    const L = lado(e, pid), ls = lancesDe(e.b, L);
    if (ls.length === 1) return { caminho: ls[0].caminho };
    if (nivel === 'facil' && Math.random() < 0.5) return { caminho: sorteia(ls).caminho };
    const prof = { facil: 1, medio: 3, dificil: 6 }[nivel];
    const outro = e.js.find((p) => p !== pid);
    const notas = ls.map((m) => {
      const n = aplica(e.b, m);
      return [m, -busca(n, -L, prof - 1, -1e9, 1e9) - (e.hist[n.join('') + outro] || 0) * 40];
    });
    const max = Math.max(...notas.map((n) => n[1]));
    return { caminho: sorteia(notas.filter((n) => n[1] === max))[0].caminho };
  },
  aceitaEmpate(e, pid) { const n = avalia(e.b, lado(e, pid)); return n < -90 || (e.parado > 12 && n < 60); },
  mostraDica: (m) => ({ casas: m.caminho, txt: 'Experimente este caminho.' }),
  desloca(v, a) {
    const c = v.ult; if (c.length < 2 || !a.b[c[0]] || String(a.b) === String(v.b) || (v.b[c[0]] && c[0] !== c.at(-1))) return [];
    return [{ alvo: `[data-k=d${c.at(-1)}] .pedra`, de: `[data-k=d${c[0]}]`, via: c.slice(1, -1).map((i) => `[data-k=d${i}]`) }, ...a.b.flatMap((p, i) => (p && !v.b[i] && i !== c[0] ? [{ some: `[data-k=d${i}] .pedra`, atraso: 160 }] : []))];
  },
  desenhar(v, ctx) {
    const vira = ctx.eu === v.js[1] && !ctx.varios, cam = ctx.local.cam || [];
    const possiveis = ctx.minhaVez ? v.lances : [];
    const come = possiveis[0]?.presas.length;
    const seguem = possiveis.filter((m) => cam.every((x, i) => m.caminho[i] === x));
    const pegaveis = new Set(possiveis.map((m) => m.caminho[0]));
    const alvos = new Set(cam.length ? seguem.map((m) => m.caminho[cam.length]) : []);
    const peca = (i) => {
      const p = cam.length > 1 ? (i === cam[0] ? 0 : i === cam.at(-1) ? v.b[cam[0]] : v.b[i]) : v.b[i];
      if (!p) return '';
      const j = ctx.jog(v.js[p > 0 ? 0 : 1]);
      return `<b data-av="${esc(j.avatar)}" class="pedra ${Math.abs(p) === 2 ? 'dama' : ''}" style="--cor:${j.cor}">${Math.abs(p) === 2 ? '<svg viewBox="0 0 24 24"><path d="M4 18h16l1.5-10-5 3.5L12 5l-4.500 6.500-5-3.500z"/></svg>' : ''}</b>`;
    };
    return `<div class="damas">${(vira ? seq(64).reverse() : seq(64)).map((i) => {
      const escura = ((i >> 3) + (i & 7)) % 2 === 1;
      if (!escura) return '<span></span>';
      const cl = [cam.includes(i) ? 'sel' : '', alvos.has(i) ? 'alvo' : '', !cam.length && come && pegaveis.has(i) ? 'deve' : '', v.ult.includes(i) ? 'ult' : '', ctx.dica?.casas?.includes(i) ? 'dicaC' : ''].join(' ');
      const p = v.b[i];
      return `<button class="${cl}" data-k="d${i}" data-a="casa" data-x="${i}" ${ctx.minhaVez ? '' : 'aria-disabled="true"'} aria-label="${String.fromCharCode(65 + (i & 7))}${8 - (i >> 3)}, ${p ? (Math.abs(p) === 2 ? 'dama de ' : 'pedra de ') : 'vazia'}${p ? esc(ctx.nome(v.js[p > 0 ? 0 : 1])) : ''}">${peca(i)}</button>`;
    }).join('')}</div>${come ? '<p class="dica">Tem peça para comer. É obrigatório!</p>' : ''}`;
  },
  acoes: {
    casa(ctx, x, v) {
      if (!ctx.minhaVez) return;
      const i = +x, cam = ctx.local.cam || [];
      const seguem = v.lances.filter((m) => cam.every((y, k) => m.caminho[k] === y));
      if (cam.length && seguem.some((m) => m.caminho[cam.length] === i)) {
        const novo = [...cam, i], pronto = v.lances.find((m) => m.caminho.join() === novo.join());
        ctx.local.cam = pronto ? null : novo;
        return pronto ? ctx.jogar({ caminho: novo }) : ctx.redesenhar();
      }
      ctx.local.cam = v.lances.some((m) => m.caminho[0] === i) && cam[0] !== i ? [i] : null;
      ctx.redesenhar();
    },
  },
};
