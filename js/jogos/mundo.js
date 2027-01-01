import { NIVEL, acaso, embaralha, erro, esc, inteiro, jm } from '../util.js?v=0867dbbc';
import { PAISES } from '../dados/paises.js?v=0867dbbc';
import { ALT, FRONTEIRAS, LARG, TERRA, km, ponto, volta } from '../dados/mapa.js?v=0867dbbc';

const MOSTRA = 5500;
function pergunta(tipo) {
  const certo = PAISES[acaso(PAISES.length)], outros = embaralha(PAISES.filter((p) => p !== certo && (p.cont === certo.cont || Math.random() < 0.35))).slice(0, 3), op = embaralha([certo, ...outros]);
  return { tipo, iso: certo.iso, op: tipo === 'mapa' ? null : op.map((p) => p.iso) };
}
const P = Object.fromEntries(PAISES.map((p) => [p.iso, p]));
const pontosMapa = (d) => Math.max(0, Math.round(1000 * Math.exp(-d / 2200)));
const abre = (e, agora) => { e.fase = 'pergunta'; e.resp = {}; e.ini = agora; e.ate = agora + e.tempo; };
function fecha(e, agora) {
  e.fase = 'resposta'; e.ate = agora + MOSTRA; const q = e.q[e.i];
  for (const p of e.js) { const r = e.resp[p]; e.ganho[p] = !r ? 0 : q.tipo === 'mapa' ? pontosMapa(r.d) : q.op[r.a] === q.iso ? 500 + Math.round(500 * Math.max(0, 1 - (r.em - e.ini) / e.tempo)) : 0; e.pts[p] += e.ganho[p]; }
}
const PERTO = 340; // largura do mapa aproximado

export default {
  id: 'mundo', nome: 'Volta ao mundo', cor: '#4FA3A5', min: 1, max: 12,
  resumo: 'Bandeiras, capitais e um mapa para tocar no lugar certo. Quem conhece melhor o planeta?',
  regras: ['Todos respondem ao mesmo tempo, cada um no seu aparelho.', 'Nas bandeiras e capitais, acertar rápido vale até 1.000 pontos.', 'No mapa, toque onde fica a capital. Quanto mais perto, mais pontos: errar por 300 km ainda vale bastante.'],
  opcoes: [
    { id: 'tipo', nome: 'Desafio', padrao: 'tudo', valores: [['tudo', 'Misturado'], ['bandeira', 'Bandeiras'], ['capital', 'Capitais'], ['mapa', 'No mapa']] },
    { id: 'n', nome: 'Perguntas', padrao: 9, valores: [[6, '6'], [9, '9'], [15, '15']] }, { id: 'tempo', nome: 'Tempo', padrao: 20, valores: [[12, '12 s'], [20, '20 s'], [40, '40 s']] }, NIVEL,
  ],
  criar(js, op, agora) {
    const zero = () => Object.fromEntries(js.map((p) => [p, 0])), q = [], tipos = ['bandeira', 'mapa', 'capital'];
    while (q.length < op.n) { const x = pergunta(op.tipo === 'tudo' ? tipos[q.length % 3] : op.tipo); if (!q.some((y) => y.iso === x.iso)) q.push(x); }
    const e = { js, q, i: 0, tempo: op.tempo * 1000, pts: zero(), ganho: zero() }; abre(e, agora); return e;
  },
  vez: (e) => (e.fase === 'pergunta' ? e.js.filter((p) => !e.resp[p]) : []),
  jogar(e, pid, m, agora) {
    const q = e.q[e.i]; if (m.i !== e.i) erro('O tempo dessa pergunta acabou.');
    if (q.tipo === 'mapa') { if (!Number.isFinite(m.x) || !Number.isFinite(m.y) || m.x < 0 || m.y < 0 || m.x > LARG || m.y > ALT) erro('Toque no mapa.'); e.resp[pid] = { x: Math.round(m.x), y: Math.round(m.y), d: km(volta(m.x, m.y), P[q.iso].c), em: agora }; } else { if (!inteiro(m.a, 4)) erro('Resposta inválida.'); e.resp[pid] = { a: m.a, em: agora }; }
    if (e.js.every((p) => e.resp[p])) fecha(e, agora);
  },
  tick(e, agora) {
    if (agora < e.ate) return false;
    if (e.fase === 'pergunta') fecha(e, agora); else if (e.i + 1 < e.q.length) { e.i++; abre(e, agora); } else { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: m ? e.js.filter((p) => e.pts[p] === m) : [], texto: m ? (e.js.length === 1 ? `${m.toLocaleString('pt-BR')} pontos!` : null) : 'Ninguém pontuou. Outra volta?' }; }
    return true;
  },
  visao(e, pid, agora) {
    const q = e.q[e.i], abriu = e.fase === 'resposta';
    return { js: e.js, i: e.i, n: e.q.length, fase: e.fase, tipo: q.tipo, op: q.op, mostra: q.tipo === 'bandeira' && !abriu ? null : q.iso, img: q.tipo === 'bandeira' ? q.iso : null, minha: e.resp[pid] || null, resp: abriu ? e.resp : null, certo: abriu ? q.iso : null, tempo: e.tempo, resta: Math.max(0, e.ate - agora), pts: e.pts, ganho: abriu ? e.ganho : null, falta: e.js.filter((p) => !e.resp[p]).length, fim: e.fim };
  },
  bot(e, pid, nivel) {
    const q = e.q[e.i], sabe = { facil: 0.4, medio: 0.65, dificil: 0.9 }[nivel];
    if (q.tipo === 'mapa') { const [x, y] = ponto(...P[q.iso].c), er = { facil: 130, medio: 60, dificil: 20 }[nivel]; return { i: e.i, x: Math.max(1, Math.min(999, x + (Math.random() - 0.5) * er)), y: Math.max(1, Math.min(499, y + (Math.random() - 0.5) * er)) }; }
    const c = q.op.indexOf(q.iso); return { i: e.i, a: Math.random() < sabe ? c : (c + 1 + acaso(3)) % 4 };
  },
  demora: (e) => e.tempo * (0.15 + Math.random() * 0.5),
  pontos: (v) => v.pts,
  status(v, ctx) {
    if (v.fim) return ''; if (v.fase === 'pergunta') return v.js.includes(ctx.eu) && !v.minha ? `Pergunta ${v.i + 1} de ${v.n}` : `Falta${v.falta > 1 ? 'm' : ''} ${v.falta} resposta${v.falta > 1 ? 's' : ''}`;
    const g = v.ganho[ctx.eu]; return v.tipo === 'mapa' && v.minha ? `Você errou por ${v.minha.d.toLocaleString('pt-BR')} km: +${g} pontos` : g ? `Acertou! +${g} pontos` : 'Não foi dessa vez';
  },
  desenhar(v, ctx) {
    const abriu = v.fase === 'resposta', joga = v.js.includes(ctx.eu), pode = joga && !abriu && !v.minha && !v.fim;
    const barra = `<div class="tempo ${abriu ? 'parado' : ''}" data-novo="${v.i}${v.fase}${Math.round(v.resta / 100)}" style="--resta:${v.resta}ms;--ini:${v.resta / v.tempo}"><i></i></div>`;
    if (v.tipo === 'mapa') {
      const p = P[v.mostra], marcas = abriu ? Object.entries(v.resp).map(([q, r]) => `<circle cx="${r.x}" cy="${r.y}" r="9" fill="${ctx.jog(q).cor}" stroke="#fff" stroke-width="3"/>`).join('') : v.minha ? `<circle cx="${v.minha.x}" cy="${v.minha.y}" r="9" fill="${ctx.jog(ctx.eu).cor}" stroke="#fff" stroke-width="3"/>` : '';
      const a = abriu ? ponto(...p.c) : null, m = ctx.local.mira?.i === v.i && !v.minha ? ctx.local.mira : null, z = m && ctx.local.perto?.i === v.i ? ctx.local.perto : null, f = z ? .7 : 1;
      return `<div class="quiz mundo">${barra}<h2 class="papel">Onde fica ${p.capital} (${p.pais})?</h2>
        <svg class="mapaR toca" viewBox="${z ? `${z.x} ${z.y} ${PERTO} ${PERTO / 2}` : `0 0 ${LARG} ${ALT}`}" data-mapa="1" role="img" aria-label="Mapa-múndi"><path class="terra" d="${TERRA}"/><path class="front" d="${FRONTEIRAS}" stroke-width="1"/>${marcas}${m ? `<g class="mira"><circle cx="${m.x}" cy="${m.y}" r="${13 * f}"/><path d="M${m.x - 22 * f} ${m.y}h${44 * f}M${m.x} ${m.y - 22 * f}v${44 * f}"/></g>` : ''}${a ? `<g class="alvoM"><circle cx="${a[0]}" cy="${a[1]}" r="17"/><circle cx="${a[0]}" cy="${a[1]}" r="6"/></g>` : ''}</svg>
        ${pode ? `<div class="linha"><button class="bt grande" data-k="ok" ${m ? `data-m="${jm({ i: v.i, x: m.x, y: m.y })}"` : 'disabled'}>${m ? 'Confirmar o lugar' : 'Toque no mapa'}</button>${z ? '<button class="bt claro" data-a="longe" data-k="longe">Ver o mundo todo</button>' : ''}</div>${z ? '<p class="nota">Toque de novo para acertar o ponto.</p>' : ''}` : ''}</div>`;
    }
    const titulo = v.tipo === 'bandeira' ? `<div class="bandG"><img src="img/bandeiras/${v.img}.svg" alt="Bandeira para adivinhar"></div>` : `<h2 class="papel">Qual é a capital: ${P[v.mostra].pais}?</h2>`;
    return `<div class="quiz mundo">${barra}${titulo}<div class="respostas">${v.op.map((iso, a) => `<button class="r${a} ${abriu ? (iso === v.certo ? 'certa' : 'errada') : ''} ${v.minha?.a === a ? 'minha' : ''}" data-k="r${v.i}-${a}" ${pode ? `data-m="${jm({ a, i: v.i })}"` : 'aria-disabled="true"'}><span>${v.tipo === 'bandeira' ? P[iso].pais : P[iso].capital}</span><em>${abriu ? Object.entries(v.resp).filter(([, r]) => r.a === a).map(([p]) => esc(ctx.jog(p).avatar)).join('') : ''}</em></button>`).join('')}</div></div>`;
  },
  // toque no mapa: guarda a mira; a pessoa confirma depois
  toque(ctx, ev, v) {
    const s = ev.target.closest('[data-mapa]'); if (!s || v.fase !== 'pergunta' || v.minha || !v.js.includes(ctx.eu)) return;
    const r = s.getBoundingClientRect(), L = ctx.local, z = L.perto?.i === v.i && L.mira ? L.perto : null, w = z ? PERTO : LARG;
    const x = Math.round((z?.x || 0) + ((ev.clientX - r.left) / r.width) * w), y = Math.round((z?.y || 0) + ((ev.clientY - r.top) / r.height) * w / 2);
    L.mira = { i: v.i, x, y };
    // tela pequena: o primeiro toque aproxima o mapa
    if (!z && r.width < 700) L.perto = { i: v.i, x: Math.max(0, Math.min(LARG - PERTO, x - PERTO / 2)), y: Math.max(0, Math.min(ALT - PERTO / 2, y - PERTO / 4)) };
    ctx.redesenhar();
  },
  acoes: { longe(ctx) { ctx.local.mira = ctx.local.perto = null; ctx.redesenhar(); } },
  tecla(ctx, v, k) { if (v.op && /^[1-4]$/.test(k) && ctx.minhaVez) ctx.jogar({ a: +k - 1, i: v.i }); },
};
