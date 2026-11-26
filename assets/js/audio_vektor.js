(()=>{
 let anterior=null,passo=0;
 function tocar(forma,nome,volume=.8){window.AudioJogo?.tocar('dr_vektor/'+forma+'/'+nome,{volume});}
 window.AudioVektor={atualizar(s,dt,ativo,fase){
 if(!ativo){anterior=null;passo=0;return;}
 const p=anterior,forma=s.transformado?'transformado':'normal',e=s.estado;
 const mudou=!p||p.estado!==e||p.transformado!==s.transformado;
 if(e==='run'){passo+=dt;if(mudou||passo>=360){tocar(forma,'run',.5);passo=0;}}else passo=0;
 const mapa={attack_1:'attack_1',attack_2:'attack_2',attack_final_1:'attack_1',attack_final_2:'attack_2',attack_final_3:'attack_3',defense:'defense',death_final:'death'};
 if(mudou&&mapa[e])tocar(forma,mapa[e]);
 if((e==='damage'||e==='damage_final')&&(mudou||s.vida<p.vida))tocar(forma,'damage');
 if(fase==='carga'&&p?.fase!=='carga')tocar('normal','transformation',1);
 if(s.transformado&&s.cansaco>=0&&(!p||p.cansaco<0))tocar(forma,'cansado');
 if(e==='attack_final_2'&&s.tempo>=600&&(mudou||p.tempo<600))tocar(forma,'projetil_plasma');
 if(e==='attack_final_3'&&s.tempo>=900&&(mudou||p.tempo<900))tocar(forma,'projetil_super_onda');
 anterior={...s,fase};
 }};
})();
