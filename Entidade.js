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
    show() {
      rect(this.#posX, this.#posY, this.#largura, this.#altura);
    }
  
    getPosX() {
      return this.#posX;
    }
    setPosX(x) {
      this.#posX = x;
    }
    getPosY() {
      return this.#posY;
    }
    setPosY(y) {
      this.#posY = y;
    }
    getLargura() {
      return this.#largura;
    }
    setLargura(l) {
      this.#largura = l;
    }
    getAltura() {
      return this.#altura;
    }
    setAltura(a) {
      this.#altura = a;
    }
  
    getTipo() {
      return this.constructor.name; // Retorna "Nave", "Bala" ou "Entidade"
    }
  }