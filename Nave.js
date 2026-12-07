class Nave extends Entidade {
  #velocidade;
  #energia;

  constructor(x, y, l, a, vel, energia = 100, cor = "#00d2ff") {
    super(x, y, l, a);
    this.#velocidade = vel;
    this.#energia = energia;
    this.energiaMaxima = energia;
    this.cor = cor;
    this.tiroTriploTempo = 0; // Novo atributo para o 2º Power Up
  }

  show() {
    fill(this.tiroTriploTempo > 0 ? "#ffd700" : this.cor);
    noStroke();
    rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura(), 4);
  }

  mover(sentido) {
    let novoX = this.getPosX() + sentido.dx * this.#velocidade;
    let novoY = this.getPosY() + sentido.dy * this.#velocidade;

    // Mantém a nave dentro dos limites da tela
    novoX = constrain(novoX, 0, width - this.getLargura());
    novoY = constrain(novoY, 50, height - this.getAltura());

    this.setPosX(novoX);
    this.setPosY(novoY);

    if (this.tiroTriploTempo > 0) {
      this.tiroTriploTempo--;
    }
  }

  atirar() {
    let larguraBala = 6;
    let alturaBala = 15;
    let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
    let topoY = this.getPosY() - alturaBala;

    if (this.tiroTriploTempo > 0) {
      return [
        new Bala(centroX, topoY, larguraBala, alturaBala, 8, 1),
        new Bala(centroX - 18, topoY + 8, larguraBala, alturaBala, 8, 1),
        new Bala(centroX + 18, topoY + 8, larguraBala, alturaBala, 8, 1)
      ];
    }

    return [new Bala(centroX, topoY, larguraBala, alturaBala, 8, 1)];
  }

  setVelocidade(v) {
    this.#velocidade = v;
  }

  getVelocidade() {
    return this.#velocidade;
  }

  setEnergia(e) {
    this.#energia = constrain(e, 0, this.energiaMaxima);
  }

  getEnergia() {
    return this.#energia;
  }
}