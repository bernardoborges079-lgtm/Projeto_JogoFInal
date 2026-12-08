/**
 * Classe utilitária responsável por detectar colisões retangulares (AABB)
 * entre quaisquer duas instâncias que herdem de Entidade.
 */
class Colisor {
  static verificar(a, b) {
    // Usa p5.collide2d se estiver disponível; caso contrário, usa cálculo manual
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