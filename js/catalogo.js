// Tipos de jogo da tela inicial e a ficha didática de cada jogo.
export const TIPOS = [
  { id: 'tabuleiro', nome: 'Tabuleiro', cor: '#F2B880', frase: 'Pense antes de mexer: aqui cada jogada tem consequência.', jogos: ['xadrez', 'damas', 'reversi', 'mancala', 'domino', 'ludo'] },
  { id: 'rapidos', nome: 'Partidas rápidas', cor: '#FFD54A', frase: 'Poucos minutos, revanche garantida.', jogos: ['velha', 'lig4', 'pontinhos', 'naval', 'general', 'maumau', 'pessoas', 'turminha'] },
  { id: 'logica', nome: 'Lógica e enigmas', cor: '#BFA8FF', frase: 'Sem sorte e sem chute: tudo se resolve pensando.', jogos: ['sudoku', 'misterio', 'senha', 'nono', 'minas', 'dobra'] },
  { id: 'palavras', nome: 'Palavras', cor: '#8CC8F7', frase: 'Para quem gosta de letras, dicas e respostas na ponta da língua.', jogos: ['forca', 'termo', 'caca', 'stop'] },
  { id: 'aprender', nome: 'Aprender brincando', cor: '#8EDBA6', frase: 'Contas, ciência, inglês e história em forma de disputa.', jogos: ['mundo', 'quiz', 'contas', 'memoria', 'bichos'] },
  { id: 'turma', nome: 'Para a turma toda', cor: '#FF9DAE', frase: 'Quanto mais gente, melhor. Ótimos por chamada de vídeo.', jogos: ['cobras', 'desenho', 'ladrao', 'cidade'] },
];
// [idade sugerida, duração, o que exercita]
export const FICHA = {
  mundo: ['8 anos ou mais', '3 a 6 min', 'bandeiras, capitais e localização no mapa'],
  dobra: ['8 anos ou mais', '3 a 5 min', 'potências de 2 e planejamento'],
  nono: ['7 anos ou mais (5×5)', '3 a 12 min', 'contagem, lógica e percepção visual'],
  cobras: ['6 anos ou mais', '1 a 3 min', 'reflexo e antecipação'],
  general: ['7 anos ou mais', '10 min', 'soma, probabilidade e escolha de risco'],
  mancala: ['7 anos ou mais', '5 a 10 min', 'contagem e planejamento, com uma tradição africana'],
  xadrez: ['7 anos ou mais', '15 a 40 min', 'planejamento, paciência e visão de futuro'],
  damas: ['6 anos ou mais', '10 a 20 min', 'antecipação e atenção às trocas'],
  reversi: ['8 anos ou mais', '10 min', 'estratégia de posição e leitura do tabuleiro'],
  domino: ['6 anos ou mais', '5 a 20 min', 'contagem, soma e memória do que já saiu'],
  ludo: ['5 anos ou mais', '10 a 30 min', 'contagem e saber perder (e dar a volta por cima)'],
  velha: ['5 anos ou mais', '1 min', 'atenção e bloqueio; no modo “some”, memória'],
  lig4: ['6 anos ou mais', '3 a 5 min', 'visão espacial e ameaças duplas'],
  pontinhos: ['6 anos ou mais', '5 min', 'contagem, paridade e controle do jogo'],
  naval: ['7 anos ou mais', '5 a 10 min', 'coordenadas, eliminação e probabilidade'],
  maumau: ['7 anos ou mais', '5 a 10 min', 'classificar cartas e guardar a certa para a hora certa'],
  sudoku: ['6 anos ou mais (4×4)', '3 a 20 min', 'raciocínio lógico e concentração'],
  misterio: ['8 anos ou mais', '5 a 15 min', 'leitura atenta e dedução'],
  senha: ['8 anos ou mais', '5 min', 'testar hipóteses, como num experimento'],
  minas: ['9 anos ou mais', '3 a 10 min', 'dedução com números e avaliação de risco'],
  forca: ['7 anos ou mais', '5 min', 'ortografia e vocabulário'],
  termo: ['9 anos ou mais', '5 a 10 min', 'vocabulário e uso de pistas'],
  caca: ['6 anos ou mais', '3 a 8 min', 'atenção visual e ortografia'],
  stop: ['8 anos ou mais', '5 a 10 min', 'vocabulário, rapidez e argumentação'],
  quiz: ['7 anos ou mais', '3 a 6 min', 'conhecimentos gerais, português, inglês, história e ciências'],
  contas: ['6 anos ou mais', '2 a 5 min', 'cálculo mental, da soma à equação'],
  memoria: ['4 anos ou mais', '3 a 8 min', 'memória visual; também tabuada e inglês'],
  bichos: ['5 anos ou mais', '5 min', 'características dos animais e boas perguntas'],
  pessoas: ['5 anos ou mais', '5 a 10 min', 'observação de detalhes e boas perguntas'],
  turminha: ['5 anos ou mais', '5 a 10 min', 'atenção aos detalhes e eliminação'],
  desenho: ['7 anos ou mais', '5 a 15 min', 'criatividade e comunicação sem palavras'],
  ladrao: ['8 anos ou mais', '10 min', 'trabalho em equipe e dedução'],
  cidade: ['10 anos ou mais', '10 a 20 min', 'argumentação, escuta e leitura das pessoas'],
};

// Filtros do "achar um jogo"
export const minutos = (id) => +FICHA[id][1].match(/(\d+) min/)[1];
export const idade = (id) => parseInt(FICHA[id][0], 10);
// Jogos que servem para campeonato, com a opção que os torna uma disputa
export const CAMP = { velha: { modo: 'some' }, lig4: {}, pontinhos: { n: 4 }, naval: {}, general: {}, maumau: {}, domino: {}, reversi: {}, damas: {}, mancala: {}, sudoku: { modo: 'corrida', tipo: '4' }, nono: { modo: 'corrida' }, minas: { modo: 'corrida' }, senha: {}, dobra: {}, termo: { rondas: 1 }, caca: {}, mundo: { n: 6 }, quiz: { n: 5 }, contas: {}, memoria: {}, bichos: { secreto: 'sorteio' }, pessoas: { secreto: 'sorteio' }, turminha: { secreto: 'sorteio' }, cobras: {} };
