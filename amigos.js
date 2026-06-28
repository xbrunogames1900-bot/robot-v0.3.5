// 1. IMPORTAR AS FERRAMENTAS DO FIREBASE (Sempre na Linha 1)
import { db, ref, get, child, update } from "./firebase-config.js";

document.addEventListener("DOMContentLoaded", function() {
    console.log("Sistema de amigos online carregado! 👥");
    
    // Executa a renderização inicial das telas se a função existir
    if (typeof renderizarTelas === "function") {
        renderizarTelas();
    }
});

// ---- REJEITAR PEDIDO DE AMIZADE (Se ainda usares o sistema de pedidos) ----
window.rejeitarPedido = async function(remetente) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    const dbRef = ref(db);

    try {
        const snapMeu = await get(child(dbRef, `usuarios/${usuarioAtivo}`));
        if (snapMeu.exists()) {
            let dadosJogador = snapMeu.val();
            if (dadosJogador.pedidosAmizade) {
                dadosJogador.pedidosAmizade = dadosJogador.pedidosAmizade.filter(p => p !== remetente);
                
                await update(ref(db, `usuarios/${usuarioAtivo}`), {
                    pedidosAmizade: dadosJogador.pedidosAmizade
                });
            }
        }

        if (typeof renderizarTelas === "function") {
            renderizarTelas();
        } else {
            window.location.reload();
        }
    } catch (erro) {
        console.error("Erro ao rejeitar pedido na nuvem:", erro);
    }
};

// ---- REMOVER AMIGO ONLINE (FIREBASE) ----
window.removerAmigo = async function(amigo) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    const dbRef = ref(db);

    try {
        // 1. Remove da tua própria lista na nuvem
        const snapMeu = await get(child(dbRef, `usuarios/${usuarioAtivo}`));
        if (snapMeu.exists()) {
            let dadosJogador = snapMeu.val();
            if (dadosJogador.amigos) {
                dadosJogador.amigos = dadosJogador.amigos.filter(a => a !== amigo);
                await update(ref(db, `usuarios/${usuarioAtivo}`), {
                    amigos: dadosJogador.amigos
                });
            }
        }

        // 2. Remove na conta do outro amigo também na nuvem
        const snapAmigo = await get(child(dbRef, `usuarios/${amigo}`));
        if (snapAmigo.exists()) {
            let dAmigo = snapAmigo.val();
            if (dAmigo.amigos) {
                dAmigo.amigos = dAmigo.amigos.filter(a => a !== usuarioAtivo);
                await update(ref(db, `usuarios/${amigo}`), {
                    amigos: dAmigo.amigos
                });
            }
        }

        // Atualiza a interface
        if (typeof renderizarTelas === "function") {
            renderizarTelas();
        } else {
            window.location.reload();
        }

        alert(`Removeste ${amigo} da tua lista de amigos. 🔌`);

    } catch (erro) {
        console.error("Erro ao remover amigo da nuvem:", erro);
    }
};

// ---- 🔍 MOSTRAR PERFIL DO AMIGO NO MODAL (FIREBASE) ----
window.abrirPerfilAmigo = async function(amigo) {
    const dbRef = ref(db);

    // Mapeamento dos elementos do teu modal (Garanta que estes IDs existem no HTML)
    const modalName = document.getElementById("modalName") || document.getElementById("perfil-nome-amigo");
    const modalCoins = document.getElementById("modalCoins") || document.getElementById("perfil-moedas-amigo");
    const modalAvatar = document.getElementById("modalAvatar");
    const modalSkins = document.getElementById("modalSkins");

    try {
        // Vai buscar os dados em tempo real do teu amigo à nuvem
        const snapshot = await get(child(dbRef, `usuarios/${amigo}`));
        
        if (!snapshot.exists()) {
            console.log("Jogador não encontrado no Firebase.");
            return;
        }
        
        const dAmigo = snapshot.val();

        // Preenche o texto do Modal com os dados reais da internet
        if (modalName) modalName.textContent = amigo.charAt(0).toUpperCase() + amigo.slice(1);
        if (modalCoins) modalCoins.textContent = dAmigo.moedas || 0;
        
        // Trata o avatar/skin do robô dele
        if (modalAvatar) {
            modalAvatar.textContent = dAmigo.skinEquipada || "🤖";
        }

        // Junta a lista de skins possuídas por ele separadas por vírgula
        const skinsLista = dAmigo.skinsPossuidas ? dAmigo.skinsPossuidas.join(", ") : "Robô Básico";
        if (modalSkins) {
            modalSkins.textContent = skinsLista;
        }

        // Abre o teu modal no ecrã
        const modalElemento = document.getElementById("meuModalAmigo") || document.querySelector(".modal");
        if (modalElemento) {
            modalElemento.style.display = "block";
        }

    } catch (erro) {
        console.error("Erro ao abrir perfil do amigo do Firebase:", erro);
    }
};

// ---- ✉️ ENVIAR PEDIDO DE AMIZADE ONLINE (VERSÃO CORRIGIDA) ----
window.enviarPedidoAmizade = async function(nomeDoAmigo) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    const amigoLimpo = nomeDoAmigo ? nomeDoAmigo.trim().toLowerCase() : "";

    if (!usuarioAtivo) {
        alert("Tens de estar logado para adicionar amigos! ❌");
        return;
    }
    if (!amigoLimpo) {
        alert("Digita o nome de um amigo primeiro! ✍️");
        return;
    }
    if (usuarioAtivo === amigoLimpo) {
        alert("Não podes enviar um pedido a ti próprio! 😂");
        return;
    }

    const dbRef = ref(db);

    try {
        const snapAmigo = await get(child(dbRef, `usuarios/${amigoLimpo}`));
        if (!snapAmigo.exists()) {
            alert(`O jogador "${amigoLimpo}" não existe no servidor! 🔍`);
            return;
        }

        let dadosAmigo = snapAmigo.val();

        if (dadosAmigo.amigos && dadosAmigo.amigos.includes(usuarioAtivo)) {
            alert("Vocês já somos amigos! 👥");
            return;
        }

        if (!dadosAmigo.pedidosAmizade) dadosAmigo.pedidosAmizade = [];

        if (dadosAmigo.pedidosAmizade.includes(usuarioAtivo)) {
            alert("Já enviaste um pedido a este jogador. Aguarda que ele aceite! ⏳");
            return;
        }

        dadosAmigo.pedidosAmizade.push(usuarioAtivo);
        
        await update(ref(db, `usuarios/${amigoLimpo}`), {
            pedidosAmizade: dadosAmigo.pedidosAmizade
        });

        alert(`Pedido de amizade enviado para ${amigoLimpo}! ✉️🚀`);
        
        const campoInput = document.getElementById("input-nome-amigo");
        if (campoInput) campoInput.value = "";

    } catch (erro) {
        console.error("Erro ao enviar pedido de amizade:", erro);
    }
};