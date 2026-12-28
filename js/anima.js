// Movimento das peças. Antes de trocar a tela, o jogo diz o que saiu de onde (desloca);
// depois da troca, cada peça vai do lugar antigo ao novo.
//   { alvo, de, via, atraso, dur, gira }  a peça "alvo" chega vindo de "de"
//   { some }                              uma cópia da peça capturada encolhe e some
//   { bolinhas: [seletores], de }         sementes que caem uma a uma
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const meio = (r) => [r.left + r.width / 2, r.top + r.height / 2];
export function prepara(raiz, lista) {
  if (!lista?.length || parado()) return null;
  return lista.map((m) => {
    const q = raiz.querySelector(m.some || m.de); if (!q) return null; const r = q.getBoundingClientRect(); if (!r.width) return null;
    return { ...m, r, copia: m.some ? q.cloneNode(true) : null };
  }).filter(Boolean);
}
function fantasma(no, r, quadros, op) {
  no.classList.add('fantasma'); no.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:20;pointer-events:none`;
  document.body.append(no); no.animate(quadros, { fill: 'both', ...op }).finished.finally(() => no.remove()).catch(() => {});
}
export function executa(raiz, lista) {
  for (const m of lista || []) {
    if (m.some) { fantasma(m.copia, m.r, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.25) rotate(10deg)', opacity: 1, offset: 0.3 }, { transform: 'scale(.1) rotate(-60deg)', opacity: 0 }], { duration: 380, delay: m.atraso || 0, easing: 'ease-in' }); continue; }
    if (m.bolinhas) {
      const [x0, y0] = meio(m.r);
      m.bolinhas.forEach((s, i) => { const q = raiz.querySelector(s); if (!q) return; const [x, y] = meio(q.getBoundingClientRect()), no = document.createElement('s'); no.className = 'semente'; no.style.setProperty('--h', (i * 67) % 360);
        fantasma(no, { left: x0 - 8, top: y0 - 8, width: 16, height: 16 }, [{ transform: 'none' }, { transform: `translate(${(x - x0) / 2}px, ${(y - y0) / 2 - 46}px) scale(1.4)`, offset: 0.5 }, { transform: `translate(${x - x0}px, ${y - y0}px)` }], { duration: 340, delay: i * 75, easing: 'ease-in-out' }); });
      continue;
    }
    const q = raiz.querySelector(m.alvo); if (!q) continue;
    const r1 = q.getBoundingClientRect(), [x1, y1] = meio(r1), vai = ([x, y], e = 1, g = 0) => `translate(${(x - x1).toFixed(1)}px, ${(y - y1).toFixed(1)}px) scale(${e}) rotate(${g}deg)`;
    const via = (m.via || []).map((s) => raiz.querySelector(s)).filter(Boolean).map((x) => meio(x.getBoundingClientRect())), pai = q.parentElement, z = pai.style.zIndex;
    pai.style.zIndex = 6;
    const a = q.animate([{ transform: vai(meio(m.r), m.gira ? 0.7 : 1, m.gira || 0) }, ...via.map((p) => ({ transform: vai(p) })), { transform: 'none' }], { duration: m.dur || 260 + via.length * 170, delay: m.atraso || 0, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' });
    a.finished.finally(() => { pai.style.zIndex = z; }).catch(() => {});
  }
}
