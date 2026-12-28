import { embaralha, erro, esc, inteiro, jm, semAcento, seq, sorteia } from '../util.js?v=a1fe8491';
import { PALAVRAS } from '../dados/palavras.js?v=a1fe8491';

const BANCO = ['Bicho', 'Comida', 'Fruta', 'Coisa de casa', 'Esporte ou brincadeira'].flatMap((k) => PALAVRAS[k]);
const TINTAS = ['#1c2b27', '#e5484d', '#ff8a1f', '#f2b705', '#2ba84a', '#2f7bff', '#8a4dff', '#ff6fb5', '#8d5a34', '#ffffff'], GROSSO = [3, 8, 18], LIMITE = 3000;
const W = 400, H = 300;
const norma = (s) => semAcento(String(s ?? '')).replace(/[^A-Z]/g, '');
const perto = (a, b) => { // uma letra de diferença
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (++d > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } } return d + (a.length - i) + (b.length - j) <= 1;
};
const cod = (x, y) => Math.max(0, Math.min(W - 1, Math.round(x))).toString(36).padStart(2, '0') + Math.max(0, Math.min(H - 1, Math.round(y))).toString(36).padStart(2, '0');
function turno(e, agora) {
  e.artista = e.js[(e.turno - 1) % e.js.length]; e.fase = 'escolhe'; e.ate = agora + 20000; e.op = embaralha(BANCO.filter((w) => !e.usadas.includes(w))).slice(0, 3);
  e.pal = null; e.tr = []; e.np = 0; e.certos = []; e.palpites = []; e.dicas = []; e.ver = (e.ver || 0) + 1;
}
function escolhe(e, w, agora) { e.pal = w; e.usadas.push(w); e.fase = 'desenha'; e.ate = agora + e.tempo; e.ini = agora; }

export default {
  id: 'desenho', nome: 'Desenha aí!', cor: '#FFC4DD', min: 2, max: 12, semPc: true,
  resumo: 'Um desenha, os outros adivinham escrevendo. Quanto antes, mais pontos.',
  regras: ['Quem desenha escolhe uma de três palavras.', 'Os outros escrevem palpites. Se chegar perto, o jogo avisa só para você.', 'O primeiro a acertar ganha 10 pontos; os seguintes, um pouco menos. Quem desenha ganha 3 por acerto.', 'Com o tempo, algumas letras aparecem.', 'Não vale escrever letras nem números no desenho!'],
  opcoes: [{ id: 'voltas', nome: 'Cada um desenha', padrao: 1, valores: [[1, '1 vez'], [2, '2 vezes']] }, { id: 'tempo', nome: 'Tempo', padrao: 80, valores: [[50, '50 s'], [80, '80 s'], [120, '2 min']] }],
  criar(js, op, agora) { const e = { js, turno: 1, total: js.length * op.voltas, tempo: op.tempo * 1000, usadas: [], pts: Object.fromEntries(js.map((p) => [p, 0])) }; turno(e, agora); return e; },
  vez: (e) => (e.fase === 'escolhe' ? [e.artista] : e.fase === 'desenha' ? e.js.filter((p) => p !== e.artista && !e.certos.includes(p)) : []),
  livre: (e, pid) => e.fase === 'desenha' && pid === e.artista,
  jogar(e, pid, m, agora) {
    if (e.fase === 'escolhe') { if (!inteiro(m.w, 3)) erro('Escolha uma palavra.'); return void escolhe(e, e.op[m.w], agora); }
    if (pid === e.artista) {
      if (m.limpa) { e.tr = []; e.np = 0; e.ver++; return; }
      if (m.desfaz) { const t = e.tr.pop(); if (t) e.np -= t.p.length / 4; e.ver++; return; }
      const { n, c, g, p } = m.t || {};
      if (!inteiro(c, TINTAS.length) || !inteiro(g, GROSSO.length) || typeof p !== 'string' || p.length % 4 || p.length > 1600 || !/^[0-9a-z]*$/.test(p)) erro('Traço inválido.');
      if (e.np + p.length / 4 > LIMITE) return 'O desenho está cheio. Apague um pouco para continuar.';
      if (n || !e.tr.length) e.tr.push({ c, g, p }); else e.tr.at(-1).p += p;
      e.np += p.length / 4; return;
    }
    const txt = String(m.g ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 30), a = norma(txt), b = norma(e.pal);
    if (!a) erro('Escreva um palpite.');
    if (a === b) {
      e.pts[pid] += Math.max(4, 10 - e.certos.length * 2); e.pts[e.artista] += 3; e.certos.push(pid); e.palpites.push({ pid, ok: true });
      if (e.certos.length === e.js.length - 1) { e.fase = 'mostra'; e.ate = agora + 6000; }
      return;
    }
    e.palpites.push({ pid, txt }); if (e.palpites.length > 40) e.palpites.shift();
    if (perto(a, b)) return 'Está quase! Falta pouquinho.';
  },
  tick(e, agora) {
    if (e.fase === 'desenha' && agora < e.ate) {
      const quer = agora > e.ini + e.tempo * 0.75 ? 2 : agora > e.ini + e.tempo * 0.45 ? 1 : 0;
      if (e.dicas.length >= quer) return false;
      e.dicas.push(sorteia(seq(e.pal.length).filter((i) => /\p{L}/u.test(e.pal[i]) && !e.dicas.includes(i)))); return true;
    }
    if (agora < e.ate) return false;
    if (e.fase === 'escolhe') escolhe(e, sorteia(e.op), agora);
    else if (e.fase === 'desenha') { e.fase = 'mostra'; e.ate = agora + 6000; }
    else if (e.turno < e.total) { e.turno++; turno(e, agora); } else { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: m ? e.js.filter((p) => e.pts[p] === m) : [], texto: m ? null : 'Ninguém acertou nada. Que desenhos difíceis!' }; }
    return true;
  },
  visao(e, pid, agora) {
    const sabe = pid === e.artista || e.certos.includes(pid) || e.fase === 'mostra' || e.fim;
    return { js: e.js, turno: e.turno, total: e.total, artista: e.artista, fase: e.fase, resta: Math.max(0, e.ate - agora), op: pid === e.artista && e.fase === 'escolhe' ? e.op : null, sabe: !!(e.pal && sabe), mask: e.pal ? [...e.pal].map((c, i) => (sabe || !/\p{L}/u.test(c) || e.dicas.includes(i) ? c : null)) : null, tr: e.tr, ver: e.ver, certos: e.certos, palpites: e.palpites.slice(-7), pts: e.pts, fim: e.fim };
  },
  bot(e) { return e.fase === 'escolhe' ? { w: 0 } : Math.random() < 0.4 ? { g: e.pal } : { g: sorteia(BANCO) }; }, // só para testes
  pontos: (v) => v.pts,
  status(v, ctx) {
    if (v.fim) return '';
    const sou = v.artista === ctx.eu;
    if (v.fase === 'escolhe') return sou ? 'Escolha o que vai desenhar' : `${esc(ctx.nome(v.artista))} está escolhendo a palavra`;
    if (v.fase === 'mostra') return `Era <b>${esc(v.mask.join(''))}</b>`;
    return sou ? 'Capriche no desenho!' : v.certos.includes(ctx.eu) ? 'Você acertou!' : 'O que será?';
  },
  desenhar(v, ctx) {
    const sou = v.artista === ctx.eu, pinta = sou && v.fase === 'desenha' && !v.fim, L = ctx.local; L.c ??= 0; L.g ??= 1;
    if (v.op) return `<div class="linha">${v.op.map((w, i) => `<button class="bt" data-m="${jm({ w: i })}">${esc(w)}</button>`).join('')}</div>`;
    const pode = v.fase === 'desenha' && !sou && !v.certos.includes(ctx.eu) && v.js.includes(ctx.eu) && !v.fim;
    return `${v.mask && !v.fim ? `<div class="palavra">${v.mask.join('\u0001').split('\u0001').length ? `<span>${v.mask.map((c) => `<i class="${c && !/\p{L}/u.test(c) ? 'fixo' : ''}">${c ? esc(c.toUpperCase()) : '&nbsp;'}</i>`).join('')}</span>` : ''}</div>` : ''}
      <div class="telaD"><canvas id="tela" width="${W * 2}" height="${H * 2}" class="${pinta ? 'pinta' : ''}" role="img" aria-label="Desenho"></canvas>${v.fase === 'desenha' && !v.fim ? `<span class="relogio" data-conta="${v.resta}"></span>` : ''}</div>
      ${pinta ? `<div class="tintas">${TINTAS.map((c, i) => `<button data-k="t${i}" data-a="cor" data-x="${i}" class="${L.c === i ? 'sel' : ''}" style="--cor:${c}" aria-label="${i === 9 ? 'Borracha' : `Cor ${i + 1}`}">${i === 9 ? '🧽' : ''}</button>`).join('')}</div>
        <div class="linha">${GROSSO.map((g, i) => `<button data-k="g${i}" data-a="grosso" data-x="${i}" class="grosso ${L.g === i ? 'sel' : ''}" aria-label="Espessura ${i + 1}"><b style="width:${g + 4}px;height:${g + 4}px"></b></button>`).join('')}<button class="bt claro" data-a="desfaz">Desfazer</button><button class="bt claro" data-a="limpa">Limpar tudo</button></div>` : ''}
      ${pode ? '<form class="linha" data-f="palpite"><input name="g" data-k="g" maxlength="30" autocomplete="off" aria-label="Seu palpite" placeholder="Escreva seu palpite"><button class="bt">Enviar</button></form>' : ''}
      <ul class="palpites">${v.palpites.map((p) => `<li class="${p.ok ? 'ok' : ''}"><b>${esc(ctx.nome(p.pid, true))}</b> ${p.ok ? 'acertou!' : esc(p.txt)}</li>`).join('')}</ul>`;
  },
  // desenha no canvas depois que a tela é montada
  pinta(raiz, v, ctx) {
    const el = raiz.querySelector('#tela'); if (!el) return;
    const L = ctx.local, meu = v.artista === ctx.eu && v.fase === 'desenha';
    if (!meu || L.ver !== v.turno) { L.ver = v.turno; L.tr = v.tr.map((t) => ({ ...t })); }
    el.estado = { L, meu, ctx }; this.refaz(el, meu ? L.tr : v.tr);
    if (el.pronto) return; el.pronto = true;
    let ativo = null, fila = '', novo = false, ult = null;
    const ponto = (ev) => { const r = el.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H]; };
    const manda = () => { if (!fila) return; const { L: q, ctx: c } = el.estado, t = q.tr.at(-1); c.jogar({ t: { n: novo, c: t.c, g: t.g, p: fila } }); fila = ''; novo = false; };
    const poe = (x, y) => { const p = cod(x, y); el.estado.L.tr.at(-1).p += p; fila += p; ult = [x, y]; this.refaz(el, el.estado.L.tr); if (fila.length > 1400) manda(); };
    el.addEventListener('pointerdown', (ev) => { const { L: q, meu: m } = el.estado; if (!m || ativo !== null) return; ev.preventDefault(); ativo = ev.pointerId; novo = true; q.tr.push({ c: q.c, g: q.g, p: '' }); poe(...ponto(ev)); el.tempo = setInterval(manda, 350); });
    addEventListener('pointermove', (ev) => { if (ev.pointerId !== ativo) return; const [x, y] = ponto(ev); if (Math.hypot(x - ult[0], y - ult[1]) > 2.5) poe(x, y); });
    const solta = (ev) => { if (ev.pointerId !== ativo) return; ativo = null; clearInterval(el.tempo); manda(); };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  },
  refaz(el, tr) {
    const g = el.getContext('2d'), k = el.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, el.width, el.height); g.lineCap = g.lineJoin = 'round'; g.setTransform(k, 0, 0, k, 0, 0);
    for (const { c, g: e, p } of tr) {
      g.strokeStyle = g.fillStyle = TINTAS[c]; g.lineWidth = GROSSO[e] * (c === 9 ? 1.8 : 1); g.beginPath();
      const q = []; for (let i = 0; i < p.length; i += 4) q.push([parseInt(p.slice(i, i + 2), 36), parseInt(p.slice(i + 2, i + 4), 36)]);
      if (!q.length) continue;
      if (q.length === 1) { g.arc(q[0][0], q[0][1], g.lineWidth / 2, 0, 7); g.fill(); continue; }
      g.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); g.lineTo(...q.at(-1)); g.stroke();
    }
  },
  acoes: {
    cor(ctx, x) { ctx.local.c = +x; ctx.redesenhar(); }, grosso(ctx, x) { ctx.local.g = +x; ctx.redesenhar(); },
    desfaz(ctx) { ctx.local.tr.pop(); ctx.jogar({ desfaz: 1 }); ctx.redesenhar(); }, limpa(ctx) { ctx.local.tr = []; ctx.jogar({ limpa: 1 }); ctx.redesenhar(); },
    palpite(ctx, d) { ctx.jogar({ g: d.g }); },
  },
};
