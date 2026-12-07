let estadoJogo = "ABERTURA";
let jogador;
let imgNaveJogador; // Variável para armazenar o sprite da nave
let fundoAbertura;  // Variável para armazenar o fundo da tela inicial (fundo.jpg)
let inimigos = [];
let municaoJogador = [];
let municaoInimigos = [];
let powerUps = [];
let pontuacao = 0;
let cooldownTiroJogador = 0;

function preload() {
  // Carrega a imagem da nave do jogador
  imgNaveJogador = loadImage("nave_jogador.png");
  
  // Carrega o fundo da tela inicial se disponível
  fundoAbertura = loadImage("fundo.jpg");

  // Carrega controles do JSON
  loadJSON("controles.json", (dados) => {
    Controles.carregar(dados);
  });
}

function setup() {
  createCanvas(500, 620);
}

function iniciarJogo() {
  // Cria a nave redimensionada e ajustada às proporções da imagem (56x56 px)
  jogador = new Nave(width / 2 - 28, height - 80, 56, 56, 5, 100);
  jogador.definirImagem(imgNaveJogador);

  inimigos = Inimigo.criarOnda(4);
  municaoJogador = [];
  municaoInimigos = [];
  powerUps = [];
  pontuacao = 0;
  cooldownTiroJogador = 0;
  estadoJogo = "JOGANDO";
}

function draw() {
  background(15, 20, 35);

  if (estadoJogo === "ABERTURA") {
    desenharTelaAbertura();
  } else if (estadoJogo === "JOGANDO") {
    atualizarJogo();
    desenharHUD();
  } else if (estadoJogo === "GAMEOVER") {
    desenharTelaGameOver();
  }
}

function keyPressed() {
  if (keyCode === ENTER) {
    if (estadoJogo === "ABERTURA" || estadoJogo === "GAMEOVER") {
      iniciarJogo();
    }
  }
}

function desenharTelaAbertura() {
  if (fundoAbertura) {
    image(fundoAbertura, 0, 0, width, height);
  }
  fill(0, 0, 0, 155);
  noStroke();
  rect(0, 0, width, height);

  // Mostra um mini-preview da nave do jogador na tela inicial
  if (imgNaveJogador) {
    image(imgNaveJogador, width / 2 - 35, height / 2 - 190, 70, 70);
  }

  fill("#00d2ff");
  textAlign(CENTER, CENTER);
  textSize(38);
  text("SPACE DEFENDER", width / 2, height / 2 - 70);

  fill(255);
  textSize(16);
  text("Use as SETAS para mover e ESPAÇO para atirar", width / 2, height / 2 - 10);
  text("Verde (+) = Recupera Vida | Azul (3x) = Tiro Triplo", width / 2, height / 2 + 20);

  fill("#f1c40f");
  textSize(20);
  text("Pressione ENTER para começar", width / 2, height / 2 + 90);
}

function desenharTelaGameOver() {
  fill("#e74c3c");
  textAlign(CENTER, CENTER);
  textSize(42);
  text("GAME OVER", width / 2, height / 2 - 50);

  fill(255);
  textSize(22);
  text("Pontuação Final: " + pontuacao, width / 2, height / 2 + 5);

  fill("#f1c40f");
  textSize(18);
  text("Pressione ENTER para jogar novamente", width / 2, height / 2 + 65);
}

function desenharHUD() {
  fill(60);
  noStroke();
  rect(15, 15, 160, 18, 4);

  let pct = jogador.getEnergia() / jogador.energiaMaxima;
  fill(pct > 0.5 ? "#2ecc71" : pct > 0.25 ? "#f39c12" : "#e74c3c");
  rect(15, 15, 160 * pct, 18, 4);

  fill(255);
  textAlign(LEFT, CENTER);
  textSize(12);
  text("VIDA: " + jogador.getEnergia(), 22, 24);

  textAlign(RIGHT, CENTER);
  textSize(15);
  text("Pontos: " + pontuacao, width - 15, 24);

  if (jogador.tiroTriploTempo > 0) {
    fill("#ffd700");
    textSize(12);
    text("TIRO TRIPLO ATIVO!", width - 15, 44);
  }
}

function atualizarJogo() {
  const cmd = Controles.lerJogador("jogador1");
  jogador.mover(cmd);
  jogador.show();

  if (cooldownTiroJogador > 0) cooldownTiroJogador--;
  if (cmd.tiro && cooldownTiroJogador === 0) {
    const novasBalas = jogador.atirar();
    municaoJogador.push(...novasBalas);
    cooldownTiroJogador = 14;
  }

  if (inimigos.length < 4 && frameCount % 90 === 0) {
    inimigos.push(...Inimigo.criarOnda(3));
  }

  if (frameCount % 300 === 0) {
    let tipo = random() < 0.5 ? "vida" : "tiroTriplo";
    powerUps.push(new PowerUp(random(20, width - 46), -30, tipo));
  }

  for (let i = inimigos.length - 1; i >= 0; i--) {
    let inimigo = inimigos[i];
    inimigo.automover();
    inimigo.show();

    inimigo.cooldownTiro--;
    if (inimigo.cooldownTiro <= 0 && inimigo.getPosY() > 0) {
      municaoInimigos.push(inimigo.atirarInimigo());
      inimigo.cooldownTiro = int(random(90, 200));
    }

    if (Colisor.verificar(inimigo, jogador)) {
      jogador.setEnergia(jogador.getEnergia() - 20);
      inimigos.splice(i, 1);
    }
  }

  for (let i = municaoJogador.length - 1; i >= 0; i--) {
    let b = municaoJogador[i];
    b.automover(Globais.NORTE, "y");
    fill("#f1c40f");
    b.show();

    if (b.foraDaTela()) {
      municaoJogador.splice(i, 1);
      continue;
    }

    for (let j = inimigos.length - 1; j >= 0; j--) {
      if (Colisor.verificar(b, inimigos[j])) {
        inimigos[j].setEnergia(inimigos[j].getEnergia() - b.getDano());
        municaoJogador.splice(i, 1);

        if (inimigos[j].getEnergia() <= 0) {
          pontuacao += inimigos[j].getPontos();
          inimigos.splice(j, 1);
        }
        break;
      }
    }
  }

  for (let i = municaoInimigos.length - 1; i >= 0; i--) {
    let b = municaoInimigos[i];
    b.automover(Globais.SUL, "y");
    fill("#ff4757");
    b.show();

    if (b.foraDaTela()) {
      municaoInimigos.splice(i, 1);
      continue;
    }

    if (Colisor.verificar(b, jogador)) {
      jogador.setEnergia(jogador.getEnergia() - b.getDano());
      municaoInimigos.splice(i, 1);
    }
  }

  for (let i = powerUps.length - 1; i >= 0; i--) {
    let pu = powerUps[i];
    pu.automover();
    pu.show();

    if (Colisor.verificar(pu, jogador)) {
      if (pu.tipo === "vida") {
        jogador.setEnergia(jogador.getEnergia() + pu.getValor());
      } else if (pu.tipo === "tiroTriplo") {
        jogador.tiroTriploTempo = pu.getValor();
      }
      powerUps.splice(i, 1);
      continue;
    }

    if (pu.foraDaTela()) {
      powerUps.splice(i, 1);
    }
  }

  if (jogador.getEnergia() <= 0) {
    estadoJogo = "GAMEOVER";
  }
}