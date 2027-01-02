# Quintal

Jogos para família e amigos jogarem juntos, cada um no seu aparelho ou todos no mesmo. É um site parado (só arquivos), feito para o GitHub Pages.

## Colocar no ar

1. No GitHub, crie um repositório **público** chamado `quintal`.
2. Na página do repositório, escolha **Add file > Upload files** e arraste **o conteúdo** desta pasta (o `index.html` tem que ficar na raiz). Clique em **Commit changes**.
3. Vá em **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**; em **Branch**, escolha `main` e `/ (root)`. Clique em **Save**.
4. Depois de um ou dois minutos o site abre em `https://SEU-USUARIO.github.io/quintal/`.

Abrir o `index.html` com dois cliques não funciona: ele precisa estar num servidor. Para testar no computador, rode `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Como as salas funcionam

- Quem cria a sala vira o dono: o jogo mora no aparelho dele. Se ele fechar a página, a sala acaba. Se só recarregar, ela volta.
- Os aparelhos conversam direto entre si (WebRTC). O serviço gratuito do [PeerJS](https://peerjs.com) apresenta um ao outro e, em redes difíceis, pode ajudar a repassar a conversa.
- O código da sala é sempre o mesmo. A turma e o placar ficam guardados no navegador de quem criou; os convidados voltam pela tela inicial, sem código.
- Entram no placar as partidas com duas pessoas ou mais. Para zerar, todos os que estão na sala precisam concordar.
- Cada pessoa recebe só o que pode ver. Navios, papéis e bichos secretos não vão para o aparelho dos outros. O dono da sala guarda tudo, então o jogo confia nele.
- Não há cadastro, conversa por texto nem dados guardados fora dos aparelhos.

## Aparência

O botão **Aparência** troca a paleta do site, o tabuleiro, as peças do xadrez, as pedras, o verso das cartas e as peças do dominó. A escolha vale só no aparelho de quem mudou. As opções ficam em `js/aparencia.js`.

## Como o hub funciona

- **Achar um jogo:** a entrada pergunta quantos vão jogar e filtra por tempo, idade e aparelho. Os dados vêm de `FICHA`, em `js/catalogo.js`.
- **Campeonato:** 3, 5 ou 7 jogos seguidos. Vencer vale 3 pontos e empatar vale 1. Os jogos que servem e as opções usadas ficam em `CAMP`, em `js/catalogo.js`; a conta, em `js/sala.js`.
- **Movimento das peças:** um jogo que tem `desloca(v, antes, ctx)` diz o que saiu de onde, e `js/anima.js` faz o resto.
- **Rastro da Miragem:** virou projeto próprio, no repositório `miragem`. Aqui ficou só o atalho.

## Mudar perguntas e palavras

- `js/dados/perguntas.js`: perguntas do quiz. A resposta certa vem sempre primeiro.
- `js/dados/palavras.js`: palavras da forca, do caça-palavras e do Desenha aí!, por categoria.
- `js/dados/cinco.js`: palavras de cinco letras da Palavra secreta.
- `js/dados/paises.js`: países e capitais da Volta ao mundo.
- Para um quiz só seu, não precisa mexer no código: na sala, escolha o tema “Minhas perguntas” e escreva.

## Acrescentar um jogo

Crie `js/jogos/nome.js` e inclua em `js/jogos/lista.js` e em `js/catalogo.js` (tipo, idade, duração e o que exercita). O modelo mais curto é `velha.js`. Com `empate: true`, o jogo ganha os botões de oferecer empate e desistir. Cada jogo tem:

| Parte | Para quê |
| --- | --- |
| `criar` | monta o começo da partida |
| `vez` | diz quem precisa jogar agora |
| `jogar` | confere e aplica a jogada |
| `visao` | separa o que cada pessoa pode ver |
| `bot` | escolhe a jogada do computador |
| `desenhar` | monta a tela |
| `aceitaEmpate` | opcional: o robô decide se aceita o empate |
| `volta: true` | opcional: libera o botão Voltar lance |
| `dica` ou `mostraDica` | opcional: libera o botão Dica |
| `ritmo` | opcional: jogo em tempo real; intervalo em milissegundos |

O ícone do jogo fica em `js/desenhos.js`.

## Sobre os jogos

O Murdoku daqui segue a ideia do [Murdoku](https://murdoku.com), de Manuel Garand. Os casos daqui são gerados pelo próprio site; cada um tem uma única resposta e sai por dedução.


## Bibliotecas incluídas

PeerJS (MIT), qrcode-generator (MIT), bandeiras do flag-icons (MIT), mapa do Natural Earth (domínio público) e as fontes Bricolage Grotesque e Figtree (SIL OFL).

Os endereços dos arquivos terminam em `?v=...`. Isso faz o navegador buscar a versão nova depois de cada publicação. Ao mudar um arquivo à mão, a novidade pode levar uns dez minutos para aparecer.

## Dicionário

`js/dados/dicionario.bin` traz cerca de 479 mil formas do português (verbos conjugados, plurais, femininos, diminutivos) e 72 mil nomes próprios. Vem do dicionário livre VERO, de Raimundo Moura e colaboradores (licença em `vendor/LICENCA-vero.txt`), filtrado por uso real, mais listas de nomes de gente, países e municípios do Brasil. É carregado só nos jogos de palavras, por `js/dicionario.js`, e vale para Palavra secreta, Stop! e Forca dos balões.

## Mesmo aparelho e segredo

- `aparelho: true` (ou uma função das opções) deixa pôr mais gente no mesmo celular.
- `sigilo` diz se o jogo tem segredo: aí a tela só muda de pessoa pelo botão "Passar o celular", com uma tela fechada no meio, e a visão do jogo nem chega à página.
- `lacre` fecha a tela de novo quando há mão nova (dominó). `rodizio` alterna as pessoas nos jogos abertos sem ordem de vez.
- `js/jogos/cara.js` é o cara a cara; cada baralho (bichos, pessoas, turminha) só traz cartas e perguntas. Os rostos são desenhados em `js/caras.js`. Personagens são originais: nada de Disney ou outras marcas.
