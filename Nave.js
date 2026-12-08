/**
- CLASSE FILHA 2 (HERANÇA): Nave herda de Entidade.
- Desenha a nave do jogador no formato do X-Wing usando p5.js,
- com sistema de carga de munição e habilidade de escudo independente.
 */
class Nave extends Entidade {
  #velocidade;
  #energia;
  #cargaTiro;
  #custoTiro;
  #esperaRecarga;
  #escudoTempo;
  #escudoCooldown;

  constructor(x, y, l, a, vel, energia = 100) {
    super(x, y, l, a);
    this.#velocidade = vel;
    this.#energia = energia;
    this.energiaMaxima = energia;
    this.tiroTriploTempo = 0; // Tempo restante (em frames) do Power-Up de Tiro Triplo

    // Sistema de carga de munição (recarrega após 1.5s sem atirar)
    this.cargaTiroMaxima = 100;
    this.#cargaTiro = this.cargaTiroMaxima;
    this.#custoTiro = 12;     // Cada disparo consome 12% da barra
    this.#esperaRecarga = 0;  // 90 frames = 1.5s a 60 FPS

    // Habilidade de Escudo (2s ativo, 4s de cooldown)
    this.#escudoTempo = 0;
    this.#escudoCooldown = 0;
  }

  // POLIMORFISMO: desenha o X-Wing vetorialmente ajustado ao tamanho da hitbox
  show() {
    let cx = this.getPosX() + this.getLargura() / 2;
    let cy = this.getPosY() + this.getAltura() / 2;
    let escalaX = this.getLargura() / 64;
    let escalaY = this.getAltura() / 64;

    // Detalhes vermelhos no modo padrão ou dourados durante o Tiro Triplo
    let corDetalhe = this.tiroTriploTempo > 0 ? "#ffd700" : "#c0392b";

    push();
    translate(cx, cy);
    scale(escalaX, escalaY);
    rectMode(CORNER);

    // 1. Propulsores (chama animada atrás dos motores)
    noStroke();
    fill(255, 90, 60, 210);
    ellipse(-11, 24, 5, random(7, 13));
    ellipse(11, 24, 5, random(7, 13));
    fill(255, 210, 120, 230);
    ellipse(-11, 22, 3, random(4, 7));
    ellipse(11, 22, 3, random(4, 7));

    // 2. Asas (S-foils)
    stroke("#2c3e50");
    strokeWeight(1.2);
    fill("#dcdde1");
    beginShape();
    vertex(-7, 2);
    vertex(-28, 7);
    vertex(-28, 17);
    vertex(-7, 17);
    endShape(CLOSE);

    beginShape();
    vertex(7, 2);
    vertex(28, 7);
    vertex(28, 17);
    vertex(7, 17);
    endShape(CLOSE);

    // Sombreamento traseiro e faixas coloridas das asas
    noStroke();
    fill("#95a5a6");
    rect(-27, 14, 20, 2.5);
    rect(7, 14, 20, 2.5);

    fill(corDetalhe);
    rect(-22, 7.5, 4, 9);
    rect(18, 7.5, 4, 9);
    rect(-15, 6, 2.5, 10.5);
    rect(12.5, 6, 2.5, 10.5);

    // 3. Canhões laser nas pontas das asas
    stroke("#2c3e50");
    strokeWeight(1);
    fill("#bdc3c7");
    rect(-30, 5, 4, 12, 1);
    rect(26, 5, 4, 12, 1);
    rect(-29, -15, 2, 20);
    rect(27, -15, 2, 20);
    noStroke();
    fill(corDetalhe);
    rect(-29.5, -17, 3, 4);
    rect(26.5, -17, 3, 4);

    // 4. Motores na base das asas
    stroke("#2c3e50");
    strokeWeight(1);
    fill("#7f8c8d");
    rect(-14, 2, 6, 19, 1);
    rect(8, 2, 6, 19, 1);
    noStroke();
    fill("#bdc3c7");
    rect(-13, 3, 4, 4);
    rect(9, 3, 4, 4);

    // 5. Fuselagem principal e nariz longo
    stroke("#2c3e50");
    strokeWeight(1.2);
    fill("#ecf0f1");
    beginShape();
    vertex(-7, 20);
    vertex(-7, 0);
    vertex(-3, -27);
    vertex(3, -27);
    vertex(7, 0);
    vertex(7, 20);
    endShape(CLOSE);

    // Ponta escura do nariz
    fill("#57606f");
    beginShape();
    vertex(-3, -27);
    vertex(-1.5, -32);
    vertex(1.5, -32);
    vertex(3, -27);
    endShape(CLOSE);

    // Listras na fuselagem
    noStroke();
    fill(corDetalhe);
    rect(-4, -15, 1.8, 9);
    rect(2.2, -15, 1.8, 9);

    // 6. Cabine do piloto (cockpit)
    fill("#1e272e");
    beginShape();
    vertex(-3.5, 9);
    vertex(-4, 0);
    vertex(-2, -9);
    vertex(2, -9);
    vertex(4, 0);
    vertex(3.5, 9);
    endShape(CLOSE);
    fill("#485460");
    rect(-1.5, -6, 1.5, 11, 1);

    // 7. Droide astromecânico (R2-D2) atrás da cabine
    fill("#dcdde1");
    circle(0, 14, 5.5);
    fill("#2980b9");
    circle(0, 13.5, 2.5);

    // 8. Escudo protetor (visível apenas quando a habilidade de Escudo está ativa)
    if (this.#escudoTempo > 0) {
      fill(0, 210, 255, 45);
      stroke(0, 210, 255, 220);
      strokeWeight(2);
      circle(0, 0, 74);
    }

    pop();
  }

  // Atualiza a posição da nave, timers de habilidades e recarga dos lasers
  mover(sentido) {
    let novoX = this.getPosX() + sentido.dx * this.#velocidade;
    let novoY = this.getPosY() + sentido.dy * this.#velocidade;

    novoX = constrain(novoX, 0, width - this.getLargura());
    novoY = constrain(novoY, 55, height - this.getAltura());

    this.setPosX(novoX);
    this.setPosY(novoY);

    if (this.tiroTriploTempo > 0) {
      this.tiroTriploTempo--;
    }

    if (this.#escudoTempo > 0) {
      this.#escudoTempo--;
    } else if (this.#escudoCooldown > 0) {
      this.#escudoCooldown--;
    }

    this.atualizarCarga();
  }

  // Aguarda 1.5s após o último tiro para começar a recarregar a barra
  atualizarCarga() {
    if (this.#esperaRecarga > 0) {
      this.#esperaRecarga--;
    } else if (this.#cargaTiro < this.cargaTiroMaxima) {
      this.#cargaTiro = min(this.cargaTiroMaxima, this.#cargaTiro + 1.5);
    }
  }

  // Verifica se há carga suficiente para disparar
  podeAtirar() {
    return this.#cargaTiro >= this.#custoTiro;
  }

  // Dispara lasers consumindo carga e reiniciando o temporizador de 1.5s
  atirar() {
    if (!this.podeAtirar()) {
      return [];
    }

    this.#cargaTiro = constrain(this.#cargaTiro - this.#custoTiro, 0, this.cargaTiroMaxima);
    this.#esperaRecarga = 90; // 1.5 segundos (90 frames a 60 FPS)

    let larguraBala = 5;
    let alturaBala = 15;
    let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
    let topoY = this.getPosY() - alturaBala;

    if (this.tiroTriploTempo > 0) {
      return [
        new Bala(centroX, topoY, larguraBala, alturaBala, 9, 20),
        new Bala(this.getPosX() + 2, this.getPosY() + 10, larguraBala, alturaBala, 9, 20),
        new Bala(this.getPosX() + this.getLargura() - larguraBala - 2, this.getPosY() + 10, larguraBala, alturaBala, 9, 20)
      ];
    }

    return [
      new Bala(this.getPosX() + 2, this.getPosY() + 10, larguraBala, alturaBala, 9, 20),
      new Bala(this.getPosX() + this.getLargura() - larguraBala - 2, this.getPosY() + 10, larguraBala, alturaBala, 9, 20)
    ];
  }

  // Ativa o escudo por 2s e aplica 4s de recarga após o término
  ativarEscudo() {
    if (this.#escudoTempo === 0 && this.#escudoCooldown === 0) {
      this.#escudoTempo = 120;    // 2 segundos ativo
      this.#escudoCooldown = 240; // 4 segundos de cooldown
    }
  }

  temEscudoAtivo() { return this.#escudoTempo > 0; }
  getEscudoCooldown() { return this.#escudoCooldown; }

  setVelocidade(v) { this.#velocidade = v; }
  getVelocidade() { return this.#velocidade; }

  setEnergia(e) { this.#energia = constrain(e, 0, this.energiaMaxima); }
  getEnergia() { return this.#energia; }

  getCargaTiro() { return this.#cargaTiro; }
}