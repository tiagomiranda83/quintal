// Para acrescentar um jogo: crie o arquivo nesta pasta e inclua aqui.
import velha from './velha.js';
import lig4 from './lig4.js';
import damas from './damas.js';
import xadrez from './xadrez.js';
import domino from './domino.js';
import ludo from './ludo.js';
import naval from './naval.js';
import forca from './forca.js';
import sudoku from './sudoku.js';
import misterio from './misterio.js';
import bichos from './bichos.js';
import maumau from './maumau.js';
import quiz from './quiz.js';
import ladrao from './ladrao.js';
import cidade from './cidade.js';

export const ORDEM = [velha, lig4, damas, xadrez, domino, ludo, naval, forca, sudoku, misterio, bichos, maumau, quiz, ladrao, cidade];
export const JOGOS = Object.fromEntries(ORDEM.map((g) => [g.id, g]));
