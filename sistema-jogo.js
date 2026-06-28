// Sistema Central do Jogo - VERSÃO 100% CORRIGIDA
document.addEventListener("DOMContentLoaded", function() {
    
    // 1. VERIFICAÇÃO DE SEGURANÇA
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");

    if (!usuarioAtivo) {
        alert("Acesso negado! Por favor, faz login primeiro.");
        window.location.href = "login.html"; 
        return; 
    }

    // 2. CARREGAR OS DADOS DO JOGADOR
    const dadosContaRaw = localStorage.getItem("user_" + usuarioAtivo);
    let dadosJogador = JSON.parse(dadosContaRaw);

    if (!dadosJogador.moedas) {
        dadosJogador.moedas = 100; // Bónus inicial
        dadosJogador.nivel = 1;
        dadosJogador.itens = ["Robô Básico"]; 
        localStorage.setItem("user_" + usuarioAtivo, JSON.stringify(dadosJogador));
    }

    // 3. FUNÇÃO PARA ATUALIZAR O ECRÃ
    function atualizarInterface() {
        const elementoNome = document.getElementById("nome-jogador");
        if (elementoNome) {
            elementoNome.textContent = usuarioAtivo.charAt(0).toUpperCase() + usuarioAtivo.slice(1);
        }

        const elementoMoedas = document.getElementById("moedas-jogador");
        if (elementoMoedas) {
            // Vai buscar o valor mais recente à "base de dados"
            const dadosAtualizados = JSON.parse(localStorage.getItem("user_" + usuarioAtivo));
            elementoMoedas.textContent = dadosAtualizados.moedas;
        }
    }

    // Executa assim que entra na página
    atualizarInterface();

    // --- FUNÇÃO GLOBAL PARA ADICIONAR/GASTAR MOEDAS (CORRIGIDA!) ---
    window.atualizarMoedas = function(quantidade) {
        // Recarrega os dados antes de somar para evitar conflitos
        let dadosAtuais = JSON.parse(localStorage.getItem("user_" + usuarioAtivo));
        
        dadosAtuais.moedas += quantidade; // CORRIGIDO: Removido o bug do 'quantity'
        
        // Guarda permanentemente no LocalStorage
        localStorage.setItem("user_" + usuarioAtivo, JSON.stringify(dadosAtuais));
        
        // Atualiza a tela atual imediatamente
        atualizarInterface();
    };

    // --- FUNÇÃO PARA FAZER LOGOUT ---
    const btnSair = document.getElementById("btn-logout");
    if (btnSair) {
        btnSair.addEventListener("click", function() {
            sessionStorage.removeItem("usuarioLogado"); 
            window.location.href = "login.html"; 
        });
    }
});

// 💰 FUNÇÃO CENTRAL DE MOEDAS (Garante que está guardada na window)
window.atualizarMoedas = function(quantidade) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    let dadosJogador = JSON.parse(localStorage.getItem("user_" + usuarioAtivo)) || {};
    dadosJogador.moedas = (dadosJogador.moedas || 0) + quantidade;
    
    localStorage.setItem("user_" + usuarioAtivo, JSON.stringify(dadosJogador));

    // Se o saldo chegar a 1000 moedas, ganha automaticamente a conquista!
    if (dadosJogador.moedas >= 1000) {
        window.verificarEPremeiarConquista("Magnata do Ferro");
    }
};

// 🏆 FUNÇÃO CENTRAL DE CONQUISTAS E TROFÉUS
window.verificarEPremeiarConquista = function(nomeConquista) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    let dadosJogador = JSON.parse(localStorage.getItem("user_" + usuarioAtivo)) || {};
    
    if (!dadosJogador.conquistas) dadosJogador.conquistas = [];
    if (!dadosJogador.trofeus) dadosJogador.trofeus = 0;

    // Se já tiver esta conquista, não faz nada para não repetir o prémio
    if (dadosJogador.conquistas.includes(nomeConquista)) return;

    // Adiciona à lista de conquistas feitas
    dadosJogador.conquistas.push(nomeConquista);

    // Atribui os troféus corretos de cada uma
    if (nomeConquista === "Hiper Sobrecarga") {
        dadosJogador.trofeus += 20; // +20 Troféus para os 15+ combos
        alert(`🏆 CONQUISTA DESBLOQUEADA: "Hiper Sobrecarga"! Ganhaste +20 Troféus! ⚡🌟`);
    } 
    else if (nomeConquista === "Magnata do Ferro") {
        dadosJogador.trofeus += 50; // +50 Troféus para as 1000 moedas
        alert(`🏆 CONQUISTA DESBLOQUEADA: "Magnata do Ferro"! Ganhaste +50 Troféus! 💰🌟`);
    }

    // Grava permanentemente na conta
    localStorage.setItem("user_" + usuarioAtivo, JSON.stringify(dadosJogador));
};

document.addEventListener("DOMContentLoaded", function() {
    const musica = document.getElementById("musica-global");
    if (!musica) return;

    // 1. Configura o Volume com base nas Definições
    const volumeSalvo = localStorage.getItem("config_volume") || 80;
    musica.volume = volumeSalvo / 100;

    // 2. Verifica se já há um tempo guardado desta sessão e aplica
    const tempoGuardado = sessionStorage.getItem("musica_tempo");
    if (tempoGuardado) {
        musica.currentTime = parseFloat(tempoGuardado);
    }

    // 3. Toca a música após o primeiro clique do utilizador (regra do navegador)
    document.addEventListener("click", function() {
        if (musica.paused) {
            musica.play().catch(err => console.log("Áudio bloqueado:", err));
        }
    }, { once: true });

    // 4. Se o utilizador já interagiu numa página anterior, tenta tocar logo automaticamente
    musica.play().catch(() => {
        // Se falhar, não faz mal, o clique acima resolve!
    });

    // 5. GUARDA O TEMPO CONSTANTEMENTE (A cada segundo, guarda onde a música vai)
    musica.addEventListener("timeupdate", function() {
        sessionStorage.setItem("musica_tempo", musica.currentTime);
    });
});