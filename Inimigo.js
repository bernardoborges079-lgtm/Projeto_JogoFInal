/**
 * CLASSE FILHA 3 (HERANÇA): Inimigo herda de Entidade.
 * Suporta 3 tipos baseados nas referências: "fighter", "bomber" e "destroyer".
 */
class Inimigo extends Entidade {
  #velocidade;
  #vida;

  constructor(x, y, tipo = "fighter") {
    // Configurações de tamanho, vida e velocidade por tipo
    const configs = {
      fighter:   { l: 40, a: 40,  vel: 2.6, vida: 20,  pontos: 10 },
      bomber:    { l: 58, a: 54,  vel: 1.7, vida: 60,  pontos: 30 },
      destroyer: { l: 92, a: 115, vel: 0.9, vida: 150, pontos: 100 }
    };

    const cfg = configs[tipo] || configs.fighter;

    // Repassa posição e dimensões para Entidade
    super(x, y, cfg.l, cfg.a);

    this.tipo = tipo;
    this.#velocidade = cfg.vel;
    this.#vida = cfg.vida;
    this.vidaMaxima = cfg.vida;
    this.pontos = cfg.pontos;
    this.direcaoX = random([-1, 1]); // Movimento lateral suave
  }

  // POLIMORFISMO DE MÉTODO: desenha o modelo correspondente ao tipo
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

    // Barra de vida (aparece quando o inimigo já levou dano)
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

  // 1. TIE FIGHTER (Menor / Vida baixa)
  #desenharTieFighter(w, h) {
    let cx = w / 2;
    let cy = h / 2;

    // Hastes horizontais ligando as asas à cabine
    fill("#7f8c8d");
    rect(4, cy - 3, w - 8, 6);

    // Painéis solares laterais (asas verticais retas)
    fill("#2c3e50");
    rect(0, 2, 7, h - 4, 2);
    rect(w - 7, 2, 7, h - 4, 2);

    // Bordas cinzas das asas
    stroke("#95a5a6");
    strokeWeight(1.5);
    noFill();
    rect(1, 3, 5, h - 6, 1);
    rect(w - 6, 3, 5, h - 6, 1);
    noStroke();

    // Cabine esférica central
    fill("#bdc3c7");
    ellipse(cx, cy, w * 0.42, w * 0.42);

    // Detalhe superior da escotilha e visor apontado para baixo
    fill("#2f3640");
    ellipse(cx, cy + 3, w * 0.22, w * 0.16);
    fill("#718093");
    ellipse(cx, cy - 2, w * 0.16, w * 0.16);
  }

  // 2. TIE BOMBER (Médio / Vida média)
  #desenharTieBomber(w, h) {
    let cx = w / 2;
    let cy = h / 2;

    // Hastes horizontais mais largas
    fill("#7f8c8d");
    rect(6, cy - 4, w - 12, 8);

    // Asas dobradas (formato curvo característico do Bomber)
    fill("#2c3e50");
    // Asa esquerda
    quad(0, h * 0.15, 9, 0, 9, h, 0, h * 0.85);
    // Asa direita
    quad(w, h * 0.15, w - 9, 0, w - 9, h, w, h * 0.85);

    // Linhas estruturais das asas
    stroke("#95a5a6");
    strokeWeight(1.5);
    line(4, h * 0.15, 4, h * 0.85);
    line(w - 4, h * 0.15, w - 4, h * 0.85);
    noStroke();

    // Casco duplo central (2 cilindros paralelos)
    fill("#95a5a6");
    rect(cx - 14, h * 0.18, 12, h * 0.64, 5); // Módulo de bombas
    rect(cx + 2,  h * 0.18, 12, h * 0.64, 5); // Módulo do piloto

    // Detalhes frontais (visor do piloto e lançador de bombas)
    fill("#1e272e");
    ellipse(cx - 8, h * 0.72, 7, 6);
    ellipse(cx + 8, h * 0.72, 8, 6);

    // Escotilhas superiores
    fill("#dcdde1");
    rect(cx - 11, h * 0.28, 6, h * 0.25, 2);
    rect(cx + 5,  h * 0.28, 6, h * 0.25, 2);
  }

  // 3. IMPERIAL STAR DESTROYER (Maior / Vida alta)
  #desenharStarDestroyer(w, h) {
    let cx = w / 2;

    // Propulsores traseiros (brilho azul no topo)
    let brilho = random(4, 8);
    fill("#00d2ff");
    ellipse(cx - w * 0.22, 6, 10, brilho);
    ellipse(cx,            4, 12, brilho + 2);
    ellipse(cx + w * 0.22, 6, 10, brilho);

    // Casco principal triangular (cunha apontando para baixo)
    fill("#b2bec3");
    triangle(cx, h, 2, h * 0.12, w - 2, h * 0.12);

    // Base traseira recortada
    fill("#636e72");
    quad(w * 0.15, h * 0.06, w * 0.85, h * 0.06, w - 2, h * 0.12, 2, h * 0.12);

    // Segunda camada elevada do casco (efeito de degraus)
    fill("#dfe6e9");
    triangle(cx, h * 0.84, w * 0.18, h * 0.16, w * 0.82, h * 0.16);

    // Terceira camada (superestrutura central)
    fill("#95a5a6");
    triangle(cx, h * 0.56, w * 0.30, h * 0.18, w * 0.70, h * 0.18);

    // Linha central de trincheira
    stroke("#636e72");
    strokeWeight(1.5);
    line(cx, h * 0.25, cx, h * 0.96);
    noStroke();

    // Torre de comando (ponte em T na traseira)
    fill("#636e72");
    rect(cx - w * 0.18, h * 0.14, w * 0.36, 9, 2);
    fill("#dfe6e9");
    rect(cx - w * 0.06, h * 0.18, w * 0.12, 10);

    // Dois geradores de escudo esféricos no topo da ponte
    fill("#ffffff");
    ellipse(cx - w * 0.10, h * 0.16, 6, 6);
    ellipse(cx + w * 0.10, h * 0.16, 6, 6);
  }

  // Movimentação descendente com leve oscilação lateral
  mover() {
    let novoY = this.getPosY() + this.#velocidade;
    let novoX = this.getPosX() + this.direcaoX * (this.#velocidade * 0.4);

    if (novoX <= 0 || novoX >= width - this.getLargura()) {
      this.direcaoX *= -1;
      novoX = constrain(novoX, 0, width - this.getLargura());
    }

    this.setPosX(novoX);
    this.setPosY(novoY);
  }

  // Disparo proporcional ao tipo de nave
  atirar() {
    let cx = this.getPosX() + this.getLargura() / 2;
    let baseY = this.getPosY() + this.getAltura();

    if (this.tipo === "destroyer") {
      // Star Destroyer dispara 3 lasers (centro e laterais)
      return [
        new Bala(cx - 2, baseY, 5, 14, 6, -1),
        new Bala(this.getPosX() + 18, baseY - 25, 5, 14, 6, -1),
        new Bala(this.getPosX() + this.getLargura() - 23, baseY - 25, 5, 14, 6, -1)
      ];
    } else if (this.tipo === "bomber") {
      // TIE Bomber dispara 2 tiros paralelos
      return [
        new Bala(cx - 10, baseY, 5, 14, 6, -1),
        new Bala(cx + 5,  baseY, 5, 14, 6, -1)
      ];
    }

    // TIE Fighter dispara 1 tiro rápido
    return [new Bala(cx - 2, baseY, 4, 12, 7, -1)];
  }

  // Aplica dano e retorna true se o inimigo foi destruído
  receberDano(dano = 20) {
    this.#vida -= dano;
    return this.#vida <= 0;
  }

  getVida() { return this.#vida; }
  setVida(v) { this.#vida = v; }
  getVelocidade() { return this.#velocidade; }

  // Cria uma onda mista respeitando a proporção (vários Fighters, alguns Bombers, 1 Destroyer)
  static criarOnda(quantidade) {
    let lista = [];
    for (let i = 0; i < quantidade; i++) {
      let sorteio = random();
      let tipo = "fighter";

      if (sorteio < 0.15) {
        tipo = "destroyer"; // 15% de chance (chefe/pesado)
      } else if (sorteio < 0.45) {
        tipo = "bomber";    // 30% de chance (médio)
      }

      let x = random(20, width - 110);
      let y = random(-250, -60);
      lista.push(new Inimigo(x, y, tipo));
    }
    return lista;
  }
}