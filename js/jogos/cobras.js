import { NIVEL, acaso, erro, esc, jm, sorteia } from '../util.js?v=b359f558';

// Jogo ao vivo: o dono da sala anda o relógio e manda o quadro para todos.
const W = 30, H = 20, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const cod = (x, y) => y * W + x, livre = (e) => { for (;;) { const i = acaso(W * H); if (!e.c.some((s) => s.b.includes(i)) && !e.com.includes(i)) return i; } };
function nasce(e, s) {
  for (let k = 0; k < 60; k++) { const x = 5 + acaso(W - 10), y = 4 + acaso(H - 8), d = x < W / 2 ? 1 : 3, b = [0, 1, 2].map((i) => cod(x - DIR[d][0] * i, y)); const frente = [1, 2, 3, 4].map((i) => cod(x + DIR[d][0] * i, y)); if ([...b, ...frente].every((i) => !e.c.some((o) => o !== s && o.vivo && o.b.includes(i)))) { Object.assign(s, { b, d, q: [], vivo: true, volta: 0, cresce: 1 }); return; } }
}
export default {
  id: 'cobras', nome: 'Arena das cobras', cor: '#7CCF9A', min: 1, max: 6, aparelho: true, ritmo: 150,
  resumo: 'Ação ao vivo: coma, cresça e feche o caminho dos outros. Todos na mesma arena.',
  regras: ['Deslize o dedo, use as setas do teclado ou os botões para virar.', 'Dois no mesmo aparelho: cada um tem os seus botões. No teclado, um usa as setas e o outro as letras W, A, S e D.', 'Fruta vale 1 ponto e faz crescer. A estrela vale 5.', 'Bateu em outra cobra ou em si mesma, você perde alguns pontos e renasce logo depois.', 'As paredes se atravessam: saiu de um lado, entra pelo outro.', 'Quem derruba uma cobra ganha 3 pontos. No fim do tempo, vence a maior pontuação.'],
  opcoes: [{ id: 'seg', nome: 'Tempo', padrao: 90, valores: [[60, '1 min'], [90, '1 min e meio'], [180, '3 min']] }, { id: 'vel', nome: 'Velocidade', padrao: 1, valores: [[2, 'Calma'], [1, 'Normal']] }, NIVEL],
  criar(js, op, agora) { const e = { js, c: js.map((p) => ({ p, b: [], d: 1, q: [], vivo: false, volta: 0 })), com: [], est: null, pts: Object.fromEntries(js.map((p) => [p, 0])), ini: agora + 3200, ate: agora + 3200 + op.seg * 1000, vel: op.vel, k: 0 }; e.c.forEach((s) => nasce(e, s)); while (e.com.length < 4 + js.length) e.com.push(livre(e)); return e; },
  vez: () => [], livre: () => true,
  jogar(e, pid, { d }) { if (![0, 1, 2, 3].includes(d)) erro('Direção inválida.'); const s = e.c.find((x) => x.p === pid), u = s.q.length ? s.q.at(-1) : s.d; if (d !== u && (d + 2) % 4 !== u && s.q.length < 2) s.q.push(d); return undefined; },
  calado: true, // virar não precisa redesenhar: o quadro seguinte já mostra
  tick(e, agora, op) {
    if (agora < e.ini) return (e.k++ % 4) === 0;
    if (++e.k % e.vel) return false;
    if (agora >= e.ate) { const m = Math.max(...Object.values(e.pts)); e.fim = { venceu: m ? e.js.filter((p) => e.pts[p] === m) : [], texto: m ? (e.js.length === 1 ? `${m} pontos!` : null) : 'Ninguém pontuou.' }; return true; }
    for (const s of e.c) { if (s.vivo) continue; if (--s.volta <= 0) nasce(e, s); }
    for (const s of e.c) if (s.vivo && op?.robos?.includes(s.p)) this.pensa(e, s, op.nivel);
    const cab = new Map();
    for (const s of e.c) { if (!s.vivo) continue; if (s.q.length) s.d = s.q.shift(); const x = s.b[0] % W, y = (s.b[0] / W) | 0; s.n = cod((x + DIR[s.d][0] + W) % W, (y + DIR[s.d][1] + H) % H); cab.set(s.n, (cab.get(s.n) || 0) + 1); }
    const caiu = [];
    for (const s of e.c) { if (!s.vivo) continue; const bat = e.c.find((o) => o.vivo && o.b.slice(0, o.cresce ? undefined : -1).includes(s.n)); if (bat || cab.get(s.n) > 1) caiu.push([s, bat]); }
    for (const [s, o] of caiu) { s.vivo = false; s.volta = Math.round(12 / e.vel); e.pts[s.p] = Math.max(0, e.pts[s.p] - Math.floor(s.b.length / 3)); if (o && o !== s) e.pts[o.p] += 3; s.b.filter((_, i) => i % 3 === 0).slice(0, 5).forEach((i) => { if (!e.com.includes(i) && e.com.length < 16) e.com.push(i); }); s.b = []; }
    for (const s of e.c) { if (!s.vivo) continue; s.b.unshift(s.n); if (s.cresce) s.cresce--; else s.b.pop(); const f = e.com.indexOf(s.n); if (f >= 0) { e.com.splice(f, 1); s.cresce++; e.pts[s.p]++; } if (e.est === s.n) { e.est = null; s.cresce += 3; e.pts[s.p] += 5; } }
    while (e.com.length < 4 + e.js.length) e.com.push(livre(e)); if (e.est === null && Math.random() < 0.012) e.est = livre(e);
    return true;
  },
  pensa(e, s, nivel) {
    const x = s.b[0] % W, y = (s.b[0] / W) | 0, ocup = new Set(e.c.filter((o) => o.vivo).flatMap((o) => o.b)), alvos = [...e.com, ...(e.est !== null ? [e.est] : [])];
    const dist = (a, b) => { const dx = Math.abs((a % W) - (b % W)), dy = Math.abs(((a / W) | 0) - ((b / W) | 0)); return Math.min(dx, W - dx) + Math.min(dy, H - dy); };
    if (Math.random() < { facil: 0.35, medio: 0.1, dificil: 0 }[nivel || 'medio']) return;
    const op = [0, 1, 2, 3].filter((d) => (d + 2) % 4 !== s.d).map((d) => { const n = cod((x + DIR[d][0] + W) % W, (y + DIR[d][1] + H) % H); if (ocup.has(n)) return [1e6, d]; const nx = n % W, ny = (n / W) | 0, sai = DIR.filter(([a, b]) => !ocup.has(cod((nx + a + W) % W, (ny + b + H) % H))).length; return [Math.min(...alvos.map((a) => dist(n, a))) + (sai < 2 ? 40 : 0) + (d === s.d ? 0 : 0.2), d]; }).sort((a, b) => a[0] - b[0]);
    s.q = op[0][1] === s.d ? [] : [op[0][1]];
  },
  visao: (e, pid, agora) => ({ js: e.js, c: e.c.map((s) => [s.p, s.vivo ? s.b.map((i) => i.toString(36)).join(' ') : '', s.d]), com: e.com, est: e.est, pts: e.pts, resta: Math.max(0, (agora < e.ini ? e.ini : e.ate) - agora), larga: agora < e.ini, fim: e.fim }),
  bot: () => null,
  pontos: (v) => v.pts,
  status: (v) => (v.fim ? '' : v.larga ? 'Preparar…' : 'Valendo!'),
  desenhar: (v, ctx) => `<div class="arena" ${ctx.varios ? '' : 'data-desliza="1"'}><canvas id="arena" width="${W * 32}" height="${H * 32}" role="img" aria-label="Arena"></canvas>${v.fim ? '' : `<span class="relogio" data-conta="${v.resta}"></span>`}${v.larga ? `<b class="contaR">${Math.ceil(v.resta / 1000)}</b>` : ''}</div>${v.js.includes(ctx.eu) && !v.fim ? `<div class="controles">${ctx.daqui.map((q, nq) => `<div class="controle" style="--cor:${ctx.jog(q).cor}">${ctx.varios ? `<small>${esc(ctx.jog(q).avatar)} ${esc(ctx.jog(q).nome)}${nq < 2 ? `<em> (${nq ? 'WASD' : 'setas'})</em>` : ''}</small>` : ''}<div class="setas">${[['c', 0, '▲', 'Para cima'], ['e', 3, '◀', 'Para a esquerda'], ['d', 1, '▶', 'Para a direita'], ['b', 2, '▼', 'Para baixo']].map(([c, d, s, n]) => `<button class="s-${c}" data-k="s${d}${q}" data-p="${q}" data-ja="1" data-m="${jm({ d })}" aria-label="${n}">${s}\uFE0E</button>`).join('')}</div></div>`).join('')}</div>` : ''}<p class="dica">${v.js.includes(ctx.eu) && !ctx.varios ? `Você é a cobra ${esc(ctx.jog(ctx.eu).avatar)}` : ''}</p>`,
  pinta(raiz, v, ctx) {
    const el = raiz.querySelector('#arena'); if (!el) return; const g = el.getContext('2d'), T = 32, cs = getComputedStyle(document.documentElement);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = (x + y) % 2 ? '#d9ecc9' : '#e4f3d7'; g.fillRect(x * T, y * T, T, T); }
    void cs; const xy = (i) => [(i % W) * T + T / 2, ((i / W) | 0) * T + T / 2]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '25px sans-serif';
    v.com.forEach((i) => { const [x, y] = xy(i); g.fillText(['🍎', '🍇', '🍓', '🍊'][i % 4], x, y + 2); }); if (v.est !== null) { const [x, y] = xy(v.est); g.font = '31px sans-serif'; g.fillText('⭐', x, y + 2); }
    for (const [p, s, d] of v.c) {
      if (!s) continue; const b = s.split(' ').map((q) => parseInt(q, 36)).map(xy), cor = ctx.jog(p).cor; g.lineCap = g.lineJoin = 'round';
      for (const [w, c] of [[28, 'rgba(30,50,40,.28)'], [24, cor], [8, 'rgba(255,255,255,.35)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); b.forEach(([x, y], i) => { const a = b[i - 1]; if (!a || Math.hypot(a[0] - x, a[1] - y) > T * 1.5) g.moveTo(x, y); else g.lineTo(x, y); }); if (b.length === 1) g.lineTo(b[0][0] + 0.1, b[0][1]); g.stroke(); }
      const [x, y] = b[0], [dx, dy] = DIR[d]; for (const l of [-1, 1]) { const ex = x + dx * 5 - dy * 6 * l, ey = y + dy * 5 + dx * 6 * l; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 5, 0, 7); g.fill(); g.fillStyle = '#1c2430'; g.beginPath(); g.arc(ex + dx * 2, ey + dy * 2, 2.6, 0, 7); g.fill(); }
      if (ctx.daqui.includes(p)) { g.font = '20px sans-serif'; g.fillText(ctx.jog(p).avatar, x, y - 28); }
    }
  },
  desliza(ctx, v, d) { ctx.jogar({ d: { c: 0, d: 1, b: 2, e: 3 }[d] }); },
  tecla(ctx, v, k) { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[k.length === 1 ? k.toLowerCase() : k]; if (d !== undefined) { ctx.jogar({ d }, ctx.varios ? ctx.daqui[k.length === 1 ? 1 : 0] : undefined); return true; } },
};
void sorteia;
