class Colisor{

    constructor(){

    }

    static verificar(objeto, rival){
        const bx = objeto.getPosX();
        const by = objeto.getPosY();
        const lb = objeto.getLargura();
        const ab = objeto.getAltura();
        const rx = rival.getPosX();
        const ry = rival.getPosY();
        const rl = rival.getLargura();
        const ra = rival.getAltura();
        return collideRectRect(bx, by, lb, ab, rx, ry, rl, ra);
    }
}