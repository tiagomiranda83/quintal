// Para acrescentar um jogo: crie o arquivo nesta pasta e inclua aqui.
import velha from './velha.js';
import lig4 from './lig4.js';
import damas from './damas.js';
import naval from './naval.js';
import forca from './forca.js';
import sudoku from './sudoku.js';
import bichos from './bichos.js';
import quiz from './quiz.js';
import cidade from './cidade.js';

export const ORDEM = [velha, lig4, damas, naval, forca, sudoku, bichos, quiz, cidade];
export const JOGOS = Object.fromEntries(ORDEM.map((g) => [g.id, g]));
