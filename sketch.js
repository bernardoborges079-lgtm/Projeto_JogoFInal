/**
 * ARQUIVO PRINCIPAL (sketch.js):
 * Controla o ciclo de vida do p5.js (preload, setup, draw),
 * os estados do jogo (ABERTURA, INFO, JOGANDO, PAUSADO, GAME_OVER),
 * a tela inicial procedural e as interações de teclado/mouse.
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

// Estados possíveis: "ABERTURA", "INFO", "JOGANDO", "PAUSADO", "GAME_OVER"
let estadoJogo = "ABERTURA";

// Área clicável do botão ESC no canto superior direito
const botaoEsc = { x: 515, y: 14, w: 70, h: 30 };

// Carrega o arquivo JSON de controles antes de iniciar o jogo
function preload() {
  loadJSON("controles.json", (dados) => {
    if (typeof Controles !== "undefined" && Controles.carregar) {
      Controles.carregar(dados);
    }
  });
}

// Configura o canvas e inicializa as estrelas animadas de fundo
function setup() {
  createCanvas(600, 700);

  for (let i = 0; i < 80; i++) {
    estrelas.push({
      x: random(width),
      y: random(height),
      vel: random(0.5, 2.5),
      tam: random(1, 3)
    });
  }
}

// Reinicia todas as variáveis e inicia uma nova partida
function iniciarJogo() {
  jogador = new Nave(width / 2 - 28, height - 80, 56, 56, 5, 100);
  ondaAtual = 1;
  inimigos = Inimigo.criarOnda(4);
  municaoJogador = [];
  municaoInimigos = [];
  powerUps = [];
  pontuacao = 0;
  cooldownTiroJogador = 0;
  estadoJogo = "JOGANDO";
}

// Loop principal (60 FPS): decide qual tela renderizar de acordo com o estadoJogo
function draw() {
  background(10, 14, 26);

  if (estadoJogo === "ABERTURA") {
    desenharTelaAbertura();
  } else if (estadoJogo === "INFO") {
    desenharTelaAbertura();
    desenharPainelInformacoes(false);
  } else if (estadoJogo === "JOGANDO") {
    desenharFundoEstrelado();
    executarJogo();
  } else if (estadoJogo === "PAUSADO") {
    desenharFundoEstrelado();
    desenharCenaCongelada();
    desenharPainelInformacoes(true);
  } else if (estadoJogo === "GAME_OVER") {
    desenharFundoEstrelado();
    desenharTelaGameOver();
  }
}

// Executa toda a lógica de movimentação, disparos, colisões e ondas da partida
function executarJogo() {
  // 1. Leitura dos controles e movimentação da X-Wing
  let entrada = Controles.lerJogador("jogador1");
  jogador.mover(entrada);
  jogador.show();

  if (cooldownTiroJogador > 0) cooldownTiroJogador--;

  if (entrada.tiro && cooldownTiroJogador === 0) {
    let novosTiros = jogador.atirar();
    municaoJogador.push(...novosTiros);
    cooldownTiroJogador = 12;
  }

  // 2. Atualização dos tiros do jogador e colisão com inimigos
  for (let i = municaoJogador.length - 1; i >= 0; i--) {
    let bala = municaoJogador[i];
    bala.automover(Globais.NORTE, "y");
    fill("#f1c40f");
    bala.show();

    if (bala.foraDaTela()) {
      municaoJogador.splice(i, 1);
      continue;
    }

    for (let j = inimigos.length - 1; j >= 0; j--) {
      let inimigo = inimigos[j];
      if (Colisor.verificar(bala, inimigo)) {
        municaoJogador.splice(i, 1);

        // Aplica 20 de dano; remove o inimigo apenas quando a vida chegar a 0
        if (inimigo.receberDano(20)) {
          pontuacao += inimigo.pontos;

          // 20% de chance de gerar um Power-Up na posição do inimigo destruído
          if (typeof PowerUp !== "undefined" && random() < 0.2) {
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
    inimigo.mover();
    inimigo.show();

    let chanceTiro = inimigo.tipo === "destroyer" ? 0.008 : 0.012;
    if (inimigo.getPosY() > 0 && random() < chanceTiro) {
      let tirosInimigo = inimigo.atirar();
      municaoInimigos.push(...tirosInimigo);
    }

    if (Colisor.verificar(inimigo, jogador)) {
      let danoColisao = inimigo.tipo === "destroyer" ? 40 : 20;
      jogador.setEnergia(jogador.getEnergia() - danoColisao);
      inimigos.splice(i, 1);
      continue;
    }

    if (inimigo.getPosY() > height) {
      inimigos.splice(i, 1);
    }
  }

  // 4. Atualização dos tiros inimigos e dano ao jogador
  for (let i = municaoInimigos.length - 1; i >= 0; i--) {
    let bala = municaoInimigos[i];
    bala.automover(Globais.SUL, "y");
    fill("#ff4757");
    bala.show();

    if (Colisor.verificar(bala, jogador)) {
      jogador.setEnergia(jogador.getEnergia() - 10);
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

  // 6. Avança para a próxima onda quando todos os inimigos forem eliminados
  if (inimigos.length === 0) {
    ondaAtual++;
    inimigos = Inimigo.criarOnda(3 + ondaAtual);
  }

  // 7. Verifica derrota do jogador
  if (jogador.getEnergia() <= 0) {
    estadoJogo = "GAME_OVER";
  }

  desenharHUD();
}

// Mantém as entidades visíveis na tela quando o jogo está pausado
function desenharCenaCongelada() {
  jogador.show();
  for (let inimigo of inimigos) inimigo.show();
  for (let bala of municaoJogador) {
    fill("#f1c40f");
    bala.show();
  }
  for (let bala of municaoInimigos) {
    fill("#ff4757");
    bala.show();
  }
  for (let pu of powerUps) pu.show();
  desenharHUD();
}

// Desenha o campo estelar animado no fundo durante a partida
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

// Exibe a barra de vida, pontuação, onda atual, tempo de Tiro Triplo e botão ESC
function desenharHUD() {
  let pct = constrain(jogador.getEnergia() / jogador.energiaMaxima, 0, 1);
  noStroke();
  fill(40, 40, 50);
  rect(15, 15, 150, 16, 4);
  fill(pct > 0.35 ? "#2ecc71" : "#e74c3c");
  rect(15, 15, 150 * pct, 16, 4);

  fill(255);
  textAlign(LEFT, CENTER);
  textSize(12);
  text(`VIDA: ${jogador.getEnergia()}%`, 22, 23);

  textAlign(RIGHT, CENTER);
  textSize(14);
  text(`PONTOS: ${pontuacao} | ONDA: ${ondaAtual}`, botaoEsc.x - 12, 28);

  if (jogador.tiroTriploTempo > 0) {
    fill("#ffd700");
    textAlign(CENTER, CENTER);
    textSize(13);
    text(`TIRO TRIPLO: ${ceil(jogador.tiroTriploTempo / 60)}s`, width / 2, 52);
  }

  desenharBotaoEsc();
}

// Desenha o fundo procedural da tela inicial (sem usar arquivos PNG ou JPG)
function desenharFundoTelaInicial() {
  // Céu espacial em degradê vertical (azul profundo -> verde-esmeralda escuro)
  noStroke();
  for (let y = 0; y < height; y += 6) {
    let t = y / height;
    let cor = lerpColor(color(10, 22, 58), color(14, 52, 42), t);
    fill(cor);
    rect(0, y, width, 6);
  }

  // Nebulosa e nuvens espaciais translúcidas
  fill(30, 130, 210, 45);
  ellipse(140, 200, 340, 220);
  fill(46, 204, 113, 35);
  ellipse(460, 480, 380, 260);
  fill(142, 68, 173, 35);
  ellipse(300, 340, 420, 180);

  // Estrelas de fundo
  desenharFundoEstrelado();

  // Planeta gigante ao fundo com anel luminoso
  fill(18, 45, 58);
  ellipse(width / 2, height * 0.72, 440, 440);
  noFill();
  stroke(46, 204, 113, 90);
  strokeWeight(4);
  ellipse(width / 2, height * 0.72, 560, 120);
  noStroke();

  // Feixes de laser cruzando a batalha de fundo
  stroke("#ff4757");
  strokeWeight(2);
  line(110, 170, 210, 280);
  line(490, 140, 380, 260);
  stroke("#2ecc71");
  line(280, 520, 330, 390);
  noStroke();

  // Naves ilustrativas em cena (Star Destroyer ao fundo e X-Wing em primeiro plano)
  let destroyerFundo = new Inimigo(width / 2 - 46, 85, "destroyer");
  destroyerFundo.show();

  let tieEsq = new Inimigo(85, 165, "fighter");
  tieEsq.show();

  let tieDir = new Inimigo(width - 125, 165, "fighter");
  tieDir.show();

  let xwingHeroi = new Nave(width / 2 - 34, height - 165, 68, 68, 0, 100);
  xwingHeroi.show();
}

// Renderiza a tela inicial com o título, instrução de início e botão ESC
function desenharTelaAbertura() {
  desenharFundoTelaInicial();

  // Faixa escura translúcida para dar contraste ao título
  noStroke();
  fill(8, 12, 24, 170);
  rect(40, height / 2 - 110, width - 80, 195, 12);

  // Título oficial do jogo
  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(34);
  text("STAR WARS:", width / 2, height / 2 - 68);

  fill("#ffffff");
  textSize(24);
  text("Uma batalha espacial", width / 2, height / 2 - 28);

  // Mensagem piscante para iniciar a partida
  if (frameCount % 60 < 40) {
    fill("#00d2ff");
    textSize(19);
    text("Pressione ENTER para começar", width / 2, height / 2 + 42);
  }

  desenharBotaoEsc();
}

// Desenha o botão ESC no canto superior direito (usado para Informações e Pausa)
function desenharBotaoEsc() {
  stroke("#00d2ff");
  strokeWeight(1.5);
  fill(15, 25, 45, 220);
  rect(botaoEsc.x, botaoEsc.y, botaoEsc.w, botaoEsc.h, 6);

  noStroke();
  fill("#ffffff");
  textAlign(CENTER, CENTER);
  textSize(12);
  text("ESC  ⓘ", botaoEsc.x + botaoEsc.w / 2, botaoEsc.y + botaoEsc.h / 2);
}

// Exibe o modal de Informações (controles e Power-Ups) ou de Pausa durante o jogo
function desenharPainelInformacoes(ehPausa) {
  noStroke();
  fill(5, 10, 20, 215);
  rect(0, 0, width, height);

  // Caixa central
  stroke("#00d2ff");
  strokeWeight(2);
  fill(15, 24, 42);
  rect(65, 130, width - 130, 420, 12);
  noStroke();

  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(26);
  text(ehPausa ? "JOGO PAUSADO" : "INFORMAÇÕES", width / 2, 172);

  // Seção de Controles
  fill("#00d2ff");
  textSize(16);
  text("CONTROLES", width / 2, 220);

  fill(255);
  textSize(14);
  text("Setas ou W A S D  —  Mover a X-Wing", width / 2, 250);
  text("Barra de Espaço  —  Disparar lasers", width / 2, 276);
  text("ESC  —  Abrir informações / Pausar partida", width / 2, 302);

  // Seção de Power-Ups
  fill("#00d2ff");
  textSize(16);
  text("POWER-UPS (coletáveis em combate)", width / 2, 355);

  // Ícone e descrição do Power-Up de Vida
  fill("#2ecc71");
  ellipse(145, 395, 24, 24);
  fill(255);
  textSize(13);
  text("+", 145, 395);
  textAlign(LEFT, CENTER);
  text("Recupera +25% de energia da nave", 170, 395);

  // Ícone e descrição do Power-Up de Tiro Triplo
  fill("#3498db");
  ellipse(145, 435, 24, 24);
  fill(255);
  textAlign(CENTER, CENTER);
  text("3x", 145, 435);
  textAlign(LEFT, CENTER);
  text("Ativa Tiro Triplo por 5 segundos", 170, 435);

  // Rodapé do painel
  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(15);
  text(
    ehPausa ? "Pressione ESC para continuar a partida" : "Pressione ESC para voltar à tela inicial",
    width / 2,
    505
  );
}

// Tela exibida quando a energia do jogador chega a 0
function desenharTelaGameOver() {
  fill("#e74c3c");
  textAlign(CENTER, CENTER);
  textSize(42);
  text("GAME OVER", width / 2, height / 2 - 50);

  fill(255);
  textSize(20);
  text(`Pontuação Final: ${pontuacao}`, width / 2, height / 2 + 10);

  fill("#f1c40f");
  textSize(18);
  text("Pressione ENTER para jogar novamente", width / 2, height / 2 + 70);
}

// Alterna entre abrir/fechar Informações ou pausar/retomar a partida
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

// Trata eventos de tecla pressionada (ENTER para iniciar e ESC para info/pausa)
function keyPressed() {
  if (keyCode === ENTER && (estadoJogo === "ABERTURA" || estadoJogo === "GAME_OVER")) {
    iniciarJogo();
  } else if (keyCode === ESCAPE) {
    alternarEsc();
  }
}

// Permite clicar no botão ESC do canto da tela com o mouse
function mousePressed() {
  const clicouNoEsc =
    mouseX >= botaoEsc.x &&
    mouseX <= botaoEsc.x + botaoEsc.w &&
    mouseY >= botaoEsc.y &&
    mouseY <= botaoEsc.y + botaoEsc.h;

  if (clicouNoEsc) {
    alternarEsc();
  }
}