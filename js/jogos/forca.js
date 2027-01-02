import { NIVEL, erro, esc, jm, proximo, semAcento, sorteia } from '../util.js?v=b359f558';
import { PALAVRAS } from '../dados/palavras.js?v=b359f558';
import { estranha, exige } from '../dicionario.js?v=b359f558';

const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const FREQ = [...'AEORISNTDCMLUPVGBHFQZJXYKW'];
const BALOES = 6;
const unicas = (pal) => new Set([...semAcento(pal)].filter((c) => ABC.includes(c)));
const faltam = (e) => [...unicas(e.pal)].filter((c) => !e.letras.includes(c));
const banco = () => { const dica = sorteia(Object.keys(PALAVRAS)); return { dica, pal: sorteia(PALAVRAS[dica]) }; };

function novaRonda(e) {
  e.letras = []; e.erros = 0; e.resultado = null; e.ultimo = null;
  if (e.modo === 'gente') {
    e.mestre = e.js[(e.ronda - 1) % e.js.length]; e.fase = 'escolher'; e.pal = e.dica = '';
    e.atual = proximo(e.js, e.mestre);
  } else {
    let b; do b = banco(); while (e.usadas.includes(b.pal));
    Object.assign(e, b); e.usadas.push(b.pal); e.fase = 'jogo';
    e.atual = e.js[(e.ronda - 1) % e.js.length];
  }
}
const passa = (e, pid) => { let p = proximo(e.js, pid); if (p === e.mestre) p = proximo(e.js, p); return p; };
function acabaRonda(e, agora, resultado) { e.fase = 'mostra'; e.resultado = resultado; e.ate = agora + 6000; }

export default {
  dicionario: true, id: 'forca', nome: 'Forca dos balões', cor: '#FF9CCB', min: 1, max: 12, aparelho: true,
  // com uma pessoa escolhendo, só ela pode ver a palavra
  sigilo: (e, de, para) => e.modo === 'gente' && (de === null ? e.fase === 'escolher' : e.mestre === de || e.mestre === para),
  resumo: 'Descubram a palavra antes que os seis balões estourem.',
  regras: ['Na sua vez, escolha uma letra. Acertou, ganha um ponto por letra revelada e continua.', 'Errou, estoura um balão e a vez passa.', 'Pode chutar a palavra inteira: acertando, leva um ponto por letra escondida e mais dois. Errando, estoura um balão.', 'No modo “alguém escolhe”, cada pessoa escolhe uma palavra do dicionário por rodada e ganha 3 pontos se ninguém descobrir.'],
  opcoes: [
    { id: 'modo', nome: 'Quem escolhe a palavra', padrao: 'pc', valores: [['pc', 'O site'], ['gente', 'Uma pessoa por rodada']] },
    { id: 'rondas', nome: 'Rodadas', padrao: 3, valores: [[1, '1'], [3, '3'], [5, '5']], ajuda: 'Com uma pessoa escolhendo, são tantas rodadas quantas pessoas.' }, NIVEL,
  ],
  criar(js, op) {
    const modo = js.length > 1 ? op.modo : 'pc';
    const e = { js, modo, ronda: 1, rondas: modo === 'gente' ? js.length : op.rondas, pts: Object.fromEntries(js.map((p) => [p, 0])), usadas: [], mestre: null };
    novaRonda(e);
    return e;
  },
  vez: (e) => (e.fase === 'escolher' ? [e.mestre] : e.fase === 'jogo' ? [e.atual] : []),
  jogar(e, pid, m, agora) {
    if (e.fase === 'escolher') {
      const pal = String(m.pal ?? '').trim().replace(/\s+/g, ' ').toLowerCase(), dica = String(m.dica ?? '').trim().slice(0, 40);
      if (pal.length > 24 || !/^[a-zà-úçü\- ]+$/.test(pal)) erro('Use só letras, até 24.');
      if (unicas(pal).size < 2) erro('Escolha uma palavra com pelo menos duas letras diferentes.');
      exige(); const x = estranha(pal); if (x) erro(`“${x}” não está no dicionário. Escolha uma palavra que exista.`);
      Object.assign(e, { pal, dica, fase: 'jogo' });
      return;
    }
    if (m.chute !== undefined) {
      const chute = semAcento(String(m.chute)).replace(/[^A-Z]/g, '');
      if (!chute) erro('Escreva a palavra inteira.');
      if (chute === semAcento(e.pal).replace(/[^A-Z]/g, '')) {
        e.pts[pid] += faltam(e).length + 2;
        e.letras.push(...faltam(e)); e.ultimo = { pid, txt: 'descobriu a palavra!' };
        return void acabaRonda(e, agora, 'acertou');
      }
      exige(); const x = estranha(m.chute); if (x) erro(`“${x.slice(0, 24)}” não está no dicionário. Você não perdeu balão.`);
      e.ultimo = { pid, txt: `chutou ${chute.slice(0, 24)} e errou` }; e.erros++; e.atual = passa(e, pid);
    } else {
      const l = String(m.l ?? '');
      if (!ABC.includes(l)) erro('Letra inválida.');
      if (e.letras.includes(l)) erro('Essa letra já foi.');
      e.letras.push(l);
      const n = [...semAcento(e.pal)].filter((c) => c === l).length;
      if (n) {
        e.pts[pid] += n; e.ultimo = { pid, txt: `achou ${l}` };
        if (!faltam(e).length) return void acabaRonda(e, agora, 'acertou');
      } else { e.ultimo = { pid, txt: `disse ${l}, que não tem` }; e.erros++; e.atual = passa(e, pid); }
    }
    if (e.erros >= BALOES) { if (e.mestre) e.pts[e.mestre] += 3; acabaRonda(e, agora, 'estourou'); }
  },
  tick(e, agora) {
    if (e.fase !== 'mostra' || agora < e.ate) return false;
    if (e.ronda >= e.rondas) {
      const max = Math.max(...Object.values(e.pts));
      e.fim = { venceu: max > 0 ? e.js.filter((p) => e.pts[p] === max) : [], texto: max > 0 ? null : 'Os balões ganharam desta vez.' };
    } else { e.ronda++; novaRonda(e); }
    return true;
  },
  visao({ pal, usadas, ate, ...e }, pid) {
    const aberta = e.fase === 'mostra' || e.fim || pid === e.mestre;
    return { ...e, sabe: aberta && e.fase === 'jogo', casas: [...pal].map((c) => { const s = semAcento(c); return !ABC.includes(s) ? { c, fixo: true } : aberta || e.letras.includes(s) ? { c: c.toUpperCase(), falta: !e.letras.includes(s) } : { c: '' }; }) };
  },
  bot(e, pid, nivel) {
    if (e.fase === 'escolher') return banco();
    const livres = FREQ.filter((l) => !e.letras.includes(l));
    if (nivel === 'facil') return { l: sorteia(livres.slice(0, 12)) };
    const s = semAcento(e.pal), mask = [...s].map((c) => (e.letras.includes(c) || !ABC.includes(c) ? c : '?')).join('');
    const cabe = (w) => { const x = semAcento(w); return x.length === mask.length && [...x].every((c, i) => (mask[i] === '?' ? ABC.includes(c) && !e.letras.includes(c) : mask[i] === c)); };
    const poss = nivel === 'dificil' ? (PALAVRAS[e.dica] || []).filter(cabe) : [];
    if (poss.length === 1) return { chute: poss[0] };
    if (poss.length) { const conta = (l) => poss.filter((w) => semAcento(w).includes(l)).length; return { l: livres.sort((a, b) => conta(b) - conta(a))[0] }; }
    return { l: sorteia(livres.slice(0, 3)) };
  },
  demora: () => 1500 + Math.random() * 900,
  status(v, ctx) {
    if (v.fim) return '';
    if (v.fase === 'escolher') return ctx.minhaVez ? 'Escolha a palavra desta rodada' : `${esc(ctx.nome(v.mestre))} está escolhendo a palavra`;
    if (v.fase === 'mostra') return v.resultado === 'acertou' ? 'Palavra descoberta!' : 'Estouraram todos os balões!';
    return `${v.ultimo ? `${esc(ctx.nome(v.ultimo.pid))} ${esc(v.ultimo.txt)}. ` : ''}${ctx.minhaVez ? 'Sua vez' : `Vez de ${esc(ctx.nome(v.atual))}`}`;
  },
  pontos: (v) => v.pts,
  desenhar(v, ctx) {
    if (v.fase === 'escolher') {
      return ctx.minhaVez ? `<form class="papel formulario" data-f="palavra"><label>Palavra<input name="pal" data-k="pal" maxlength="24" autocomplete="off" required></label>
        <label>Dica para os outros<input name="dica" data-k="dica" maxlength="40" autocomplete="off" placeholder="Ex.: fruta"></label><button class="bt">Usar esta palavra</button></form>` : '<p class="dica">A palavra já vem.</p>';
    }
    const cores = ['#FF5A4E', '#FFC21A', '#2F7BFF', '#FF6FB5', '#8A4DFF', '#12B5C9'];
    const baloes = cores.map((c, i) => {
      const x = 35 + i * 46, y = [44, 30, 48, 34, 46, 32][i], estourou = i < v.erros;
      return estourou ? `<g class="${ctx.novo && i === v.erros - 1 ? 'estouro' : ''}"><path d="M${x - 14} ${y - 10}l8 7M${x + 14} ${y - 10}l-8 7M${x} ${y - 18}v9M${x - 12} ${y + 12}l7-6M${x + 12} ${y + 12}l-7-6" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g>`
        : `<g><path d="M${x} ${y + 25}Q${x + 6} ${y + 50} 150 128" stroke="#fff" stroke-width="1.500" fill="none"/><ellipse cx="${x}" cy="${y}" rx="19" ry="24" fill="${c}"/><path d="M${x} ${y + 23}l-5 7h10z" fill="${c}"/><ellipse cx="${x - 7}" cy="${y - 9}" rx="4" ry="6" fill="#fff" opacity=".55"/></g>`;
    }).join('');
    const pals = [[]]; v.casas.forEach((c) => (c.c === ' ' ? pals.push([]) : pals.at(-1).push(c)));
    return `<svg class="baloes" viewBox="0 0 300 134" role="img" aria-label="${BALOES - v.erros} balões inteiros">${baloes}</svg>
      <p class="tema">Rodada ${v.ronda} de ${v.rondas}. ${v.dica ? `Dica: <b>${esc(v.dica)}</b>` : 'Sem dica'}</p>
      <div class="palavra" aria-label="Palavra">${pals.map((p) => `<span>${p.map((c) => `<i class="${c.fixo ? 'fixo' : ''} ${c.falta ? 'falta' : ''}">${esc(c.c) || '&nbsp;'}</i>`).join('')}</span>`).join('')}</div>
      ${v.sabe ? '<p class="dica">Só você está vendo a palavra. Bico calado!</p>' : ''}
      ${v.fase === 'jogo' && !v.sabe && !v.fim ? `<div class="teclado">${ABC.map((l) => `<button data-k="l${l}" data-m="${jm({ l })}" ${v.letras.includes(l) ? `disabled class="${v.casas.some((c) => semAcento(c.c) === l) ? 'tem' : 'nao'}"` : ''} ${ctx.minhaVez ? '' : 'aria-disabled="true"'}>${l}</button>`).join('')}</div>
      ${ctx.minhaVez ? '<form class="linha" data-f="chute"><input name="chute" data-k="chute" maxlength="30" autocomplete="off" aria-label="Chutar a palavra inteira" placeholder="Já sabe? Escreva aqui"><button class="bt claro">Chutar palavra</button></form>' : ''}` : ''}`;
  },
  acoes: {
    palavra(ctx, d) { ctx.jogar({ pal: d.pal, dica: d.dica }); },
    chute(ctx, d) { ctx.jogar({ chute: d.chute }); },
  },
  tecla(ctx, v, k) { const l = semAcento(k); if (v.fase === 'jogo' && ctx.minhaVez && ABC.includes(l) && !v.letras.includes(l)) ctx.jogar({ l }); },
};
