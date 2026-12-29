import { embaralha, erro, esc, jm, lista, sorteia } from '../util.js?v=5e5e4bf9';

export const PAPEIS = {
  vilao: ['🐺', 'Lobo', 'De noite, escolha quem vai sair do jogo. De dia, disfarce.'],
  anjo: ['😇', 'Anjo', 'De noite, escolha quem proteger. Pode ser você.'],
  detetive: ['🕵️', 'Detetive', 'De noite, investigue uma pessoa e descubra se ela é lobo.'],
  povo: ['🧑‍🌾', 'Morador', 'Preste atenção em todo mundo e vote de dia para achar os lobos.'],
};
const vivos = (e) => e.js.filter((p) => !e.fora[p]);
const lobos = (e) => vivos(e).filter((p) => e.papel[p] === 'vilao');
const maisVotado = (votos) => {
  const n = {}; Object.values(votos).forEach((v) => { if (v !== 'nulo') n[v] = (n[v] || 0) + 1; });
  const max = Math.max(0, ...Object.values(n)), top = Object.keys(n).filter((p) => n[p] === max);
  return { top, max, n };
};
function acabou(e) {
  const l = lobos(e).length, v = vivos(e).length;
  if (!l) e.fim = { venceu: e.js.filter((p) => e.papel[p] !== 'vilao'), texto: 'A cidade venceu!' };
  else if (l * 2 >= v) e.fim = { venceu: e.js.filter((p) => e.papel[p] === 'vilao'), texto: lobos(e).length > 1 ? 'Os lobos venceram!' : 'O lobo venceu!' };
  return !!e.fim;
}
const fase = (e, f, agora, dur) => { e.fase = f; e.atos = {}; e.ate = dur ? agora + dur : null; };

function amanhece(e, agora, op) {
  const ataques = {}, protegidos = [];
  for (const p of vivos(e)) {
    const a = e.atos[p];
    if (e.papel[p] === 'vilao') ataques[p] = a;
    if (e.papel[p] === 'anjo') protegidos.push(a);
    if (e.papel[p] === 'detetive') e.pistas.push({ quem: a, lobo: e.papel[a] === 'vilao' });
  }
  const alvo = sorteia(maisVotado(ataques).top);
  if (protegidos.includes(alvo)) e.noticia = { tipo: 'salvo' };
  else { e.fora[alvo] = 'noite'; e.noticia = { tipo: 'saiu', quem: alvo }; }
  if (!acabou(e)) fase(e, 'dia', agora, e.conversa);
}
function apura(e, agora) {
  const { top, max, n } = maisVotado(e.atos);
  e.votacao = { ...e.atos };
  if (top.length === 1 && max > 0) { e.fora[top[0]] = 'voto'; e.noticia = { tipo: 'votado', quem: top[0], n: n[top[0]] }; }
  else e.noticia = { tipo: 'empate' };
  if (!acabou(e)) { e.noite++; fase(e, 'noite', agora); }
}

export default {
  id: 'cidade', nome: 'Cidade dorme', cor: '#9FB0FF', min: 5, max: 12,
  resumo: 'Há lobos entre os moradores. De noite eles agem; de dia a cidade conversa e vota.',
  regras: ['Cada um recebe um papel secreto. Não mostre a tela!', 'De noite todos tocam em alguém, assim ninguém percebe quem tem papel especial.', 'De dia, conversem (ao vivo ou por chamada de vídeo) e depois votem em quem acham que é lobo.', 'A cidade ganha se tirar todos os lobos. Os lobos ganham quando forem metade dos que restam.', 'Com 8 pessoas ou mais, são dois lobos. Se faltar gente, robôs completam até cinco.'],
  opcoes: [{ id: 'min', nome: 'Tempo de conversa', padrao: 2, valores: [[1, '1 min'], [2, '2 min'], [4, '4 min']] }],
  criar(js, op) {
    const papeis = embaralha(['vilao', ...(js.length >= 8 ? ['vilao'] : []), 'anjo', 'detetive', ...Array(12).fill('povo')].slice(0, js.length));
    return { js, papel: Object.fromEntries(js.map((p, i) => [p, papeis[i]])), fora: {}, fase: 'papel', atos: {}, noite: 1, pistas: [], noticia: null, votacao: null, conversa: op.min * 60000, ate: null };
  },
  vez: (e) => vivos(e).filter((p) => !e.atos[p]),
  jogar(e, pid, { x }, agora) {
    if (e.fase === 'papel' || e.fase === 'dia') e.atos[pid] = 'ok';
    else {
      const nulo = e.fase === 'voto' && x === 'nulo';
      if (!nulo && !vivos(e).includes(x)) erro('Escolha alguém que ainda está no jogo.');
      if (e.fase === 'noite' && x === pid && e.papel[pid] !== 'anjo') erro('Escolha outra pessoa.');
      if (e.fase === 'noite' && e.papel[pid] === 'vilao' && e.papel[x] === 'vilao') erro('Lobo não ataca lobo.');
      if (e.fase === 'voto' && x === pid) erro('Vote em outra pessoa.');
      e.atos[pid] = x;
    }
    if (!vivos(e).every((p) => e.atos[p])) return;
    if (e.fase === 'papel') fase(e, 'noite', agora);
    else if (e.fase === 'noite') amanhece(e, agora);
    else if (e.fase === 'dia') fase(e, 'voto', agora);
    else apura(e, agora);
  },
  tick(e, agora) { if (e.fase === 'dia' && agora >= e.ate) { fase(e, 'voto', agora); return true; } return false; },
  visao(e, pid, agora) {
    const meu = e.papel[pid] || null;
    return {
      js: e.js, fora: e.fora, fase: e.fase, noite: e.noite, noticia: e.noticia, votacao: e.votacao, fim: e.fim,
      meu, ja: !!e.atos[pid], resta: e.ate ? Math.max(0, e.ate - agora) : null, faltam: vivos(e).filter((p) => !e.atos[p]).length,
      papeis: e.fim ? e.papel : Object.fromEntries(Object.keys(e.fora).map((p) => [p, e.papel[p]])),
      lobos: meu === 'vilao' ? e.js.filter((p) => e.papel[p] === 'vilao') : null,
      pistas: meu === 'detetive' ? e.pistas : null,
    };
  },
  bot(e, pid) {
    const outros = vivos(e).filter((p) => p !== pid), papel = e.papel[pid];
    if (e.fase === 'papel' || e.fase === 'dia') return { x: 'ok' };
    if (papel === 'vilao') return { x: sorteia(outros.filter((p) => e.papel[p] !== 'vilao')) };
    if (papel === 'detetive') {
      const achado = e.pistas.find((p) => p.lobo && !e.fora[p.quem]);
      if (e.fase === 'voto' && achado) return { x: achado.quem };
      const vistos = e.pistas.map((p) => p.quem), novos = outros.filter((p) => !vistos.includes(p));
      return { x: sorteia(novos.length ? novos : outros) };
    }
    // nos votos, tende a seguir quem já votou
    const votos = e.fase === 'voto' ? Object.values(e.atos).filter((v) => v !== pid && v !== 'nulo') : [];
    return { x: votos.length && Math.random() < 0.4 ? sorteia(votos) : sorteia(outros) };
  },
  demora: (e) => (e.fase === 'dia' ? 500 : 1200 + Math.random() * 3000),
  status(v, ctx) {
    if (v.fim) return '';
    if (v.fora[ctx.eu]) return 'Você saiu do jogo. Assista em silêncio!';
    return { papel: 'Veja o seu papel em segredo', noite: `Noite ${v.noite}: a cidade dorme`, dia: 'De dia: conversem!', voto: 'Votação: quem é lobo?' }[v.fase];
  },
  desenhar(v, ctx) {
    const n = v.noticia, nome = (p) => esc(ctx.nome(p)), ehPapel = (p) => `${PAPEIS[v.papeis[p]][0]} ${PAPEIS[v.papeis[p]][1].toLowerCase()}`;
    const jornal = !n ? '' : `<p class="papel noticia">${{
      salvo: () => 'O lobo atacou, mas o anjo protegeu a pessoa certa. Ninguém saiu!', empate: () => 'A votação não decidiu nada. Ninguém saiu.',
      saiu: () => `Amanheceu e <b>${nome(n.quem)}</b> sumiu. Era ${ehPapel(n.quem)}.`, votado: () => `A cidade tirou <b>${nome(n.quem)}</b> com ${n.n} voto${n.n > 1 ? 's' : ''}. Era ${ehPapel(n.quem)}.`,
    }[n.tipo]()}</p>`;
    const ativo = v.meu && !v.fora[ctx.eu] && !v.fim, P = v.meu && PAPEIS[v.meu];
    const carta = P ? `<button class="segredo ${ctx.local.ver ? 'aberta' : ''}" data-k="ver" data-a="ver">${ctx.local.ver ? `<span>${P[0]}</span><b>${P[1]}</b><small>${P[2]}${v.lobos?.length > 1 ? ` Os lobos são: ${esc(lista(v.lobos.map((p) => ctx.nome(p, true))))}.` : ''}</small>${v.pistas?.length ? `<small>${v.pistas.map((p) => `${nome(p.quem)} ${p.lobo ? '<b>é lobo</b>' : 'não é lobo'}`).join('. ')}.</small>` : ''}` : '<span>🤫</span><b>Seu papel</b><small>Toque para ver e toque de novo para esconder.</small>'}</button>` : '';
    const pode = (p) => ativo && !v.ja && !v.fora[p] && ((v.fase === 'noite' && (p !== ctx.eu || v.meu === 'anjo') && !(v.lobos?.includes(p))) || (v.fase === 'voto' && p !== ctx.eu));
    const pede = { noite: { vilao: 'Quem vai sair esta noite?', anjo: 'Quem você protege?', detetive: 'Quem você investiga?', povo: 'De quem você desconfia? (só para disfarçar)' }[v.meu], voto: 'Toque em quem você acha que é lobo.' }[v.fase];
    const gente = `<div class="gente">${v.js.map((p) => {
      const j = ctx.jog(p), f = v.fora[p];
      return `<button data-k="g${p}" class="${f ? 'fora' : ''}" ${pode(p) ? `data-m="${jm({ x: p })}"` : 'disabled'} style="--cor:${j?.cor}"><span>${f || v.fim ? PAPEIS[v.papeis[p]][0] : esc(j?.avatar)}</span>${nome(p)}</button>`;
    }).join('')}</div>`;
    const espera = `<p class="dica">Feito. Faltam ${v.faltam}.</p>`;
    let meio = '';
    if (ativo && v.fase === 'papel') meio = v.ja ? espera : `<div class="linha"><button class="bt" data-m="${jm({ x: 'ok' })}" ${ctx.local.viu ? '' : 'disabled'}>Já vi, pode anoitecer</button></div>`;
    else if (ativo && v.fase === 'dia') meio = `<div class="linha">${v.ja ? espera : `<button class="bt" data-m="${jm({ x: 'ok' })}">Pronto para votar</button>`}</div><p class="dica">A votação abre em <b data-conta="${v.resta}"></b> ou quando todos estiverem prontos.</p>`;
    else if (ativo) meio = v.ja ? espera : `<p class="tema">${pede}</p>`;
    return `<div class="cidade ${v.fase === 'noite' || v.fase === 'papel' ? 'noite' : ''}">${jornal}${v.fim ? '' : carta}${meio}${gente}${ativo && v.fase === 'voto' && !v.ja ? `<div class="linha"><button class="bt claro" data-m="${jm({ x: 'nulo' })}">Não votar em ninguém</button></div>` : ''}</div>`;
  },
  acoes: { ver(ctx) { ctx.local.ver = !ctx.local.ver; ctx.local.viu = true; ctx.redesenhar(); } },
};
