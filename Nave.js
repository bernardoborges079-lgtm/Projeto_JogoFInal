/**
 * CLASSE FILHA 2 (HERANÇA): Nave herda de Entidade.
 * Atualizada para carregar e renderizar a nave pixel art do jogador (nave_jogador.png).
 */
class Nave extends Entidade {
  #velocidade;
  #energia;

  constructor(x, y, l, a, vel, energia = 100) {
    // POLIMORFISMO (super): repassa posição e as dimensões proporcionais (56x56) para Entidade
    super(x, y, l, a);
    this.#velocidade = vel;
    this.#energia = energia;
    this.energiaMaxima = energia;
    this.tiroTriploTempo = 0; // Tempo restante do Power Up de Tiro Triplo (em frames)
    this.img = null;          // Guardará a imagem da nave do jogador
  }

  // Método para carregar a imagem da nave
  definirImagem(imagem) {
    this.img = imagem;
  }

  // POLIMORFISMO DE MÉTODO: desenha a nave usando a imagem em pixel art
  show() {
    if (this.img) {
      // Se o Power Up de tiro triplo estiver ativo, aplica um brilho dourado sobre a imagem
      if (this.tiroTriploTempo > 0) {
        tint(255, 215, 0); // Filtro dourado
      } else {
        noTint(); // Normal
      }

      // Desenha a imagem da nave nas coordenadas e dimensões definidas
      image(this.img, this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura());
      noTint();
    } else {
      // Fallback caso a imagem não carregue
      fill("#00d2ff");
      rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura(), 4);
    }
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

  // Disparo de tiros (1 normal ou 3 se estiver com Power Up)
  atirar() {
    let larguraBala = 6;
    let alturaBala = 15;
    let centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;
    let topoY = this.getPosY() - alturaBala;

    if (this.tiroTriploTempo > 0) {
      return [
        new Bala(centroX, topoY, larguraBala, alturaBala, 8, 1),
        new Bala(centroX - 22, topoY + 10, larguraBala, alturaBala, 8, 1),
        new Bala(centroX + 22, topoY + 10, larguraBala, alturaBala, 8, 1)
      ];
    }

    return [new Bala(centroX, topoY, larguraBala, alturaBala, 8, 1)];
  }

  setVelocidade(v) { this.#velocidade = v; }
  getVelocidade() { return this.#velocidade; }

  setEnergia(e) { this.#energia = constrain(e, 0, this.energiaMaxima); }
  getEnergia() { return this.#energia; }
}