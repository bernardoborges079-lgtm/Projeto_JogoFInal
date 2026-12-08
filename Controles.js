/**
 * Gerencia o mapeamento de teclas do jogador, permitindo carregar
 * configurações externas a partir do arquivo controles.json.
 */
class Controles {
  static mapa = {
    jogador1: {
      esquerda: 37, // Seta Esquerda
      direita: 39,  // Seta Direita
      cima: 38,     // Seta Cima
      baixo: 40,    // Seta Baixo
      tiro: 32      // Barra de Espaço
    }
  };

  // Sobrescreve o mapa padrão com os dados carregados do JSON
  static carregar(dados) {
    if (dados) {
      this.mapa = dados;
    }
  }

  // Lê o estado atual das teclas e retorna o vetor de direção (dx, dy) e o tiro
  static lerJogador(id) {
    const cfg = this.mapa[id];
    if (!cfg) {
      return { dx: 0, dy: 0, tiro: false };
    }

    let dx = 0;
    let dy = 0;

    // Aceita tanto as teclas configuradas (Setas) quanto WASD
    if (keyIsDown(cfg.esquerda) || keyIsDown(65)) dx -= 1;
    if (keyIsDown(cfg.direita)  || keyIsDown(68)) dx += 1;
    if (keyIsDown(cfg.cima)     || keyIsDown(87)) dy -= 1;
    if (keyIsDown(cfg.baixo)    || keyIsDown(83)) dy += 1;

    const tiro = keyIsDown(cfg.tiro);

    return { dx, dy, tiro };
  }
}