import { JOGOS, ORDEM } from './jogos/lista.js';
import { Convidado, Dono, MAX_GENTE } from './sala.js';
import { desenho } from './desenhos.js';
import { AVATARES, REACOES, acaso, esc, lista } from './util.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const guarda = {
  ler(k, onde = localStorage) { try { return JSON.parse(onde.getItem(k)); } catch { return null; } },
  por(k, v, onde = localStorage) { try { onde.setItem(k, JSON.stringify(v)); } catch { /* navegação privada */ } },
};
let perfil = guarda.ler('quintal-perfil');
let som = guarda.ler('quintal-som') ?? true;
let token = guarda.ler('quintal-token', sessionStorage);
if (!token) { token = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join(''); guarda.por('quintal-token', token, sessionStorage); }

let sala = null, foto = null, fotoEm = 0, estado = '', local = {}, ultimoV = '', ultimaPartida = null, regrasAbertas = false;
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
    c.style.cssText = `left:${acaso(100)}%;background:${['#FF5A4E', '#FFC21A', '#2F7BFF', '#FF6FB5', '#fff'][i % 5]};animation-delay:${acaso(500)}ms;--g:${acaso(720) - 360}deg`;
    $('#voo').append(c); setTimeout(() => c.remove(), 3200);
  }
}

// ---------- perfil ----------
function pedePerfil({ titulo = 'Quem é você?', botao = 'Pronto', atual = perfil, local: outro = false } = {}) {
  return new Promise((ok) => {
    const d = $('#perfil'); let av = atual?.avatar || AVATARES[acaso(AVATARES.length)], valor = null;
    d.innerHTML = `<form method="dialog"><h2>${titulo}</h2><label>Apelido<input name="nome" maxlength="14" required autocomplete="off" value="${esc(atual?.nome || '')}"></label>
      ${outro ? '' : '<p class="miudo">Use um apelido: quem tiver o link da sala vai ver.</p>'}
      <div class="avatares" role="radiogroup" aria-label="Figurinha">${AVATARES.map((a) => `<label><input type="radio" name="av" value="${a}" ${a === av ? 'checked' : ''}><span>${a}</span></label>`).join('')}</div>
      <div class="linha"><button type="button" class="bt claro" data-cancela>Cancelar</button><button class="bt">${botao}</button></div></form>`;
    const f = $('form', d);
    f.onsubmit = () => { const nome = f.nome.value.trim(); if (nome) valor = { nome, avatar: f.av.value }; };
    $('[data-cancela]', d).onclick = () => d.close();
    d.onclose = () => { if (valor && !outro) { perfil = valor; guarda.por('quintal-perfil', perfil); } ok(valor); };
    d.showModal(); f.nome.focus();
  });
}

// ---------- entrar e sair ----------
let trava;
async function acordado() { try { if (sala && document.visibilityState === 'visible') trava = await navigator.wakeLock?.request('screen'); } catch { /* nem todo aparelho tem */ } }
document.addEventListener('visibilitychange', acordado);

function liga(s) {
  sala = s; local = {}; ultimoV = ''; ultimaPartida = null; foto = null;
  s.aoMudar = chegou; s.aoAvisar = avisar; s.aoReagir = voa;
  acordado();
}
async function abreMesa(jogo) {
  if (!perfil && !(await pedePerfil())) return;
  liga(new Dono(eu(), jogo));
  location.hash = 'mesa'; sala.mudou(); scrollTo(0, 0);
}
async function entra(cod) {
  if (!perfil) {
    desenhaRecado('Você foi convidado para jogar!', `Sala ${esc(cod)}`);
    if (!(await pedePerfil({ titulo: 'Como você quer aparecer?', botao: 'Entrar na sala' }))) { location.hash = ''; return casa(); }
  }
  estado = 'Entrando na sala…';
  liga(new Convidado(eu(), cod));
  sala.aoLigar = (ok) => { estado = ok ? '' : 'A conexão caiu. Tentando voltar…'; desenha(); };
  sala.aoFechar = (t) => {
    sala = null; foto = null; trava?.release?.();
    desenhaRecado({
      fora: 'Você saiu da sala', cheia: 'A sala está cheia', acabou: 'Quem criou a sala encerrou a brincadeira',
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
function sai() { sala?.sair(); sala = null; foto = null; trava?.release?.(); casa(); }
function casa() { if (location.hash) history.replaceState(null, '', location.pathname + location.search); desenhaCasa(); }
const codigoDoHash = () => /^#sala=([A-Za-z]{5})$/.exec(location.hash)?.[1].toUpperCase();
function rota() {
  const cod = codigoDoHash(), salvo = guarda.ler('quintal-dono', sessionStorage);
  if (sala) {
    if (sala.souDono && (location.hash === '#mesa' || (cod && cod === foto?.cod))) return;
    if (!sala.souDono && cod === sala.cod) return;
    if (!cod && !confirm('Sair desta sala?')) { history.pushState(null, '', sala.souDono ? '#mesa' : '#sala=' + sala.cod); return; }
    sala.sair(); sala = null; foto = null;
  }
  if (salvo && JOGOS[salvo.jogo] && (location.hash === '#mesa' || (cod && salvo.cod === cod))) { liga(new Dono(null, null, salvo)); return sala.mudou(); }
  if (cod) return entra(cod);
  casa();
}
addEventListener('hashchange', rota);

// ---------- chegada de estado ----------
function chegou(f) {
  const antes = foto; foto = f; fotoEm = Date.now(); if (sala.souDono) estado = '';
  if (f.partida !== ultimaPartida) { local = {}; ultimaPartida = f.partida; }
  if (f.fase !== antes?.fase || (f.partida !== antes?.partida && antes)) scrollTo(0, 0);
  const v = JSON.stringify({ ...f.v, resta: 0 }), novo = v !== ultimoV; ultimoV = v;
  const minha = f.vez.includes(f.eu), era = antes?.partida === f.partida && antes?.vez.includes(antes.eu) && antes.eu === f.eu;
  if (f.fim && !antes?.fim && antes) {
    const ganhei = f.fim.venceu.some((p) => p === f.eu || (sala.souDono && sala.daqui(p)));
    toca(ganhei ? [523, 659, 784, 1047] : [392, 330]); if (ganhei) confete();
  } else if (minha && !era) toca([660]);
  desenha(novo);
}

// ---------- telas ----------
function desenhaCasa() {
  const ultimo = guarda.ler('quintal-ultimo');
  let k = 1, i = 0; const casas = [];
  while (i < ORDEM.length) {
    const dupla = k % 2 === 0 && i + 1 < ORDEM.length;
    casas.push([ORDEM[i], k, dupla ? 'a' : 'm', i + 1]);
    if (dupla) casas.push([ORDEM[i + 1], k, 'b', i + 2]);
    i += dupla ? 2 : 1; k++;
  }
  app.innerHTML = `<header class="topo"><div><h1>Quintal</h1><p>Escolha um jogo, mande o link e chame todo mundo.</p></div>
      <div class="entrada"><form data-s="codigo"><label for="cod">Já tem sala?</label><input id="cod" name="cod" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código" required pattern="[A-Za-z]{5}" title="As cinco letras do código"><button class="bt">Entrar</button></form>
      ${perfil ? `<button class="eu" data-g="perfil"><span>${esc(perfil.avatar)}</span>${esc(perfil.nome)}<small>trocar</small></button>` : ''}</div></header>
    <main class="amarelinha">${casas.map(([G, col, pos, n]) => `<button class="casa ${pos}" style="--k:${col};--cor:${G.cor}" data-g="abrir" data-x="${G.id}">
      <i class="num" aria-hidden="true">${n}</i>${desenho(G.id)}<b>${G.nome}</b><small>${G.min === G.max ? `${G.min} pessoas` : `${G.min} a ${G.max} pessoas`}</small>${ultimo === G.id ? '<svg class="pedrinha" viewBox="0 0 40 30" role="img" aria-label="Último jogo"><path d="M5 20C3 9 13 3 22 4s16 7 14 16-27 11-31 0z"/><path d="M13 11c3-3 7-3 10-2"/></svg>' : ''}</button>`).join('')}
      <div class="ceu" style="--k:${k}"><b>Céu</b><small>Próximos: xadrez, dominó, ludo, cartas, polícia e ladrão</small></div></main>
    <footer class="rodape">Faltou gente? O computador joga junto em todos os jogos.</footer>`;
}
const jogador = (id) => foto.jogs.find((j) => j.id === id) || { id, nome: 'Alguém', avatar: '👤', cor: '#888' };
const varios = () => sala.souDono && foto.quem.filter((p) => sala.daqui(p)).length > 1;

function contexto(novo) {
  const minhaVez = foto.vez.includes(foto.eu) && !estado;
  return {
    eu: foto.eu, minhaVez, novo, local, jog: jogador, avisar,
    nome: (p, sempre) => (p === foto.eu && !sempre && !varios() ? 'Você' : jogador(p).nome),
    jogar: (m) => sala.enviar(m), redesenhar: () => desenha(false),
  };
}
const visaoAgora = () => (foto.v?.resta != null ? { ...foto.v, resta: Math.max(0, foto.v.resta - (Date.now() - fotoEm)) } : foto.v);

function barra() {
  return `<header class="barra"><button class="marca-site" data-g="sair" aria-label="Sair da sala">Quintal</button><b>${JOGOS[foto.jogo].nome}</b>
    <span>${foto.rede === 'on' && foto.cod ? `<i class="cod">${foto.cod}</i>` : ''}<button data-g="regras" aria-expanded="${regrasAbertas}">Regras</button><button data-g="som" aria-pressed="${som}">Som ${som ? 'ligado' : 'desligado'}</button><button data-g="sair">Sair</button></span></header>
    ${regrasAbertas ? `<section class="papel regras"><ul>${JOGOS[foto.jogo].regras.map((r) => `<li>${r}</li>`).join('')}</ul></section>` : ''}
    ${estado ? `<p class="faixa-aviso">${estado}</p>` : ''}`;
}
function telaLobby() {
  const G = JOGOS[foto.jogo], dono = sala.souDono, js = foto.jogs, gente = js.filter((j) => j.tipo !== 'pc');
  const link = `${location.origin}${location.pathname}${location.search}#sala=${foto.cod}`;
  const jogam = js.filter((j) => j.on && (j.tipo !== 'local' || G.aparelho)).length;
  const falta = Math.max(0, G.min - jogam), temPc = js.some((j) => j.tipo === 'pc') || falta > 0;
  const status = { gente: '', pc: 'computador', local: 'neste aparelho' };
  let qr = '';
  if (dono && foto.rede === 'on') { const q = qrcode(0, 'M'); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }); }
  const convite = !dono ? '' : foto.rede === 'on' ? `<section class="convite"><div class="qr">${qr}</div><div><p>Aponte a câmera, abra o link ou digite o código:</p><strong>${foto.cod}</strong><button class="bt" data-g="link" data-x="${esc(link)}">Enviar link</button><p class="miudo">Deixe esta tela aberta: a sala mora neste aparelho.</p></div></section>`
    : foto.rede === 'abrindo' ? '<section class="convite"><p>Abrindo a sala…</p></section>'
      : `<section class="convite"><p>${foto.rede === 'erro' ? 'Não consegui abrir a sala. Verifique a internet e tente de novo.' : 'Cada um no seu aparelho, em casa ou longe.'}</p><button class="bt" data-g="convidar">Convidar por link</button></section>`;
  return `${barra()}<main class="lobby" style="--cor:${G.cor}">
    <section class="cabeca">${desenho(G.id)}<div><h1>${G.nome}</h1><p>${G.resumo}</p>${dono ? '<button class="troca" data-g="trocar">Trocar de jogo</button>' : ''}</div></section>
    ${local.trocando && dono ? `<section class="escolha">${ORDEM.map((g) => `<button data-g="jogo" data-x="${g.id}" style="--cor:${g.cor}" ${g.id === G.id ? 'aria-current="true"' : ''}>${desenho(g.id)}${g.nome}</button>`).join('')}</section>` : ''}
    ${convite}
    <div class="colunas"><section class="papel turma"><h2>Quem joga</h2><ul>${js.map((j) => `<li class="${j.on ? '' : 'caiu'}"><span class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</span><b>${esc(j.nome)}</b><small>${j.id === foto.eu ? 'você' : j.on ? (j.tipo === 'local' && !G.aparelho ? 'este jogo pede um aparelho por pessoa' : status[j.tipo]) : 'fora do ar'}${j.pts ? `${j.id === foto.eu || !j.on || status[j.tipo] ? ', ' : ''}${j.pts} vitória${j.pts > 1 ? 's' : ''}` : ''}</small>${dono && j.id !== 'p1' ? `<button data-g="remover" data-x="${j.id}" aria-label="Tirar ${esc(j.nome)}">Tirar</button>` : ''}</li>`).join('')}</ul>
      ${dono && js.length < MAX_GENTE ? `<div class="linha"><button class="bt claro" data-g="pc">Pôr um robô</button>${G.aparelho ? '<button class="bt claro" data-g="local">Pôr alguém neste aparelho</button>' : ''}</div>` : ''}
      ${jogam > G.max ? `<p class="miudo">Jogam ${G.max} por vez. Os outros assistem e entram na próxima.</p>` : ''}</section>
    <section class="papel ajustes"><h2>Como vai ser</h2>${(G.opcoes || []).filter((o) => !o.soComPc || temPc).map((o) => `<fieldset ${dono ? '' : 'disabled'}><legend>${o.nome}</legend><div>${o.valores.map(([v, t]) => `<label><input type="radio" name="${o.id}" data-op="${o.id}" data-k="o${o.id}${v}" value='${JSON.stringify(v)}' ${foto.op[o.id] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>${o.ajuda ? `<p class="miudo">${o.ajuda}</p>` : ''}</fieldset>`).join('')}</section></div>
    <div class="comeca">${dono ? `<button class="bt grande" data-g="iniciar">${falta ? (falta === 1 ? 'Jogar contra o computador' : `Começar com ${falta} robôs`) : 'Começar'}</button>` : `<p class="tema">Esperando ${esc(jogador('p1').nome)} começar…</p>`}</div></main>`;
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
      ${dono ? '<div class="linha"><button class="bt" data-g="iniciar">Jogar de novo</button><button class="bt claro" data-g="lobby">Voltar para a sala</button></div>' : `<p class="miudo">${esc(jogador('p1').nome)} decide a próxima partida.</p>`}</section>`;
  }
  return `${barra()}<main class="jogo j-${G.id}">
    <ul class="gentes">${foto.quem.map((p) => { const j = jogador(p); return `<li class="${foto.vez.includes(p) ? 'vez' : ''} ${j.on ? '' : 'caiu'}" style="--cor:${j.cor}"><span class="bola" style="--cor:${j.cor}">${esc(j.avatar)}</span><b>${esc(j.nome)}</b>${pts ? `<i>${pts[p].toLocaleString('pt-BR')}</i>` : ''}</li>`; }).join('')}</ul>
    ${fim}${status ? `<p class="status ${ctx.minhaVez ? 'minha' : ''}" role="status">${status}</p>` : ''}
    ${caidos.map((j) => `<p class="faixa-aviso">${esc(j.nome)} está fora do ar. ${dono ? `<button data-g="assumir" data-x="${j.id}">Robô joga no lugar</button>` : ''}</p>`).join('')}
    <div class="mesa">${G.desenhar(v, ctx)}</div>
    ${joga ? '' : '<p class="dica">Você está assistindo e entra na próxima partida.</p>'}
    <div class="reacoes">${REACOES.map((r) => `<button data-g="reacao" data-x="${r}" aria-label="Reagir com ${r}">${r}</button>`).join('')}</div>
    ${dono && !foto.fim ? '<p class="linha"><button class="discreto" data-g="parar">Parar esta partida</button></p>' : ''}</main>`;
}
function desenha(novo = false) {
  if (!sala) return;
  if (!foto) { app.innerHTML = `<main class="recado"><h1>${estado || 'Entrando na sala…'}</h1><p>Isso leva alguns segundos.</p><button class="bt claro" data-g="sair">Cancelar</button></main>`; return; }
  // guarda foco e o que estava sendo digitado
  const foco = document.activeElement?.dataset?.k, textos = {};
  app.querySelectorAll('.mesa input[data-k]').forEach((x) => { textos[x.dataset.k] = [x.value, x.selectionStart]; });
  app.innerHTML = foto.fase === 'jogo' ? telaJogo(novo) : telaLobby();
  for (const k in textos) { const x = $(`.mesa input[data-k="${k}"]`); if (x) x.value = textos[k][0]; }
  if (foco) { const x = $(`[data-k="${CSS.escape(foco)}"]`); if (x && !x.disabled) { x.focus({ preventScroll: true }); if (textos[foco]) x.setSelectionRange(textos[foco][1], textos[foco][1]); } }
  app.querySelectorAll('[data-conta]').forEach((x) => { x.ate = Date.now() + +x.dataset.conta; });
  contar();
}
function contar() { app.querySelectorAll('[data-conta]').forEach((x) => { const s = Math.max(0, Math.ceil((x.ate - Date.now()) / 1000)); x.textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; }); }
setInterval(contar, 500);

// ---------- cliques ----------
const GERAL = {
  abrir: (x) => abreMesa(x), casa, denovo: (x) => { location.hash = 'sala=' + x; if (!sala) entra(x); },
  async perfil() { await pedePerfil(); desenhaCasa(); },
  sair() { if (!foto || confirm(sala.souDono && foto.cod ? 'Sair e fechar a sala para todos?' : 'Sair desta sala?')) sai(); },
  som() { som = !som; guarda.por('quintal-som', som); toca([660]); desenha(); },
  regras() { regrasAbertas = !regrasAbertas; desenha(); },
  reacao: (x) => sala.reacao(x),
  convidar: () => sala.convidar(),
  async link(x) {
    if (navigator.share) { try { await navigator.share({ title: 'Quintal', text: `Vem jogar ${JOGOS[foto.jogo].nome}! Código ${foto.cod}`, url: x }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(x); avisar('Link copiado. É só colar na conversa.'); } catch { prompt('Copie o link:', x); }
  },
  trocar() { local.trocando = !local.trocando; desenha(); },
  jogo(x) { local = {}; sala.trocarJogo(x); },
  pc: () => sala.addPc(),
  async local() { const p = await pedePerfil({ titulo: 'Quem mais vai jogar aqui?', botao: 'Pôr na roda', atual: null, local: true }); if (p) sala.addLocal(p.nome, p.avatar); },
  remover: (x) => sala.remover(x), assumir: (x) => sala.assumir(x),
  iniciar() { guarda.por('quintal-ultimo', foto.jogo); sala.iniciar(); },
  lobby: () => sala.lobby(),
  parar() { if (confirm('Parar esta partida e voltar para a sala?')) sala.lobby(); },
};
app.addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b || b.disabled || b.type === 'submit' && b.form) return;
  const { g, m, a, x } = b.dataset;
  if (g) return GERAL[g](x);
  if (!foto || foto.fim || b.getAttribute('aria-disabled') === 'true') return;
  if (m) return sala.enviar(JSON.parse(m));
  if (a) JOGOS[foto.jogo].acoes[a](contexto(false), x, visaoAgora());
});
app.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target, dados = Object.fromEntries(new FormData(f));
  if (f.dataset.s === 'codigo') { location.hash = 'sala=' + dados.cod.toUpperCase(); return; }
  if (f.dataset.f) { f.querySelectorAll('input').forEach((i) => { i.value = ''; i.blur(); }); JOGOS[foto.jogo].acoes[f.dataset.f](contexto(false), dados, visaoAgora()); }
});
app.addEventListener('change', (ev) => { const { op } = ev.target.dataset; if (op && sala?.souDono) sala.opcao(op, JSON.parse(ev.target.value)); });
addEventListener('keydown', (ev) => {
  if (!foto?.v || foto.fim || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest('input,dialog')) return;
  if (JOGOS[foto.jogo].tecla?.(contexto(false), visaoAgora(), ev.key)) ev.preventDefault();
});

rota();
