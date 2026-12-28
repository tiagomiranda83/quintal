// Aparência: vale só para este aparelho. Cada pessoa joga com o visual que preferir.
const P = (id, nome, piso, piso2, texto, papel, tinta, sol, status, t) => ({ id, nome, piso, piso2, texto, papel, tinta, sol, status, t });
export const PALETAS = [
  P('mare', 'Maré', '#174652', '#103843', '#f8f4ea', '#fffdf8', '#12323c', '#ffb977', '#ffc48c', ['#f0c7a2', '#efd894', '#c5c5ec', '#a3d0d8', '#b4d8b0', '#efb3ab']),
  P('jabuticaba', 'Jabuticaba', '#3a2547', '#2d1b38', '#faf1f4', '#fffaf9', '#2f1c3a', '#f4b3bd', '#f7c3ca', ['#e8c2ab', '#ecd59c', '#cbb9ec', '#aecbe2', '#bcd7b8', '#eeabbb']),
  P('mata', 'Mata', '#1f5a45', '#174837', '#f5f6ea', '#fdfdf7', '#143a2c', '#f2cd69', '#f6d886', ['#e9c49a', '#eedb8e', '#c3c4e4', '#a5d2d0', '#b3d99c', '#eeb09c']),
  P('oceano', 'Oceano', '#1b3f77', '#143262', '#f3f7fc', '#fbfdff', '#142f59', '#8fdcd3', '#a5e5dd', ['#f1c5a3', '#f0dc93', '#bcc6f3', '#9bd6e6', '#aadcbf', '#f3b0b6']),
  P('pitanga', 'Pitanga', '#7a2638', '#631c2c', '#fdf3ee', '#fffbf8', '#4a1522', '#f9c784', '#fbd39b', ['#f3c3a4', '#f3da9c', '#d3c0e6', '#b3d2d8', '#c4d8a8', '#f4aeae']),
  P('noite', 'Lua cheia', '#20273a', '#171d2c', '#eef1f8', '#f8f9fd', '#1d2436', '#a9c6ff', '#bcd2ff', ['#dcc6b8', '#e4d9a8', '#bdbfee', '#a6cde4', '#b0d8c8', '#e6b4c4']),
  P('cafe', 'Café', '#4b342b', '#3c2822', '#f9f1e7', '#fffcf7', '#3a261f', '#e9b872', '#efc78e', ['#e3bd97', '#e9d39b', '#cbbfd9', '#b2cbd0', '#bfd0a8', '#e6b0a0']),
  P('dende', 'Dendê', '#94391a', '#7b2d12', '#fff5ea', '#fffcf6', '#57220e', '#ffd98a', '#ffe0a0', ['#f5c69d', '#f5db8b', '#d3c3ea', '#aad6d6', '#c2dba0', '#f7b0a0']),
  P('areia', 'Areia', '#efe7d9', '#e1d5c1', '#3b3029', '#fffefb', '#3b3029', '#eda763', '#99461a', ['#e9bf98', '#eed58c', '#c7c3e6', '#a9cfd4', '#b9d3a6', '#ebaea2']),
  P('jacaranda', 'Jacarandá', '#e7e0f4', '#d5caeb', '#38295a', '#fffefe', '#38295a', '#f3bf5e', '#693da0', ['#efc4a6', '#f0d88f', '#bfafec', '#a7cde6', '#b5d9b6', '#f0afc3']),
  P('algodao', 'Algodão-doce', '#fbe3ea', '#f3cdd8', '#5a2541', '#fffdfd', '#5a2541', '#ffb38f', '#a42f62', ['#f8c9ab', '#f7df99', '#cdc0f1', '#aedcf0', '#bde4c4', '#f8afc4']),
  P('brisa', 'Brisa', '#dcebee', '#c4dce1', '#173f4a', '#fdfeff', '#173f4a', '#ff9f80', '#a33f1c', ['#f2c4a4', '#efda92', '#c2c5ef', '#8fcfdb', '#afdab8', '#f2aeb0']),
  P('mate', 'Erva-mate', '#e2e9d9', '#cdd8c0', '#2b4231', '#fefffb', '#2b4231', '#e7b04f', '#8a4a12', ['#e7c19a', '#ead890', '#c6c5e0', '#a6d0cd', '#a9cf96', '#e8af9f']),
  P('giz', 'Giz', '#f4f4f1', '#e4e5e0', '#23292e', '#ffffff', '#23292e', '#f3c14f', '#1f5f8b', ['#ecc3a0', '#f1da85', '#c4c4ee', '#a0d1e3', '#afdab0', '#f0aeb0']),
];
const B = (id, nome, c, e, moldura, quadro) => ({ id, nome, c, e, moldura, quadro });
export const TABULEIROS = [
  B('madeira', 'Madeira clara', '#f2dfbf', '#b98a62', '#7b5236', '#3a8a68'), B('nogueira', 'Nogueira', '#d9b48c', '#7f5138', '#4c2e20', '#6d4a36'), B('marmore', 'Mármore', '#f1efec', '#a3a9b1', '#5d646e', '#7d8791'),
  B('torneio', 'Torneio', '#eeeed5', '#7a9a5b', '#4d6839', '#4d8a5c'), B('mar', 'Mar', '#dfeef4', '#6fa3bf', '#2f5c78', '#2f7f9c'), B('ardosia', 'Ardósia', '#c9d0dc', '#5f6c85', '#313a4d', '#455270'),
  B('ameixa', 'Ameixa', '#efe0ee', '#9a78a8', '#57406a', '#74548a'), B('rosa', 'Rosé', '#fbe8e3', '#d39a94', '#8f5654', '#b56d70'), B('deserto', 'Deserto', '#fbe9c6', '#d79a57', '#8f5a2c', '#b9793c'), B('meianoite', 'Meia-noite', '#8b93b8', '#3a4064', '#1c2038', '#30365a'),
];
const X = (id, nome, b, bl, p, pl) => ({ id, nome, b, bl, p, pl });
export const PECAS_COR = [
  X('marfim', 'Marfim e ébano', '#fffdf6', '#2b1d12', '#2e2832', '#f0e4d2'), X('madeira', 'Buxo e jacarandá', '#f3cf9b', '#5a3419', '#6b2f22', '#f3cf9b'), X('ouro', 'Ouro e prata', '#f1c65c', '#6d4a0f', '#8e98a6', '#262c36'),
  X('mar', 'Areia e mar', '#fbf0d9', '#22465c', '#1f5878', '#d8f0fa'), X('rubi', 'Pérola e rubi', '#fdf4f1', '#5b1728', '#9c2540', '#ffdfe2'), X('doce', 'Menta e uva', '#c6f0dc', '#1f5b46', '#6a4aa0', '#efe3ff'),
];
export const PECAS_FORMA = [{ id: 'classico', nome: 'Clássico' }, { id: 'moderno', nome: 'Moderno' }, { id: 'letras', nome: 'Letras' }];
export const PEDRAS = [{ id: 'classica', nome: 'Com brilho' }, { id: 'lisa', nome: 'Lisas' }, { id: 'anel', nome: 'Anéis' }, { id: 'figura', nome: 'Com a figurinha' }];
const V = (id, nome, a, b, fig) => ({ id, nome, a, b, fig });
export const VERSOS = [V('onda', 'Ondas', '#2f6f86', '#8fc7cf', 'onda'), V('xadrezinho', 'Trama', '#b4475a', '#efb3b3', 'trama'), V('estrela', 'Bolinhas', '#4b4a8a', '#c0bdf0', 'bola'), V('folha', 'Folhas', '#3b7a58', '#b8dcae', 'trama'), V('sol', 'Raios', '#d08a35', '#ffe2a6', 'raio'), V('noite', 'Céu', '#232a4a', '#f2cf74', 'bola')];
const O = (id, nome, osso, pinta) => ({ id, nome, osso, pinta });
export const OSSOS = [O('marfim', 'Marfim', '#fffdf4', '#1f2a2c'), O('ebano', 'Ébano', '#2d2a33', '#f7efdf'), O('jade', 'Jade', '#bfe3cf', '#174334'), O('coral', 'Coral', '#f3a08c', '#4a1a12'), O('ceu', 'Céu', '#bcd6f2', '#17355c')];

const PADRAO = { paleta: 'mare', tabuleiro: 'madeira', pecas: 'marfim', forma: 'classico', pedras: 'classica', verso: 'onda', osso: 'marfim' };
const LISTAS = { paleta: PALETAS, tabuleiro: TABULEIROS, pecas: PECAS_COR, forma: PECAS_FORMA, pedras: PEDRAS, verso: VERSOS, osso: OSSOS };
export const visual = { ...PADRAO };
const de = (k) => LISTAS[k].find((x) => x.id === visual[k]) || LISTAS[k][0];
const mistura = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export function variaveis() {
  const p = de('paleta'), b = de('tabuleiro'), x = de('pecas'), v = de('verso'), o = de('osso');
  const claro = parseInt(p.piso.slice(1, 3), 16) + parseInt(p.piso.slice(3, 5), 16) + parseInt(p.piso.slice(5, 7), 16) > 480;
  const verso = { onda: `radial-gradient(circle at 50% 120%, transparent 38%, ${v.b} 39% 45%, transparent 46% 60%, ${v.b} 61% 67%, transparent 68%) 0 0 / 22px 14px, ${v.a}`, trama: `repeating-linear-gradient(45deg, ${v.b} 0 2px, transparent 2px 9px), repeating-linear-gradient(-45deg, ${v.b} 0 2px, ${v.a} 2px 9px)`, bola: `radial-gradient(circle, ${v.b} 22%, transparent 24%) 0 0 / 13px 13px, ${v.a}`, raio: `repeating-conic-gradient(${v.a} 0 12deg, ${v.b} 12deg 18deg)` }[v.fig];
  return {
    '--piso': p.piso, '--piso2': p.piso2, '--luz': mistura(p.piso, '#ffffff', claro ? 0.5 : 0.12), '--texto': p.texto, '--papel': p.papel, '--tinta': p.tinta, '--sol': p.sol, '--sol2': mistura(p.sol, p.tinta, 0.34), '--status': p.status,
    '--borda': mistura(p.papel, p.tinta, 0.22), '--fraco': mistura(p.papel, p.tinta, 0.07), '--sombra': claro ? 'rgba(60, 45, 35, .2)' : 'rgba(0, 0, 0, .34)', ...Object.fromEntries(p.t.map((c, i) => [`--t${i + 1}`, c])),
    '--casa-c': b.c, '--casa-e': b.e, '--moldura': b.moldura, '--quadro': b.quadro, '--br': x.b, '--brl': x.bl, '--pr': x.p, '--prl': x.pl, '--verso': verso, '--osso': o.osso, '--pinta': o.pinta,
  };
}
export function aplica() {
  const r = document.documentElement; for (const [k, v] of Object.entries(variaveis())) r.style.setProperty(k, v);
  r.dataset.pedras = visual.pedras; document.querySelector('meta[name=theme-color]')?.setAttribute('content', de('paleta').piso2);
}
export function carrega() { try { Object.assign(visual, JSON.parse(localStorage.getItem('quintal-visual')) || {}); } catch { /* usa o padrão */ } for (const k in LISTAS) if (!LISTAS[k].some((x) => x.id === visual[k])) visual[k] = PADRAO[k]; aplica(); }
export function muda(k, id) { if (!LISTAS[k]?.some((x) => x.id === id)) return; visual[k] = id; aplica(); try { localStorage.setItem('quintal-visual', JSON.stringify(visual)); } catch { /* navegação privada */ } }

// ---------- painel ----------
const am = (k, x, dentro) => `<label class="am"><input type="radio" name="${k}" value="${x.id}" ${visual[k] === x.id ? 'checked' : ''}><span>${dentro}</span><small>${x.nome}</small></label>`;
export function painel(peca) {
  const mini = (b) => `<i class="aTab" style="background:conic-gradient(${b.e} 25%, ${b.c} 0 50%, ${b.e} 0 75%, ${b.c} 0) 0 0 / 50% 50%;border-color:${b.moldura}"></i>`;
  const grupo = (t, k, f) => `<fieldset class="ams"><legend>${t}</legend><div>${LISTAS[k].map((x) => am(k, x, f(x))).join('')}</div></fieldset>`;
  const estojo = (x) => `<i class="aPec" style="--br:${x.b};--brl:${x.bl};--pr:${x.p};--prl:${x.pl}">${peca(6)}${peca(-5)}</i>`;
  return `<form method="dialog"><header><h2>Aparência</h2><button class="bt">Pronto</button></header><p class="miudo">Muda só neste aparelho. Cada pessoa escolhe a sua.</p>
    ${grupo('Paleta', 'paleta', (x) => `<i class="aCor" style="background:${x.piso}"><b style="background:${x.papel}"></b><b style="background:${x.sol}"></b>${[0, 2, 3, 5].map((i) => `<b style="background:${x.t[i]}"></b>`).join('')}</i>`)}
    ${grupo('Tabuleiro (xadrez, damas, reversi, mancala e quatro em linha)', 'tabuleiro', mini)}
    ${grupo('Peças de xadrez: desenho', 'forma', (x) => `<i class="aPec">${peca(2, x.id)}${peca(-6, x.id)}</i>`)}${grupo('Peças de xadrez: cores', 'pecas', estojo)}
    ${grupo('Pedras de damas, reversi e quatro em linha', 'pedras', (x) => `<i class="aPed" data-p="${x.id}"><b style="--cor:var(--t6)" data-av="🦊"></b><b style="--cor:var(--t4)" data-av="🐼"></b></i>`)}
    ${grupo('Verso das cartas', 'verso', (x) => `<i class="aVer" style="--a:${x.a};--b:${x.b}" data-f="${x.fig}"></i>`)}${grupo('Dominó e dados', 'osso', (x) => `<i class="aOss" style="background:${x.osso};color:${x.pinta}">⚄\uFE0E</i>`)}</form>`;
}
