document.addEventListener("DOMContentLoaded", function() {
    const targetBtn = document.getElementById("target-btn");
    const gameArea = document.getElementById("game-area");
    const comboScoreElement = document.getElementById("combo-score");
    const btnStart = document.getElementById("btn-start");
    const timerBar = document.getElementById("timer");
    const moedasCofreElement = document.getElementById("moedas-cofre");
    const btnVoltar = document.getElementById("btn-voltar");

    let combo = 0;
    let countdownInterval;
    let tempoDisponivel = 1500; 
    let tempoRestante = tempoDisponivel;
    let jogoAtivo = false;

    // NOVAS VARIÁVEIS PARA A TUA MECÂNICA:
    let moedasNoCofre = 0; 

    function moverBotao() {
        if (!jogoAtivo) return;

        const maxX = gameArea.clientWidth - 60;
        const maxY = gameArea.clientHeight - 60;

        const randomX = Math.floor(Math.random() * maxX);
        const randomY = Math.floor(Math.random() * maxY);

        targetBtn.style.transform = "none";
        targetBtn.style.left = randomX + "px";
        targetBtn.style.top = randomY + "px";

        resetTimer();
    }

    function resetTimer() {
        clearInterval(countdownInterval); 
        tempoRestante = tempoDisponivel;
        timerBar.style.width = "100%";

        countdownInterval = setInterval(function() {
            tempoRestante -= 50;
            const percentagem = (tempoRestante / tempoDisponivel) * 100;
            timerBar.style.width = percentagem + "%";

            if (tempoRestante <= 0) {
                clearInterval(countdownInterval);
                gameOver(); // AGORA ENTRA NO GAME OVER SE O TEMPO ACABAR
            }
        }, 50);
    }

    // 💥 O JOGADOR PERDEU: Reseta o cofre e avisa que perdeu tudo desta ronda!
    function gameOver() {
        jogoAtivo = false;
        clearInterval(countdownInterval);
        
        alert("GAME OVER! Foste lento demais e o cofre explodiu! Perdeste as moedas desta ronda.");
        
        // Zera o cofre temporário visualmente
        moedasNoCofre = 0;
        moedasCofreElement.textContent = moedasNoCofre;
        combo = 0;
        comboScoreElement.textContent = combo;
        
        // Mostra o botão de começar de novo
        btnStart.style.display = "inline-block";
        targetBtn.style.top = "50%";
        targetBtn.style.left = "50%";
        targetBtn.style.transform = "translate(-50%, -50%)";
    }

    function criarTextoFlutuante(texto, x, y) {
        const span = document.createElement("span");
        span.className = "floating-text";
        span.textContent = texto;
        span.style.left = x + "px";
        span.style.top = y + "px";
        gameArea.appendChild(span);
        setTimeout(() => { span.remove(); }, 600);
    }

    // Clique certeiro no botão!
    targetBtn.addEventListener("click", function(event) {
        if (!jogoAtivo) return;

        combo++;
        comboScoreElement.textContent = combo;

        let moedasGanhas = 2;
        let mensajeTexto = "+2 🪙";

        if (combo % 5 === 0) {
            moedasGanhas += 10;
            mensajeTexto = "+12 Combo!! 🪙";
        }

        // EM VEZ DE SALVAR NA CONTA, PÕE NO COFRE TEMPORÁRIO!
        moedasNoCofre += moedasGanhas;
        moedasCofreElement.textContent = moedasNoCofre;

        // Cria o efeito visual no ponto do clique
        const rect = gameArea.getBoundingClientRect();
        const cliqueX = event.clientX - rect.left - 20;
        const cliqueY = event.clientY - rect.top - 20;
        criarTextoFlutuante(mensajeTexto, cliqueX, cliqueY);

        // Aceleração do tempo
        if (tempoDisponivel > 450) {
            tempoDisponivel -= 70;
        }

        moverBotao();
    });

    // 💰 RESGATAR: Quando ele clica para voltar, se houver moedas no cofre, salvamos!
    btnVoltar.addEventListener("click", function(event) {
        if (moedasNoCofre > 0) {
            // Impede a página de sair antes de guardarmos os dados
            event.preventDefault(); 
            
            // Salva na conta real do jogador via sistema-jogo
            if (window.atualizarMoedas) {
                window.atualizarMoedas(moedasNoCofre);
            }
            
            alert(`Sucesso! Resgataste ${moedasNoCofre} moedas para a tua conta.`);
            
            // Agora sim, vai para o index.html
            window.location.href = "index.html";
        }
        if (comboAtual >= 15) {
    window.verificarEPremeiarConquista("Hiper Sobrecarga");
}
    });

    btnStart.addEventListener("click", function() {
        jogoAtivo = true;
        combo = 0;
        moedasNoCofre = 0;
        tempoDisponivel = 1500;
        comboScoreElement.textContent = combo;
        moedasCofreElement.textContent = moedasNoCofre;
        btnStart.style.display = "none";
        moverBotao();
    });
});