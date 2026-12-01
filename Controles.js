class Controles {
  
    static config = null;
    
    constructor() {
  
    }
  
    static carregar(dadosJson) {
      this.config = dadosJson;
    }
  
    static lerJogador(nomeJogador) {
      if (!this.config || !this.config[nomeJogador]) {
        return { dx: 0, dy: 0, tiro: false };
      }
  
      const teclas = this.config[nomeJogador];
      let dx = 0;
      let dy = 0;
  
      if (keyIsDown(teclas.esquerda)) dx -= 1;
      if (keyIsDown(teclas.direita)) dx += 1;
      if (keyIsDown(teclas.cima)) dy -= 1;
      if (keyIsDown(teclas.baixo)) dy += 1;
  
      const tiro = keyIsDown(teclas.tiro);
  
      return { dx, dy, tiro };
    }
  
    
  }