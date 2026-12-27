// A sala. Um aparelho é o "dono": guarda o jogo de verdade, confere as jogadas
// e manda para cada pessoa só o que ela pode ver. Os outros são "convidados".
// A conversa entre aparelhos é direta (WebRTC); o PeerJS só apresenta um ao outro.
import { JOGOS } from './jogos/lista.js';
import { Aviso, CORES, REACOES, sorteia, seq } from './util.js';

const PREFIXO = 'quintal-jogos-';
const LETRAS = 'BCDFGHJKLMNPQRSTVWXZ';
export const novoCodigo = () => seq(5).map(() => sorteia([...LETRAS])).join('');
export const MAX_GENTE = 12;

function opcoesPeer() {
  // Só para testes no próprio computador: ?servidor=localhost:9000
  const s = new URLSearchParams(location.search).get('servidor');
  if (s && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    const [host, port] = s.split(':');
    return { host, port: +port, path: '/', secure: false, config: { iceServers: [] } };
  }
  return {};
}
const limpa = (s, n) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
const opPadrao = (G) => Object.fromEntries((G.opcoes || []).map((o) => [o.id, o.padrao]));

export class Dono {
  constructor(perfil, jogo, salvo) {
    this.souDono = true;
    this.conns = {}; this.visto = {}; this.relogios = {}; this.rede = 'off';
    this.aoMudar = this.aoAvisar = this.aoReagir = () => {};
    this.st = salvo || {
      cod: null, prox: 2, jogo, op: opPadrao(JOGOS[jogo]), fase: 'lobby', partida: 0, e: null, quem: [], fora: [],
      jogs: [{ id: 'p1', token: perfil.token, nome: perfil.nome, avatar: perfil.avatar, cor: CORES[0], tipo: 'gente', on: true, pts: 0 }],
    };
    if (salvo) this.st.jogs.forEach((j) => { if (j.tipo === 'gente' && j.id !== 'p1') j.on = false; });
    this.batida = setInterval(() => this.pulso(), 500);
    if (this.st.cod) this.abrirRede();
  }
  get G() { return JOGOS[this.st.jogo]; }
  jog(id) { return this.st.jogs.find((j) => j.id === id); }

  // ---------- rede ----------
  convidar() {
    if (this.peer) return;
    this.st.cod ||= novoCodigo();
    this.abrirRede();
  }
  abrirRede() {
    this.rede = 'abrindo'; this.mudou();
    const peer = this.peer = new Peer(PREFIXO + this.st.cod, opcoesPeer());
    peer.on('open', () => { this.rede = 'on'; this.mudou(); });
    peer.on('connection', (c) => this.chegou(c));
    peer.on('disconnected', () => { if (!this.morto && !peer.destroyed) setTimeout(() => { if (!this.morto && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500); });
    peer.on('error', (err) => {
      if (this.morto || !['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(err.type)) return;
      if (err.type === 'network' && this.rede === 'on') return; // tenta sozinho em 'disconnected'
      peer.destroy();
      this.tentativas = (this.tentativas || 0) + 1;
      if (this.tentativas > 8 || err.type === 'browser-incompatible') { this.peer = null; this.rede = 'erro'; this.tentativas = 0; this.mudou(); return; }
      setTimeout(() => { if (!this.morto) this.abrirRede(); }, 2500);
    });
  }
  chegou(c) {
    let pid = null;
    const fechar = (t) => { c.send({ t }); setTimeout(() => c.close(), 400); };
    c.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.t === 'oi' && !pid) {
        const token = limpa(d.token, 40), nome = limpa(d.nome, 14) || 'Visita', avatar = limpa(d.avatar, 8) || '🙂';
        if (!token) return;
        if (this.st.fora.includes(token)) return fechar('fora');
        let j = this.st.jogs.find((x) => x.token === token)
          || this.st.jogs.find((x) => x.tipo === 'gente' && !x.on && x.nome === nome);
        if (!j) {
          if (this.st.jogs.length >= MAX_GENTE) {
            const pc = this.st.fase === 'lobby' && this.st.jogs.findLast((x) => x.tipo === 'pc');
            if (!pc) return fechar('cheia');
            this.st.jogs = this.st.jogs.filter((x) => x !== pc);
          }
          j = this.novo({ token, nome, avatar, tipo: 'gente' });
        }
        Object.assign(j, { token, nome, avatar, on: true, assumido: false });
        pid = j.id;
        const velha = this.conns[pid];
        this.conns[pid] = c; this.visto[pid] = Date.now();
        if (velha && velha !== c) velha.close();
        this.mudou();
        return;
      }
      if (!pid || this.conns[pid] !== c) return;
      this.visto[pid] = Date.now();
      if (d.t === 'p') c.send({ t: 'p' });
      else if (d.t === 'm') this.jogar(pid, d.m);
      else if (d.t === 'r') this.reagir(pid, d.e);
    });
    c.on('close', () => { if (pid && this.conns[pid] === c) this.caiu(pid); });
  }
  caiu(pid) {
    delete this.conns[pid];
    const j = this.jog(pid);
    if (j) { j.on = false; this.mudou(); }
  }
  pulso() {
    const agora = Date.now();
    for (const pid in this.conns) if (agora - this.visto[pid] > 14000) { this.conns[pid].close(); this.caiu(pid); }
    const { e, fase } = this.st;
    if (fase === 'jogo' && !e.fim && this.G.tick?.(e, agora, this.st.op)) this.mudou();
  }

  // ---------- pessoas ----------
  novo(dados) {
    const usadas = this.st.jogs.map((j) => j.cor);
    const j = { id: 'p' + this.st.prox++, on: true, pts: 0, cor: CORES.find((c) => !usadas.includes(c)) || CORES[0], ...dados };
    this.st.jogs.push(j);
    return j;
  }
  addPc(auto = false) {
    if (this.st.jogs.length >= MAX_GENTE) return;
    const usados = this.st.jogs.map((j) => j.nome);
    const nome = ['Robô Zeca', 'Robô Lia', 'Robô Tatu', 'Robô Nina', 'Robô Pipa', 'Robô Biju', 'Robô Caju', 'Robô Mel', 'Robô Téo', 'Robô Jaca', 'Robô Fubá'].find((n) => !usados.includes(n));
    this.novo({ nome, avatar: '🤖', tipo: 'pc', auto });
    this.mudou();
  }
  addLocal(nome, avatar) {
    if (this.st.jogs.length >= MAX_GENTE) return;
    this.novo({ nome: limpa(nome, 14) || 'Jogador ' + (this.st.jogs.length + 1), avatar, tipo: 'local' });
    this.mudou();
  }
  remover(pid) {
    const j = this.jog(pid);
    if (!j || pid === 'p1' || (this.st.fase === 'jogo' && this.st.quem.includes(pid))) return;
    if (j.token) this.st.fora.push(j.token);
    this.st.jogs = this.st.jogs.filter((x) => x !== j);
    const c = this.conns[pid];
    if (c) { delete this.conns[pid]; c.send({ t: 'fora' }); setTimeout(() => c.close(), 400); }
    this.mudou();
  }
  assumir(pid) { const j = this.jog(pid); if (j) { j.assumido = true; this.mudou(); } }

  // ---------- partida ----------
  // robôs que entraram só para completar saem quando a partida acaba
  soltaPcs() { this.st.jogs = this.st.jogs.filter((j) => !j.auto); }
  trocarJogo(id) {
    if (!JOGOS[id]) return;
    this.soltaPcs();
    Object.assign(this.st, { jogo: id, op: opPadrao(JOGOS[id]), fase: 'lobby', e: null, quem: [] });
    this.pararRelogios(); this.mudou();
  }
  opcao(id, v) { this.st.op[id] = v; this.mudou(); }
  lobby() { this.soltaPcs(); Object.assign(this.st, { fase: 'lobby', e: null, quem: [] }); this.pararRelogios(); this.mudou(); }
  aptos() {
    // gente primeiro, computador só completa; quem está fora do ar espera
    const G = this.G, js = this.st.jogs.filter((j) => j.on && (j.tipo !== 'local' || G.aparelho));
    return [...js.filter((j) => j.tipo !== 'pc'), ...js.filter((j) => j.tipo === 'pc')];
  }
  iniciar() {
    const G = this.G;
    while (this.aptos().length < G.min && this.st.jogs.length < MAX_GENTE) this.addPc(true);
    const escolhidos = this.aptos().slice(0, G.max).map((j) => j.id);
    if (escolhidos.length < G.min) return this.aoAvisar('Faltam pessoas para este jogo.');
    // a ordem da lista da sala é a fila: quem começa muda a cada partida
    this.st.quem = this.st.jogs.map((j) => j.id).filter((id) => escolhidos.includes(id));
    this.st.jogs.forEach((j) => { j.assumido = false; });
    this.pararRelogios();
    this.st.partida++;
    this.st.e = G.criar([...this.st.quem], this.st.op, Date.now());
    this.st.fase = 'jogo'; this.st.contado = false;
    this.mudou();
  }
  jogar(pid, m) {
    const { e, fase, quem } = this.st, G = this.G;
    if (fase !== 'jogo' || e.fim || !quem.includes(pid) || !m || typeof m !== 'object') return;
    try {
      if (!G.vez(e).includes(pid) && !G.livre?.(e, pid, m)) throw new Aviso('Espere a sua vez.');
      const aviso = G.jogar(e, pid, m, Date.now(), this.st.op);
      if (aviso) this.avisar(pid, aviso);
      this.mudou();
    } catch (err) {
      if (!(err instanceof Aviso)) console.error(err);
      this.avisar(pid, err instanceof Aviso ? err.message : 'Essa jogada não vale.');
    }
  }
  daqui(pid) { const j = this.jog(pid); return j && (pid === 'p1' || j.tipo === 'local'); }
  avisar(pid, msg) { if (this.daqui(pid)) this.aoAvisar(msg); else this.conns[pid]?.send({ t: 'a', msg }); }
  reagir(pid, e) {
    const agora = Date.now(), j = this.jog(pid);
    if (!REACOES.includes(e) || !j || agora - (j.reagiu || 0) < 500) return;
    j.reagiu = agora;
    for (const c of Object.values(this.conns)) c.send({ t: 'r', e, pid });
    this.aoReagir(e, pid);
  }
  pararRelogios() { Object.values(this.relogios).forEach(clearTimeout); this.relogios = {}; }
  ligarPcs() {
    const { e, fase, op } = this.st, G = this.G;
    if (fase !== 'jogo' || e.fim) return;
    for (const pid of G.vez(e)) {
      const j = this.jog(pid);
      if (!(j.tipo === 'pc' || (j.assumido && !j.on)) || this.relogios[pid]) continue;
      const espera = G.demora ? G.demora(e, pid, op) : 700 + Math.random() * 600;
      this.relogios[pid] = setTimeout(() => {
        delete this.relogios[pid];
        if (this.st.e !== e || e.fim || !G.vez(e).includes(pid)) return this.ligarPcs();
        const m = G.bot(e, pid, op.nivel || 'medio');
        if (m) this.jogar(pid, m); else this.ligarPcs();
      }, espera);
    }
  }

  // ---------- estado para as telas ----------
  foto(pid) {
    const { st, G } = this, emJogo = st.fase === 'jogo';
    return {
      cod: st.cod, rede: this.rede, jogo: st.jogo, op: st.op, fase: st.fase, partida: st.partida, eu: pid, quem: st.quem,
      jogs: st.jogs.map(({ id, nome, avatar, cor, tipo, on, pts, assumido }) => ({ id, nome, avatar, cor, tipo, on, pts, assumido })),
      vez: emJogo && !st.e.fim ? G.vez(st.e) : [],
      fim: (emJogo && st.e.fim) || null,
      v: emJogo ? G.visao(st.e, pid, Date.now()) : null,
    };
  }
  euAgora() {
    // Várias pessoas no mesmo aparelho: a tela é de quem está na vez.
    const { st } = this;
    if (st.fase !== 'jogo') return 'p1';
    if (st.e.fim) return this.ultimoEu || 'p1';
    const vez = this.G.vez(st.e).filter((p) => this.daqui(p));
    if (vez.length && !vez.includes(this.ultimoEu)) this.ultimoEu = vez[0];
    if (!st.quem.includes(this.ultimoEu)) this.ultimoEu = st.quem.find((p) => this.daqui(p)) || 'p1';
    return this.ultimoEu;
  }
  mudou() {
    if (this.morto) return;
    const { st } = this;
    if (st.fase === 'jogo' && st.e.fim && !st.contado) {
      st.contado = true;
      st.e.fim.venceu.forEach((p) => { const j = this.jog(p); if (j) j.pts++; });
      // quem jogou vai para o fim da fila, trocando quem começa
      const q = [...st.quem.slice(1), st.quem[0]];
      st.jogs = [...st.jogs.filter((j) => !q.includes(j.id)), ...q.map((p) => this.jog(p)).filter(Boolean)];
    }
    try { sessionStorage.setItem('quintal-dono', JSON.stringify(st)); } catch { /* sem espaço: segue o jogo */ }
    for (const pid in this.conns) if (this.conns[pid].open) this.conns[pid].send({ t: 's', s: this.foto(pid) });
    this.aoMudar(this.foto(this.euAgora()));
    this.ligarPcs();
  }
  enviar(m) { this.jogar(this.euAgora(), m); }
  reacao(e) { this.reagir('p1', e); }
  sair() {
    this.morto = true; clearInterval(this.batida); this.pararRelogios();
    for (const c of Object.values(this.conns)) c.send({ t: 'acabou' });
    sessionStorage.removeItem('quintal-dono');
    setTimeout(() => this.peer?.destroy(), 400);
  }
}

export class Convidado {
  constructor(perfil, cod) {
    this.perfil = perfil; this.cod = cod;
    this.aoMudar = this.aoAvisar = this.aoReagir = this.aoFechar = this.aoLigar = () => {};
    this.falhas = 0;
    this.conectar();
    this.batida = setInterval(() => {
      if (!this.vivo) return;
      if (Date.now() - this.ouvi > 13000) return this.refazer();
      this.c?.open && this.c.send({ t: 'p' });
    }, 4000);
    this.voltou = () => { if (document.visibilityState === 'visible' && this.vivo && Date.now() - this.ouvi > 9000) this.refazer(); };
    document.addEventListener('visibilitychange', this.voltou);
  }
  conectar() {
    this.vivo = false;
    clearTimeout(this.prazo);
    this.prazo = setTimeout(() => this.refazer(), 12000);
    const peer = this.peer = new Peer(opcoesPeer());
    peer.on('error', (err) => {
      if (this.morto || peer !== this.peer) return;
      if (err.type === 'peer-unavailable') this.naoAchou = true;
      if (!this.vivo) this.refazer(1500);
    });
    peer.on('open', () => {
      if (peer !== this.peer || this.c?.peerDono === peer) return;
      const c = this.c = peer.connect(PREFIXO + this.cod, { reliable: true, serialization: 'json' });
      c.peerDono = peer;
      c.on('open', () => c.send({ t: 'oi', ...this.perfil }));
      c.on('close', () => { if (c === this.c && !this.morto) this.refazer(800); });
      c.on('data', (d) => {
        if (c !== this.c) return;
        this.ouvi = Date.now();
        if (d.t === 's') {
          if (!this.vivo) { this.vivo = true; this.falhas = 0; this.naoAchou = false; clearTimeout(this.prazo); this.aoLigar(true); }
          this.aoMudar(d.s);
        } else if (d.t === 'a') this.aoAvisar(d.msg);
        else if (d.t === 'r') this.aoReagir(d.e, d.pid);
        else if (['fora', 'cheia', 'acabou'].includes(d.t)) { this.sair(); this.aoFechar(d.t); }
      });
    });
  }
  refazer(espera = 0) {
    if (this.morto || this.refazendo) return;
    this.vivo = false; this.refazendo = true;
    clearTimeout(this.prazo);
    const velho = this.peer; this.peer = null; this.c = null; velho?.destroy();
    this.falhas++;
    if (this.falhas > 6) { this.sair(); return this.aoFechar(this.naoAchou ? 'nao-achou' : 'rede'); }
    this.aoLigar(false);
    setTimeout(() => { this.refazendo = false; if (!this.morto) this.conectar(); }, espera);
  }
  enviar(m) { if (this.c?.open) this.c.send({ t: 'm', m }); else this.aoAvisar('Reconectando… tente de novo em instantes.'); }
  reacao(e) { if (this.c?.open) this.c.send({ t: 'r', e }); }
  sair() {
    this.morto = true; clearInterval(this.batida); clearTimeout(this.prazo);
    document.removeEventListener('visibilitychange', this.voltou);
    this.peer?.destroy();
  }
}
