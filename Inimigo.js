/**
 * CLASSE FILHA 3 (HERANÇA): Inimigo herda de Entidade.
 * Implementa 3 classes de naves imperiais com tamanho e vida crescentes:
 * "fighter" (TIE Fighter), "bomber" (TIE Bomber) e "destroyer" (Star Destroyer).
 */
class Inimigo extends Entidade {
  #velocidade;
  #vida;

  constructor(x, y, tipo = "fighter") {
    const configs = {
      fighter:   { l: 40, a: 40,  vel: 2.4, vida: 20,  pontos: 10 },
      bomber:    { l: 58, a: 54,  vel: 1.6, vida: 60,  pontos: 30 },
      destroyer: { l: 92, a: 115, vel: 0.9, vida: 160, pontos: 100 }
    };

    const cfg = configs[tipo] || configs.fighter;
    super(x, y, cfg.l, cfg.a);

    this.tipo = tipo;
    this.#velocidade = cfg.vel;
    this.#vida = cfg.vida;
    this.vidaMaxima = cfg.vida;
    this.pontos = cfg.pontos;
    this.direcaoX = random([-1, 1]);
  }

  // POLIMORFISMO: renderiza o modelo correspondente ao tipo e a barra de vida
  show() {
    let x = this.getPosX();
    let y = this.getPosY();
    let w = this.getLargura();
    let h = this.getAltura();

    push();
    translate(x, y);
    noStroke();

    if (this.tipo === "fighter") {
      this.#desenharTieFighter(w, h);
    } else if (this.tipo === "bomber") {
      this.#desenharTieBomber(w, h);
    } else {
      this.#desenharStarDestroyer(w, h);
    }

    // Exibe barra de vida acima do inimigo quando ele já sofreu dano
    if (this.#vida < this.vidaMaxima) {
      let barraW = w * 0.8;
      let barraX = (w - barraW) / 2;
      let pct = constrain(this.#vida / this.vidaMaxima, 0, 1);

      fill(40, 40, 40, 200);
      rect(barraX, -10, barraW, 5, 2);
      fill(pct > 0.4 ? "#2ecc71" : "#e74c3c");
      rect(barraX, -10, barraW * pct, 5, 2);
    }

    pop();
  }

  // Modelo 1: TIE Fighter (pequeno, rápido, vida baixa)
  #desenharTieFighter(w, h) {
    let cx = w / 2;
    let cy = h / 2;

    fill("#7f8c8d");
    rect(4, cy - 3, w - 8, 6);

    fill("#2c3e50");
    rect(0, 2, 7, h - 4, 2);
    rect(w - 7, 2, 7, h - 4, 2);

    stroke("#95a5a6");
    strokeWeight(1.5);
    noFill();
    rect(1, 3, 5, h - 6, 1);
    rect(w - 6, 3, 5, h - 6, 1);
    noStroke();

    fill("#bdc3c7");
    ellipse(cx, cy, w * 0.42, w * 0.42);

    fill("#2f3640");
    ellipse(cx, cy + 3, w * 0.22, w * 0.16);
    fill("#718093");
    ellipse(cx, cy - 2, w * 0.16, w * 0.16);
  }

  // Modelo 2: TIE Bomber (médio, casco duplo, vida média)
  #desenharTieBomber(w, h) {
    let cx = w / 2;
    let cy = h / 2;

    fill("#7f8c8d");
    rect(6, cy - 4, w - 12, 8);

    fill("#2c3e50");
    quad(0, h * 0.15, 9, 0, 9, h, 0, h * 0.85);
    quad(w, h * 0.15, w - 9, 0, w - 9, h, w, h * 0.85);

    stroke("#95a5a6");
    strokeWeight(1.5);
    line(4, h * 0.15, 4, h * 0.85);
    line(w - 4, h * 0.15, w - 4, h * 0.85);
    noStroke();

    fill("#95a5a6");
    rect(cx - 14, h * 0.18, 12, h * 0.64, 5);
    rect(cx + 2,  h * 0.18, 12, h * 0.64, 5);

    fill("#1e272e");
    ellipse(cx - 8, h * 0.72, 7, 6);
    ellipse(cx + 8, h * 0.72, 8, 6);

    fill("#dcdde1");
    rect(cx - 11, h * 0.28, 6, h * 0.25, 2);
    rect(cx + 5,  h * 0.28, 6, h * 0.25, 2);
  }

  // Modelo 3: Imperial Star Destroyer (grande, lento, vida alta)
  #desenharStarDestroyer(w, h) {
    let cx = w / 2;

    let brilho = random(4, 8);
    fill("#00d2ff");
    ellipse(cx - w * 0.22, 6, 10, brilho);
    ellipse(cx,            4, 12, brilho + 2);
    ellipse(cx + w * 0.22, 6, 10, brilho);

    fill("#b2bec3");
    triangle(cx, h, 2, h * 0.12, w - 2, h * 0.12);

    fill("#636e72");
    quad(w * 0.15, h * 0.06, w * 0.85, h * 0.06, w - 2, h * 0.12, 2, h * 0.12);

    fill("#dfe6e9");
    triangle(cx, h * 0.84, w * 0.18, h * 0.16, w * 0.82, h * 0.16);

    fill("#95a5a6");
    triangle(cx, h * 0.56, w * 0.30, h * 0.18, w * 0.70, h * 0.18);

    stroke("#636e72");
    strokeWeight(1.5);
    line(cx, h * 0.25, cx, h * 0.96);
    noStroke();

    fill("#636e72");
    rect(cx - w * 0.18, h * 0.14, w * 0.36, 9, 2);
    fill("#dfe6e9");
    rect(cx - w * 0.06, h * 0.18, w * 0.12, 10);

    fill("#ffffff");
    ellipse(cx - w * 0.10, h * 0.16, 6, 6);
    ellipse(cx + w * 0.10, h * 0.16, 6, 6);
  }

  // Movimento automático descendente com oscilação lateral
  automover() {
    let novoY = this.getPosY() + this.#velocidade;
    let novoX = this.getPosX() + this.direcaoX * (this.#velocidade * 0.4);

    if (novoX <= 0 || novoX >= width - this.getLargura()) {
      this.direcaoX *= -1;
      novoX = constrain(novoX, 0, width - this.getLargura());
    }

    this.setPosX(novoX);
    this.setPosY(novoY);
  }

  // Gera projéteis conforme o porte da nave inimiga
  atirar() {
    let cx = this.getPosX() + this.getLargura() / 2;
    let baseY = this.getPosY() + this.getAltura();

    if (this.tipo === "destroyer") {
      return [
        new Bala(cx - 2, baseY, 5, 14, 6, 15),
        new Bala(this.getPosX() + 18, baseY - 25, 5, 14, 6, 15),
        new Bala(this.getPosX() + this.getLargura() - 23, baseY - 25, 5, 14, 6, 15)
      ];
    } else if (this.tipo === "bomber") {
      return [
        new Bala(cx - 10, baseY, 5, 14, 6, 10),
        new Bala(cx + 5,  baseY, 5, 14, 6, 10)
      ];
    }

    return [new Bala(cx - 2, baseY, 4, 12, 7, 10)];
  }

  // Subtrai vida e retorna true se o inimigo foi destruído
  receberDano(dano = 20) {
    this.#vida -= dano;
    return this.#vida <= 0;
  }

  getVida() { return this.#vida; }
  setVida(v) { this.#vida = v; }
  getVelocidade() { return this.#velocidade; }

  // MÉTODO ESTÁTICO: gera uma onda mista de inimigos acima da tela
  static criarOnda(quantidade) {
    let lista = [];
    for (let i = 0; i < quantidade; i++) {
      let sorteio = random();
      let tipo = "fighter";

      if (sorteio < 0.15) {
        tipo = "destroyer"; // 15% de chance
      } else if (sorteio < 0.45) {
        tipo = "bomber";    // 30% de chance
      }

      let x = random(20, width - 110);
      let y = random(-260, -60);
      lista.push(new Inimigo(x, y, tipo));
    }
    return lista;
  }
}