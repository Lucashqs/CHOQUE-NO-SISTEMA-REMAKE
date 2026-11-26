(() => {
    'use strict';
    const continuar = document.getElementById('btnContinuar');
    const apresentacao = document.querySelector('.apresentacao');
    const container = document.getElementById('container-abertura');
    const video = document.getElementById('videoAbertura');
    const pular = document.getElementById('btnPular');
    const aviso = document.getElementById('avisoAbertura');
    let iniciou = false, terminou = false;
    let limite;
    function finalizar() {
        if (terminou) return;
        terminou = true;
        clearTimeout(limite);
        video.pause();
        location.replace('assets/index.html');
    }
    function reproduzir() {
        if (terminou) return;
        video.muted = false;
        video.volume = 1;
        clearTimeout(limite);
        limite = setTimeout(finalizar, 15000);
        video.play().catch(() => {
            if (terminou) return;
            clearTimeout(limite);
            if (video.error) finalizar();
            else aviso.hidden = false;
        });
    }
    setTimeout(() => { continuar.hidden = false; }, 5500);
    continuar.addEventListener('click', () => {
        if (iniciou) return;
        iniciou = true;
        continuar.hidden = true;
        apresentacao.hidden = true;
        container.hidden = false;
        reproduzir(); // Dentro do gesto do jogador, sem navegação intermediária.
    });
    video.addEventListener('click', () => { if (iniciou && video.paused) reproduzir(); });
    video.addEventListener('playing', () => { clearTimeout(limite); aviso.hidden = true; });
    video.addEventListener('ended', finalizar);
    video.addEventListener('error', () => { if (iniciou) finalizar(); });
    pular.addEventListener('click', finalizar);
})();
