// Categorias do Stop! e o vocabulário que os robôs conhecem.
const l = (s) => s.split(', ');
export const STOP = {
  Nome: l('Ana, André, Beatriz, Bruno, Carla, Caio, Daniel, Débora, Eduardo, Elisa, Fábio, Fernanda, Gabriel, Gisele, Lucas, Larissa, Marcos, Mariana, Paulo, Paula, Rafael, Renata, Sofia, Sérgio, Tiago, Tatiana, Vítor, Vanessa'),
  Animal: l('abelha, anta, baleia, burro, cavalo, coelho, dinossauro, dromedário, elefante, ema, foca, formiga, gato, girafa, leão, lontra, macaco, morcego, pato, pinguim, raposa, rato, sapo, siri, tatu, tigre, vaca, veado'),
  Comida: l('abacaxi, arroz, banana, bolo, coxinha, cuscuz, damasco, doce de leite, empada, ervilha, feijoada, farofa, goiaba, gelatina, laranja, lasanha, manga, macarrão, pão, pipoca, rapadura, repolho, sopa, sorvete, tapioca, tomate, vatapá, vitamina'),
  Objeto: l('agulha, armário, balde, bola, caneta, copo, dado, dicionário, escova, espelho, faca, fogão, garfo, geladeira, lápis, livro, mesa, martelo, panela, prato, relógio, régua, sofá, sabonete, tesoura, tapete, vassoura, vaso'),
  Lugar: l('Amazonas, Argentina, Bahia, Brasília, Ceará, Canadá, Dinamarca, Diamantina, Egito, Espanha, França, Fortaleza, Goiás, Grécia, Londres, Lisboa, Maceió, México, Portugal, Paraná, Recife, Roma, Salvador, Sergipe, Tocantins, Turquia, Vitória, Venezuela'),
  Profissão: l('advogado, ator, bombeiro, biólogo, cozinheiro, cantora, dentista, designer, engenheira, enfermeiro, farmacêutico, fotógrafo, garçom, geólogo, lixeiro, locutor, médica, motorista, professor, padeiro, repórter, recepcionista, soldado, secretária, taxista, tradutora, veterinário, vendedor'),
};
