class Colisor {
    static verificar(a, b) {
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
  }