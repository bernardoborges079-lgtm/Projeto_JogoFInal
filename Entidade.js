/**
 * CLASSE BASE (SUPERCLASSE):
 * Representa qualquer objeto posicionável e com dimensões na tela.
 * Usa atributos privados (#) para garantir encapsulamento.
 */
class Entidade {
  #posX;
  #posY;
  #largura;
  #altura;

  constructor(x, y, l, a) {
    this.#posX = x;
    this.#posY = y;
    this.#largura = l;
    this.#altura = a;
  }

  // Getters e Setters para acessar e modificar posição e dimensões com segurança
  getPosX() { return this.#posX; }
  setPosX(x) { this.#posX = x; }

  getPosY() { return this.#posY; }
  setPosY(y) { this.#posY = y; }

  getLargura() { return this.#largura; }
  setLargura(l) { this.#largura = l; }

  getAltura() { return this.#altura; }
  setAltura(a) { this.#altura = a; }
}