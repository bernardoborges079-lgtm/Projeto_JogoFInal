class Controles {
  static mapa = {
    jogador1: {
      esquerda: 37,
      direita: 39,
      cima: 38,
      baixo: 40,
      tiro: 32
    }
  };

  static carregar(dados) {
    if (dados) {
      this.mapa = dados;
    }
  }

  static lerJogador(id) {
    const cfg = this.mapa[id];
    if (!cfg) {
      return { dx: 0, dy: 0, tiro: false };
    }

    let dx = 0;
    let dy = 0;

    if (keyIsDown(cfg.esquerda)) dx -= 1;
    if (keyIsDown(cfg.direita)) dx += 1;
    if (keyIsDown(cfg.cima)) dy -= 1;
    if (keyIsDown(cfg.baixo)) dy += 1;

    const tiro = keyIsDown(cfg.tiro);

    return { dx, dy, tiro };
  }
}