// A história: cinco temporadas de tamanhos diferentes. Cada uma muda o objetivo,
// e as novidades entram em capítulos irregulares (campo "novo").
export const REGRAS = {
  mentira: ['🤥', 'Alguém mente', 'Em algumas cidades, uma testemunha foi comprada. Quem mente erra um fato sobre a própria cidade. Confira no Almanaque.'],
  cifra: ['🔐', 'Bilhetes cifrados', 'Alguns bilhetes trazem o nome da próxima cidade em código. Decifre no caderno.'],
  peruca: ['💇', 'Disfarce', 'A cor do cabelo pode ser peruca. Se alguém achar a peruca, risque essa pista.'],
  rival: ['🏁', 'Detetive rival', 'Hugo Presságio está no mesmo caso. Se ele terminar antes, o caso é dele.'],
  parceiro: ['🧭', 'Parceiro', 'Téo Compasso pode ir a uma cidade enquanto você vai a outra. Ele manda notícias quando chega.'],
  conflito: ['↔️', 'Trilha dividida', 'As pistas podem apontar para dois lados: um deles é um sósia. Mande Téo a um e siga para o outro, ou espere a resposta.'],
  pane: ['📡', 'Sistema fora do ar', 'O sistema de mandados pode cair na pior hora. Peça cedo ou espere voltar.'],
  fora: ['🗺️', 'Países fora do mapa', 'Cada país imaginário tem uma lei só dele, que nunca muda. Aprenda e guarde: você vai voltar.'],
  juiz: ['⚖️', 'Tribunais', 'Nestes casos, o mandado só vale se for pedido num país fora do mapa. E nem todo juiz é honesto.'],
  mentora: ['☎️', 'Ligações da Íris', 'Íris liga com dicas, mas há quem imite a voz dela. A senha verdadeira é o número de letras da cidade em que você está.'],
};
export const OBJ = {
  prender: ['Prender', 'Siga a trilha, descubra quem foi e chegue com o mandado certo.'],
  autenticar: ['Autenticar', 'Siga a trilha até o leilão. Lá haverá oito peças iguais à primeira vista: só uma é a verdadeira.'],
  reunir: ['Reunir', 'As peças estão espalhadas. Você conhece as pistas desde o começo: planeje a melhor ordem.'],
  traidor: ['Desmascarar', 'Alguém da Agência passa informações. Junte o que se sabe, elimine nomes e acuse a pessoa certa.'],
};
export const TEMPORADAS = [
  { nome: 'A quadrilha', frase: 'Tesouros somem pelo mundo. Prenda quem levou.', cor: 't2' },
  { nome: 'O atlas partido', frase: 'Ela não rouba qualquer coisa. Reúna o que ela procura.', cor: 't3' },
  { nome: 'Dois caminhos', frase: 'Nem sempre dá para estar no lugar certo sozinho.', cor: 't5' },
  { nome: 'Fora do mapa', frase: 'Países que nenhum atlas mostra, com leis que é bom lembrar.', cor: 't4' },
  { nome: 'A senha', frase: 'Há uma voz falsa dentro da Agência.', cor: 't6' },
];
const k = (temp, t, obj, tam, reg, folga, abre, fecha, extra = {}) => ({ temp, t, obj, [obj === 'reunir' ? 'pecas' : 'passos']: tam, reg, folga, abre, fecha, ...extra });
export const CAPITULOS = [
  k(0, 'Primeiro dia', 'prender', 3, [], 2.25, 'Sou Íris Valença, sua mentora. Fale com as testemunhas, siga as pistas e não esqueça o mandado.', 'Bom começo. O bolso do ladrão tinha um cartão com um olho desenhado e um nome: Miragem.'),
  k(0, 'O cartão do olho', 'prender', 4, [], 1.88, 'Outro roubo, outro cartão. Desta vez a fuga é mais longa.', 'Sob interrogatório, uma frase só: "Ela não rouba. Ela junta."'),
  k(0, 'Palavra contra palavra', 'prender', 4, ['mentira'], 1.60, 'Cuidado: compraram uma testemunha. Quem não é da cidade tropeça no básico.', 'A testemunha falsa recebeu o pagamento em mapas antigos. Mapas?', { novo: ['mentira'], sempre: true }),
  k(0, 'A noite dos sinos', 'prender', 5, ['mentira'], 1.46, 'Os ladrões estão mais rápidos, e as mentiras, melhores.', 'No esconderijo havia uma página rasgada de atlas, com um pedaço de mar que não existe.'),
  k(0, 'Letras fora do lugar', 'prender', 5, ['cifra'], 1.68, 'A quadrilha passou a trocar bilhetes em código. Você tem uma roda de cifras no caderno.', 'Decifrado o último bilhete: "Tragam as outras páginas antes que ELE perceba." Ele, quem?', { novo: ['cifra'] }),
  k(0, 'Trezentas perucas', 'prender', 6, ['peruca', 'mentira'], 1.43, 'Desta vez é alguém que muda de cara como quem muda de chapéu.', 'Dolores Disfarce foi presa sorrindo: "Vocês procuram ladrões. Deviam procurar o atlas."', { novo: ['peruca'], culpado: 6 }),

  k(1, 'Três páginas', 'reunir', 3, [], 1.63, 'O atlas foi partido em pedaços e escondido pelo mundo. Achamos três cartas. Escolha bem a ordem da viagem!', 'As três páginas se encaixam. As bordas são recortadas à mão, como um quebra-cabeça.', { novo: ['reunir'], tesouro: 'as três primeiras páginas do atlas' }),
  k(1, 'O leilão dos iguais', 'autenticar', 4, [], 1.78, 'O medalhão que tranca o atlas vai a leilão. Há oito iguais. Descubra como é o verdadeiro.', 'O medalhão abre. Dentro, uma data e as iniciais A. B.', { novo: ['autenticar'], tesouro: 'o medalhão do atlas' }),
  k(1, 'Presságio', 'reunir', 5, ['rival'], 2.4, 'Você não está só: Hugo Presságio, detetive famoso, também quer as páginas. Quem juntar a maioria fica com o caso.', 'Hugo apertou sua mão com força demais. "Da próxima vez, eu chego antes."', { novo: ['rival'], tesouro: 'a maioria das cinco páginas' }),
  k(1, 'A bússola teimosa', 'autenticar', 5, ['mentira', 'cifra'], 1.40, 'Uma bússola que nunca aponta para o norte. Ela completa o atlas, se for a verdadeira.', 'A bússola aponta para um ponto no meio do oceano. Sempre o mesmo.', { tesouro: 'a bússola teimosa' }),
  k(1, 'O atlas completo', 'autenticar', 6, ['rival', 'mentira'], 1.35, 'Falta a capa. Hugo sabe disso.', 'Com a capa no lugar, o atlas mostra seis países que nenhum mapa do mundo tem.', { tesouro: 'a capa do atlas' }),

  k(2, 'Téo Compasso', 'prender', 5, ['parceiro', 'conflito'], 1.80, 'Este é Téo, seu parceiro. A partir de hoje, vocês podem ir para lados diferentes.', 'Enquanto você perseguia um vulto, Téo viu outro igual do outro lado do mundo.', { novo: ['parceiro', 'conflito'] }),
  k(2, 'Quatro cofres', 'reunir', 4, ['parceiro'], 1.78, 'Quatro cofres abrem ao mesmo tempo. Uma pessoa só não consegue: divida o mapa com Téo.', 'Nos cofres, passagens aéreas pagas pela própria Agência. Estranho.', { tesouro: 'o conteúdo dos quatro cofres' }),
  k(2, 'Fora do ar', 'prender', 5, ['pane', 'mentira'], 1.38, 'O sistema de mandados anda caindo. Não deixe para a última hora.', 'A pane não foi defeito. Alguém desligou o sistema por dentro.', { novo: ['pane'] }),
  k(2, 'Empate técnico', 'prender', 6, ['parceiro', 'conflito', 'rival'], 1.69, 'Hugo está no caso, e a trilha se divide. Você tem Téo. Ele, não.', 'Hugo ligou depois: "Também me mandaram para o lado errado. A ordem veio de cima."'),
  k(2, 'Bilhetes cruzados', 'autenticar', 6, ['parceiro', 'conflito', 'cifra'], 1.66, 'Dois mensageiros iguais, dois bilhetes. Só um leva à chave mestra.', 'A chave mestra abre qualquer porta da Agência. Existiam duas.', { tesouro: 'a chave mestra' }),
  k(2, 'A voz do outro', 'prender', 7, ['parceiro', 'conflito', 'mentira', 'pane'], 1.46, 'Otto Eco imita qualquer voz. Já deve ter imitado a minha.', 'Otto foi preso e riu: "Perguntem a quem eu telefonava." O número era de dentro da Agência.', { culpado: 11 }),

  k(3, 'Seis países', 'reunir', 3, ['fora'], 1.76, 'A bússola estava certa: eles existem. Vá conhecer e volte inteiro. Repare nas leis de cada lugar.', 'Mapas novos na parede. E uma lei estranha em cada país.', { novo: ['fora'], tesouro: 'os três carimbos de entrada' }),
  k(3, 'O juiz de Ninho Alto', 'prender', 5, ['fora'], 1.53, 'Fora do mapa, nosso mandado não vale. Tem que ser pedido lá, a um juiz de lá. Escolha com cuidado.', 'Nem todo juiz serve à justiça. Guarde bem quem é quem.', { novo: ['juiz'], juiz: true }),
  k(3, 'Portões fechados', 'reunir', 4, ['fora', 'parceiro'], 2.05, 'Quatro selos em ilhas distantes. Portões fecham, balsas atrasam. Combine com Téo.', 'Os selos trazem a mesma assinatura: A. B.', { tesouro: 'os quatro selos' }),
  k(3, 'Moeda falsa', 'autenticar', 6, ['fora', 'mentira'], 1.33, 'Alguém fabrica dinheiro de seis países que quase ninguém conhece. Ache o molde verdadeiro.', 'O molde foi encomendado com verba da Agência.', { tesouro: 'o molde das moedas' }),
  k(3, 'Hugo pede ajuda', 'prender', 6, ['fora', 'rival', 'cifra'], 1.40, 'Hugo não fala mais com você, mas deixou um bilhete: "Não confie em quem assina."', 'Hugo chegou depois e não reclamou. "Desta vez, que bom que foi você."', { juiz: true }),
  k(3, 'Olhos nos olhos', 'prender', 7, ['fora', 'parceiro', 'conflito', 'mentira'], 1.38, 'É ela. A Madame Miragem em pessoa.', 'Ela estendeu os pulsos: "Demorou. Agora prenda quem vendeu esses tesouros antes de mim." Ela guardou todas as provas.', { culpado: 12 }),

  k(4, 'A senha', 'prender', 5, ['mentora'], 1.43, 'Combinado novo: se eu ligar, direi uma senha. É o número de letras da cidade em que você está. Sem a senha certa, não sou eu.', 'Três ligações com a minha voz. Eu só fiz duas.', { novo: ['mentora'] }),
  k(4, 'Quem apagou a luz', 'traidor', 5, [], 1.61, 'Alguém daqui entrega nossos passos. Oito nomes. As testemunhas sabem mais quem NÃO foi.', 'Um cúmplice a menos. Ele também recebia ordens.', { novo: ['traidor'], tesouro: 'o livro de plantões', evita: 0 }),
  k(4, 'De volta para casa', 'reunir', 5, ['parceiro', 'cifra'], 1.79, 'A Miragem disse onde escondeu cinco tesouros. Vamos devolver cada um ao seu lugar.', 'Cinco cidades em festa. Ela nunca vendeu nada: só tirou do alcance dele.', { tesouro: 'os cinco tesouros devolvidos' }),
  k(4, 'Informação plantada', 'autenticar', 6, ['mentora', 'mentira', 'rival'], 1.13, 'Vão tentar desviar você: por telefone, por testemunhas e por Hugo, que não sabe de nada.', 'O gravador é o verdadeiro. A voz nele é do Comissário.', { tesouro: 'o gravador' }),
  k(4, 'A. B.', 'traidor', 8, ['mentora', 'conflito', 'parceiro', 'mentira', 'fora'], 1.22, 'Hugo, Téo, você e, quem diria, a Miragem. Todos do mesmo lado. Falta o nome.', 'Augusto Brandão, o Comissário. Ele vendia os tesouros; ela os escondia dele. O atlas voltou para a biblioteca, aberto na página dos seis países.', { culpado: 0, tesouro: 'a verdade' }),
];
// ---------- casos sem fim e caso do dia ----------
const POOL = { prender: ['mentira', 'cifra', 'peruca', 'rival', 'parceiro', 'pane', 'fora', 'mentora'], autenticar: ['mentira', 'cifra', 'rival', 'parceiro', 'mentora', 'fora'], traidor: ['mentira', 'cifra', 'rival', 'parceiro', 'mentora'], reunir: ['rival', 'parceiro', 'cifra', 'fora'] };
const COISA = { autenticar: ['o medalhão do sultão', 'a moeda do primeiro rei', 'o broche da cantora', 'o amuleto do capitão'], traidor: ['o livro de plantões', 'a lista de códigos'], reunir: ['os pedaços do mosaico', 'as folhas da partitura', 'as peças do relógio'] };
export function avulso(nivel, R) {
  const n = { recruta: 0, agente: 1, lenda: 2 }[nivel], obj = R.um(['prender', 'prender', 'autenticar', 'reunir', 'traidor']); let reg = R.mistura(POOL[obj]).slice(0, [1, 2, 4][n]);
  if (reg.includes('pane') && reg.includes('fora')) reg = reg.filter((x) => x !== 'pane'); if (reg.includes('rival') && obj === 'reunir') reg = reg.filter((x) => x !== 'parceiro');
  if (reg.includes('parceiro') && obj !== 'reunir') reg.push('conflito');
  const passos = [4, 5, 7][n] + (obj === 'traidor' || reg.includes('peruca') ? 1 : 0);
  return { t: '', obj, reg, passos, pecas: reg.includes('rival') ? [3, 5, 5][n] : [3, 4, 5][n], folga: [1.9, 1.65, 1.42][n] + (reg.includes('fora') ? 0.15 : 0), tesouro: COISA[obj] && R.um(COISA[obj]) };
}
export const HISTORIA = CAPITULOS.length;
