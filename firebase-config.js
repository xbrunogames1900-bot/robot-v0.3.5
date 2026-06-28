// 1. Importa as funções oficiais da Google diretamente da internet
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, set, get, child, update } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// 2. As tuas chaves reais do Firebase (retiradas do teu vídeo)
const firebaseConfig = {
    apiKey: "AIzaSyA1dwAJbEX0glwM1P_YTSUPwPky_",
    authDomain: "robot-9ad1b.firebaseapp.com",
    databaseURL: "https://robot-9ad1b-default-rtdb.firebaseio.com",
    projectId: "robot-9ad1b",
    storageBucket: "robot-9ad1b.appspot.com",
    messagingSenderId: "955268382311",
    appId: "1:955268382311:web:ca991b58a1f948f2b1cde2"
};

// 3. Inicializa o Firebase no teu site
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 4. Exporta as ferramentas essenciais para os outros ficheiros usarem
export { db, ref, set, get, child, update };

// 5. Funções globais para gerir as moedas e os troféus na nuvem
window.ganharMoedasOnline = async function(quantidade) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    const dbRef = ref(db);
    try {
        const snapshot = await get(child(dbRef, `usuarios/${usuarioAtivo}`));
        if (snapshot.exists()) {
            const dados = snapshot.val();
            const novasMoedas = (dados.moedas || 0) + quantidade;

            await update(ref(db, `usuarios/${usuarioAtivo}`), {
                moedas: novasMoedas
            });
            console.log(`Ganhaste ${quantidade} moedas na nuvem! Total: ${novasMoedas}`);
        }
    } catch (erro) {
        console.error("Erro ao atualizar moedas:", erro);
    }
};

window.ganharTrofeusOnline = async function(quantidade) {
    const usuarioAtivo = sessionStorage.getItem("usuarioLogado");
    if (!usuarioAtivo) return;

    const dbRef = ref(db);
    try {
        const snapshot = await get(child(dbRef, `usuarios/${usuarioAtivo}`));
        if (snapshot.exists()) {
            const dados = snapshot.val();
            const novosTrofeus = (dados.trofeus || 0) + quantidade;

            await update(ref(db, `usuarios/${usuarioAtivo}`), {
                trofeus: novosTrofeus
            });
            console.log(`Ganhaste ${quantidade} troféus na nuvem! Total: ${novosTrofeus}`);
        }
    } catch (erro) {
        console.error("Erro ao atualizar troféus:", erro);
    }
};