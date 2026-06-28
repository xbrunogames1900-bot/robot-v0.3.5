document.addEventListener("DOMContentLoaded", function() {
    const container = document.getElementById("game-container");
    const robot = document.getElementById("player-robot");
    const txtMoedas = document.getElementById("moedas-ganhas");
    
    let robotX = 155; // Posição X inicial do robô (meio)
    const containerWidth = 350;
    const robotWidth = 40;
    let moedasGanhas = 0;
    let jogoAtivo = true;
    let velocidadeAsteroide = 4;
    let listaAsteroides = [];

    // --- CONTROLES DE MOVIMENTO ---
    function moverEsquerda() {
        if (!jogoAtivo) return;
        robotX -= 25;
        if (robotX < 0) robotX = 0; // Bloqueia na parede esquerda
        robot.style.left = robotX + "px";
    }

    function moverDireita() {
        if (!jogoAtivo) return;
        robotX += 25;
        if (robotX > containerWidth - 40) robotX = containerWidth - 40; // Bloqueia na direita
        robot.style.left = robotX + "px";
    }

    // Ouvir teclas do PC (Setas)
    document.addEventListener("keydown", function(e) {
        if (e.key === "ArrowLeft") moverEsquerda();
        if (e.key === "ArrowRight") moverDireita();
    });

    // Ouvir botões do Telemóvel
    document.getElementById("btn-esquerda").addEventListener("click", moverEsquerda);
    document.getElementById("btn-direita").addEventListener("click", moverDireita);


    // --- CRIAÇÃO DE ASTEROIDES ---
    function criarAsteroide() {
        if (!jogoAtivo) return;

        const asteroide = document.createElement("div");
        asteroide.className = "asteroide";
        asteroide.textContent = "💥";
        
        // Posição X aleatória no topo do ecrã
        let posXAleatoria = Math.floor(Math.random() * (containerWidth - 35));
        asteroide.style.left = posXAleatoria + "px";
        asteroide.style.top = "-40px";

        container.appendChild(asteroide);
        listaAsteroides.push(asteroide);

        // Cria outro asteroide ligeiramente mais rápido com o tempo
        setTimeout(criarAsteroide, Math.max(600, 1500 - moedasGanhas * 10));
    }


    // --- LOOP PRINCIPAL DO JOGO (ANIMAÇÃO) ---
    function atualizarJogo() {
        if (!jogoAtivo) return;

        for (let i = listaAsteroides.length - 1; i >= 0; i--) {
            let ast = listaAsteroides[i];
            let topAtual = parseInt(ast.style.top);
            
            // Faz o asteroide descer
            topAtual += velocidadeAsteroide;
            ast.style.top = topAtual + "px";

            // Se o asteroide passar pelo robô com sucesso, o jogador ganha 1 moeda!
            if (topAtual > 450) {
                ast.remove();
                listaAsteroides.splice(i, 1);
                moedasGanhas++;
                txtMoedas.textContent = moedasGanhas;
                
                // Aumenta a velocidade a cada 10 moedas para ficar mais difícil
                if (moedasGanhas % 10 === 0) velocidadeAsteroide += 0.5;
                continue;
            }

            // --- DETEÇÃO DE COLISÃO (HITBOX) ---
            let astLeft = parseInt(ast.style.left);
            let robotTop = 400; // O robô está fixo perto do fundo (450 - 50)

            if (topAtual + 30 >= robotTop && topAtual <= robotTop + 40) {
                if (astLeft + 30 >= robotX && astLeft <= robotX + 40) {
                    gameOver();
                }
            }
        }

        requestAnimationFrame(atualizarJogo);
    }

    // --- GAME OVER ---
    function gameOver() {
        jogoAtivo = false;
        alert(`💥 O teu Robô colidiu! Fim de Jogo.\nGanhaste 🪙 ${moedasGanhas} moedas!`);

        // Envia as moedas ganhas diretamente para o teu sistema global!
        if (window.atualizarMoedas) {
            window.atualizarMoedas(moedasGanhas);
        }

        // Reinicia a página para jogar de novo
        window.location.reload();
    }

    // Iniciar loops do jogo
    criarAsteroide();
    atualizarJogo();
});