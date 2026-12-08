/* ==========================================================================
   PONTE com o app Angular (Fase 1 da migração)

   - ?modo=pvp | pve-solo | pve-monstro-solo  -> pula o menu antigo e já inicia a partida
   - "Voltar ao menu" avisa a janela de fora (Angular) em vez de recarregar a página
   ========================================================================== */
window.sairDaArenaRpg = function () {
    if (window.parent !== window) {
        window.parent.postMessage({ tipo: "rpg-sair" }, location.origin);
    } else {
        location.href = "/";
    }
};

(function () {
    const modo = new URLSearchParams(location.search).get("modo");
    const inicializarOriginal = window.inicializarTelaInicioRpg;
    if (!modo || typeof inicializarOriginal !== "function") return;

    // main.js chama window.inicializarTelaInicioRpg() no onload; aqui trocamos por uma
    // versão que monta o menu escondido e já começa a partida pedida.
    window.inicializarTelaInicioRpg = function () {
        inicializarOriginal();
        iniciarPartidaPeloMenuRpg(modo);
    };
})();
