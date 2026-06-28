document.addEventListener("DOMContentLoaded", function() {
    const elementoMoedas = document.getElementById("moedas-jogador");
    const botoesCompra = document.querySelectorAll(".btn-buy");
    const promoInput = document.getElementById("promo-code-input");
    const btnRedeem = document.getElementById("btn-redeem-code");

    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    let dadosJogador = JSON.parse(localStorage.getItem("user_" + usuarioAtivo)) || {};

    // 🛍️ VERIFICAÇÃO VISUAL DAS SKINS NA LOJA
    function atualizarBotoesLoja() {
        dadosJogador = JSON.parse(localStorage.getItem("user_" + usuarioAtivo)) || {};
        if (elementoMoedas) elementoMoedas.textContent = dadosJogador.moedas || 0;

        botoesCompra.forEach(botao => {
            const skinId = botao.getAttribute("data-id");
            const jaPossui = dadosJogador.skinsPossuidas && dadosJogador.skinsPossuidas.includes(skinId);

            if (jaPossui) {
                botao.textContent = "Comprado";
                botao.disabled = true;
                botao.style.background = "rgba(255, 255, 255, 0.1)";
                botao.style.color = "rgba(255, 255, 255, 0.3)";
                botao.style.cursor = "default";
            }
        });
    }

    // Clique de Compra das skins
    botoesCompra.forEach(botao => {
        botao.addEventListener("click", function() {
            dadosJogador = JSON.parse(localStorage.getItem("user_" + usuarioAtivo)) || {};
            const skinId = botao.getAttribute("data-id");
            const preco = parseInt(botao.getAttribute("data-preco"));

            if ((dadosJogador.moedas || 0) < preco) {
                alert(`Moedas insuficientes! Precisas de 🪙 ${preco} moedas.`);
                return;
            }

            if (window.atualizarMoedas) window.atualizarMoedas(-preco);

            if (!dadosJogador.skinsPossuidas) dadosJogador.skinsPossuidas = ["Robô Básico"];
            dadosJogador.skinsPossuidas.push(skinId);
            localStorage.setItem("user_" + usuarioAtivo, JSON.stringify(dadosJogador));

            alert(`Sucesso! Compraste a skin "${skinId}". 🎉`);
            atualizarBotoesLoja();
        });
    });

    // 🎁 SISTEMA INDEPENDENTE DE CÓDIGOS PROMO
    if (btnRedeem) {
        btnRedeem.addEventListener("click", function() {
            dadosJogador = JSON.parse(localStorage.getItem("user_" + usuarioAtivo)) || {};
            const codigoDigitado = promoInput.value.trim().toUpperCase();

            if (codigoDigitado === "") return;
            if (!dadosJogador.codigosUsados) dadosJogador.codigosUsados = [];

            if (dadosJogador.codigosUsados.includes(codigoDigitado)) {
                alert("Código já resgatado nesta conta! ❌");
                promoInput.value = "";
                return;
            }

            if (codigoDigitado === "ROBO2026") {
                dadosJogador.moedas = (dadosJogador.moedas || 0) + 500;
                alert("Código aceite! +500 Moedas creditadas! 🪙🎉");
            } else if (codigoDigitado === "ALFA") {
                if (!dadosJogador.skinsPossuidas) dadosJogador.skinsPossuidas = ["Robô Básico"];
                if (!dadosJogador.skinsPossuidas.includes("Gamer Skin")) {
                    dadosJogador.skinsPossuidas.push("Gamer Skin");
                }
                alert("Código aceite! Gamer Skin desbloqueada gratuitamente! 👾🎉");
            } else {
                alert("Código inválido ou expirado! 🔍");
                return;
            }

            dadosJogador.codigosUsados.push(codigoDigitado);
            localStorage.setItem("user_" + usuarioAtivo, JSON.stringify(dadosJogador));
            promoInput.value = "";
            
            window.location.reload(); // Atualiza tudo no ecrã automaticamente
        });
    }

    atualizarBotoesLoja();
});