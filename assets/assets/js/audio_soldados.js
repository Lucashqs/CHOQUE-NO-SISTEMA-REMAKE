(()=>{
 const memoria=new WeakMap();
 function tocar(nome,volume){window.AudioJogo?.tocar('soldado_cibernetico/'+nome,{volume});}
 window.AudioSoldados={atualizar(lista,dt,camera,largura,ativo){
 for(const n of lista){const s=n.soldado,e=n.estadoAudio,t=n.tempoAudio;
 let p=memoria.get(n);if(!p){p={estado:'idle',vida:100,tempo:0,passo:0};memoria.set(n,p);}
 const visivel=ativo&&!n.oculto&&s.x+18>=camera&&s.x-18<=camera+largura;
 if(visivel){
 if(e==='run'){p.passo+=dt;if(p.estado!=='run'||p.passo>=320){tocar('run',.35);p.passo=0;}}else p.passo=0;
 if((e==='atq1'||e==='atq2')&&p.estado!==e)tocar(e==='atq1'?'attack_1':'attack_2',.65);
 if(s.vida<p.vida)tocar(s.vida===0?'death':'damage',.65);
 }else p.passo=0;
 Object.assign(p,{estado:e,vida:s.vida,tempo:t});
 }
 }};
})();
