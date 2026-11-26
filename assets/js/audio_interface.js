/* Etapa 9 — eventos de interface, sem alterar combate */
(function(){'use strict';
const tocar=(nome,volume=.7)=>window.AudioJogo?.tocar('interface/'+nome,{volume});
let ultimoPortao=null;
window.AudioInterface={tocar,portoes(n){if(ultimoPortao!==null&&n>ultimoPortao)tocar("portao",.65);ultimoPortao=n;},coleta(lista,acao){const antes=new Set((lista||[]).filter(c=>c.coletado));acao();for(const c of lista||[])if(c.coletado&&!antes.has(c))tocar('coracao');}};
const ids=new Set(['btnPause','pausar','btnContinuarJogo','btnVoltarMenu','btnConfirmarNome','btnAvancarFase','btnMenuFaseCompleta','reiniciar','avancarMundo3','voltarMenuVitoria','tentarNovamente','voltarGameOver','voltarVitoria']);
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.disabled||!ids.has(b.id))return;if(!['btnPause','pausar','btnContinuarJogo'].includes(b.id))tocar('botao',.55);},true);
})();