/* Etapa 4: efeitos do herói, sem modificar a lógica de combate. */
(function(){
  let anterior=null, chao=null, vida=null, golpe=null, passo=0, continuo=null, som=null;
  function tocar(nome,op){return window.AudioJogo?.tocar('heroi/'+nome,op);}
  function parar(){if(som)window.AudioJogo?.parar(som);som=null;continuo=null;}
  function atualizar(s,dt){
    const e=s.estado;
    if(!s.ativo){parar();anterior=null;chao=null;vida=null;golpe=null;passo=0;return;}
    const mudou=e!==anterior;
    if(e==='death'){if(mudou)tocar('death');}
    else if(e==='damage'){if(mudou||(vida!==null&&s.vida<vida))tocar('damage');}
    else {
      if(chao===true&&!s.chao&&e==='jump')tocar('jump');
      if(chao===false&&s.chao)tocar('pouso');
      if(e==='attack'&&(mudou||s.golpe!==golpe))tocar('attack');
      if(e==='attack_02'&&mudou)tocar('attack_02');
      if(e==='super_onda_eletrica'&&mudou)tocar('super_onda_carga');
    }
    const loop=e==='north'||e==='voo'?e:null;
    if(loop!==continuo){parar();if(loop){som=tocar(loop,{loop:true,volume:.65});if(som)continuo=loop;}}
    if(e==='run'&&s.chao){passo+=dt;if(mudou||passo>=280){tocar('run',{volume:.55});passo=0;}}else passo=0;
    anterior=e;chao=s.chao;vida=s.vida;golpe=s.golpe;
  }
  window.AudioHeroi=Object.freeze({atualizar,disparo(tipo){tocar(tipo==='bola'?'bola_eletrica':'super_onda_eletrica');}});
})();
