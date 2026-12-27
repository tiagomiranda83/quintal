// Atualiza a tela trocando só o que mudou. Assim o foco, o texto que a pessoa está
// digitando e o desenho em andamento continuam no lugar.
const igual = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName
  && (a.nodeType !== 1 || (a.dataset.novo === b.dataset.novo && a.id === b.id && (a.nodeName !== 'INPUT' || (a.type === b.type && a.name === b.name))));
function ajusta(a, b) {
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(name === 'open' && a.nodeName === 'DETAILS')) a.removeAttribute(name);
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (a.nodeName === 'INPUT' && a.type === 'radio') a.checked = b.hasAttribute('checked');
  if (a.nodeName === 'TEXTAREA') { if (a !== document.activeElement && a.value !== b.value) a.value = b.value; return; }
  filhos(a, b);
}
function filhos(a, b) {
  let i = a.firstChild;
  for (const n of [...b.childNodes]) {
    if (!i) { a.append(n); continue; }
    const prox = i.nextSibling;
    if (igual(i, n)) ajusta(i, n); else i.replaceWith(n);
    i = prox;
  }
  while (i) { const prox = i.nextSibling; i.remove(); i = prox; }
}
export function monta(raiz, html) {
  const t = document.createElement('template'); t.innerHTML = html;
  filhos(raiz, t.content);
}
