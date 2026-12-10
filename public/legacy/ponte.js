/* ==========================================================================
   PONTE com o app Angular (Fase 1 da migração)

- ?modo=pvp | pve-solo | pve-monstro-solo  -> pula o menu antigo e já inicia a partida
- "Voltar ao menu" avisa a janela de fora (Angular) em vez de recarregar a página
   ========================================================================== */
window.sairDaArenaRpg = function () {
    if (window.parent !== window) {
        window.parent.postMessage({ tipo: "rpg-sair" }, location.origin);
    } else {
        location.href = "/rpg-do-tei/";
    }
};

(function () {
    const modo = new URLSearchParams(location.search).get("modo");
    const inicializarOriginal = window.inicializarTelaInicioRpg;
    if (!modo || typeof inicializarOriginal !== "function") return;

    window.inicializarTelaInicioRpg = function () {
        inicializarOriginal();
        iniciarPartidaPeloMenuRpg(modo);
    };
})();