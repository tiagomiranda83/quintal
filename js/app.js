import { JOGOS, ORDEM } from './jogos/lista.js?v=b359f558';
import { Convidado, Dono, MAX_GENTE, noAparelho } from './sala.js?v=b359f558';
import { desenho, cena } from './desenhos.js?v=b359f558';
import { FICHA, TIPOS, idade, minutos } from './catalogo.js?v=b359f558';
import { monta } from './monta.js?v=b359f558';
import { carrega as abreDicionario } from './dicionario.js?v=b359f558';
import { carrega, muda, painel } from './aparencia.js?v=b359f558';
import { peca } from './jogos/xadrez.js?v=b359f558';
import { executa, prepara } from './anima.js?v=b359f558';
import { AVATARES, BICHINHOS, OUTROS, REACOES, acaso, esc, lista } from './util.js?v=b359f558';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
carrega();
const corTipo = (t) => `var(--t${TIPOS.indexOf(t) % 6 + 1})`, corJogo = (id) => corTipo(TIPOS.find((t) => t.jogos.includes(id)));
const comuns = TIPOS, MIRAGEM = '../miragem/'; // o Rastro da Miragem tem site próprio, vizinho deste
let busca = { gente: 0, tempo: 0, idade: 0, um: false };
const guarda = {
  ler(k, onde = localStorage) { try { return JSON.parse(onde.getItem(k)); } catch { return null; } },
  por(k, v, onde = localStorage) { try { onde.setItem(k, JSON.stringify(v)); } catch { /* navegação privada */ } },
};
let perfil = guarda.ler('quintal-perfil');
let som = guarda.ler('quintal-som') ?? true;
// Uma trava por navegador: a segunda aba vira outra pessoa em vez de brigar com a primeira.
const segura = (nome) => new Promise((ok) => {
  if (!navigator.locks) return ok(() => {});
  navigator.locks.request(nome, { ifAvailable: true }, (l) => (l ? new Promise((solta) => ok(solta)) : ok(null))).catch(() => ok(() => {}));
});
const novoToken = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
let token = guarda.ler('quintal-token', sessionStorage);
if (!token) {
  token = guarda.ler('quintal-token') || novoToken();
  if (await segura('quintal-' + token)) guarda.por('quintal-token', token); else token = novoToken();
  guarda.por('quintal-token', token, sessionStorage);
} else segura('quintal-' + token);
let soltaDono = null; // só uma aba por vez cuida da turma guardada

let vAntes = null, sala = null, foto = null, fotoEm = 0, estado = '', local = {}, locais = {}, ultimoV = '', ultimaPartida = null, regrasAbertas = false;
const eu = () => ({ token, nome: perfil.nome, avatar: perfil.avatar });

// ---------- avisos, sons, reações ----------
let tAviso;
function avisar(msg) {
  const a = $('#aviso'); a.textContent = msg; a.className = 'mostra';
  clearTimeout(tAviso); tAviso = setTimeout(() => { a.className = ''; }, 3200);
}
let audio;
function toca(notas) {
  if (!som) return;
  try {
    audio ||= new AudioContext();
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.12;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch { /* sem áudio */ }
}
// batidinha de peça na mesa
function toc() {
  if (!som || !audio) return;
  try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.07); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.1); } catch { /* sem áudio */ }
}
function voa(e, pid) {
  const s = document.createElement('span'), j = foto?.jogs.find((x) => x.id === pid);
  s.innerHTML = `${esc(e)}<small>${esc(j?.nome || '')}</small>`;
  s.style.left = 10 + acaso(75) + '%';
  $('#voo').append(s); setTimeout(() => s.remove(), 2400);
}
function confete() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('i');
    c.style.cssText = `left:${acaso(100)}%;background:${`var(--t${(i % 6) + 1})`};animation-delay:${acaso(500)}ms;--g:${acaso(720) - 360}deg`;
    $('#voo').append(c); setTimeout(() => c.remove(), 3200);
  }
}

// ---------- perfil ----------
function pedePerfil({ titulo = 'Quem é você?', botao = 'Pronto', atual = perfil, local: outro = false } = {}) {
  return new Promise((ok) => {
    const d = $('#perfil'); let av = atual?.avatar || AVATARES[acaso(AVATARES.length)], valor = null;
    d.innerHTML = `<form method="dialog"><h2>${titulo}</h2><label>Apelido<input name="nome" maxlength="14" required autocomplete="off" value="${esc(atual?.nome || '')}"></label>
      ${outro ? '' : '<p class="miudo">Use um apelido: quem tiver o link da sala vai ver.</p>'}
      <div class="avatares" role="radiogroup" aria-label="Figurinha">${[['Bichos', BICHINHOS], ['Outras', OUTROS]].map(([t, l]) => `<h3>${t}</h3>${l.map(([a, n]) => `<label title="${n}"><input type="radio" name="av" value="${a}" aria-label="${n}" ${a === av ? 'checked' : ''}><span>${a}</span></label>`).join('')}`).join('')}</div>
      <div class="linha"><button type="button" class="bt claro" data-cancela>Cancelar</button><button class="bt">${botao}</button></div></form>`;
    const f = $('form', d);
    f.onsubmit = () => { const nome = f.nome.value.trim(); if (nome) valor = { nome, avatar: f.av.value }; };
    $('[data-cancela]', d).onclick = () => d.close();
    d.onclose = () => { if (valor && !outro) { perfil = valor; guarda.por('quintal-perfil', perfil); } ok(valor); };
    d.showModal(); f.nome.focus({ preventScroll: true }); const g = $('.avatares', d), x = $('input:checked', g)?.parentElement; if (x) g.scrollTop = x.offsetTop - g.clientHeight / 2;
  });
}

// ---------- entrar e sair ----------
let trava;
async function acordado() { try { if (sala && document.visibilityState === 'visible') trava = await navigator.wakeLock?.request('screen'); } catch { /* nem todo aparelho tem */ } }
document.addEventListener('visibilitychange', acordado);

function liga(s) {
  sala = s; local = {}; locais = {}; ultimoV = ''; ultimaPartida = null; foto = null;
  estado = ''; s.aoMudar = chegou; s.aoAvisar = avisar; s.aoReagir = voa;
  acordado();
}
async function abreMesa(jogo) {
  if (!perfil && !(await pedePerfil())) return;
  soltaDono ||= await segura('quintal-dono');
  const turma = soltaDono && guarda.ler('quintal-turma');
  liga(new Dono(eu(), jogo || turma?.jogo || ORDEM[0].id, { turma, guardar: !!soltaDono }));
  location.hash = 'mesa'; sala.mudou(); scrollTo(0, 0);
}
function fechaSala() { sala?.sair(); sala = null; foto = null; soltaDono?.(); soltaDono = null; trava?.release?.(); }
async function entra(cod) {
  if (!perfil) {
    desenhaRecado('Você foi convidado para jogar!', `Sala ${esc(cod)}`);
    if (!(await pedePerfil({ titulo: 'Como você quer aparecer?', botao: 'Entrar na sala' }))) { location.hash = ''; return casa(); }
  }
  liga(new Convidado(eu(), cod));
  estado = 'Entrando na sala…';
  sala.aoLigar = (ok, porque) => { estado = ok ? '' : { entrando: 'Ainda tentando entrar…', pausa: 'A sala está fechada agora. Fique aqui: quando ela abrir, você volta sozinho.', caiu: 'A conexão caiu. Tentando voltar…' }[porque]; desenha(); };
  sala.aoCodigo = (c) => { history.replaceState(null, '', '#sala=' + c); };
  sala.aoFechar = (t) => {
    sala = null; foto = null; trava?.release?.();
    if (t === 'fora') localStorage.removeItem('quintal-visita');
    desenhaRecado({
      fora: 'Você saiu da sala', cheia: 'A sala está cheia',
      'nao-achou': 'Não achei essa sala', rede: 'Não deu para conectar',
    }[t], {
      'nao-achou': 'Confira as cinco letras do código e se o aparelho de quem criou a sala está com o site aberto.',
      rede: 'A internet pode estar bloqueando a conversa entre os aparelhos. Tente os dois no mesmo Wi-Fi, ou troque entre Wi-Fi e dados do celular.',
    }[t] || '', ['nao-achou', 'rede'].includes(t) ? cod : null);
  };
  desenha();
}
function desenhaRecado(titulo, texto, cod) {
  app.innerHTML = `<main class="recado"><h1>${titulo}</h1><p>${texto}</p><div class="linha">${cod ? `<button class="bt" data-g="denovo" data-x="${esc(cod)}">Tentar de novo</button>` : ''}<button class="bt claro" data-g="casa">Ver os jogos</button></div></main>`;
}
function sai() { fechaSala(); casa(); }
function casa() { if (location.hash) history.replaceState(null, '', location.pathname + location.search); desenhaCasa(); }
const tipoDoHash = () => TIPOS.find((t) => location.hash === '#tipo=' + t.id);
const codigoDoHash = () => /^#sala=([A-Za-z]{5})$/.exec(location.hash)?.[1].toUpperCase();
async function rota() {
  const cod = codigoDoHash(), salvo = guarda.ler('quintal-dono', sessionStorage);
  if (sala) {
    if (sala.souDono && (location.hash === '#mesa' || (cod && cod === foto?.cod))) return;
    if (!sala.souDono && cod === sala.cod) return;
    if (!cod && !confirm(perguntaSair())) { history.pushState(null, '', sala.souDono ? '#mesa' : '#sala=' + sala.cod); return; }
    fechaSala();
  }
  if (salvo && JOGOS[salvo.jogo] && (location.hash === '#mesa' || (cod && salvo.cod === cod))) { soltaDono = await segura('quintal-dono'); liga(new Dono(null, null, { salvo, guardar: !!soltaDono })); return sala.mudou(); }
  if (cod && perfil && guarda.ler('quintal-turma')?.cod === cod && (soltaDono = await segura('quintal-dono'))) return abreMesa(); // o link da própria turma
  if (cod) return entra(cod);
  if (location.hash === '#jogo=rastro') return location.replace(MIRAGEM); // endereço antigo
  if (location.hash === '#achar') { desenhaAchador(); return scrollTo(0, 0); }
  if (tipoDoHash()) { desenhaTipo(tipoDoHash()); return scrollTo(0, 0); }
  casa();
}
addEventListener('hashchange', rota);

// ---------- chegada de estado ----------
const perguntaSair = () => (sala.souDono && foto?.cod ? 'Fechar a sala por agora? A turma, o código e o placar ficam guardados.' : 'Sair desta sala? Você pode voltar pela tela inicial.');
function chegou(f) {
  if (!sala.souDono) guarda.por('quintal-visita', { cod: sala.cod, dono: f.jogs.find((j) => j.id === 'p1')?.nome });
  const antes = foto; foto = f; vAntes = antes?.v && f.v && antes.partida === f.partida && (antes.eu === f.eu || (varios() && !JOGOS[f.jogo].sigilo)) && ultimoV && JOGOS[f.jogo].desloca ? JSON.parse(ultimoV) : null; // cópia: aqui no aparelho do dono o objeto é o mesmo
  fotoEm = Date.now(); if (sala.souDono) estado = '';
  if (JOGOS[f.jogo].dicionario) abreDicionario().catch(() => {});
  if (f.partida !== ultimaPartida) { locais = {}; ultimaPartida = f.partida; }
  local = locais[f.eu] ||= {}; // o que cada pessoa deste aparelho deixou pela metade fica só com ela
  if (f.fase !== antes?.fase || (f.partida !== antes?.partida && antes)) scrollTo(0, 0);
  const v = JSON.stringify({ ...f.v, resta: 0 }), novo = v !== ultimoV; ultimoV = v;
  if (f.fim && antes && !antes.fim) JOGOS[f.jogo].terminou?.(f.v, { eu: f.eu }, guarda);
  const minha = f.vez.includes(f.eu), era = antes?.partida === f.partida && antes?.vez.includes(antes.eu) && antes.eu === f.eu;
  if (f.fim && !antes?.fim && antes) {
    const ganhei = f.fim.venceu.some((p) => p === f.eu || (sala.souDono && sala.daqui(p)));
    toca(ganhei ? [523, 659, 784, 1047] : [392, 330]); if (ganhei) confete();
  } else if (novo && vAntes && f.fase === 'jogo' && JOGOS[f.jogo].desloca) toc();
  if (f.passa?.cortina && !antes?.passa?.cortina) scrollTo(0, 0);
  if (minha && !era && !f.fim && !JOGOS[f.jogo].ritmo) { toca([660]); if (som && antes?.fase === 'jogo') navigator.vibrate?.(25); }
  desenha(novo);
}

// ---------- telas ----------
function desenhaCasa() {
  const ultimo = guarda.ler('quintal-ultimo');
  const turma = guarda.ler('quintal-turma'), visita = guarda.ler('quintal-visita');
  const caso = Math.max(0, ...Object.keys(guarda.ler('miragem-carreira')?.est || {}).map((x) => +x + 1)), meus = meusJogos();
  const gente = (turma?.jogs || []).filter((j) => j.id !== 'p1');
  const cartoes = [
    visita && `<p><span>Sala de <b>${esc(visita.dono)}</b></span> <button class="bt" data-g="visita" data-x="${esc(visita.cod)}">Voltar para a sala</button></p>`,
    turma && `<p><span>${gente.length ? `Sua turma: <b>${esc(lista(gente.map((j) => j.nome)))}</b>` : `Sua sala <b>${esc(turma.cod)}</b>`}${turma.placar.jogadas ? `, ${turma.placar.jogadas} partida${turma.placar.jogadas > 1 ? 's' : ''} no placar` : ''}</span> <button class="bt" data-g="turma">Abrir a sala</button><button class="discreto" data-g="esquecer">Esquecer esta turma</button></p>`,
  ].filter(Boolean);
  app.innerHTML = `<header class="topo"><div><h1>Quintal</h1><p>Escolha um jogo, mande o link e chame todo mundo.</p></div>
      <div class="entrada"><form data-s="codigo"><label for="cod">Já tem sala?</label><input id="cod" name="cod" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código" required pattern="[A-Za-z]{5}" title="As cinco letras do código"><button class="bt">Entrar</button></form>
      ${perfil ? `<button class="eu" data-g="perfil"><span>${esc(perfil.avatar)}</span>${esc(perfil.nome)}<small>trocar</small></button>` : ''}</div></header>
    ${cartoes.length ? `<section class="voltar papel">${cartoes.join('')}</section>` : ''}
    <section class="quantos" aria-label="Achar um jogo"><h2>Quantos vão jogar agora?</h2><div>${GENTE.map(([n, t]) => `<button data-g="quantos" data-x="${n}"><i aria-hidden="true">${[1, 2, 3, 5].includes(n) ? bonecos(n) : ''}</i>${t}</button>`).join('')}</div></section>
    ${meus.length ? `<section class="meus" aria-label="Seus jogos">${meus.map((id) => `<button data-g="abrir" data-x="${id}" style="--cor:${corJogo(id)}">${desenho(id)}<span>${JOGOS[id].nome}</span>${ehFav(id) ? CORACAO : ''}</button>`).join('')}</section>` : ''}
    <main class="amarelinha">${comuns.map((t, i) => `<button class="casa p${i}" style="--cor:${corTipo(t)}" data-g="tipo" data-x="${t.id}"><i class="num" aria-hidden="true">${i + 1}</i>${cena(t.id)}<b>${t.nome}</b><small>${t.jogos.length} jogos</small>${t.jogos.includes(ultimo) ? '<svg class="pedrinha" viewBox="0 0 40 30" role="img" aria-label="Você jogou aqui por último"><path d="M5 20C3 9 13 3 22 4s16 7 14 16-27 11-31 0z"/><path d="M13 11c3-3 7-3 10-2"/></svg>' : ''}</button>`).join('')}
      <a class="ceu" href="${MIRAGEM}"><img src="img/miragem.svg" alt=""><span><b>Rastro da Miragem</b><small>${caso ? `Você já chegou ao capítulo ${Math.min(caso + 1, 28)}. A ladra continua à solta.` : 'Uma história de detetive pelo mundo, em cinco temporadas.'}</small><u>${caso ? 'Continuar o caso' : 'Aceitar um caso'}</u></span></a></main>
    <footer class="rodape"><p>${ORDEM.length} jogos e uma aventura. Faltou gente? O computador completa a roda em quase todos.</p><div class="linha"><button class="bt claro" data-g="surpresa">Sortear um jogo</button><button class="bt claro" data-g="visual">Mudar cores e peças</button></div></footer>`;
}
// ---------- achar um jogo: por gente, tempo e idade ----------
const GENTE = [[1, 'Só eu'], [2, 'Dois'], [3, '3 ou 4'], [5, '5 ou mais']];
const TEMPO = [[0, 'Tanto faz'], [5, 'Até 5 min'], [10, 'Até 10 min']], IDADES = [[0, 'Tanto faz'], [5, 'Até 5 anos'], [7, '6 ou 7'], [9, '8 ou 9']];
const bonecos = (n) => `<svg viewBox="0 0 ${14 * n + 10} 30">${Array.from({ length: n }, (_, i) => `<g transform="translate(${12 + i * 14} 0)"><circle cy="9" r="5.500"/><path d="M-7.500 28v-4a7.500 7.500 0 0 1 15 0v4z"/></g>`).join('')}</svg>`;
const CORACAO = '<svg class="coracao" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 15 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15 12 20.500 12 20.500z"/></svg>';
const favoritos = () => (guarda.ler('quintal-fav') || []).filter((id) => JOGOS[id]), ehFav = (id) => favoritos().includes(id);
const meusJogos = () => [...new Set([...favoritos(), ...(guarda.ler('quintal-recentes') || []).filter((id) => JOGOS[id])])].slice(0, 8);
const botaoFav = (id) => `<button class="fav" data-g="fav" data-x="${id}" data-k="h${id}" aria-pressed="${ehFav(id)}" aria-label="${JOGOS[id].nome} nos favoritos">${CORACAO}</button>`;
// serve de verdade (só com as pessoas), serve com robôs, ou não serve
function serve(G) {
  const { gente: n, tempo, um } = busca, muitos = n === 5 ? 5 : n === 3 ? 3 : n;
  if ((tempo && minutos(G.id) > tempo) || (busca.idade && idade(G.id) > busca.idade) || (um && n > 1 && !G.aparelho)) return 0;
  if (!n) return 2; if (G.max < muitos) return 0; const cabe = n === 3 ? 4 : n; return G.min <= cabe ? 2 : G.semPc ? 0 : 1;
}
function desenhaAchador() {
  const nota = ORDEM.map((G) => [G, serve(G)]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]), grupo = (nome, l, k) => `<fieldset><legend>${nome}</legend><div>${l.map(([v, t]) => `<label><input type="radio" name="b-${k}" data-b="${k}" data-k="b${k}${v}" value="${v}" ${busca[k] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
  monta(app, `<header class="topo tipo achar"><button class="volta" data-g="casa">Voltar ao início</button><h1>Achar um jogo</h1></header>
    <section class="filtrosA papel">${grupo('Quantos vão jogar', [[0, 'Tanto faz'], ...GENTE], 'gente')}${grupo('Tempo', TEMPO, 'tempo')}${grupo('Idade do mais novo', IDADES, 'idade')}<label class="chave"><input type="checkbox" data-b="um" data-k="bum" ${busca.um ? 'checked' : ''}><span>Todos no mesmo aparelho</span></label></section>
    <p class="achados" role="status">${nota.length ? `${nota.length} jogo${nota.length > 1 ? 's servem' : ' serve'}` : 'Nenhum jogo combina com tudo isso. Solte um dos filtros.'}</p>
    <main class="achadosL">${nota.map(([G, n]) => `<article data-novo="${G.id}" style="--cor:${corJogo(G.id)}"><button data-g="abrir" data-x="${G.id}" data-k="a${G.id}">${desenho(G.id)}<span><b>${G.nome}</b><small>${FICHA[G.id][1]}, ${FICHA[G.id][0].replace(' ou mais', '+')}${n === 1 ? ', com robô' : ''}</small></span></button>${botaoFav(G.id)}</article>`).join('')}</main>`);
}
// Página de um tipo: cada jogo com o que exercita, para quem é e como se joga
function desenhaTipo(t) {
  app.innerHTML = `<header class="topo tipo" style="--cor:${corTipo(t)}"><button class="volta" data-g="casa">Todos os tipos</button><div class="tituloT">${cena(t.id)}<div><h1>${t.nome}</h1><p>${t.frase}</p></div></div></header>
    <main class="fichas">${t.jogos.map((id) => {
      const G = JOGOS[id], [idade, tempo, treina] = FICHA[id];
      return `<article class="papel ficha"><div class="capa" style="--cor:${corTipo(t)}">${desenho(id)}</div><div class="corpo"><h2>${G.nome}</h2><p>${G.resumo}</p>
        <dl><div><dt>Exercita</dt><dd>${treina}</dd></div><div><dt>Idade</dt><dd>${idade}</dd></div><div><dt>Pessoas</dt><dd>${G.min === G.max ? G.min : `${G.min} a ${G.max}`}</dd></div><div><dt>Duração</dt><dd>${tempo}</dd></div></dl>
        <div class="acoesF"><button class="bt" data-g="abrir" data-x="${id}">Jogar</button>${botaoFav(id)}<button class="discreto" data-g="ficha" data-x="${id}" data-k="f${id}" aria-expanded="false" aria-controls="regras-${id}">Como se joga</button></div>
        <ul class="passos" id="regras-${id}" hidden>${G.regras.map((r) => `<li>${r}</li>`).join('')}</ul></div></article>`;
    }).join('')}</main>
    <nav class="outrosT" aria-label="Outros tipos">${comuns.filter((x) => x !== t).map((x) => `<button data-g="tipo" data-x="${x.id}" style="--cor:${corTipo(x)}">${x.nome}</button>`).join('')}</nav>`;
}
const jogador = (id) => foto.jogs.find((j) => j.id === id) || { id, nome: 'Alguém', avatar: '👤', cor: '#888' };
const varios = () => sala.souDono && foto.quem.filter((p) => sala.daqui(p)).length > 1;

function contexto(novo) {
  const minhaVez = foto.vez.includes(foto.eu) && !estado;
  return {
    eu: foto.eu, minhaVez, novo, varios: varios(), local, jog: jogador, avisar,
    nome: (p, sempre) => (p === foto.eu && !sempre && !varios() ? 'Você' : jogador(p).nome),
    daqui: sala.souDono ? foto.quem.filter((p) => sala.daqui(p)) : [foto.eu],
    jogar: (m, p) => sala.enviar(m, p), redesenhar: () => desenha(false), dica: foto.ajuda, toca, guarda,
    depois: (ms, f) => { const p = foto.partida; setTimeout(() => { if (foto?.partida === p) { f(); desenha(false); } }, ms); },
  };
}
const visaoAgora = () => (foto.v?.resta != null ? { ...foto.v, resta: Math.max(0, foto.v.resta - (Date.now() - fotoEm)) } : foto.v);

const IC = {
  regras: '<circle cx="12" cy="12" r="9.500"/><path d="M9 9.500c0-4 6-4 6-.500 0 2.500-3 2.500-3 5M12 17.500v.100"/>', visual: '<path d="M12 2.500a9.500 9.500 0 1 0 0 19c2 0 2-1.500 1.200-2.600-1-1.500 0-3 1.800-3h2.500c2.500 0 4-1.700 4-4.200 0-5-4.200-9.200-9.500-9.200z"/><path d="M7.500 12v.100M9.500 7.500v.100M14.500 7.500v.100M17 11.500v.100"/>',
  som: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9c1.500 1.500 1.500 4.500 0 6M18 6.500c3 3 3 8 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', tela: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', sair: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
};
const icone = (g, ic, nome, extra = '') => `<button data-g="${g}" data-k="b${g}" title="${nome}" aria-label="${nome}" ${extra}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg><span>${nome}</span></button>`;
function barra() {
  return `<header class="barra"><button class="marca-site" data-g="sair" aria-label="Sair da sala">Quintal</button><b>${JOGOS[foto.jogo].nome}</b>
    <span>${foto.rede === 'on' && foto.cod ? `<i class="cod">${foto.cod}</i>` : ''}${icone('regras', 'regras', 'Regras', `aria-expanded="${regrasAbertas}"`)}${icone('visual', 'visual', 'Aparência')}${icone('som', som ? 'som' : 'mudo', som ? 'Som' : 'Mudo', `aria-pressed="${som}"`)}${document.fullscreenEnabled ? icone('tela', 'tela', 'Tela cheia') : ''}${icone('sair', 'sair', 'Sair')}</span></header>
    ${regrasAbertas ? `<section class="papel regras"><ul>${JOGOS[foto.jogo].regras.map((r) => `<li>${r}</li>`).join('')}</ul></section>` : ''}
    ${estado ? `<p class="faixa-aviso">${estado}</p>` : ''}${faixaCamp()}${faixaVoto()}${faixaEmpate()}`;
}
function faixaVoto() {
  const { voto } = foto;
  if (!voto) return '';
  const voteiSim = voto.sim.includes(euMesmo()), nome = (p) => esc(jogador(p).nome);
  return `<p class="faixa-aviso">${voto.de === euMesmo() ? 'Você pediu' : `${nome(voto.de)} pediu`} para zerar o placar. ${voteiSim ? `Falta a resposta de ${esc(lista(voto.falta.map((p) => jogador(p).nome)))}. <button data-g="votar" data-x="nao">Cancelar</button>` : '<button data-g="votar" data-x="sim">Concordo</button> <button data-g="votar" data-x="nao">Não, manter</button>'}</p>`;
}
function faixaEmpate() {
  const o = foto.oferta;
  if (!o || foto.fase !== 'jogo') return '';
  const meu = (p) => (sala.souDono ? sala.daqui(p) : p === foto.eu), p = o.falta.find(meu), nome = (x) => esc(jogador(x).nome);
  if (p) return `<p class="faixa-aviso">${nome(o.de)} ${o.tipo === 'volta' ? 'quer voltar o último lance' : 'oferece empate'}. ${varios() ? `${nome(p)}, aceita?` : 'Aceita?'} <button data-g="empatar" data-x="aceita:${p}">Aceitar</button> <button data-g="empatar" data-x="recusa:${p}">Seguir jogando</button></p>`;
  return `<p class="faixa-aviso">${o.tipo === 'volta' ? (meu(o.de) ? 'Você pediu para voltar' : `${nome(o.de)} pediu para voltar`) : meu(o.de) ? 'Empate oferecido' : `${nome(o.de)} ofereceu empate`}. Falta a resposta de ${esc(lista(o.falta.map((x) => jogador(x).nome)))}.</p>`;
}
const euMesmo = () => (sala.souDono ? 'p1' : foto.eu);
// Todos os jogos: quem criou a sala escolhe, os outros sugerem.
function grade() {
  const quem = (id) => Object.entries(foto.sug).filter(([, x]) => x === id).map(([p]) => esc(jogador(p).avatar)).join('');
  return `<section class="porTipo">${TIPOS.map((t) => `<h3>${t.nome}</h3><div class="escolha">${t.jogos.map((id) => JOGOS[id]).map((g) => `<button data-g="${sala.souDono ? 'jogo' : 'sugerir'}" data-x="${g.id}" data-k="e${g.id}" style="--cor:${corTipo(t)}" ${g.id === (sala.souDono ? foto.jogo : foto.sug[foto.eu]) ? 'aria-current="true"' : ''}>${desenho(g.id)}<span>${g.nome}</span><em>${quem(g.id)}</em></button>`).join('')}</div>`).join('')}</section>`;
}
function sugestoes() {
  const s = Object.entries(foto.sug);
  return s.length ? `<p class="sugestoes">${s.map(([p, x]) => `<span>${esc(jogador(p).nome)} quer <b>${JOGOS[x]?.nome}</b>${sala.souDono && x !== foto.jogo ? ` <button data-g="jogo" data-x="${x}">Pode ser</button>` : ''}</span>`).join('')}</p>` : '';
}
function painelPlacar() {
  const { placar } = foto, js = foto.jogs.filter((j) => j.tipo !== 'pc').sort((a, b) => b.pts - a.pts);
  if (!placar.jogadas) return '<section class="papel quadro"><h2>Placar da turma</h2><p class="miudo">Começa na primeira partida com duas pessoas ou mais e fica guardado para os próximos dias.</p></section>';
  return `<section class="papel quadro"><h2>Placar da turma</h2><table><tbody>${js.map((j) => `<tr><td><span class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</span></td><th scope="row">${esc(j.nome)} ${tacas(j.id)}</th><td>${Object.entries(placar.vit[j.id] || {}).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${JOGOS[g]?.nome || (g === 'rastro' ? 'Rastro da Miragem' : g)} ${n}`).join(', ')}</td><td><b>${j.pts}</b></td></tr>`).join('')}</tbody></table>
    <p class="miudo">${placar.jogadas} partida${placar.jogadas > 1 ? 's' : ''}${placar.empates ? `, ${placar.empates} empate${placar.empates > 1 ? 's' : ''},` : ''} desde ${new Date(placar.desde).toLocaleDateString('pt-BR')}. ${foto.voto ? '' : '<button class="discreto" data-g="zerar">Zerar placar</button>'}</p></section>`;
}
const tacas = (p) => { const n = foto.placar.tacas?.[p] || 0; return n ? `<span class="taca" aria-label="${n} campeonato${n > 1 ? 's' : ''}">🏆${n > 1 ? n : ''}</span>` : ''; };
const rankCamp = (c) => Object.entries(c.pts).filter(([p]) => foto.jogs.some((j) => j.id === p)).sort((a, b) => b[1] - a[1]);
const trilhaCamp = (c) => `<ol class="trilhaC">${c.jogos.map((id, i) => `<li class="${i < c.i ? 'foi' : i === c.i ? 'agora' : ''}" style="--cor:${corJogo(id)}">${desenho(id)}<small>${i < c.i && c.venceu[i].length ? c.venceu[i].map((p) => esc(jogador(p).avatar)).join('') : i < c.i ? 'empate' : JOGOS[id].nome}</small></li>`).join('')}</ol>`;
function faixaCamp() {
  const c = foto.camp; if (!c || foto.fase !== 'jogo' || foto.fim) return '';
  return `<p class="faixaC">🏆 <b>Jogo ${c.i + 1} de ${c.jogos.length}</b> ${rankCamp(c).map(([p, n]) => `<span>${esc(jogador(p).avatar)} ${n}</span>`).join('')}</p>`;
}
// depois de cada jogo do campeonato: pontos e próximo; no fim, o pódio
function painelCamp() {
  const c = foto.camp, dono = sala.souDono, l = rankCamp(c); if (!c.i) return '';
  if (!c.fim) return `<section class="papel campP"><h2>Campeonato</h2>${trilhaCamp(c)}<ol class="rankC">${l.map(([p, n]) => `<li style="--w:${n / Math.max(1, l[0][1])};--cor:${jogador(p).cor}"><span class="bola" style="--cor:${jogador(p).cor}">${esc(jogador(p).avatar)}</span><b>${esc(jogador(p).nome)}</b><i></i><strong>${n}</strong></li>`).join('')}</ol>
    <p>Agora vem <b>${JOGOS[c.jogos[c.i]].nome}</b>. ${JOGOS[c.jogos[c.i]].resumo}</p>${dono ? '<div class="linha"><button class="bt grande" data-g="proximoC">Próximo jogo</button><button class="discreto" data-g="pularC">Trocar este jogo</button><button class="discreto" data-g="fecharC">Encerrar campeonato</button></div>' : `<p class="miudo">Esperando ${esc(jogador('p1').nome)} chamar o próximo.</p>`}</section>`;
  const pos = l.map(([p, n]) => [p, n, 1 + l.filter(([, x]) => x > n).length]).slice(0, 3), campeoes = c.fim.map((p) => jogador(p).nome);
  return `<section class="papel campP"><h2>${campeoes.length ? `${esc(lista(campeoes))} ${campeoes.length > 1 ? 'dividem a taça!' : 'leva a taça!'}` : 'Campeonato sem vencedor'}</h2><div class="podio">${[1, 0, 2].filter((i) => pos[i]).map((i) => { const [p, n, q] = pos[i]; return `<div class="d${q}"><span class="bola" style="--cor:${jogador(p).cor}">${esc(jogador(p).avatar)}</span><b>${esc(jogador(p).nome)}</b><i style="--cor:${jogador(p).cor}"><strong>${q}º</strong><small>${n} ponto${n === 1 ? '' : 's'}</small></i></div>`; }).join('')}</div>${trilhaCamp(c)}${dono ? '<div class="linha"><button class="bt" data-g="camp">Novo campeonato</button><button class="bt claro" data-g="fecharC">Voltar para a sala</button></div>' : ''}</section>`;
}
function montaCamp() {
  const c = local.camp; if (!c || !sala.souDono) return '';
  const quem = foto.jogs.filter((j) => j.on && !j.auto).map((j) => j.tipo).sort().join(); if (c.quem !== quem) { c.quem = quem; if (c.jogos.length < c.n || !c.jogos.every((id) => sala.serveCamp(id))) c.jogos = sala.sortearCamp(c.n); }
  return `<section class="papel campP" data-novo="mc"><h2>Campeonato da turma</h2><p>Vários jogos seguidos. Vencer vale 3 pontos e empatar vale 1. Quem somar mais leva a taça.</p><fieldset><legend>Quantos jogos</legend><div>${[3, 5, 7].map((n) => `<label><input type="radio" name="ncamp" data-nc="${n}" data-k="nc${n}" ${c.n === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
    ${c.jogos.length ? `<ol class="listaC">${c.jogos.map((id, i) => `<li style="--cor:${corJogo(id)}">${desenho(id)}<b>${JOGOS[id].nome}</b><button class="discreto" data-g="outroC" data-x="${i}" data-k="oc${i}" aria-label="Trocar ${JOGOS[id].nome}">Trocar</button></li>`).join('')}</ol>${c.jogos.length < c.n ? `<p class="miudo">Para esta turma, só ${c.jogos.length} jogos servem.</p>` : ''}<div class="linha"><button class="bt" data-g="valendoC">Valendo a taça</button><button class="bt claro" data-g="sorteiaC">Sortear outros</button></div>` : '<p><b>Precisa de duas pessoas ou mais.</b> Convide alguém, ponha alguém neste aparelho ou ponha um robô.</p>'}</section>`;
}
const sigiloNaSala = (G) => (typeof G.sigilo === 'function' ? foto.op.modo === 'gente' : true);
function campoNum(o, dono) {
  const v = foto.op[o.id];
  return `<div class="num"><label for="n-${o.id}">${o.nome}${o.un ? ` (${{ min: "minutos", s: "segundos" }[o.un]})` : ""}</label>${dono ? `<button data-g="passoNum" data-x="${o.id}:-1" data-k="mn${o.id}" aria-label="Diminuir ${o.nome}" ${v <= o.min ? 'disabled' : ''}>−</button><input id="n-${o.id}" type="number" inputmode="numeric" data-op="${o.id}" data-k="o${o.id}" min="${o.min}" max="${o.max}" value="${v}"><button data-g="passoNum" data-x="${o.id}:1" data-k="mx${o.id}" aria-label="Aumentar ${o.nome}" ${v >= o.max ? 'disabled' : ''}>+</button>` : `<b>${v}</b>`}</div>`;
}
function telaLobby() {
  const G = JOGOS[foto.jogo], dono = sala.souDono, js = foto.jogs, gente = js.filter((j) => j.tipo !== 'pc');
  const link = `${location.origin}${location.pathname}${location.search}#sala=${foto.cod}`;
  const cabe = noAparelho(G, foto.op), jogam = js.filter((j) => j.on && (j.tipo !== 'local' || cabe)).length;
  const falta = Math.max(0, G.min - jogam), temPc = js.some((j) => j.tipo === 'pc') || falta > 0;
  const status = { gente: '', pc: 'computador', local: 'neste aparelho' };
  const ajustes = (G.opcoes || []).filter((o) => (!o.soComPc || (temPc && !G.semPc)) && (!o.so || o.so(foto.op)));
  let qr = '';
  if (dono && foto.rede === 'on') { const q = qrcode(0, 'M'); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }); }
  const convite = !dono ? '' : foto.rede === 'on' ? `<section class="convite"><div class="qr">${qr}</div><div><p>Aponte a câmera, abra o link ou digite o código:</p><strong>${foto.cod}</strong><button class="bt" data-g="link" data-x="${esc(link)}">Enviar link</button><p class="miudo">Deixe esta tela aberta: a sala mora neste aparelho. O código é sempre o mesmo. <button class="discreto" data-g="codigo">Trocar código</button></p></div></section>`
    : foto.rede === 'abrindo' ? '<section class="convite"><p>Abrindo a sala…</p></section>'
      : `<section class="convite"><p>${foto.rede === 'erro' ? 'Não consegui abrir a sala. Verifique a internet e tente de novo.' : 'Cada um no seu aparelho, em casa ou longe.'}</p><button class="bt" data-g="convidar">Convidar por link</button></section>`;
  return `${barra()}<main class="lobby" style="--cor:${corJogo(G.id)}">
    <section class="cabeca">${desenho(G.id)}<div><h1>${G.nome}</h1><p>${G.resumo}</p><button class="troca" data-g="trocar" aria-expanded="${!!local.trocando}">${dono ? 'Trocar de jogo' : 'Sugerir outro jogo'}</button>${dono && !foto.camp ? `<button class="troca" data-g="camp" data-k="camp" aria-expanded="${!!local.camp}">Fazer um campeonato</button>` : ''}</div>${botaoFav(G.id)}</section>
    ${foto.camp && !foto.camp.fim ? `<section class="papel campP"><h2>Campeonato em andamento</h2>${trilhaCamp(foto.camp)}${dono ? '<div class="linha"><button class="bt" data-g="proximoC">Continuar</button><button class="discreto" data-g="pularC">Trocar o próximo</button><button class="discreto" data-g="fecharC">Encerrar</button></div>' : ''}</section>` : montaCamp()}
    ${sugestoes()}${local.trocando ? grade() : ''}
    ${convite}
    <div class="colunas"><section class="papel turma"><h2>Quem joga</h2><ul>${js.map((j) => `<li class="${j.on ? '' : 'caiu'}"><span class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</span><b>${esc(j.nome)}</b><small>${j.id === foto.eu ? 'você' : j.on ? (j.tipo === 'local' && !cabe ? (G.aparelho ? 'no mesmo aparelho, só no modo Juntos' : 'este jogo pede um aparelho por pessoa') : status[j.tipo]) : 'fora do ar'}</small>${dono && j.id !== 'p1' ? `<button data-g="remover" data-x="${j.id}" aria-label="Tirar ${esc(j.nome)}">Tirar</button>` : ''}</li>`).join('')}</ul>
      ${dono && js.length < MAX_GENTE ? `<div class="linha"><button class="bt claro" data-g="pc">Pôr um robô</button>${cabe ? '<button class="bt claro" data-g="local">Pôr alguém neste aparelho</button>' : ''}</div>` : ''}
      ${G.sigilo && js.filter((j) => j.on && j.tipo === 'local').length && cabe && sigiloNaSala(G) ? '<p class="miudo">Jogo com segredo: entre uma vez e outra, a tela se fecha e avisa para quem passar o celular.</p>' : ''}
      ${jogam > G.max ? `<p class="miudo">Jogam ${G.max} por vez. Os outros assistem e entram na próxima.</p>` : ''}</section>
    ${ajustes.length ? `<section class="papel ajustes"><h2>Como vai ser</h2>${ajustes.map((o) => o.tipo === 'num' ? campoNum(o, dono) : o.tipo === 'texto' ? `<label class="texto">${o.nome}${dono ? `<textarea data-op="${o.id}" data-k="o${o.id}" rows="6" placeholder="Pergunta; certa; errada; errada; errada">${esc(foto.op[o.id])}</textarea>` : '<small>Escritas por quem criou a sala.</small>'}<small>${o.ajuda}</small></label>` : `<fieldset ${dono ? '' : 'disabled'}><legend>${o.nome}</legend><div>${o.valores.map(([v, t]) => `<label><input type="radio" name="${o.id}" data-op="${o.id}" data-k="o${o.id}${v}" value='${JSON.stringify(v)}' ${foto.op[o.id] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>${o.ajuda ? `<p class="miudo">${o.ajuda}</p>` : ''}</fieldset>`).join('')}${G.resumoOp?.(foto.op) ? `<p class="resumoOp" role="status">${G.resumoOp(foto.op)}</p>` : ''}</section>` : ''}</div>
    <section class="papel regras"><h2>Como se joga</h2><ul>${G.regras.map((r) => `<li>${r}</li>`).join('')}</ul></section>
    ${painelPlacar()}
    ${dono && (local.camp || (foto.camp && !foto.camp.fim)) ? '' : `<div class="comeca">${dono ? `<button class="bt grande" data-g="iniciar">${falta && G.semPc ? 'Convide mais alguém' : falta ? (falta === 1 ? 'Jogar contra o computador' : `Começar com ${falta} robôs`) : 'Começar'}</button>` : `<p class="tema">Esperando ${esc(jogador('p1').nome)} começar…</p>`}</div>`}</main>`;
}
// no mesmo aparelho, com segredo: nada do jogo aparece até a pessoa certa pegar o celular
function telaCortina() {
  const j = jogador(foto.passa.cortina);
  return `${barra()}<main class="cortina" style="--cor:${j.cor}"><span class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</span><h1>Passe o celular para ${esc(j.nome)}</h1><p>A tela tem segredo. Os outros olham para o lado!</p><button class="bt grande" data-g="revela" data-k="revela">Sou ${esc(j.nome)}, pode mostrar</button><p class="linha"><button class="discreto" data-g="parar">Parar esta partida</button></p></main>`;
}
function faixaPassa() {
  const p = foto.passa; if (!p?.para) return '';
  const n = esc(jogador(p.para).nome), s = JOGOS[foto.jogo].sigilo;
  if (!s) return `<p class="passaA">Agora é a vez de <b>${esc(jogador(foto.eu).nome)}</b>. <button class="discreto" data-g="passar" data-k="passar">Passar para ${n}</button></p>`;
  return p.ja ? `<div class="passaB" role="status"><span>Terminou de olhar?</span><button class="bt" data-g="passar" data-k="passar">Passar o celular para ${n}</button></div>` : `<p class="passaA"><button class="discreto" data-g="passar" data-k="passar">Passar o celular para ${n} e continuar depois</button></p>`;
}
function telaJogo(novo) {
  const G = JOGOS[foto.jogo], ctx = contexto(novo), v = visaoAgora(), pts = G.pontos?.(v), dono = sala.souDono;
  const joga = foto.quem.includes(foto.eu);
  const vezTxt = ctx.minhaVez ? (varios() ? `Vez de ${esc(ctx.nome(foto.eu, true))}` : 'Sua vez') : `Vez de ${esc(lista(foto.vez.map((p) => jogador(p).nome)))}`;
  const status = foto.fim ? '' : G.status ? G.status(v, ctx) : vezTxt;
  const caidos = foto.quem.map(jogador).filter((j) => !j.on && !j.assumido && foto.vez.includes(j.id));
  let fim = '';
  if (foto.fim) {
    const nomes = foto.fim.venceu.map((p) => jogador(p).nome), frase = nomes.length ? `${lista(nomes)} ${nomes.length > 1 ? 'venceram' : 'venceu'}!` : '';
    const t = foto.fim.texto, titulo = t && !foto.fim.comNome ? t : frase;
    fim = `<section class="papel final"><h2>${esc(titulo)}</h2>${foto.fim.comNome ? `<p>${esc(t)}</p>` : ''}
      <p class="placar">${foto.jogs.filter((j) => j.pts).sort((a, b) => b.pts - a.pts).map((j) => `<span><i class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</i>${esc(j.nome)} <b>${j.pts}</b></span>`).join('')}</p>
      ${foto.camp?.i ? '' : dono ? `<div class="linha"><button class="bt" data-g="iniciar">${G.denovo?.(v) || 'Jogar de novo'}</button><button class="bt claro" data-g="trocar">Outro jogo</button><button class="discreto" data-g="lobby">Voltar para a sala</button></div>` : `<div class="linha"><button class="bt" data-g="denovoja" ${foto.querem.includes(foto.eu) ? 'disabled' : ''}>${foto.querem.includes(foto.eu) ? 'Avisado!' : 'Quero de novo'}</button><button class="bt claro" data-g="trocar">Sugerir outro jogo</button></div>`}
      ${foto.querem.length ? `<p class="miudo">Quer${foto.querem.length > 1 ? 'em' : ''} de novo: ${esc(lista(foto.querem.map((p) => jogador(p).nome)))}</p>` : ''}${sugestoes()}</section>${foto.camp?.i ? painelCamp() : ''}${local.trocando ? grade() : ''}`;
  }
  return `${barra()}<main class="jogo j-${G.id}">
    <ul class="gentes">${foto.quem.map((p) => { const j = jogador(p); return `<li data-p="${p}" class="${foto.vez.includes(p) ? 'vez' : ''} ${foto.fim?.venceu.includes(p) ? 'ganha' : ''} ${j.on ? '' : 'caiu'}" style="--cor:${j.cor}"><span class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</span><b>${esc(j.nome)}</b>${pts ? `<i>${pts[p].toLocaleString('pt-BR')}</i>` : ''}</li>`; }).join('')}</ul>
    ${fim}${status ? `<p class="status ${ctx.minhaVez ? 'minha' : ''}" role="status">${status}</p>` : ''}${faixaPassa()}
    ${caidos.map((j) => `<p class="faixa-aviso">${esc(j.nome)} está fora do ar. ${dono ? `<button data-g="assumir" data-x="${j.id}">Robô joga no lugar</button>` : ''}</p>`).join('')}
    <div class="mesa">${G.desenhar(v, ctx)}</div>
    ${foto.podeVoltar || foto.podeDica ? `<div class="linha ferramentas">${foto.podeVoltar && !foto.oferta ? '<button class="bt claro" data-g="voltarLance" data-k="volta">Voltar lance</button>' : ''}${foto.podeDica ? '<button class="bt claro" data-g="dica" data-k="dica">Dica</button>' : ''}</div>` : ''}
    ${joga ? '' : '<p class="dica">Você está assistindo e entra na próxima partida.</p>'}
    <div class="reacoes">${REACOES.map((r) => `<button data-g="reacao" data-x="${r}" aria-label="Reagir com ${r}">${r}</button>`).join('')}</div>
    ${foto.fim ? '' : `<p class="linha">${G.empate && joga ? `${foto.oferta ? '' : '<button class="discreto" data-g="ofertar">Oferecer empate</button>'}${foto.quem.length === 2 ? '<button class="discreto" data-g="desistir">Desistir</button>' : ''}` : ''}${dono ? '<button class="discreto" data-g="parar">Parar esta partida</button>' : ''}</p>`}</main>`;
}
function desenha(novo = false) {
  if (!sala) return;
  if (!foto) { app.innerHTML = `<main class="recado"><h1>${estado || 'Entrando na sala…'}</h1><p>Isso leva alguns segundos.</p><button class="bt claro" data-g="sair">Cancelar</button></main>`; return; }
  // monta() só troca o que mudou: não perde o foco nem o que está sendo digitado
  const foco = document.activeElement?.dataset?.k;
  const G = JOGOS[foto.jogo], indo = novo && vAntes && foto.fase === 'jogo' && G.desloca ? prepara(app, G.desloca(foto.v, vAntes, contexto(true))) : null;
  const fechada = foto.fase === 'jogo' && foto.passa?.cortina;
  monta(app, fechada ? telaCortina() : foto.fase === 'jogo' ? telaJogo(novo) : telaLobby());
  app.querySelectorAll('.num input').forEach((x) => { if (x !== document.activeElement) x.value = foto.op[x.dataset.op]; });
  if (indo) executa(app, indo);
  if (foto.fase === 'jogo' && !fechada) JOGOS[foto.jogo].pinta?.(app, visaoAgora(), contexto(false));
  if (foco && document.activeElement?.dataset?.k !== foco) { const x = $(`[data-k="${CSS.escape(foco)}"]`); if (x && !x.disabled) { x.focus({ preventScroll: true });  } else document.activeElement?.blur?.(); }
  app.querySelectorAll('[data-conta]').forEach((x) => { x.ate = Date.now() + +x.dataset.conta; });
  contar();
}
function contar() { app.querySelectorAll('[data-conta]').forEach((x) => { const s = Math.max(0, Math.ceil((x.ate - Date.now()) / 1000)); x.textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; x.classList.toggle('pouco', s <= 10); }); }
setInterval(contar, 500);

// ---------- cliques ----------
const prende = (o, v) => Math.max(o.min, Math.min(o.max, Math.round(v) || o.min));
const GERAL = {
  abrir: (x) => abreMesa(x), casa, tipo: (x) => { location.hash = 'tipo=' + x; }, ficha(x) { const d = $(`#regras-${x}`), b = $(`[data-k="f${x}"]`); d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); }, denovo: (x) => { location.hash = 'sala=' + x; if (!sala) entra(x); },
  visual() { const d = $('#visual'); d.innerHTML = painel(peca); d.showModal(); }, voltarLance: () => sala.pede('volta', foto.eu), dica: () => sala.pede('dica', foto.eu),
  tela() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); },
  quantos(x) { busca = { gente: +x, tempo: 0, idade: 0, um: false }; location.hash = 'achar'; },
  fav(x) { const l = favoritos(); guarda.por('quintal-fav', l.includes(x) ? l.filter((y) => y !== x) : [x, ...l]); app.querySelectorAll(`.fav[data-x="${x}"]`).forEach((b) => b.setAttribute('aria-pressed', ehFav(x))); },
  camp() { if (foto.camp) { sala.fecharCamp(); sala.lobby(); } local.camp = local.camp ? null : { n: 3, jogos: sala.sortearCamp(3) }; desenha(); },
  sorteiaC() { local.camp.jogos = sala.sortearCamp(local.camp.n); desenha(); },
  outroC(i) { const [x] = sala.sortearCamp(1, local.camp.jogos); if (x) { local.camp.jogos[i] = x; desenha(); } else avisar('Todos os jogos que servem já estão na lista.'); },
  valendoC() { const { jogos } = local.camp; local.camp = null; sala.comecarCamp(jogos); },
  proximoC: () => sala.jogoCamp(), pularC: () => sala.pularCamp(),
  fecharC() { if (foto.camp.fim || confirm('Encerrar o campeonato? Os pontos dele serão perdidos.')) { sala.fecharCamp(); sala.lobby(); } },
  surpresa() { const gs = ORDEM.filter((g) => !g.semPc); abreMesa(gs[acaso(gs.length)].id); },
  async perfil() { await pedePerfil(); desenhaCasa(); },
  sair() { if (!foto || confirm(perguntaSair())) sai(); },
  turma: () => abreMesa(), visita: (x) => { location.hash = 'sala=' + x; },
  esquecer() { if (confirm('Esquecer esta turma? O código e o placar guardados neste aparelho serão apagados.')) { localStorage.removeItem('quintal-turma'); desenhaCasa(); } },
  zerar() { if (foto.jogs.filter((j) => j.tipo === 'gente' && j.on).length > 1 || confirm('Zerar o placar da turma?')) sala.pede('zerar'); },
  ofertar: () => sala.pede('empate', foto.eu), empatar(x) { const [q, p] = x.split(':'); sala.pede(q, p); },
  desistir() { if (confirm(varios() ? `${jogador(foto.eu).nome} desiste e perde esta partida?` : 'Desistir? A vitória vai para o outro lado.')) sala.pede('desiste', foto.eu); },
  votar: (x) => sala.pede(x), sugerir: (x) => sala.pede('sugere', x), denovoja: () => sala.pede('denovo'),
  codigo() { if (confirm('Trocar o código? O link antigo para de funcionar. Quem está na sala agora continua.')) sala.trocarCodigo(); },
  som() { som = !som; guarda.por('quintal-som', som); toca([660]); desenha(); },
  regras() { regrasAbertas = !regrasAbertas; desenha(); },
  reacao: (x) => sala.reacao(x),
  convidar: () => sala.convidar(),
  async link(x) {
    if (navigator.share) { try { await navigator.share({ title: 'Quintal', text: `Vem jogar ${JOGOS[foto.jogo].nome}! Código ${foto.cod}`, url: x }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(x); avisar('Link copiado. É só colar na conversa.'); } catch { prompt('Copie o link:', x); }
  },
  trocar() { local.trocando = !local.trocando; desenha(); },
  jogo(x) { local = {}; locais = {}; sala.trocarJogo(x); }, passar: () => sala.passar(), revela: () => sala.revelar(),
  passoNum(x) { const [id, d] = x.split(':'), o = JOGOS[foto.jogo].opcoes.find((y) => y.id === id), s = o.passo || 1, v = foto.op[id]; sala.opcao(id, prende(o, +d > 0 ? (Math.floor(v / s) + 1) * s : (Math.ceil(v / s) - 1) * s)); },
  pc: () => sala.addPc(),
  async local() { const p = await pedePerfil({ titulo: 'Quem mais vai jogar aqui?', botao: 'Pôr na roda', atual: null, local: true }); if (p) sala.addLocal(p.nome, p.avatar); },
  remover: (x) => sala.remover(x), assumir: (x) => sala.assumir(x),
  iniciar() { if (foto.camp) sala.fecharCamp(); guarda.por('quintal-ultimo', foto.jogo); guarda.por('quintal-recentes', [foto.jogo, ...(guarda.ler('quintal-recentes') || []).filter((x) => x !== foto.jogo)].slice(0, 6)); sala.iniciar(); },
  lobby: () => sala.lobby(),
  parar() { if (confirm('Parar esta partida e voltar para a sala?')) sala.lobby(); },
};
$('#visual').addEventListener('change', (ev) => { muda(ev.target.name, ev.target.value); if (sala) desenha(false); });
$('#visual').addEventListener('click', (ev) => { if (ev.target.id === 'visual') ev.target.close(); });
// deslizar o dedo sobre o quadro
let dedo = null;
// botões de jogo ao vivo agem ao encostar: assim dois dedos funcionam ao mesmo tempo
app.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('button[data-ja]'); if (b && foto?.v && !foto.fim) sala.enviar(JSON.parse(b.dataset.m), b.dataset.p); });
app.addEventListener('pointerdown', (ev) => { if (ev.target.closest('[data-desliza]')) dedo = [ev.clientX, ev.clientY]; });
addEventListener('pointermove', (ev) => {
  if (!dedo) return; const dx = ev.clientX - dedo[0], dy = ev.clientY - dedo[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
  dedo = JOGOS[foto?.jogo]?.ritmo ? [ev.clientX, ev.clientY] : null; if (foto?.fase === 'jogo' && !foto.fim) JOGOS[foto.jogo].desliza?.(contexto(false), visaoAgora(), Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'd' : 'e') : dy > 0 ? 'b' : 'c');
});
addEventListener('pointerup', () => { dedo = null; });
app.addEventListener('click', (ev) => {
  if (foto?.fase === 'jogo' && !foto.fim && ev.target.closest('[data-mapa]')) return JOGOS[foto.jogo].toque?.(contexto(false), ev, visaoAgora());
  const b = ev.target.closest('button');
  if (!b || b.disabled || (b.type === 'submit' && b.form) || (b.dataset.ja && ev.detail)) return; // pelo teclado, detail é 0
  const { g, m, a, x } = b.dataset;
  if (g) return GERAL[g](x);
  if (!foto || (foto.fim && !b.dataset.livre) || b.getAttribute('aria-disabled') === 'true') return;
  if (m) { local.promo = local.val = local.ponta = null; if (foto.jogo === 'xadrez') local.sel = null; return sala.enviar(JSON.parse(m), b.dataset.p); }
  if (a) JOGOS[foto.jogo].acoes[a](contexto(false), x, visaoAgora());
});
app.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target, dados = Object.fromEntries(new FormData(f));
  if (f.dataset.s === 'codigo') { location.hash = 'sala=' + dados.cod.toUpperCase(); return; }
  if (f.dataset.f) { if (!f.dataset.guarda) f.querySelectorAll('input').forEach((i) => { i.value = ''; }); JOGOS[foto.jogo].acoes[f.dataset.f](contexto(false), dados, visaoAgora()); }
});
app.addEventListener('change', (ev) => { const { op, b, nc } = ev.target.dataset; if (b) { busca[b] = b === 'um' ? ev.target.checked : +ev.target.value; return desenhaAchador(); } if (nc) { local.camp.n = +nc; local.camp.jogos = sala.sortearCamp(+nc); return desenha(); } if (op && sala?.souDono) { const x = ev.target.value; if (ev.target.type === 'number') { const v = prende(JOGOS[foto.jogo].opcoes.find((o) => o.id === op), +x); ev.target.value = v; return sala.opcao(op, v); } if (ev.target.tagName === 'TEXTAREA') { guarda.por('quintal-perguntas', x.slice(0, 20000)); sala.opcao(op, x.slice(0, 20000)); } else { sala.opcao(op, JSON.parse(x)); if (x === '"minhas"' && !foto.op.minhas) sala.opcao('minhas', guarda.ler('quintal-perguntas') || ''); } } });
app.addEventListener('input', (ev) => { if (foto?.fase === 'jogo' && ev.target.closest('.mesa')) JOGOS[foto.jogo].digita?.(contexto(false), ev.target); });
addEventListener('keydown', (ev) => {
  if (!foto?.v || foto.fim || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest('input,textarea,dialog')) return;
  if (JOGOS[foto.jogo].tecla?.(contexto(false), visaoAgora(), ev.key)) ev.preventDefault();
});

rota();
