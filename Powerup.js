class PowerUp extends Entidade {
    #valor;
  
    constructor(x, y, tipo) {
      super(x, y, 26, 26);
      this.tipo = tipo; // "vida" ou "tiroTriplo"
      this.velocidade = 2.5;
      this.#valor = tipo === "vida" ? 25 : 300; // 25 de vida ou 5s (300 frames) de tiro triplo
    }
  
    automover() {
      this.setPosY(this.getPosY() + this.velocidade);
    }
  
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
  
    getValor() {
      return this.#valor;
    }
  
    setValor(v) {
      if (v > 0) this.#valor = v;
    }
  
    foraDaTela() {
      return this.getPosY() > height;
    }
  }