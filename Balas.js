/**
 * CLASSE FILHA 1 (HERANÇA): Bala herda de Entidade.
 * Representa os projéteis laser disparados pelo jogador e pelos inimigos.
 */
class Bala extends Entidade {
  #velocidade;
  #dano;

  constructor(x, y, l, a, vel, dano = 20) {
    super(x, y, l, a);
    this.#velocidade = vel;
    this.#dano = dano;
  }

  // Move o projétil automaticamente na direção informada (NORTE ou SUL)
  automover(direcao, eixo = "y") {
    if (eixo === "y") {
      this.setPosY(this.getPosY() + direcao * this.#velocidade);
    } else {
      this.setPosX(this.getPosX() + direcao * this.#velocidade);
    }
  }

  // POLIMORFISMO: desenha o feixe laser na tela
  show() {
    noStroke();
    rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura(), 2);
  }

  // Verifica se o projétil saiu dos limites visíveis do canvas
  foraDaTela() {
    return (
      this.getPosY() + this.getAltura() < 0 ||
      this.getPosY() > height ||
      this.getPosX() + this.getLargura() < 0 ||
      this.getPosX() > width
    );
  }

  getVelocidade() { return this.#velocidade; }
  setVelocidade(v) { this.#velocidade = v; }

  getDano() { return this.#dano; }
  setDano(d) { this.#dano = d; }
}