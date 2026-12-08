// ============================================================================
// VARIÁVEIS GLOBAIS DO JOGO
// ============================================================================
let jogador;                 // Instância da nave do jogador (X-Wing)
let inimigos = [];           // Lista de naves inimigas ativas na tela
let municaoJogador = [];     // Lista de disparos feitos pelo jogador
let municaoInimigos = [];    // Lista de disparos feitos pelos inimigos
let powerUps = [];           // Lista de power-ups caindo na tela
let estrelas = [];           // Partículas de estrelas para o fundo animado

let pontuacao = 0;           // Pontuação atual da partida
let ondaAtual = 1;           // Número da onda (fase) atual
let cooldownTiroJogador = 0; // Temporizador para controlar a cadência de tiro

// Controla o estado atual da máquina de estados do jogo:
// "ABERTURA" | "JOGANDO" | "PAUSADO" | "GAME_OVER"
let estadoJogo = "ABERTURA";
let mostrarInfoAbertura = false; // Permite abrir o painel de info com ESC na tela inicial

// Coordenadas do botão clicável de Informações/Pausa no HUD
const btnInfo = { x: 470, y: 42, w: 115, h: 24 };

// ============================================================================
// PRÉ-CARREGAMENTO (PRELOAD) E CONFIGURAÇÃO INICIAL (SETUP)
// ============================================================================

/**
 * Carrega o arquivo externo de configuração de controles (controles.json)
 * antes de o jogo iniciar.
 */
function preload() {
  loadJSON("controles.json", (dados) => {
    if (typeof Controles !== "undefined" && Controles.carregar) {
      Controles.carregar(dados);
    }
  });
}

/**
 * Inicializa o canvas do p5.js e gera as estrelas do fundo espacial.
 */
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

/**
 * Reseta todas as variáveis e entidades para começar uma nova partida.
 */
function iniciarJogo() {
  jogador = new Nave(width / 2 - 28, height - 80, 56, 56, 5, 100);
  ondaAtual = 1;
  inimigos = Inimigo.criarOnda(4);
  municaoJogador = [];
  municaoInimigos = [];
  powerUps = [];
  pontuacao = 0;
  cooldownTiroJogador = 0;
  mostrarInfoAbertura = false;
  estadoJogo = "JOGANDO";
}

// ============================================================================
// LOOP PRINCIPAL DO JOGO (DRAW)
// ============================================================================

/**
 * Executado continuamente (~60 vezes por segundo).
 * Direciona o que deve ser desenhado de acordo com o estado atual do jogo.
 */
function draw() {
  background(8, 12, 24);

  if (estadoJogo === "ABERTURA") {
    desenharTelaAbertura();
    if (mostrarInfoAbertura) {
      desenharPainelInformacoes("INFORMAÇÕES");
    }
  } else if (estadoJogo === "JOGANDO") {
    desenharFundoEstrelado();
    executarJogo();
  } else if (estadoJogo === "PAUSADO") {
    desenharFundoEstrelado();
    renderizarCenaCongelada();
    desenharHUD();
    desenharPainelInformacoes("JOGO PAUSADO");
  } else if (estadoJogo === "GAME_OVER") {
    desenharFundoEstrelado();
    desenharTelaGameOver();
  }
}

// ============================================================================
// LÓGICA PRINCIPAL DA PARTIDA
// ============================================================================

/**
 * Atualiza a movimentação, disparos, colisões, power-ups, ondas e HUD
 * enquanto a partida está em andamento.
 */
function executarJogo() {
  // 1. MOVIMENTAÇÃO E TIRO DO JOGADOR
  let sentido = lerSentidoJogador();
  jogador.mover(sentido);
  jogador.show();

  if (cooldownTiroJogador > 0) cooldownTiroJogador--;

  // Tecla 32 = ESPAÇO
  if (keyIsDown(32) && cooldownTiroJogador === 0) {
    let novosTiros = jogador.atirar();
    municaoJogador.push(...novosTiros);
    cooldownTiroJogador = 12;
  }

  // 2. ATUALIZAÇÃO DOS TIROS DO JOGADOR E DANO NOS INIMIGOS
  for (let i = municaoJogador.length - 1; i >= 0; i--) {
    let bala = municaoJogador[i];
    bala.automover(Globais.NORTE, "y");
    fill("#ff4757"); // Laser vermelho da X-Wing
    bala.show();

    if (bala.foraDaTela()) {
      municaoJogador.splice(i, 1);
      continue;
    }

    // Verifica colisão entre a bala do jogador e cada inimigo
    for (let j = inimigos.length - 1; j >= 0; j--) {
      let inimigo = inimigos[j];
      if (colidiu(bala, inimigo)) {
        municaoJogador.splice(i, 1);

        // Aplica 20 de dano; só destrói o inimigo se a vida zerar
        if (inimigo.receberDano(20)) {
          pontuacao += inimigo.pontos;

          // 20% de chance de gerar um Power-Up na posição do inimigo destruído
          if (typeof PowerUp !== "undefined" && random() < 0.2) {
            let tipoPU = random() < 0.5 ? "vida" : "tiroTriplo";
            powerUps.push(new PowerUp(inimigo.getPosX(), inimigo.getPosY(), tipoPU));
          }

          inimigos.splice(j, 1);
        }
        break; // A bala já atingiu um alvo, interrompe o loop interno
      }
    }
  }

  // 3. ATUALIZAÇÃO DOS INIMIGOS (MOVIMENTO, DISPAROS E COLISÃO COM JOGADOR)
  for (let i = inimigos.length - 1; i >= 0; i--) {
    let inimigo = inimigos[i];
    inimigo.mover();
    inimigo.show();

    // Define a probabilidade de disparo conforme o porte da nave
    let chanceTiro = inimigo.tipo === "destroyer" ? 0.008 : 0.012;
    if (inimigo.getPosY() > 0 && random() < chanceTiro) {
      let tirosInimigo = inimigo.atirar();
      municaoInimigos.push(...tirosInimigo);
    }

    // Colisão direta entre inimigo e jogador
    if (colidiu(inimigo, jogador)) {
      let danoColisao = inimigo.tipo === "destroyer" ? 40 : 20;
      jogador.setEnergia(jogador.getEnergia() - danoColisao);
      inimigos.splice(i, 1);
      continue;
    }

    // Remove inimigos que ultrapassarem a borda inferior
    if (inimigo.getPosY() > height) {
      inimigos.splice(i, 1);
    }
  }

  // 4. ATUALIZAÇÃO DOS TIROS DOS INIMIGOS
  for (let i = municaoInimigos.length - 1; i >= 0; i--) {
    let bala = municaoInimigos[i];
    bala.automover(Globais.SUL, "y");
    fill("#2ecc71"); // Laser verde imperial
    bala.show();

    if (colidiu(bala, jogador)) {
      jogador.setEnergia(jogador.getEnergia() - 10);
      municaoInimigos.splice(i, 1);
      continue;
    }

    if (bala.foraDaTela()) {
      municaoInimigos.splice(i, 1);
    }
  }

  // 5. ATUALIZAÇÃO E COLETA DE POWER-UPS
  for (let i = powerUps.length - 1; i >= 0; i--) {
    let pu = powerUps[i];
    pu.automover();
    pu.show();

    if (colidiu(pu, jogador)) {
      if (pu.tipo === "vida") {
        jogador.setEnergia(jogador.getEnergia() + pu.getValor());
      } else {
        jogador.tiroTriploTempo = pu.getValor(); // Ativa tiro triplo por 5 segundos
      }
      powerUps.splice(i, 1);
      continue;
    }

    if (pu.foraDaTela()) {
      powerUps.splice(i, 1);
    }
  }

  // 6. GERAÇÃO DE NOVA ONDA QUANDO TODOS OS INIMIGOS SÃO ELIMINADOS
  if (inimigos.length === 0) {
    ondaAtual++;
    inimigos = Inimigo.criarOnda(3 + ondaAtual);
  }

  // 7. VERIFICAÇÃO DE DERROTA (GAME OVER)
  if (jogador.getEnergia() <= 0) {
    estadoJogo = "GAME_OVER";
  }

  desenharHUD();
}

/**
 * Desenha todas as entidades paradas na tela enquanto o jogo está pausado.
 */
function renderizarCenaCongelada() {
  jogador.show();
  for (let inimigo of inimigos) inimigo.show();
  fill("#ff4757");
  for (let bala of municaoJogador) bala.show();
  fill("#2ecc71");
  for (let bala of municaoInimigos) bala.show();
  for (let pu of powerUps) pu.show();
}

// ============================================================================
// FUNÇÕES AUXILIARES DE COLISÃO E CONTROLES
// ============================================================================

/**
 * Verifica colisão retangular (AABB) entre duas instâncias de Entidade.
 */
function colidiu(a, b) {
  return (
    a.getPosX() < b.getPosX() + b.getLargura() &&
    a.getPosX() + a.getLargura() > b.getPosX() &&
    a.getPosY() < b.getPosY() + b.getAltura() &&
    a.getPosY() + a.getAltura() > b.getPosY()
  );
}

/**
 * Lê as teclas direcionais (Setas ou WASD) e retorna o vetor de direção.
 */
function lerSentidoJogador() {
  let dx = 0;
  let dy = 0;
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) dx -= 1;
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) dx += 1;
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) dy -= 1;
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) dy += 1;
  return { dx, dy };
}

// ============================================================================
// INTERFACE (HUD, PAINEL DE INFORMAÇÕES E TELAS)
// ============================================================================

/**
 * Desenha o fundo estrelado em movimento contínuo.
 */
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

/**
 * Desenha o HUD (barra de vida, pontuação, onda, timer do tiro triplo
 * e o botão clicável de Informações/Pausa).
 */
function desenharHUD() {
  // Barra de energia do jogador
  let pct = constrain(jogador.getEnergia() / jogador.energiaMaxima, 0, 1);
  noStroke();
  fill(40, 40, 50);
  rect(15, 15, 160, 16, 4);
  fill(pct > 0.35 ? "#2ecc71" : "#e74c3c");
  rect(15, 15, 160 * pct, 16, 4);

  fill(255);
  textAlign(LEFT, CENTER);
  textSize(13);
  text(`VIDA: ${jogador.getEnergia()}%`, 22, 23);

  // Pontuação e Onda
  textAlign(RIGHT, CENTER);
  textSize(15);
  text(`PONTOS: ${pontuacao}  |  ONDA: ${ondaAtual}`, width - 15, 23);

  // Temporizador do Power-Up de Tiro Triplo
  if (jogador.tiroTriploTempo > 0) {
    fill("#ffd700");
    textAlign(CENTER, CENTER);
    textSize(13);
    text(`TIRO TRIPLO: ${ceil(jogador.tiroTriploTempo / 60)}s`, width / 2, 23);
  }

  // Botão clicável de Informações / Pausa (ESC)
  fill(20, 30, 50, 210);
  stroke("#00d2ff");
  strokeWeight(1);
  rect(btnInfo.x, btnInfo.y, btnInfo.w, btnInfo.h, 5);
  noStroke();
  fill("#00d2ff");
  textAlign(CENTER, CENTER);
  textSize(11);
  text("ESC | INFO/PAUSA", btnInfo.x + btnInfo.w / 2, btnInfo.y + btnInfo.h / 2);
}

/**
 * Desenha o painel sobreposto de Informações e Pausa, detalhando
 * os controles e os Power-Ups disponíveis durante a partida.
 */
function desenharPainelInformacoes(titulo) {
  // Fundo escuro semitransparente
  fill(5, 10, 20, 215);
  noStroke();
  rect(0, 0, width, height);

  // Caixa central do painel
  let boxW = 460;
  let boxH = 380;
  let boxX = (width - boxW) / 2;
  let boxY = (height - boxH) / 2;

  fill(18, 25, 42);
  stroke("#f1c40f");
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 10);
  noStroke();

  // Título do painel
  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(26);
  text(titulo, width / 2, boxY + 40);

  // Seção de Controles
  fill("#00d2ff");
  textSize(16);
  text("CONTROLES", width / 2, boxY + 85);

  fill(255);
  textSize(14);
  text("SETAS ou W, A, S, D  —  Movimentar a X-Wing", width / 2, boxY + 115);
  text("ESPAÇO  —  Disparar lasers", width / 2, boxY + 140);
  text("ESC  —  Pausar / Abrir ou fechar informações", width / 2, boxY + 165);

  // Linha divisória
  stroke(255, 255, 255, 40);
  line(boxX + 35, boxY + 195, boxX + boxW - 35, boxY + 195);
  noStroke();

  // Seção de Power-Ups
  fill("#00d2ff");
  textSize(16);
  text("POWER-UPS (DROPADOS POR INIMIGOS)", width / 2, boxY + 225);

  // Ícone e descrição do Power-Up de Vida
  fill("#2ecc71");
  ellipse(boxX + 65, boxY + 262, 24, 24);
  fill(255);
  textSize(14);
  text("+", boxX + 65, boxY + 262);
  textAlign(LEFT, CENTER);
  text("Reparo (+): Recupera +25% de energia da nave.", boxX + 90, boxY + 262);

  // Ícone e descrição do Power-Up de Tiro Triplo
  fill("#3498db");
  ellipse(boxX + 65, boxY + 300, 24, 24);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(12);
  text("3x", boxX + 65, boxY + 300);
  textAlign(LEFT, CENTER);
  textSize(14);
  text("Tiro Triplo (3x): Dispara 3 lasers por 5 segundos.", boxX + 90, boxY + 300);

  // Instrução para fechar
  fill("#f1c40f");
  textAlign(CENTER, CENTER);
  textSize(14);
  text("Pressione ESC para voltar", width / 2, boxY + boxH - 28);
}

/**
 * Desenha a tela inicial limpa: apenas o cenário de batalha espacial
 * desenhado via código, o título e a mensagem para começar.
 */
function desenharTelaAbertura() {
  desenharCenarioBatalhaStarWars();

  // Faixa escura suave atrás do texto para garantir boa leitura
  noStroke();
  fill(5, 8, 18, 155);
  rect(0, height / 2 - 95, width, 195);

  // Título principal no estilo Star Wars
  textAlign(CENTER, CENTER);
  fill("#f1c40f");
  textSize(46);
  text("STAR WARS", width / 2, height / 2 - 48);

  fill("#ffffff");
  textSize(22);
  text("Uma batalha espacial", width / 2, height / 2 - 5);

  // Mensagem para iniciar (com leve efeito pulsante)
  let brilho = map(sin(frameCount * 0.08), -1, 1, 160, 255);
  fill(241, 196, 15, brilho);
  textSize(19);
  text("Pressione ENTER para começar", width / 2, height / 2 + 58);
}

/**
 * Desenha proceduralmente (sem PNG/JPG) o cenário de batalha espacial
 * inspirado na imagem de referência: Estrela da Morte, Star Destroyer,
 * X-Wings, TIE Fighters, lasers e explosão.
 */
function desenharCenarioBatalhaStarWars() {
  // 1. Nebulosa sutil no fundo
  noStroke();
  fill(25, 45, 95, 70);
  ellipse(width * 0.75, height * 0.25, 420, 320);
  fill(120, 50, 20, 45);
  ellipse(width * 0.55, height * 0.65, 360, 260);

  // 2. Estrelas fixas de fundo
  fill(255, 255, 255, 200);
  for (let e of estrelas) {
    ellipse(e.x, e.y, e.tam, e.tam);
  }

  // 3. ESTRELA DA MORTE (canto superior esquerdo)
  push();
  translate(145, 175);
  // Esfera base
  fill(95, 102, 112);
  ellipse(0, 0, 260, 260);
  // Sombra lateral direita para dar volume 3D
  fill(45, 50, 58, 190);
  arc(0, 0, 260, 260, -HALF_PI * 0.6, HALF_PI * 1.15);
  // Trincheira equatorial
  stroke(25, 28, 35);
  strokeWeight(4);
  line(-129, 0, 129, 0);
  // Linhas estruturais sutis
  stroke(130, 138, 150, 80);
  strokeWeight(1);
  noFill();
  arc(0, 0, 220, 220, PI, TWO_PI);
  arc(0, 0, 170, 170, 0, PI);
  // Prato côncavo do superlaser
  noStroke();
  fill(65, 72, 82);
  ellipse(-38, -48, 68, 68);
  fill(42, 47, 55);
  ellipse(-35, -46, 52, 52);
  stroke(120, 128, 140, 140);
  strokeWeight(1);
  noFill();
  ellipse(-38, -48, 32, 32);
  fill(25, 30, 38);
  ellipse(-38, -48, 10, 10);
  pop();

  // 4. STAR DESTROYER (lado direito superior)
  push();
  translate(455, 150);
  rotate(0.45);
  noStroke();
  fill(170, 178, 188);
  triangle(-110, 20, 95, -55, 95, 55); // Casco principal
  fill(120, 128, 138);
  triangle(-110, 20, 95, 0, 95, 55);   // Face sombreada
  fill(200, 208, 218);
  rect(42, -16, 26, 32, 2);            // Superestrutura
  fill(140, 148, 158);
  rect(62, -22, 10, 44, 2);            // Ponte de comando
  // Brilho dos motores na traseira
  fill(0, 210, 255, 180);
  ellipse(98, -18, 12, 18);
  ellipse(98, 18, 12, 18);
  pop();

  // 5. EXPLOSÃO NO CAMPO DE BATALHA (centro-direita)
  push();
  translate(430, 470);
  noStroke();
  fill(255, 90, 0, 90);
  ellipse(0, 0, 95, 95);
  fill(255, 150, 20, 150);
  ellipse(0, 0, 58, 58);
  fill(255, 240, 180, 220);
  ellipse(0, 0, 26, 26);
  pop();

  // 6. RAIOS LASER CRUZANDO O ESPAÇO (verdes e vermelhos)
  strokeWeight(3);
  stroke(46, 204, 113, 220); // Lasers verdes imperiais
  line(370, 195, 240, 310);
  line(420, 220, 300, 345);
  line(510, 310, 440, 420);

  stroke(255, 71, 87, 230);  // Lasers vermelhos rebeldes
  line(145, 560, 285, 385);
  line(210, 580, 340, 415);
  line(90, 480, 230, 340);
  noStroke();

  // 7. X-WINGS EM DESTAQUE NO PRIMEIRO PLANO (parte inferior esquerda)
  let xwing1 = new Nave(105, 535, 62, 62, 0, 100);
  xwing1.show();
  let xwing2 = new Nave(215, 590, 46, 46, 0, 100);
  xwing2.show();

  // 8. TIE FIGHTERS EM COMBATE
  let tie1 = new Inimigo(295, 265, "fighter");
  tie1.show();
  let tie2 = new Inimigo(495, 340, "fighter");
  tie2.show();
  let tie3 = new Inimigo(355, 520, "fighter");
  tie3.show();
}

/**
 * Desenha a tela de Game Over com a pontuação final.
 */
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

// ============================================================================
// EVENTOS DE TECLADO E MOUSE
// ============================================================================

/**
 * Gerencia teclas de ação única:
 * - ENTER: inicia ou reinicia a partida.
 * - ESC: pausa/despausa o jogo e exibe o painel de informações.
 */
function keyPressed() {
  if (keyCode === ENTER && (estadoJogo === "ABERTURA" || estadoJogo === "GAME_OVER")) {
    iniciarJogo();
  }

  if (keyCode === ESCAPE) {
    if (estadoJogo === "JOGANDO") {
      estadoJogo = "PAUSADO";
    } else if (estadoJogo === "PAUSADO") {
      estadoJogo = "JOGANDO";
    } else if (estadoJogo === "ABERTURA") {
      mostrarInfoAbertura = !mostrarInfoAbertura;
    }
  }
}

/**
 * Permite clicar no botão "ESC | INFO/PAUSA" no HUD com o mouse
 * para pausar ou retomar a partida.
 */
function mousePressed() {
  let clicouNoBotao =
    mouseX >= btnInfo.x &&
    mouseX <= btnInfo.x + btnInfo.w &&
    mouseY >= btnInfo.y &&
    mouseY <= btnInfo.y + btnInfo.h;

  if (clicouNoBotao) {
    if (estadoJogo === "JOGANDO") {
      estadoJogo = "PAUSADO";
    } else if (estadoJogo === "PAUSADO") {
      estadoJogo = "JOGANDO";
    }
  }
}