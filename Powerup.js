/**
 * CLASSE FILHA 4 (HERANÇA): PowerUp herda de Entidade.
 * Itens coletáveis derrubados por inimigos derrotados:
 * - "vida": recupera +25% de energia.
 * - "tiroTriplo": ativa 3 lasers simultâneos por 5 segundos (300 frames).
 */
class PowerUp extends Entidade {
  #valor;

  constructor(x, y, tipo) {
    super(x, y, 26, 26);
    this.tipo = tipo;
    this.velocidade = 2.5;
    this.#valor = tipo === "vida" ? 25 : 300;
  }

  // Movimento automático vertical para baixo
  automover() {
    this.setPosY(this.getPosY() + this.velocidade);
  }

  // POLIMORFISMO: desenha o ícone circular do Power-Up
  show() {
    noStroke();
    fill(this.tipo === "vida" ? "#2ecc71" : "#3498db");
    ellipse(
      this.getPosX() + this.getLargura() / 2,
      this.getPosY() + this.getAltura() / 2,
      this.getLargura(),
      this.getAltura()
    );

    fill(255);
    textAlign(CENTER, CENTER);
    textSize(13);
    text(
      this.tipo === "vida" ? "+" : "3x",
      this.getPosX() + this.getLargura() / 2,
      this.getPosY() + this.getAltura() / 2
    );
  }

  getValor() { return this.#valor; }
  setValor(v) { if (v > 0) this.#valor = v; }

  foraDaTela() {
    return this.getPosY() > height;
  }
}