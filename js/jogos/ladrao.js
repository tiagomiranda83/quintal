import { NIVEL, acaso, erro, esc, inteiro, jm, seq, sorteia } from '../util.js?v=b359f558';

// 25 lugares numa cidade 5x5; RUAS diz quem é vizinho de quem.
const LUGARES = [['🗼', 'Farol'], ['🏖️', 'Praia'], ['🍦', 'Sorveteria'], ['⚓', 'Porto'], ['🏰', 'Castelo'], ['🏨', 'Hotel'], ['🏫', 'Escola'], ['🥖', 'Padaria'], ['🏦', 'Banco'], ['🎡', 'Parque'], ['🚉', 'Estação'], ['📚', 'Biblioteca'], ['⛲', 'Praça'], ['🏛️', 'Museu'], ['🍕', 'Pizzaria'], ['🚜', 'Fazenda'], ['🛒', 'Mercado'], ['🎬', 'Cinema'], ['🏥', 'Hospital'], ['📮', 'Correio'], ['🦆', 'Lago'], ['🎪', 'Circo'], ['🏟️', 'Estádio'], ['🍉', 'Feira'], ['🔧', 'Oficina']];
const JEITO = [[0, 6], [4, -3], [-2, 5], [3, -2], [-3, 6], [2, 0], [-3, 3], [4, -3], [-2, 4], [0, -4], [-1, 2], [3, 4], [0, 0], [-3, -3], [2, 3], [2, -2], [-4, -4], [3, 3], [2, -3], [-1, 4], [3, -5], [0, 1], [-3, -4], [4, 0], [-3, -5]];
export const POS = seq(25).map((i) => [10 + (i % 5) * 20 + JEITO[i][0] * 0.9, 9 + ((i / 5) | 0) * 20 + JEITO[i][1] * 0.35]);
const FORA = ['1-6', '7-8', '9-14', '10-15', '11-12', '17-18', '16-21', '13-18', '22-23'], MAIS = ['0-6', '3-9', '8-12', '12-16', '18-24', '15-21', '2-6', '17-23'];
export const RUAS = [...seq(25).flatMap((i) => [...(i % 5 < 4 ? [[i, i + 1]] : []), ...(i < 20 ? [[i, i + 5]] : [])]).filter((r) => !FORA.includes(r.join('-'))), ...MAIS.map((r) => r.split('-').map(Number))];
export const VIZ = seq(25).map((i) => RUAS.filter((r) => r.includes(i)).map(([a, b]) => (a === i ? b : a)));
const DIST = seq(25).map((o) => { const d = Array(25).fill(99); d[o] = 0; const f = [o]; for (const x of f) for (const y of VIZ[x]) if (d[y] === 99) { d[y] = d[x] + 1; f.push(y); } return d; });
const aparece = (rodada) => rodada % 4 === 0;
// o ladrão corre mais de uma rua por vez, sem passar por policial
const corre = (de, pol, passos) => { let v = new Set(de); for (let k = 0; k < passos; k++) v = new Set([...v].flatMap((x) => [x, ...VIZ[x]]).filter((x) => !pol.includes(x))); return [...v]; };
const destinos = (e) => (e.turno === -1 ? corre([e.ladrao], e.pol, e.passos) : [e.pol[e.turno], ...VIZ[e.pol[e.turno]]].filter((x) => !e.pol.some((p, k) => p === x && k !== e.turno)));
const quem = (e) => (e.turno === -1 ? e.bandido : e.donos[e.turno]);

export default {
  id: 'ladrao', nome: 'Polícia e ladrão', cor: '#7FD1AE', min: 2, max: 5, aparelho: true,
  // entre policiais não há segredo; só quando o ladrão pega ou larga o celular
  sigilo: (e, de, para) => (de === null ? para === e.bandido : de === e.bandido || para === e.bandido),
  resumo: 'Um foge escondido pelo mapa; os outros cercam. O ladrão só aparece a cada quatro rodadas.',
  regras: ['Uma pessoa é o ladrão; as outras comandam a polícia. O papel de ladrão muda a cada partida.', 'Cada policial anda uma rua por vez, ou fica parado.', 'O ladrão corre até duas ruas de uma vez (quatro, se houver três policiais ou mais), mas não passa por um policial.', 'A polícia não vê o ladrão. Ele aparece no mapa a cada quatro rodadas.', 'Se um policial entrar no lugar onde o ladrão está, prendeu!', 'O ladrão ganha se escapar até o fim da última rodada.'],
  opcoes: [
    { id: 'rodadas', nome: 'Rodadas', padrao: 8, valores: [[8, '8'], [12, '12 (difícil para o ladrão)']] },
    { id: 'dica', nome: 'Mostrar onde o ladrão pode estar', padrao: true, valores: [[true, 'Sim'], [false, 'Não']] }, NIVEL,
  ],
  criar(js, op) {
    const [bandido, ...tiras] = js, total = Math.max(2, tiras.length), pol = [12, 5, 19, 22].slice(0, total);
    const longe = seq(25).filter((x) => pol.every((p) => DIST[p][x] > 1));
    return { js, bandido, donos: seq(total).map((k) => tiras[k % tiras.length]), pol, ladrao: sorteia(longe), pode: longe, rodada: 1, total: op.rodadas, passos: total === 2 ? 2 : 4, dica: op.dica, turno: -1, visto: null, ult: null };
  },
  vez: (e) => [quem(e)],
  jogar(e, pid, { x }) {
    if (!inteiro(x, 25) || !destinos(e).includes(x)) erro('Não há rua até aí.');
    if (e.turno === -1) {
      e.ladrao = x;
      e.pode = corre(e.pode, e.pol, e.passos);
      if (aparece(e.rodada)) { e.visto = { x, rodada: e.rodada }; e.pode = [x]; }
      e.turno = 0; e.ult = { ladrao: true };
      return;
    }
    e.pol[e.turno] = x; e.ult = { pid, x, k: e.turno }; e.pode = e.pode.filter((p) => p !== x);
    if (x === e.ladrao) { e.fim = { venceu: e.js.filter((p) => p !== e.bandido), texto: `Preso: ${LUGARES[x][1]}!`, preso: true }; return; }
    if (++e.turno === e.pol.length) {
      e.turno = -1;
      if (e.rodada === e.total) e.fim = { venceu: [e.bandido], texto: 'O ladrão escapou!' }; else e.rodada++;
    }
  },
  visao(e, pid) {
    const sou = pid === e.bandido, ve = sou || e.fim;
    return { js: e.js, bandido: e.bandido, donos: e.donos, pol: e.pol, rodada: e.rodada, total: e.total, turno: e.turno, visto: e.visto, ult: e.ult, fim: e.fim, ladrao: ve ? e.ladrao : null, pode: !ve && e.dica ? e.pode : null, vai: !e.fim && pid === quem(e) ? destinos(e) : [] };
  },
  bot(e, pid, nivel) {
    const op = destinos(e);
    if (nivel === 'facil' && acaso(10) < 4) return { x: sorteia(op) };
    if (e.turno === -1) {
      const nota = (x) => { const ds = e.pol.map((p) => DIST[p][x]).sort((a, b) => a - b); return Math.min(ds[0], 4) * 10 + ds[1] * 2 + VIZ[x].length + (ds[0] <= 1 ? -40 : 0) + Math.random() * 6; };
      return { x: op.map((x) => [nota(x), x]).sort((a, b) => b[0] - a[0])[0][1] };
    }
    const outros = e.pol.filter((_, k) => k !== e.turno);
    const nota = (x) => {
      const cobre = e.pode.reduce((n, p) => n + Math.min(DIST[x][p], ...outros.map((o) => DIST[o][p] + 0.5)), 0) / e.pode.length;
      return -cobre * 10 - (e.pode.reduce((n, p) => n + DIST[x][p], 0) / e.pode.length) * 3 + (e.pode.includes(x) ? 8 / e.pode.length : 0) + Math.random();
    };
    return { x: op.map((x) => [nota(x), x]).sort((a, b) => b[0] - a[0])[0][1] };
  },
  demora: () => 1200,
  status(v, ctx) {
    if (v.fim) return '';
    const sou = ctx.eu === v.bandido, faltam = 4 - (v.rodada % 4 || 4);
    const r = `Rodada ${v.rodada} de ${v.total}. `;
    if (v.turno === -1) return r + (ctx.minhaVez ? `Fuja! ${faltam ? `Você aparece daqui a ${faltam} rodada${faltam > 1 ? 's' : ''}.` : 'Nesta rodada você vai aparecer.'}` : `${esc(ctx.nome(v.bandido, true))} está fugindo…`);
    return r + (ctx.minhaVez ? `Mova o policial ${v.turno + 1}` : `${esc(ctx.nome(v.donos[v.turno]))} ${sou ? 'está te procurando' : `move o policial ${v.turno + 1}`}`);
  },
  desenhar(v, ctx) {
    const sou = ctx.eu === v.bandido;
    const ruas = RUAS.map(([a, b]) => `<path d="M${POS[a].join(' ')}L${POS[b].join(' ')}"/>`).join('');
    const nos = LUGARES.map(([em, nome], i) => {
      const k = v.pol.indexOf(i), vai = ctx.minhaVez && v.vai.includes(i), aqui = v.ladrao === i, visto = !sou && !v.fim && v.visto?.x === i;
      const cl = [vai ? 'vai' : '', v.pode?.includes(i) ? 'suspeito' : '', k >= 0 ? 'pol' : '', aqui ? 'lad' : '', visto ? 'visto' : '', k === v.turno && k >= 0 && !v.fim ? 'ativo' : ''].join(' ');
      return `<button class="${cl}" style="left:${POS[i][0]}%;top:${POS[i][1]}%" data-k="n${i}" ${vai ? `data-m="${jm({ x: i })}"` : 'aria-disabled="true"'} aria-label="${nome}${k >= 0 ? `, policial ${k + 1}` : ''}${aqui ? ', ladrão' : ''}${v.pode?.includes(i) ? ', o ladrão pode estar aqui' : ''}"><span>${em}</span>${k >= 0 ? `<b style="--cor:${ctx.jog(v.donos[k]).cor}">👮<i>${k + 1}</i></b>` : aqui ? '<b class="l">🦹</b>' : ''}<small>${nome}</small></button>`;
    }).join('');
    return `<div class="cidadeM"><svg viewBox="0 0 100 100" aria-hidden="true">${ruas}</svg>${nos}</div>
      <p class="dica">${v.fim ? '' : sou ? 'Você é o ladrão 🦹. A polícia não sabe onde você está.' : `${v.visto ? `Visto na rodada ${v.visto.rodada}: <b>${LUGARES[v.visto.x][1]}</b>. ` : 'Ele aparece na rodada 4. '}${v.pode ? 'Os lugares em amarelo são onde ele pode estar.' : ''}`}</p>`;
  },
};
