(function(){
'use strict';
const memoria=new WeakMap();
let vidaAnterior=null;
function tocar(prefixo,nome,volume=1){window.AudioJogo?.tocar(prefixo+'/'+nome,{volume});}
function observar(n,prefixo,dt,ativo,chefe=false){
 if(!n)return;
 const estado=n.estado, vida=n.vida, frame=n.frame;
 let p=memoria.get(n);
 if(!p){p={estado,vida,frame,passo:0,ativo:false};memoria.set(n,p);}
 if(ativo){
  const mudou=estado!==p.estado||!p.ativo;
  if(estado==='run'||estado==='andando'){
   p.passo=mudou?0:p.passo+dt;
   if(mudou||p.passo>= (chefe?360:320)){tocar(prefixo,'run',chefe?.75:.35);p.passo=0;}
  }else p.passo=0;
  if(mudou){
   if(estado==='attack'||estado==='soco')tocar(prefixo,'cross_punch',chefe?1:.65);
   if(estado==='tentaculos')tocar(prefixo,'energia_sombria',.8);
   if(estado==='death'||estado==='morte')tocar(prefixo,'death');
  }
  if(estado==='tentaculos'){
   const anterior=mudou?-1:p.frame;
   if(anterior<3&&frame>=3)tocar(prefixo,'tentaculos');
   if(anterior<8&&frame>=8)tocar(prefixo,'tentaculos_retorno');
  }
  if(vida<p.vida&&vida>0)tocar(prefixo,'damage',chefe?1:.65);
 }
 Object.assign(p,{estado,vida,frame,ativo});
}
window.AudioSombras={atualizar(lista,chefe,vida,dt,camera,largura,emCena){
 for(const n of lista||[]){
  const visivel=n.x+n.largura>=camera&&n.x<=camera+largura;
  observar(n,'assassino_das_sombras',dt,!emCena&&n.liberado&&n.vivo&&visivel);
 }
 observar(chefe,'senhor_das_sombras',dt,!!(chefe&&(chefe.ativo||chefe.emEntrada||chefe.morteIniciada)&&!chefe.morteConcluida),true);
 if(!emCena&&vidaAnterior!==null&&vida<vidaAnterior)tocar('interface','impacto',.65);
 vidaAnterior=vida;
}};
})();
