import { db, ref, set, get, child } from "./firebase-config.js";

document.addEventListener("DOMContentLoaded", function() {
    
    // Elementos do HTML
    const authForm = document.getElementById("auth-form");
    const formTitle = document.getElementById("form-title");
    const formSubtitle = document.getElementById("form-subtitle");
    const emailGroup = document.getElementById("email-group");
    const emailInput = document.getElementById("email");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const messageBox = document.getElementById("message-box");
    const btnAction = document.getElementById("btn-action");
    const toggleAuthLink = document.getElementById("toggle-auth");
    const footerText = document.getElementById("footer-text");

    // "login" indica modo de entrada, "register" indica criação de conta
    let currentMode = "login";

    function showMessage(text, type) {
        messageBox.textContent = text;
        messageBox.className = "message-box " + (type === "error" ? "error-mode" : "success-mode");
        messageBox.style.visibility = "visible";
    }

    // Altera a interface entre Criar Conta e Login
    toggleAuthLink.addEventListener("click", function(e) {
        e.preventDefault();
        messageBox.style.visibility = "hidden";
        passwordInput.value = "";
        
        if (currentMode === "login") {
            currentMode = "register";
            formTitle.textContent = "Criar Conta";
            formSubtitle.textContent = "Registe-se para começar a jogar!";
            emailGroup.classList.remove("hidden");
            emailInput.required = true;
            btnAction.textContent = "Finalizar Registo";
            footerText.innerHTML = 'Já tem uma conta? <a href="#" id="toggle-auth">Fazer login</a>';
        } else {
            currentMode = "login";
            formTitle.textContent = "Projeto Robot";
            formSubtitle.textContent = "Insira as suas credenciais para aceder ao painel.";
            emailGroup.classList.add("hidden");
            emailInput.required = false;
            btnAction.textContent = "Entrar no Sistema";
            footerText.innerHTML = 'Não tem conta? <a href="#" id="toggle-auth">Criar uma nova conta</a>';
        }
        
        // Re-vincula o clique ao link gerado dinamicamente
        document.getElementById("toggle-auth").addEventListener("click", arguments.callee);
    });

    // Submissão do formulário
    authForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = usernameInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        const email = emailInput.value.trim();

        if (currentMode === "register") {
            // --- LÓGICA DE CRIAÇÃO DE CONTA (FIREBASE) ---
            const dbRef = ref(db);
            
            get(child(dbRef, `usuarios/${username}`)).then((snapshot) => {
                if (snapshot.exists()) {
                    showMessage("Este nome de utilizador já existe!", "error");
                } else {
                    const novoUtilizador = {
                        username: username,
                        email: email,
                        password: password,
                        moedas: 100,
                        trofeus: 0,
                        skinEquipada: "Robô Básico",
                        skinsPossuidas: ["Robô Básico"],
                        conquistas: [],
                        amigos: []
                    };

                    set(ref(db, 'usuarios/' + username), novoUtilizador).then(() => {
                        showMessage("Conta criada! A mudar para login...", "success");
                        setTimeout(function() {
                            document.getElementById("toggle-auth").click();
                        }, 1500);
                    }).catch(() => showMessage("Erro ao salvar dados na nuvem.", "error"));
                }
            }).catch(() => showMessage("Erro ao conectar à base de dados.", "error"));

        } else {
            // --- LÓGICA DE FAZER LOGIN (FIREBASE) ---
            const dbRef = ref(db);
            
            get(child(dbRef, `usuarios/${username}`)).then((snapshot) => {
                if (snapshot.exists()) {
                    const contaData = snapshot.val();
                    
                    if (contaData.password === password) {
                        showMessage("Acesso autorizado! A entrar...", "success");
                        sessionStorage.setItem("usuarioLogado", username);
                        
                        setTimeout(function() {
                            window.location.href = "index.html";
                        }, 1000);
                    } else {
                        showMessage("Palavra-passe incorreta.", "error");
                        passwordInput.value = "";
                        passwordInput.focus();
                    }
                } else {
                    showMessage("Este utilizador não existe.", "error");
                }
            }).catch(() => showMessage("Erro ao processar o login.", "error"));
        }
    });
});