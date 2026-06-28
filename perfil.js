import { db, ref, get, child, update } from "./firebase-config.js";

document.addEventListener("DOMContentLoaded", async function() {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");

    // Se não houver ninguém logado, manda de volta para o ecrã de login
    if (!usuarioAtivo) {
        window.location.href = "login.html";
        return;
    }

    // Mapear os teus cartões azuis e textos do perfil (ajusta os IDs se os teus forem diferentes!)
    const txtNome = document.getElementById("perfil-nome");
    const txtMoedas = document.getElementById("perfil-moedas");
    const txtTrofeus = document.getElementById("perfil-trofeus");
    const txtSkin = document.getElementById("perfil-skin");
    const listaAmigosContainer = document.getElementById("lista-amigos");
    const btnAdicionar = document.getElementById("btn-adicionar-amigo");
    const inputAmigo = document.getElementById("input-nome-amigo");

    const dbRef = ref(db);

    try {
        // --- 1. CARREGAR DADOS DO PERFIL DA NUVEM ---
        const snapshot = await get(child(dbRef, `usuarios/${usuarioAtivo}`));
        
        if (snapshot.exists()) {
            const dados = snapshot.val();
            
            // Atualiza os textos do teu ecrã com os dados reais do Firebase
            if(txtNome) txtNome.textContent = dados.username.toUpperCase();
            if(txtMoedas) txtMoedas.textContent = dados.moedas;
            if(txtTrofeus) txtTrofeus.textContent = dados.trofeus;
            if(txtSkin) txtSkin.textContent = dados.skinEquipada;

            // --- 2. CARREGAR LISTA DE AMIGOS ONLINE ---
            if (listaAmigosContainer) {
                listaAmigosContainer.innerHTML = ""; // Limpa a lista antiga

                if (dados.amigos && dados.amigos.length > 0) {
                    // Percorre a tua lista de amigos e vai buscar os dados de cada um à nuvem
                    for (let amigoNome of dados.amigos) {
                        const snapAmigo = await get(child(dbRef, `usuarios/${amigoNome}`));
                        
                        if (snapAmigo.exists()) {
                            const dadosAmigo = snapAmigo.val();
                            
                            // Cria um mini-cartão para o teu amigo com os troféus dele em tempo real!
                            const itemAmigo = document.createElement("div");
                            itemAmigo.className = "cartao-amigo-azul"; 
                            itemAmigo.innerHTML = `
                                <span>🤖 <b>${dadosAmigo.username}</b></span>
                                <span>🏆 ${dadosAmigo.trofeus} Troféus</span>
                            `;
                            listaAmigosContainer.appendChild(itemAmigo);
                        }
                    }
                } else {
                    listaAmigosContainer.innerHTML = "<p>Ainda não tens amigos adicionados. 🌟</p>";
                }
            }
        }

    } catch (erro) {
        console.error("Erro ao carregar dados do perfil:", erro);
    }

    // --- 3. ADICIONAR AMIGO ONLINE ---
    if (btnAdicionar && inputAmigo) {
        btnAdicionar.addEventListener("click", async function() {
            const nomeDoAmigo = inputAmigo.value.trim().toLowerCase();

            if (nomeDoAmigo === "") return;
            if (nomeDoAmigo === usuarioAtivo) {
                alert("Não podes adicionar-te a ti próprio! 😂");
                return;
            }

            try {
                // Verifica se o teu amigo tem conta na nuvem
                const snapAmigo = await get(child(dbRef, `usuarios/${nomeDoAmigo}`));
                
                if (!snapAmigo.exists()) {
                    alert(`O jogador "${nomeDoAmigo}" não existe no servidor central! 🔍`);
                    return;
                }

                // Vai buscar os teus dados outra vez para atualizar a lista
                const snapMeu = await get(child(dbRef, `usuarios/${usuarioAtivo}`));
                let meusDados = snapMeu.val();
                if (!meusDados.amigos) meusDados.amigos = [];

                if (meusDados.amigos.includes(nomeDoAmigo)) {
                    alert("Já adicionaste esse amigo!");
                    return;
                }

                // Guarda o novo amigo e envia para o Firebase
                meusDados.amigos.push(nomeDoAmigo);
                await update(ref(db, `usuarios/${usuarioAtivo}`), {
                    amigos: meusDados.amigos
                });

                alert(`Sucesso! Adicionaste ${nomeDoAmigo}! 🤝`);
                inputAmigo.value = "";
                window.location.reload(); // Recarrega para desenhar o amigo na tela

            } catch (erro) {
                alert("Erro ao adicionar amigo.");
            }
        });
    }
});