/**
 * Classe utilitária com método estático para detecção de colisão
 * retangular (AABB) entre quaisquer duas instâncias de Entidade.
 */
class Colisor {
  static verificar(a, b) {
    // Utiliza p5.collide2d se carregada; caso contrário, usa verificação manual
    if (typeof collideRectRect === "function") {
      return collideRectRect(
        a.getPosX(),
        a.getPosY(),
        a.getLargura(),
        a.getAltura(),
        b.getPosX(),
        b.getPosY(),
        b.getLargura(),
        b.getAltura()
      );
    }

    return (
      a.getPosX() < b.getPosX() + b.getLargura() &&
      a.getPosX() + a.getLargura() > b.getPosX() &&
      a.getPosY() < b.getPosY() + b.getAltura() &&
      a.getPosY() + a.getAltura() > b.getPosY()
    );
  }
}