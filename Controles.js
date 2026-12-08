/**
- Classe utilitária com métodos estáticos para mapear e ler as teclas do jogador,
- com suporte a carregamento externo via controles.json.
 */
class Controles {
  static mapa = {
    jogador1: {
      esquerda: 37, // Seta Esquerda
      direita: 39,  // Seta Direita
      cima: 38,     // Seta Cima
      baixo: 40,    // Seta Baixo
      tiro: 32,     // Barra de Espaço
      escudo: 69    // Tecla E
    }
  };

  // Atualiza o mapa de teclas quando o JSON é carregado
  static carregar(dados) {
    if (dados) {
      this.mapa = dados;
    }
  }

  // Lê o teclado e devolve o vetor de movimento (dx, dy) e os comandos de tiro e escudo
  static lerJogador(id) {
    const cfg = this.mapa[id];
    if (!cfg) {
      return { dx: 0, dy: 0, tiro: false, escudo: false };
    }

    let dx = 0;
    let dy = 0;

    if (keyIsDown(cfg.esquerda) || keyIsDown(65)) dx -= 1;
    if (keyIsDown(cfg.direita)  || keyIsDown(68)) dx += 1;
    if (keyIsDown(cfg.cima)     || keyIsDown(87)) dy -= 1;
    if (keyIsDown(cfg.baixo)    || keyIsDown(83)) dy += 1;

    const tiro = keyIsDown(cfg.tiro);
    const escudo = keyIsDown(cfg.escudo || 69);

    return { dx, dy, tiro, escudo };
  }
}