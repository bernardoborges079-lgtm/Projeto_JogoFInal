/**
- ARQUIVO PRINCIPAL (sketch.js):
- Gerencia o ciclo de vida do p5.js (preload, setup, draw), os estados do jogo
- (ABERTURA, INFO, JOGANDO, PAUSADO, GAMEOVER), o HUD e as entradas de teclado.
 */

let jogador;
let inimigos = [];
let municaoJogador = [];
let municaoInimigos = [];
let powerUps = [];
let estrelas = [];

let pontuacao = 0;
let ondaAtual = 1;
let cooldownTiroJogador = 0;

// Estados do jogo: "ABERTURA", "INFO", "JOGANDO", "PAUSADO", "GAMEOVER"
let estadoJogo = "ABERTURA";

// Posição visual do indicador ESC no canto superior direito (acionado apenas pelo teclado)
const botaoEsc = { x: 515, y: 14, w: 70, h: 30 };

// Carrega o controles.json sem travar o jogo caso seja aberto localmente sem servidor
function preload() {
  loadJSON(
    "controles.json",
    (dados) => {
      if (typeof Controles !== "undefined" && Controles.carregar) {
        Controles.carregar(dados);
      }
    },
    () => {
      console.warn("controles.json não carregado. Usando controles padrão.");
    }
  );
}

// Inicializa o canvas e o campo estrelado de fundo
function setup() {
  createCanvas(600, 700);

  for (let i = 0; i < 90; i++) {
    estrelas.push({
      x: random(width),
      y: random(height),
      vel: random(0.5, 2.5),
      tam: random(1, 3)
    });
  }
}

// Reinicia variáveis e cria a nave X-Wing e a primeira onda de inimigos
function iniciarJogo() {
  jogador = new Nave(width / 2 - 32, height - 85, 64, 64, 5, 100);
  ondaAtual = 1;
  inimigos = Inimigo.criarOnda(4);
  municaoJogador = [];
  municaoInimigos = [];
  powerUps = [];
  pontuacao = 0;
  cooldownTiroJogador = 0;
  estadoJogo = "JOGANDO";
}

// Loop principal: direciona a renderização conforme o estado atual
function draw() {
  background(10, 14, 26);
  desenharFundoEstrelado();

  if (estadoJogo === "ABERTURA") {
    desenharTelaAbertura();
  } else if (estadoJogo === "INFO") {
    desenharTelaAbertura();
    desenharPainelInformacoes(false);
  } else if (estadoJogo === "JOGANDO") {
    executarJogo();
  } else if (estadoJogo === "PAUSADO") {
    desenharCenaCongelada();
    desenharPainelInformacoes(true);
  } else if (estadoJogo === "GAMEOVER") {
    desenharTelaGameOver();
  }
}

// Lógica principal da partida: movimento, tiros, escudo, colisões, power-ups e ondas
function executarJogo() {
  // 1. Movimento, escudo e disparo da nave do jogador
  let entrada = Controles.lerJogador("jogador1");
  jogador.mover(entrada);

  if (entrada.escudo) {
    jogador.ativarEscudo();
  }

  jogador.show();

  if (cooldownTiroJogador > 0) cooldownTiroJogador--;

  if (entrada.tiro && cooldownTiroJogador === 0 && jogador.podeAtirar()) {
    let novosTiros = jogador.atirar();
    municaoJogador.push(...novosTiros);
    cooldownTiroJogador = 12;
  }

  // 2. Atualização dos tiros do jogador e colisão com inimigos
  for (let i = municaoJogador.length - 1; i >= 0; i--) {
    let bala = municaoJogador[i];
    bala.automover(Globais.NORTE, "y");
    fill(jogador.tiroTriploTempo > 0 ? "#2ecc71" : "#ff3b30");
    bala.show();

    if (bala.foraDaTela()) {
      municaoJogador.splice(i, 1);
      continue;
    }

    for (let j = inimigos.length - 1; j >= 0; j--) {
      let inimigo = inimigos[j];
      if (Colisor.verificar(bala, inimigo)) {
        municaoJogador.splice(i, 1);

        if (inimigo.receberDano(bala.getDano())) {
          pontuacao += inimigo.pontos;

          // 20% de chance de dropar Power-Up ao destruir um inimigo
          if (random() < 0.2) {
            let tipoPU = random() < 0.5 ? "vida" : "tiroTriplo";
            powerUps.push(new PowerUp(inimigo.getPosX(), inimigo.getPosY(), tipoPU));
          }

          inimigos.splice(j, 1);
        }
        break;
      }
    }
  }

  // 3. Atualização dos inimigos, disparos inimigos e colisão direta com o jogador
  for (let i = inimigos.length - 1; i >= 0; i--) {
    let inimigo = inimigos[i];
    inimigo.automover();
    inimigo.show();

    let chanceTiro = inimigo.tipo === "destroyer" ? 0.008 : 0.012;
    if (inimigo.getPosY() > 0 && random() < chanceTiro) {
      let tirosInimigo = inimigo.atirar();
      municaoInimigos.push(...tirosInimigo);
    }

    if (Colisor.verificar(inimigo, jogador)) {
      if (!jogador.temEscudoAtivo()) {
        let danoColisao = inimigo.tipo === "destroyer" ? 40 : 20;
        jogador.setEnergia(jogador.getEnergia() - danoColisao);
      }
      inimigos.splice(i, 1);
      continue;
    }

    if (inimigo.getPosY() > height) {
      inimigos.splice(i, 1);
    }
  }

  // 4. Atualização dos tiros inimigos e colisão com o jogador
  for (let i = municaoInimigos.length - 1; i >= 0; i--) {
    let bala = municaoInimigos[i];
    bala.automover(Globais.SUL, "y");
    fill("#ff4757");
    bala.show();

    if (Colisor.verificar(bala, jogador)) {
      if (!jogador.temEscudoAtivo()) {
        jogador.setEnergia(jogador.getEnergia() - bala.getDano());
      }
      municaoInimigos.splice(i, 1);
      continue;
    }

    if (bala.foraDaTela()) {
      municaoInimigos.splice(i, 1);
    }
  }

  // 5. Atualização e coleta de Power-Ups
  for (let i = powerUps.length - 1; i >= 0; i--) {
    let pu = powerUps[i];
    pu.automover();
    pu.show();

    if (Colisor.verificar(pu, jogador)) {
      if (pu.tipo === "vida") {
        jogador.setEnergia(jogador.getEnergia() + pu.getValor());
      } else {
        jogador.tiroTriploTempo = pu.getValor();
      }
      powerUps.splice(i, 1);
      continue;
    }

    if (pu.foraDaTela()) {
      powerUps.splice(i, 1);
    }
  }

  // 6. Cria nova onda quando todos os inimigos da onda atual forem eliminados
  if (inimigos.length === 0) {
    ondaAtual++;
    inimigos = Inimigo.criarOnda(3 + ondaAtual);
  }

  // 7. Encerra a partida se a energia da nave chegar a zero
  if (jogador.getEnergia() <= 0) {
    estadoJogo = "GAMEOVER";
  }

  desenharHUD();
}

// Mantém todas as entidades visíveis na tela durante o estado PAUSADO
function desenharCenaCongelada() {
  jogador.show();
  for (let inimigo of inimigos) inimigo.show();
  for (let bala of municaoJogador) {
    fill("#ff3b30");
    bala.show();
  }
  for (let bala of municaoInimigos) {
    fill("#ff4757");
    bala.show();
  }
  for (let pu of powerUps) pu.show();
  desenharHUD();
}

// Anima o fundo estrelado
function desenharFundoEstrelado() {
  noStroke();
  fill(255, 255, 255, 180);
  for (let e of estrelas) {
    ellipse(e.x, e.y, e.tam, e.tam);
    e.y += e.vel;
    if (e.y > height) {
      e.y = 0;
      e.x = random(width);
    }
  }
}

// Tela inicial limpa: título, indicador ESC no canto e instrução para começar
function desenharTelaAbertura() {
  desenharBotaoEsc();

  noStroke();
  textAlign(CENTER, CENTER);

  fill("#f1c40f");
  textSize(42);
  text("STAR WARS:", width / 2, height / 2 - 70);

  fill("#ffffff");
  textSize(24);
  text("Uma batalha espacial", width / 2, height / 2 - 22);

  if (frameCount % 60 < 40) {
    fill("#00d2ff");
    textSize(19);
    text("Pressione ENTER para começar", width / 2, height / 2 + 55);
  }
}

// HUD da partida: barra de energia, carga dos lasers, escudo, pontuação, onda e indicador ESC
function desenharHUD() {
  // Barra de vida
  let pctVida = constrain(jogador.getEnergia() / jogador.energiaMaxima, 0, 1);
  noStroke();
  fill(40, 40, 50);
  rect(15, 12, 150, 15, 4);
  fill(pctVida > 0.35 ? "#2ecc71" : "#e74c3c");
  rect(15, 12, 150 * pctVida, 15, 4);

  fill(255);
  textAlign(LEFT, CENTER);
  textSize(11);
  text(`VIDA: ${jogador.getEnergia()}%`, 22, 19.5);

  // Barra de carga de munição (lasers)
  let pctCarga = constrain(jogador.getCargaTiro() / jogador.cargaTiroMaxima, 0, 1);
  fill(40, 40, 50);
  rect(15, 31, 150, 13, 4);
  fill(pctCarga > 0.25 ? "#00d2ff" : "#f39c12");
  rect(15, 31, 150 * pctCarga, 13, 4);

  fill(255);
  textSize(10);
  text(`LASER: ${floor(pctCarga * 100)}%`, 22, 37.5);

  // Status da habilidade de Escudo
  textSize(11);
  if (jogador.temEscudoAtivo()) {
    fill("#00d2ff");
    text("ESCUDO [E]: ATIVO", 15, 56);
  } else if (jogador.getEscudoCooldown() > 0) {
    fill("#95a5a6");
    text(`ESCUDO [E]: ${ceil(jogador.getEscudoCooldown() / 60)}s`, 15, 56);
  } else {
    fill("#2ecc71");
    text("ESCUDO [E]: PRONTO", 15, 56);
  }

  // Pontuação e onda
  fill(255);
  textAlign(RIGHT, CENTER);
  textSize(14);
  text(`PONTOS: ${pontuacao} | ONDA: ${ondaAtual}`, botaoEsc.x - 12, 28);

  if (jogador.tiroTriploTempo > 0) {
    fill("#ffd700");
    textAlign(CENTER, CENTER);
    textSize(13);
    text(`TIRO TRIPLO: ${ceil(jogador.tiroTriploTempo / 60)}s`, width / 2, 56);
  }

  desenharBotaoEsc();
}

// Indicador visual da tecla ESC no canto superior direito
function desenharBotaoEsc() {
  push();
  stroke("#00d2ff");
  strokeWeight(1.5);
  fill(15, 25, 45, 220);
  rect(botaoEsc.x, botaoEsc.y, botaoEsc.w, botaoEsc.h, 6);

  noStroke();
  fill("#ffffff");
  textAlign(CENTER, CENTER);
  textSize(12);
  text("ESC  ⓘ", botaoEsc.x + botaoEsc.w / 2, botaoEsc.y + botaoEsc.h / 2);
  pop();
}

// Painel modal com os controles e a explicação dos Power-Ups (serve para Info e Pausa)
function desenharPainelInformacoes(ehPausa) {
  noStroke();
  fill(5, 10, 20, 215);
  rect(0, 0, width, height);

  stroke("#00d2ff");
  strokeWeight(2);
  fill(15, 24, 42);
  rect(65, 120, width - 130, 445, 12);
  noStroke();

  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(26);
  text(ehPausa ? "JOGO PAUSADO" : "INFORMAÇÕES", width / 2, 162);

  fill("#00d2ff");
  textSize(16);
  text("CONTROLES", width / 2, 208);

  fill(255);
  textSize(14);
  text("Setas ou W A S D  —  Mover a X-Wing", width / 2, 238);
  text("Barra de Espaço  —  Disparar lasers (usa carga)", width / 2, 264);
  text("Tecla E  —  Ativar escudo (recarga de 4s)", width / 2, 290);
  text("ESC  —  Abrir informações / Pausar partida", width / 2, 316);

  fill("#00d2ff");
  textSize(16);
  text("POWER-UPS (coletáveis em combate)", width / 2, 368);

  fill("#2ecc71");
  ellipse(145, 408, 24, 24);
  fill(255);
  textSize(13);
  text("+", 145, 408);
  textAlign(LEFT, CENTER);
  text("Recupera +25% de energia da nave", 170, 408);

  fill("#3498db");
  ellipse(145, 448, 24, 24);
  fill(255);
  textAlign(CENTER, CENTER);
  text("3x", 145, 448);
  textAlign(LEFT, CENTER);
  text("Ativa Tiro Triplo por 5 segundos", 170, 448);

  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(15);
  text(
    ehPausa ? "Pressione ESC para continuar a partida" : "Pressione ESC para voltar à tela inicial",
    width / 2,
    520
  );
}

// Tela de fim de jogo
function desenharTelaGameOver() {
  noStroke();
  textAlign(CENTER, CENTER);

  fill("#e74c3c");
  textSize(42);
  text("GAME OVER", width / 2, height / 2 - 55);

  fill(255);
  textSize(20);
  text(`Pontuação Final: ${pontuacao}`, width / 2, height / 2 + 5);
  text(`Onda Alcançada: ${ondaAtual}`, width / 2, height / 2 + 35);

  if (frameCount % 60 < 40) {
    fill("#f1c40f");
    textSize(18);
    text("Pressione ENTER para jogar novamente", width / 2, height / 2 + 95);
  }
}

// Alterna entre Informações (na abertura) e Pausa (durante a partida)
function alternarEsc() {
  if (estadoJogo === "ABERTURA") {
    estadoJogo = "INFO";
  } else if (estadoJogo === "INFO") {
    estadoJogo = "ABERTURA";
  } else if (estadoJogo === "JOGANDO") {
    estadoJogo = "PAUSADO";
  } else if (estadoJogo === "PAUSADO") {
    estadoJogo = "JOGANDO";
  }
}

// Eventos de teclado (sem ações por clique de mouse)
function keyPressed() {
  const apertouEnter =
    keyCode === ENTER ||
    keyCode === RETURN ||
    key === "Enter" ||
    keyCode === 13;

  if (apertouEnter && (estadoJogo === "ABERTURA" || estadoJogo === "GAMEOVER")) {
    iniciarJogo();
    return false;
  }

  if (keyCode === ESCAPE || key === "Escape") {
    alternarEsc();
    return false;
  }
}