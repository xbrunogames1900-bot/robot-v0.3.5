document.addEventListener("DOMContentLoaded", function() {
    // Procura todos os botões que têm a classe "menu-btn"
    const botoes = document.querySelectorAll(".menu-btn");

    // Verifica se encontrou os botões antes de continuar
    if (botoes.length >= 5) {
        
        // 1º Botão (Posição 0) - Perfil 👤
        botoes[0].addEventListener("click", function() {
            window.location.href = "perfil.html";
        });

        // 2º Botão (Posição 1) - Loja 🛒
        botoes[1].addEventListener("click", function() {
            window.location.href = "shop.html";
        });

        // 3º Botão (Posição 2) - Inventário 🎒
        botoes[2].addEventListener("click", function() {
            window.location.href = "inventario.html";
        });

        // 4º Botão (Posição 3) - Ranking 🏆
        botoes[3].addEventListener("click", function() {
            window.location.href = "torneios.html";
        });

         // 5º Botão (Posição 4) - avatar 👕
        botoes[4].addEventListener("click", function() {
            window.location.href = "avatar.html";
        });


        // 6º Botão (Posição 5) - Configurações ⚙️
        botoes[5].addEventListener("click", function() {
            window.location.href = "definicoes.html";
        });
    }

    // Para o botão de dar PLAY (Jogos)
    const btnPlay = document.querySelector(".play-btn");
    if (btnPlay) {
        btnPlay.addEventListener("click", function() {
            window.location.href = "jogo-adventure.html";
        });
    }
});