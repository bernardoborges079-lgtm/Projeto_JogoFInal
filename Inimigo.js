class Inimigo extends Nave {
    #pontos;
  
    constructor(x, y, l = 38, a = 28, vel = 2, energia = 1, cor = "#e74c3c", pontos = 10) {
      super(x, y, l, a, vel, energia, cor);
      this.#pontos = pontos;
      this.cooldownTiro = int(random(60, 180)); // Novo atributo da classe filha
    }
  
    automover() {
      this.setPosY(this.getPosY() + this.getVelocidade());
      if (this.getPosY() > height) {
        this.setPosY(random(-120, -30));
        this.setPosX(random(10, width - this.getLargura() - 10));
      }
    }
  
    atirarInimigo() {
      let larguraBala = 6;
      let alturaBala = 14;
      let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
      let baseY = this.getPosY() + this.getAltura();
      return new Bala(centroX, baseY, larguraBala, alturaBala, 5, 10);
    }
  
    getPontos() {
      return this.#pontos;
    }
  
    setPontos(p) {
      this.#pontos = p;
    }
  
    // MÉTODO ESTÁTICO: gera vários inimigos na tela de uma vez
    static criarOnda(quantidade) {
      const lista = [];
      for (let i = 0; i < quantidade; i++) {
        let x = random(15, width - 65);
        let y = random(-220, -40);
        // 30% de chance de gerar um Inimigo Especial
        if (random() < 0.3) {
          lista.push(new InimigoEspecial(x, y));
        } else {
          lista.push(new Inimigo(x, y));
        }
      }
      return lista;
    }
  }
  
  class InimigoEspecial extends Inimigo {
    constructor(x, y) {
      // Mais vida (4), maior, mais lento e roxo
      super(x, y, 52, 38, 1.3, 4, "#9b59b6", 35);
      this.ehEspecial = true; // Novo atributo da classe filha
    }
  
    show() {
      super.show();
      // Exibe a vida restante no centro do inimigo especial
      fill(255);
      textAlign(CENTER, CENTER);
      textSize(14);
      text(
        this.getEnergia(),
        this.getPosX() + this.getLargura() / 2,
        this.getPosY() + this.getAltura() / 2
      );
    }
  }