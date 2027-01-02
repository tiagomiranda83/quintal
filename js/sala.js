// A sala. Um aparelho é o "dono": guarda o jogo de verdade, confere as jogadas
// e manda para cada pessoa só o que ela pode ver. Os outros são "convidados".
// A conversa entre aparelhos é direta (WebRTC); o PeerJS só apresenta um ao outro.
import { JOGOS } from './jogos/lista.js?v=b359f558';
import { CAMP, TIPOS } from './catalogo.js?v=b359f558';
import { Aviso, CORES, REACOES, embaralha, sorteia, seq } from './util.js?v=b359f558';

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
const placarNovo = () => ({ vit: {}, jogadas: 0, empates: 0, desde: Date.now() });
// dá para várias pessoas jogarem no mesmo aparelho? (em alguns jogos depende das opções)
export const noAparelho = (G, op) => (typeof G.aparelho === 'function' ? G.aparelho(op) : !!G.aparelho);
const opPadrao = (G) => Object.fromEntries((G.opcoes || []).map((o) => [o.id, o.padrao]));

export class Dono {
  // salvo: a página foi recarregada no meio. turma: sala guardada de outro dia.
  constructor(perfil, jogo, { salvo, turma, guardar = true } = {}) {
    this.guardar = guardar;
    this.souDono = true;
    this.conns = {}; this.visto = {}; this.relogios = {}; this.rede = 'off';
    this.aoMudar = this.aoAvisar = this.aoReagir = () => {};
    if (turma) {
      const G = JOGOS[jogo] || JOGOS[turma.jogo] || Object.values(JOGOS)[0];
      salvo = { ...turma, jogo: G.id, op: G.id === turma.jogo ? { ...opPadrao(G), ...turma.op } : opPadrao(G), fase: 'lobby', partida: 0, e: null, quem: [], fora: [] };
      Object.assign(salvo.jogs.find((j) => j.id === 'p1'), perfil);
    }
    this.st = salvo || {
      cod: null, prox: 2, jogo, op: opPadrao(JOGOS[jogo]), fase: 'lobby', partida: 0, e: null, quem: [], fora: [],
      jogs: [{ id: 'p1', token: perfil.token, nome: perfil.nome, avatar: perfil.avatar, cor: CORES[0], tipo: 'gente', on: true, pts: 0 }],
    };
    this.st = { placar: placarNovo(), voto: null, sug: {}, querem: [], oferta: null, ofertas: {}, hist: [], ajuda: null, ...this.st };
    this.st.op = { ...opPadrao(this.G), ...this.st.op }; // opções criadas depois que a sala foi guardada
    if (this.st.e && !this.st.e.fim) this.G.retoma?.(this.st.e, Date.now());
    this.ligarRitmo();
    if (salvo) this.st.jogs.forEach((j) => { if (j.tipo === 'gente' && j.id !== 'p1') j.on = false; });
    // partida guardada por uma versão antiga do site: volta para a sala em vez de travar
    if (this.st.fase === 'jogo') try { this.foto('p1'); } catch { Object.assign(this.st, { fase: 'lobby', e: null, quem: [] }); }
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
  // Código novo: quem está dentro acompanha; o link antigo deixa de valer.
  trocarCodigo() {
    if (this.rede !== 'on') return;
    const cod = this.st.cod = novoCodigo(), velho = this.peer;
    for (const c of Object.values(this.conns)) c.send({ t: 'cod', cod });
    this.rede = 'abrindo'; this.mudou();
    setTimeout(() => { velho.destroy(); if (!this.morto) this.abrirRede(); }, 500);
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
            const livre = (x) => this.st.fase === 'lobby' || !this.st.quem.includes(x.id);
            const pc = this.st.jogs.findLast((x) => x.tipo === 'pc' && livre(x)) || this.st.jogs.find((x) => x.tipo === 'gente' && !x.on && livre(x));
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
      else if (d.t === 'x') this.pedir(pid, d);
    });
    c.on('close', () => { if (pid && this.conns[pid] === c) this.caiu(pid); });
  }
  caiu(pid) {
    delete this.conns[pid];
    const j = this.jog(pid);
    if (j) { j.on = false; this.mudou(); }
  }
  pulso() {
    const agora = Date.now(), dormiu = agora - (this.ultPulso || agora); this.ultPulso = agora;
    if (dormiu > 5000 && this.st.fase === 'jogo' && !this.st.e.fim) { this.G.retoma?.(this.st.e, agora, dormiu); this.mudou(); }
    for (const pid in this.conns) if (agora - this.visto[pid] > 14000) { this.conns[pid].close(); this.caiu(pid); }
    this.conferirVoto(agora);
    const { e, fase } = this.st;
    if (fase === 'jogo' && !e.fim && !this.G.ritmo && this.G.tick?.(e, agora, this.st.op)) this.mudou();
  }

  // jogos ao vivo têm um relógio próprio, mais rápido
  ligarRitmo() {
    clearInterval(this.ritmo); const { ritmo } = this.st.fase === 'jogo' ? this.G : {}; if (!ritmo) return;
    this.ritmo = setInterval(() => { const { e, fase } = this.st; if (this.morto || fase !== 'jogo' || e.fim) return clearInterval(this.ritmo); if (this.G.tick(e, Date.now(), { ...this.st.op, robos: this.st.quem.filter((p) => { const j = this.jog(p); return j.tipo === 'pc' || (j.assumido && !j.on); }) })) this.mudou(!e.fim); }, ritmo);
  }
  // ---------- combinados da turma ----------
  votantes() { return this.st.jogs.filter((j) => j.tipo === 'gente' && j.on).map((j) => j.id); }
  pedir(pid, { q, x }) {
    const { st } = this;
    if (['empate', 'aceita', 'recusa', 'desiste', 'volta', 'dica'].includes(q)) return this.pedirNaPartida(pid, q);
    if (q === 'zerar' && !st.voto && st.placar.jogadas) st.voto = { de: pid, sim: [pid], ate: Date.now() + 60000 };
    else if (q === 'sim' && st.voto) { if (!st.voto.sim.includes(pid)) st.voto.sim.push(pid); }
    else if (q === 'nao' && st.voto) { st.voto = null; this.contar(`${this.jog(pid).nome} prefere manter o placar.`); }
    else if (q === 'sugere' && Object.hasOwn(JOGOS, x)) { if (st.sug[pid] === x) delete st.sug[pid]; else st.sug[pid] = x; }
    else if (q === 'denovo' && st.e?.fim) { if (!st.querem.includes(pid)) st.querem.push(pid); }
    else return;
    this.conferirVoto(Date.now()); this.mudou();
  }
  // Empate por acordo e desistência, nos jogos em que isso faz sentido
  pedirNaPartida(pid, q) {
    const { st, G } = this, { e, quem } = st, nome = (p) => this.jog(p)?.nome;
    if (st.fase !== 'jogo' || e.fim || !quem.includes(pid)) return;
    if (q === 'dica') {
      if (!this.podeDica(pid)) return;
      try {
        if (G.dica) { const d = G.dica(e, pid); if (d.txt) this.avisar(pid, d.txt); G.jogar(e, pid, d.m, Date.now(), st.op); } else { const m = G.bot(JSON.parse(JSON.stringify(e)), pid, 'dificil'); st.ajuda = { pid, ...G.mostraDica(m, e) }; this.avisar(pid, st.ajuda.txt); }
      } catch (err) { if (!(err instanceof Aviso)) console.error(err); }
      return this.mudou();
    }
    const gente = quem.filter((p) => this.jog(p).tipo !== 'pc');
    if (q === 'volta') {
      if (!G.volta || st.oferta || !st.hist.some((h) => h.p === pid)) return;
      st.oferta = { tipo: 'volta', de: pid, sim: [pid, ...quem.filter((p) => !gente.includes(p))], ate: Date.now() + 60000 };
      if (gente.length === 1 || gente.every((p) => this.daqui(p))) st.oferta.sim = [...quem];
    } else if (!G.empate && !st.oferta) return;
    if (q === 'volta') { /* já tratado */ } else if (q === 'desiste') {
      if (quem.length !== 2) return;
      e.fim = { venceu: quem.filter((p) => p !== pid), texto: `${nome(pid)} desistiu.`, comNome: true };
    } else if (q === 'empate') {
      if (st.oferta) return;
      if ((st.ofertas[pid] || 0) >= 3) return this.avisar(pid, 'Você já ofereceu empate três vezes nesta partida.');
      st.ofertas[pid] = (st.ofertas[pid] || 0) + 1;
      st.oferta = { de: pid, sim: [pid], ate: Date.now() + 60000 };
      const pcs = quem.filter((p) => this.jog(p).tipo === 'pc'), so = quem.length - pcs.length === 1;
      // com mais gente na mesa, os robôs seguem o que as pessoas decidirem
      for (const p of pcs) {
        if (so && !G.aceitaEmpate?.(e, p)) { st.oferta = null; this.avisar(pid, `${nome(p)} quer continuar jogando.`); return this.mudou(); }
        st.oferta.sim.push(p);
      }
    } else if (!st.oferta) return;
    else if (q === 'recusa') { st.oferta = null; this.contar(`${nome(pid)} não aceitou. O jogo segue!`); }
    else if (!st.oferta.sim.includes(pid)) st.oferta.sim.push(pid);
    if (st.oferta?.tipo === 'volta' && quem.every((p) => st.oferta.sim.includes(p))) {
      const i = st.hist.findLastIndex((h) => h.p === st.oferta.de); this.pararRelogios(); st.e = JSON.parse(st.hist[i].e); G.retoma?.(st.e, Date.now()); st.hist.length = i; st.oferta = null; st.ajuda = null;
      return this.mudou();
    }
    if (st.oferta && quem.every((p) => st.oferta.sim.includes(p))) e.fim = { venceu: [], texto: 'Empate de comum acordo!' };
    if (e.fim) { st.oferta = null; this.pararRelogios(); }
    this.mudou();
  }
  // dica só quando não dá vantagem sobre outra pessoa
  podeDica(pid) { const { st, G } = this; return !!(G.dica || G.mostraDica) && st.fase === 'jogo' && !st.e.fim && G.vez(st.e).includes(pid) && (st.op.modo === 'juntos' || st.quem.filter((p) => this.jog(p).tipo !== 'pc').length === 1); }
  conferirVoto(agora) {
    if (this.st.oferta && agora > this.st.oferta.ate) { this.st.oferta = null; this.contar('O pedido expirou.'); this.mudou(); }
    const { st } = this;
    if (!st.voto) return;
    if (this.votantes().every((p) => st.voto.sim.includes(p))) {
      st.voto = null; st.placar = placarNovo(); st.jogs.forEach((j) => { j.pts = 0; });
      this.contar('Todos concordaram: placar zerado!'); this.mudou();
    } else if (agora > st.voto.ate) { st.voto = null; this.contar('Nem todos responderam. O placar continua.'); this.mudou(); }
  }
  contar(msg) { for (const c of Object.values(this.conns)) c.send({ t: 'a', msg }); this.aoAvisar(msg); }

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
    if (j.token && j.on) this.st.fora.push(j.token); // tirar quem está fora do ar só limpa a lista
    delete this.st.placar.vit[pid]; delete this.st.sug[pid];
    this.st.jogs = this.st.jogs.filter((x) => x !== j);
    const c = this.conns[pid];
    if (c) { delete this.conns[pid]; c.send({ t: 'fora' }); setTimeout(() => c.close(), 400); }
    this.mudou();
  }
  assumir(pid) { const j = this.jog(pid); if (j) { j.assumido = true; this.mudou(); } }

  // ---------- partida ----------
  // robôs que entraram só para completar saem quando a partida acaba
  soltaPcs() { this.st.jogs = this.st.jogs.filter((j) => !j.auto); }
  trocarJogo(id, noCamp) {
    if (!JOGOS[id]) return;
    if (!noCamp) this.st.camp = null;
    this.soltaPcs();
    Object.assign(this.st, { jogo: id, op: opPadrao(JOGOS[id]), fase: 'lobby', e: null, quem: [], sug: {}, querem: [] });
    this.pararRelogios(); this.mudou();
  }
  // ---------- campeonato: vários jogos seguidos, vitória 3 pontos, empate 1 ----------
  naDisputa() { return this.st.jogs.filter((j) => j.on && !j.auto); }
  serveCamp(id) { const G = JOGOS[id], js = this.naDisputa(), n = js.length; return !!CAMP[id] && n >= G.min && n <= G.max && (!js.some((j) => j.tipo === 'local') || noAparelho(G, { ...opPadrao(G), ...CAMP[id] })); }
  // sorteia variando o tipo de jogo
  sortearCamp(n, fora = []) {
    if (this.naDisputa().length < 2) return [];
    const l = [], op = embaralha(Object.keys(CAMP).filter((id) => this.serveCamp(id) && !fora.includes(id))), tipo = (id) => TIPOS.findIndex((t) => t.jogos.includes(id));
    while (l.length < n && op.length) { const uso = (id) => l.filter((x) => tipo(x) === tipo(id)).length, menos = Math.min(...op.map(uso)), k = op.findIndex((id) => uso(id) === menos); l.push(op.splice(k, 1)[0]); }
    return l;
  }
  comecarCamp(jogos) { this.st.camp = { jogos, i: 0, pts: Object.fromEntries(this.naDisputa().map((j) => [j.id, 0])), venceu: [] }; this.jogoCamp(); }
  jogoCamp() {
    const { camp } = this.st; if (!camp || camp.fim) return;
    if (!this.serveCamp(camp.jogos[camp.i])) { const [outro] = this.sortearCamp(1, camp.jogos); if (!outro) return this.aoAvisar('Com essa quantidade de gente não achei outro jogo. Confira quem está na sala.'); camp.jogos[camp.i] = outro; }
    const id = camp.jogos[camp.i]; this.trocarJogo(id, true); Object.assign(this.st.op, CAMP[id]); this.iniciar();
  }
  pularCamp() { const { camp } = this.st, [outro] = this.sortearCamp(1, camp.jogos); if (!outro) return this.aoAvisar('Não há outro jogo que sirva para esta turma.'); camp.jogos[camp.i] = outro; this.mudou(); }
  fecharCamp() { this.st.camp = null; this.mudou(); }
  contarCamp() {
    const { camp, e, jogo, placar } = this.st; if (!camp || camp.fim || jogo !== camp.jogos[camp.i]) return;
    const v = e.fim.venceu; for (const p of v.length ? v : this.st.quem) if (this.jog(p) && !this.jog(p).auto) camp.pts[p] = (camp.pts[p] || 0) + (v.length ? 3 : 1);
    camp.venceu.push(v); camp.i++; if (camp.i < camp.jogos.length) return;
    const m = Math.max(...Object.values(camp.pts)); camp.fim = Object.keys(camp.pts).filter((p) => m && camp.pts[p] === m);
    for (const p of camp.fim) if (this.jog(p) && this.jog(p).tipo !== 'pc') { placar.tacas ||= {}; placar.tacas[p] = (placar.tacas[p] || 0) + 1; }
  }
  opcao(id, v) { this.st.op[id] = v; this.mudou(); }
  lobby() { this.soltaPcs(); Object.assign(this.st, { fase: 'lobby', e: null, quem: [] }); this.pararRelogios(); this.mudou(); }
  aptos() {
    const semPc = this.G.semPc;
    // gente primeiro, computador só completa; quem está fora do ar espera
    const G = this.G, js = this.st.jogs.filter((j) => j.on && (j.tipo !== 'local' || noAparelho(G, this.st.op)));
    return [...js.filter((j) => j.tipo !== 'pc'), ...js.filter((j) => j.tipo === 'pc' && !semPc)];
  }
  iniciar() {
    const G = this.G;
    const nao = G.confere?.(this.st.op); if (nao) return this.aoAvisar(nao);
    if (G.semPc && this.aptos().length < G.min) return this.aoAvisar('Este jogo precisa de gente de verdade: convide mais alguém.');
    while (this.aptos().length < G.min && this.st.jogs.length < MAX_GENTE) this.addPc(true);
    const escolhidos = this.aptos().slice(0, G.max).map((j) => j.id);
    if (escolhidos.length < G.min) return this.aoAvisar('Faltam pessoas para este jogo.');
    // a ordem da lista da sala é a fila: quem começa muda a cada partida
    this.st.quem = this.st.jogs.map((j) => j.id).filter((id) => escolhidos.includes(id));
    this.st.jogs.forEach((j) => { j.assumido = false; });
    this.pararRelogios(); this.ultimoEu = null; this.cortina = null; this.selo = undefined;
    this.st.partida++;
    this.st.e = G.criar([...this.st.quem], this.st.op, Date.now());
    this.st.fase = 'jogo'; this.st.contado = false; this.st.oferta = null; this.st.ofertas = {}; this.st.hist = []; this.st.ajuda = null; this.st.sug = {}; this.st.querem = [];
    this.mudou(); this.ligarRitmo();
  }
  jogar(pid, m) {
    const { e, fase, quem } = this.st, G = this.G;
    if (fase !== 'jogo' || e.fim || !quem.includes(pid) || !m || typeof m !== 'object') return;
    try {
      const livre = G.livre?.(e, pid, m);
      if (!G.vez(e).includes(pid) && !livre) throw new Aviso('Espere a sua vez.');
      const antes = G.volta ? JSON.stringify(e) : null;
      const aviso = G.jogar(e, pid, m, Date.now(), this.st.op);
      if (G.calado) return;
      if (antes) { this.st.hist.push({ p: pid, e: antes }); if (this.st.hist.length > 80) this.st.hist.shift(); }
      this.st.ajuda = null;
      // jogar em vez de responder vale como recusa
      if (this.st.oferta && (e.fim || (!livre && pid !== this.st.oferta.de && this.jog(pid).tipo !== 'pc'))) this.st.oferta = null;
      if (aviso) this.avisar(pid, aviso);
      // jogos abertos sem ordem de vez: no mesmo aparelho, cada um faz uma jogada
      if (!e.fim && pid === this.ultimoEu && G.rodizio?.(m, aviso)) this.ultimoEu = this.proximoDaqui() || pid;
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
      cod: st.cod, rede: this.rede, jogo: st.jogo, op: pid === 'p1' ? st.op : { ...st.op, minhas: '' }, fase: st.fase, partida: st.partida, eu: pid, quem: st.quem,
      jogs: st.jogs.map(({ id, nome, avatar, cor, tipo, on, pts, assumido }) => ({ id, nome, avatar, cor, tipo, on, pts, assumido })),
      vez: emJogo && !st.e.fim ? G.vez(st.e) : [],
      fim: (emJogo && st.e.fim) || null,
      v: emJogo ? G.visao(st.e, pid, Date.now()) : null,
      podeVoltar: !!(G.volta && emJogo && !st.e.fim && st.hist.some((h) => h.p === pid)), podeDica: this.podeDica(pid), ajuda: st.ajuda?.pid === pid ? st.ajuda : null,
      oferta: st.oferta && { tipo: st.oferta.tipo, de: st.oferta.de, falta: st.quem.filter((p) => !st.oferta.sim.includes(p)) },
      placar: st.placar, camp: st.camp || null, sug: st.sug, querem: st.querem,
      voto: st.voto && { de: st.voto.de, sim: st.voto.sim, falta: this.votantes().filter((p) => !st.voto.sim.includes(p)) },
    };
  }
  euAgora() {
    // Várias pessoas no mesmo aparelho: a tela é de quem está na vez.
    const { st } = this;
    if (st.fase !== 'jogo') return 'p1';
    if (st.e.fim) return this.ultimoEu || 'p1';
    const aqui = st.quem.filter((p) => this.daqui(p)), vez = this.G.vez(st.e).filter((p) => this.daqui(p)), G = this.G;
    if (!aqui.includes(this.ultimoEu)) {
      this.ultimoEu = vez[0] || aqui[0] || 'p1';
      this.cortina = aqui.length > 1 && this.sigiloso(null, this.ultimoEu) ? this.ultimoEu : null;
    }
    const selo = G.lacre?.(st.e); // cartas novas na mão: a tela fecha de novo antes de mostrar
    if (selo !== this.selo) { if (this.selo !== undefined && aqui.length > 1) { this.ultimoEu = vez[0] || this.ultimoEu; this.cortina = this.ultimoEu; } this.selo = selo; }
    if (vez.length && !vez.includes(this.ultimoEu) && !this.sigiloso(this.ultimoEu, this.proximoDaqui())) this.ultimoEu = this.proximoDaqui();
    return this.ultimoEu;
  }
  // ---------- mesmo aparelho, com segredo: a tela só troca de dono quando alguém passa o celular ----------
  sigiloso(de, para) { const s = this.G.sigilo; return typeof s === 'function' ? s(this.st.e, de, para) : !!s; }
  proximoDaqui() {
    const { quem, e } = this.st, vez = this.G.vez(e), k = quem.indexOf(this.ultimoEu);
    return [...quem.slice(k + 1), ...quem.slice(0, Math.max(0, k))].find((p) => this.daqui(p) && vez.includes(p)) || null;
  }
  infoPassa() {
    const { st, G } = this; if (st.fase !== 'jogo' || st.e.fim || st.quem.filter((p) => this.daqui(p)).length < 2) { this.cortina = null; return null; }
    if (this.cortina) return { cortina: this.cortina };
    const para = this.proximoDaqui(); if (!para) return null;
    return G.sigilo || G.rodizio ? { para, ja: !G.vez(st.e).includes(this.ultimoEu) } : null;
  }
  passar() { const p = this.infoPassa()?.para; if (!p) return; this.cortina = this.sigiloso(this.ultimoEu, p) ? p : null; this.ultimoEu = p; this.mudou(); }
  revelar() { this.cortina = null; this.mudou(); }
  mudou(leve = false) {
    if (this.morto) return;
    const { st } = this;
    if (st.fase === 'jogo' && st.e.fim && !st.contado) {
      st.contado = true; this.contarCamp();
      // partida de uma pessoa só contra robôs não entra no placar da turma
      if (st.quem.filter((p) => this.jog(p)?.tipo !== 'pc').length > 1) {
        st.placar.jogadas++; if (!st.e.fim.venceu.length) st.placar.empates = (st.placar.empates || 0) + 1;
        for (const p of st.e.fim.venceu) { const j = this.jog(p); if (!j || j.tipo === 'pc') continue; j.pts++; const v = (st.placar.vit[p] ||= {}); v[st.jogo] = (v[st.jogo] || 0) + 1; }
      }
      // quem jogou vai para o fim da fila, trocando quem começa
      const q = [...st.quem.slice(1), st.quem[0]];
      st.jogs = [...st.jogs.filter((j) => !q.includes(j.id)), ...q.map((p) => this.jog(p)).filter(Boolean)];
    }
    if (!leve) try {
      sessionStorage.setItem('quintal-dono', JSON.stringify(st));
      const jogs = st.jogs.filter((j) => j.tipo !== 'pc').map(({ reagiu, assumido, ...j }) => j);
      if (this.guardar && (st.cod || jogs.length > 1)) localStorage.setItem('quintal-turma', JSON.stringify({ cod: st.cod, jogo: st.jogo, op: st.op, prox: st.prox, placar: st.placar, jogs }));
    } catch { /* sem espaço: segue o jogo */ }
    for (const pid in this.conns) if (this.conns[pid].open) this.conns[pid].send({ t: 's', s: this.foto(pid) });
    const f = this.foto(this.euAgora()); f.passa = this.infoPassa(); if (f.passa?.cortina) f.v = null; // nada do segredo chega à tela
    this.aoMudar(f);
    this.ligarPcs();
  }
  enviar(m, p) { if (this.cortina) return; this.jogar(p && this.daqui(p) ? p : this.euAgora(), m); }
  reacao(e) { this.reagir('p1', e); }
  // x diz qual das pessoas deste aparelho está respondendo
  pede(q, x) { this.pedir(['empate', 'aceita', 'recusa', 'desiste', 'volta', 'dica'].includes(q) && this.daqui(x) ? x : 'p1', { q, x }); }
  sair() {
    this.morto = true; clearInterval(this.batida); clearInterval(this.ritmo); this.pararRelogios();
    for (const c of Object.values(this.conns)) c.send({ t: 'acabou' });
    sessionStorage.removeItem('quintal-dono');
    setTimeout(() => this.peer?.destroy(), 400);
  }
}

export class Convidado {
  constructor(perfil, cod) {
    this.perfil = perfil; this.cod = cod;
    this.aoMudar = this.aoAvisar = this.aoReagir = this.aoFechar = this.aoLigar = this.aoCodigo = () => {};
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
          if (!this.vivo) { this.vivo = this.entrou = true; this.falhas = 0; this.caiuEm = 0; this.naoAchou = this.pausa = false; clearTimeout(this.prazo); this.aoLigar(true); }
          this.aoMudar(d.s);
        } else if (d.t === 'a') this.aoAvisar(d.msg);
        else if (d.t === 'r') this.aoReagir(d.e, d.pid);
        else if (d.t === 'cod') { this.cod = d.cod; this.aoCodigo(d.cod); this.refazer(2500); }
        else if (d.t === 'acabou') { this.pausa = true; this.refazer(4000); }
        else if (['fora', 'cheia'].includes(d.t)) { this.sair(); this.aoFechar(d.t); }
      });
    });
  }
  refazer(espera = 0) {
    if (this.morto || this.refazendo) return;
    this.vivo = false; this.refazendo = true;
    clearTimeout(this.prazo);
    const velho = this.peer; this.peer = null; this.c = null; velho?.destroy();
    this.falhas++;
    this.caiuEm ||= Date.now();
    // quem já estava dentro espera a sala voltar por até meia hora
    if (this.entrou) espera = Math.max(espera, Math.min(8000, this.falhas * 1000));
    if (this.entrou ? Date.now() - this.caiuEm > 1800000 : this.falhas > 6) { this.sair(); return this.aoFechar(this.naoAchou ? 'nao-achou' : 'rede'); }
    this.aoLigar(false, !this.entrou ? 'entrando' : this.pausa || this.naoAchou ? 'pausa' : 'caiu');
    setTimeout(() => { this.refazendo = false; if (!this.morto) this.conectar(); }, espera);
  }
  enviar(m) { if (this.c?.open) this.c.send({ t: 'm', m }); else this.aoAvisar('Reconectando… tente de novo em instantes.'); }
  reacao(e) { if (this.c?.open) this.c.send({ t: 'r', e }); }
  pede(q, x) { if (this.c?.open) this.c.send({ t: 'x', q, x }); else this.aoAvisar('Reconectando… tente de novo em instantes.'); }
  sair() {
    this.morto = true; clearInterval(this.batida); clearTimeout(this.prazo);
    document.removeEventListener('visibilitychange', this.voltou);
    this.peer?.destroy();
  }
}
