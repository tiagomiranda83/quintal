// Dicionário dos jogos de palavras: português com verbos conjugados, plurais e demais flexões,
// mais nomes de gente e de lugar. Fica num arquivo compacto (um autômato), carregado só quando precisa.
import { erro, semAcento } from './util.js?v=0867dbbc';
let T = null, carga = null;
export const usa = (buf) => { T = new Uint32Array(buf); };
export const pronto = () => !!T;
export const carrega = () => (carga ||= fetch(new URL(`dados/dicionario.bin${new URL(import.meta.url).search}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error('sem dicionário'); return r.arrayBuffer(); }).then(usa).catch((x) => { carga = null; throw x; }));
// cada aresta: 22 bits de destino, 5 de letra, 1 "termina palavra", 1 "última irmã"
function anda(s) {
  let i = 0, fim = false;
  for (let k = 0; k < s.length; k++) {
    if (k && !i) return false;
    const c = s.charCodeAt(k) - 65;
    for (;; i++) { const a = T[i]; if (((a >>> 22) & 31) === c) { fim = !!(a & (1 << 27)); i = a & 0x3fffff; break; } if (a & (1 << 28)) return false; }
  }
  return fim;
}
export const palavra = (w) => { const s = semAcento(w); return /^[A-Z]+$/.test(s) && anda(s); };
export const nome = (w) => { const s = semAcento(w); return /^[A-Z]+$/.test(s) && anda(`[${s}`); };
// devolve o primeiro pedaço que não existe, ou '' se está tudo certo ("doce de leite", "guarda-roupa", "Feira de Santana")
export const estranha = (txt) => String(txt).trim().split(/[^\p{L}]+/u).filter(Boolean).find((x) => !palavra(x) && !nome(x) && !/^[deoa]$/i.test(x)) || '';
export function exige() { if (!T) { carrega().catch(() => {}); erro('O dicionário ainda está abrindo. Tente de novo em instantes.'); } }
