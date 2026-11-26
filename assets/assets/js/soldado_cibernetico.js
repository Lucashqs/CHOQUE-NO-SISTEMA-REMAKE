/* Soldado Cibernético — perseguição, ATQ1 e ATQ2, com dano por hitbox. */
window.SoldadoCibernetico = (() => {

 const limites = [[146, 38, 409, 531], [148, 63, 420, 525], [150, 40, 406, 529], [148, 49, 414, 529]];
 const frames = limites.map((_, i) => {const img = new Image(); img.src = `sprites/inimigos/soldado_cibernetico/idle/${String(i+1).padStart(2,'0')}.png`; return img;});
 const limitesRun = [[76,44,532,541],[32,50,459,569],[77,55,449,527],[60,25,501,537],[76,42,478,568],[50,35,495,561],[60,2,493,573],[32,2,535,576]];
 const run = limitesRun.map((_,i)=>{const img=new Image();img.src=`sprites/inimigos/soldado_cibernetico/run/${String(i+1).padStart(2,'0')}.png`;return img;});
 const limitesAtq=[[32,17,501,553],[101,15,480,556],[41,9,470,556],[59,11,544,557],[32,2,544,576],[50,11,544,552]];
 const atq=limitesAtq.map((_,i)=>{const img=new Image();img.src=`sprites/inimigos/soldado_cibernetico/atq1/${String(i+1).padStart(2,'0')}.png`;return img;});
 // Âncora horizontal no corpo, não no efeito do punho.
 const centrosAtq=[275,290,275,265,260,265];
 const limitesAtq2=[[65,10,522,557],[53,8,528,552],[32,6,540,554],[32,8,544,554],[47,6,544,565],[37,2,544,551]];
 const atq2=limitesAtq2.map((_,i)=>{const img=new Image();img.src=`sprites/inimigos/soldado_cibernetico/atq2/${String(i+1).padStart(2,'0')}.png`;return img;});
 const centrosAtq2=[265,245,240,245,255,245];
 const carregar=(nome,n)=>Array.from({length:n},(_,i)=>{const img=new Image();img.src=`sprites/inimigos/soldado_cibernetico/${nome}/${String(i+1).padStart(2,'0')}.png`;return img;});
 const damage=carregar('damage',4), death=carregar('death',8);
 const limitesDamage=[[39,10,528,554],[52,2,510,567],[75,2,507,539],[32,2,544,576]];
 const limitesDeath=[[32,14,532,556],[32,2,538,576],[32,2,544,576],[53,8,511,566],[32,2,540,576],[32,2,544,576],[32,2,544,576],[43,45,543,554]];
 function criar(x){
 const soldado={x,y:null,altura:85,direcao:-1,vida:100,vidaMaxima:100};
 let oculto=false;
 let tempo=0, estado='idle', espera=0, acertou=false;
 const sobrepoe=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 return {soldado, receberDano(valor){if(soldado.vida<=0)return false;soldado.vida=Math.max(0,soldado.vida-valor);estado=soldado.vida>0?"damage":"death";tempo=0;acertou=false;return true;}, get oculto(){return oculto;}, get estadoAudio(){return estado;}, get tempoAudio(){return tempo;}, obterHitboxAtaque(chao){
 if(estado==='atq2'){
  if(Math.floor(tempo/120)!==5)return null;
  return {x:soldado.direcao===1?soldado.x+18:soldado.x-48,y:(soldado.y??chao)-70,w:30,h:25};
 }
 if(estado!=='atq1'||Math.floor(tempo/100)!==3)return null;
 return {x:soldado.direcao===1?soldado.x+18:soldado.x-43,y:(soldado.y??chao)-65,w:25,h:22};
 }, obterHitbox(chao){return {x:soldado.x-18,y:(soldado.y ?? chao)-soldado.altura,w:36,h:soldado.altura};}, atualizar(dt, alvo, chao, area, ativo, resolverEixo, causarDano, empurrando=false){
 const b=this.obterHitbox(chao); const dx=alvo.x+alvo.w/2-soldado.x;
 espera=Math.max(0,espera-dt);
 if(estado==='death'){tempo=Math.min(1200,tempo+dt);if(tempo>=1200&&!empurrando)oculto=true;return;}
 if(estado==='damage'){tempo=Math.min(400,tempo+dt);if(tempo>=400&&!empurrando){estado='idle';tempo=0;}return;}
 if(!ativo||soldado.vida<=0){estado='idle';tempo=0;return;}
 if(estado==='atq1'||estado==='atq2'){
  const especial=estado==='atq2';
  tempo+=dt;
  if(tempo>=(especial?720:600)){estado='idle';tempo=0;espera=especial?3000:1500;return;}
  const ataque=this.obterHitboxAtaque(chao);
  if(ataque&&!acertou&&sobrepoe(ataque,alvo)){acertou=true;causarDano(especial?20:10);}
  return;
 }
 const alcance={x:dx>=0? soldado.x+18:soldado.x-43,y:b.y+20,w:25,h:22};
 if(espera===0&&sobrepoe(alcance,alvo)){soldado.direcao=dx>=0?1:-1;estado=Math.random()<0.30?'atq2':'atq1';tempo=0;acertou=false;return;}
 let novo='idle';
 if(ativo && Math.abs(dx)<=350 && Math.abs(dx)>0.001){
  soldado.direcao=Math.sign(dx);
  const destino=Math.max(area.inicio,Math.min(area.fim-b.w,b.x+Math.sign(dx)*Math.min(Math.abs(dx),150*dt/1000)));
  // Não retirar o apoio do herói quando ele está sobre o soldado.
  const apoiado=Math.abs(alvo.y+alvo.h-b.y)<0.001 && alvo.x<b.x+b.w && alvo.x+alvo.w>b.x;
  const x=apoiado?b.x:resolverEixo(b.x,destino,b.w,b.y,b.h,alvo.x,alvo.w,alvo.y,alvo.h);
  if(Math.abs(x-b.x)>0.0001){soldado.x=x+b.w/2;novo='run';}
 }
 if(novo!==estado){estado=novo;tempo=0;}else tempo+=dt;
 }, desenhar(ctx,cameraX,cameraY,chao){
 if(oculto)return;
 if(estado==='damage'||estado==='death'){
  const morto=estado==='death', lista=morto?death:damage, caixas=morto?limitesDeath:limitesDamage;
  const i=Math.min(lista.length-1,Math.floor(tempo/(morto?150:100))), img=lista[i];
  if(!img.complete||!img.naturalWidth)return;
  const [l,t,r,b]=caixas[i], escala=soldado.altura/540;
  // Escala fixa: não esticar o corpo quando cair ao chão.
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(soldado.x-cameraX,(soldado.y??chao)-cameraY);ctx.scale(soldado.direcao,1);
  ctx.drawImage(img,-(l+r)/2*escala,-b*escala,img.naturalWidth*escala,img.naturalHeight*escala);ctx.restore();return;
 }
 const correndo=estado==='run', especial=estado==='atq2', atacando=estado==='atq1'||especial; const lista=especial?atq2:atacando?atq:correndo?run:frames; const caixas=especial?limitesAtq2:atacando?limitesAtq:correndo?limitesRun:limites; const i=Math.floor(tempo/(especial?120:correndo||atacando?100:160))%lista.length, img=lista[i];
 if(!img.complete || !img.naturalWidth) return;
 const [l,t,r,b]=caixas[i], escala=soldado.altura/(b-t), y=soldado.y ?? chao;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(soldado.x-cameraX,y-cameraY);ctx.scale(soldado.direcao,1);
 ctx.drawImage(img,-(especial?centrosAtq2[i]:atacando?centrosAtq[i]:(l+r)/2)*escala,-b*escala,img.naturalWidth*escala,img.naturalHeight*escala);ctx.restore();
 }};
 }
 return {criar};
})();
