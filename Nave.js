/**
 * CLASSE FILHA 2 (HERANÇA): Nave herda de Entidade.
 * Desenha a nave do jogador no formato de uma X-Wing (Star Wars) usando formas do p5.js.
 */
class Nave extends Entidade {
  #velocidade;
  #energia;

  constructor(x, y, l, a, vel, energia = 100) {
    // POLIMORFISMO (super): repassa posição e dimensões para Entidade
    super(x, y, l, a);
    this.#velocidade = vel;
    this.#energia = energia;
    this.energiaMaxima = energia;
    this.tiroTriploTempo = 0; // Tempo restante (em frames) do Power Up de Tiro Triplo
  }

  // POLIMORFISMO DE MÉTODO: desenha a X-Wing vetorialmente
  show() {
    let x = this.getPosX();
    let y = this.getPosY();
    let w = this.getLargura();
    let h = this.getAltura();
    let cx = w / 2;

    // Cor dos detalhes: vermelho clássico (Esquadrão Vermelho) ou dourado no Tiro Triplo
    let corDetalhe = this.tiroTriploTempo > 0 ? "#ffd700" : "#e74c3c";

    push();
    translate(x, y); // Move a origem para o canto superior esquerdo da nave
    noStroke();

    // 1. CHAMA DOS MOTORES (efeito pulsante com random)
    let chama = random(4, 9);
    fill("#ff9f43");
    triangle(cx - w * 0.22, h * 0.84, cx - w * 0.12, h * 0.84, cx - w * 0.17, h * 0.84 + chama);
    triangle(cx + w * 0.12, h * 0.84, cx + w * 0.22, h * 0.84, cx + w * 0.17, h * 0.84 + chama);

    // 2. ASAS (S-foils)
    fill("#dcdde1");
    // Asa esquerda
    quad(cx - w * 0.12, h * 0.45, 2, h * 0.62, 2, h * 0.80, cx - w * 0.12, h * 0.78);
    // Asa direita
    quad(cx + w * 0.12, h * 0.45, w - 2, h * 0.62, w - 2, h * 0.80, cx + w * 0.12, h * 0.78);

    // Listras vermelhas/douradas nas asas
    fill(corDetalhe);
    quad(cx - w * 0.28, h * 0.56, cx - w * 0.40, h * 0.61, cx - w * 0.40, h * 0.76, cx - w * 0.28, h * 0.75);
    quad(cx + w * 0.28, h * 0.56, cx + w * 0.40, h * 0.61, cx + w * 0.40, h * 0.76, cx + w * 0.28, h * 0.75);

    // 3. CANHÕES LASER NAS PONTAS DAS ASAS
    fill("#7f8fa6");
    rect(1, h * 0.30, 3, h * 0.48, 1);     // Canhão esquerdo
    rect(w - 4, h * 0.30, 3, h * 0.48, 1); // Canhão direito
    fill(corDetalhe);
    rect(1, h * 0.28, 3, 5, 1);            // Ponta esquerda
    rect(w - 4, h * 0.28, 3, 5, 1);        // Ponta direita

    // 4. TURBINAS TRASEIRAS
    fill("#718093");
    rect(cx - w * 0.24, h * 0.56, w * 0.12, h * 0.30, 2);
    rect(cx + w * 0.12, h * 0.56, w * 0.12, h * 0.30, 2);

    // 5. FUSELAGEM CENTRAL E BICO PONTUDO
    fill("#f5f6fa");
    quad(
      cx - w * 0.05, 0,          // Ponta do bico (esquerda)
      cx + w * 0.05, 0,          // Ponta do bico (direita)
      cx + w * 0.14, h * 0.84,   // Base direita
      cx - w * 0.14, h * 0.84    // Base esquerda
    );

    // Faixa colorida no bico da X-Wing
    fill(corDetalhe);
    quad(
      cx - w * 0.07, h * 0.16,
      cx + w * 0.07, h * 0.16,
      cx + w * 0.09, h * 0.26,
      cx - w * 0.09, h * 0.26
    );

    // 6. CABINE DO PILOTO (vidro escuro)
    fill("#1e272e");
    quad(
      cx - w * 0.06, h * 0.38,
      cx + w * 0.06, h * 0.38,
      cx + w * 0.09, h * 0.62,
      cx - w * 0.09, h * 0.62
    );

    // 7. DROIDE ASTROMECÂNICO (R2-D2 atrás da cabine)
    fill("#ffffff");
    ellipse(cx, h * 0.70, w * 0.11, w * 0.11);
    fill("#0097e6");
    ellipse(cx, h * 0.70, w * 0.05, w * 0.05);

    pop();
  }

  // Movimentação da nave limitada pelas bordas do canvas
  mover(sentido) {
    let novoX = this.getPosX() + sentido.dx * this.#velocidade;
    let novoY = this.getPosY() + sentido.dy * this.#velocidade;

    novoX = constrain(novoX, 0, width - this.getLargura());
    novoY = constrain(novoY, 50, height - this.getAltura());

    this.setPosX(novoX);
    this.setPosY(novoY);

    if (this.tiroTriploTempo > 0) {
      this.tiroTriploTempo--;
    }
  }

  // Disparo de tiros: normal sai do bico; Tiro Triplo sai também dos canhões das asas
  atirar() {
    let larguraBala = 5;
    let alturaBala = 15;
    let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
    let topoY = this.getPosY() - alturaBala;

    if (this.tiroTriploTempo > 0) {
      return [
        new Bala(centroX, topoY, larguraBala, alturaBala, 8, 1),
        new Bala(this.getPosX(), this.getPosY() + 12, larguraBala, alturaBala, 8, 1),
        new Bala(this.getPosX() + this.getLargura() - larguraBala, this.getPosY() + 12, larguraBala, alturaBala, 8, 1)
      ];
    }

    return [new Bala(centroX, topoY, larguraBala, alturaBala, 8, 1)];
  }

  setVelocidade(v) { this.#velocidade = v; }
  getVelocidade() { return this.#velocidade; }

  setEnergia(e) { this.#energia = constrain(e, 0, this.energiaMaxima); }
  getEnergia() { return this.#energia; }
}