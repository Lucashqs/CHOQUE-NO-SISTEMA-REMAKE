/* Etapa 10 — integração do menu */
(function(){'use strict';
const m=document.getElementById('volumeMusica'), e=document.getElementById('volumeEfeitos'), musica=document.getElementById('musicaMenu');
const atualizar=()=>AudioJogo.definirVolumes(Number(m.value)/100,Number(e.value)/100);
atualizar();m.addEventListener('input',atualizar);e.addEventListener('input',atualizar);
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;AudioJogo.tocar('interface/botao',{volume:.65});},true);
e.addEventListener('change',()=>AudioJogo.tocar('interface/botao',{volume:.65}));
let retomar=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){retomar=!musica.paused;musica.pause();}else if(retomar){retomar=false;musica.play().catch(()=>{});}});
window.addEventListener('pagehide',()=>musica.pause());
})();
