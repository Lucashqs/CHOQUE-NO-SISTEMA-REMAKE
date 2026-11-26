'use strict';
window.DrVektor = (() => {
 const base = 'sprites/chefoes/dr_vektor/normal/';
 const frames = Array.from({length:4}, (_,i) => {
  const img = new Image(); img.src = base + `Idle/frame_0${i+1}.png`; return img;
 });
 // Limites visíveis medidos nos PNGs; escala fixa evita pulsação de tamanho.
 const limites = [[302,3,911,1160],[324,2,926,1142],[254,3,942,1156],[218,16,917,1150]];
 const escala = 100/1157;
 const run = Array.from({length:8}, (_,i) => {
  const img = new Image(); img.src = base + `Run/frame_0${i+1}.png`; return img;
 });
 const limitesRun = [[263,8,1175,1014],[251,8,1194,933],[258,17,1089,996],[228,8,1172,998],[252,12,1116,1005],[274,8,1173,1008],[206,10,1236,980],[141,0,1311,1024]];
 const ataque = Array.from({length:6}, (_,i) => {
  const img = new Image(); img.src = base + `Attack_1/frame_0${i+1}.png`; return img;
 });
 // Ancoragem no corpo, não na extremidade da rajada; frame 06 tem escala própria.
 const ancoraAtaque = [[586,1170,100/1126],[578,1167,100/1126],[560,1165,100/1126],[548,1167,100/1126],[500,1149,100/1126],[475,904,100/599]];
 const ataque2 = Array.from({length:8}, (_,i) => {
  const img = new Image(); img.src = base + `Attack_2/frame_0${i+1}.png`; return img;
 });
 // Ancoras estimadas pelo corpo e pelos pes, excluindo a extensao da energia.
 const ancoraAtaque2 = [[550,1149,100/1111],[550,1132,100/1096],[550,1133,100/1104],[550,1114,100/1080],[420,909,100/600],[360,911,100/780],[360,911,100/780],[360,911,100/780]];
 const damage = Array.from({length:8}, (_,i) => {
  const img = new Image(); img.src = base + `Damage/frame_0${i+1}.png`; return img;
 });
 // Escala constante e ancora central; preserva a reacao visual dos frames.
 const ancoraDamage = [[580,1312],[600,1312],[600,1312],[600,1312],[586,1302],[580,1312],[589,1312],[600,1312]];
 const ataques = {
  attack_1:{frames:ataque,ancoras:ancoraAtaque,alcance:65,impacto:360,duracao:720,dano:15,cooldown:1500,custo:0},
  attack_2:{frames:ataque2,ancoras:ancoraAtaque2,alcance:100,impacto:480,duracao:960,dano:25,cooldown:2000,custo:50}
 };
 const deathFinal=Array.from({length:8},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Death/frame_0${i+1}.png`;return img;});
 const ancoraDeathFinal=[[800,1199],[780,1199],[760,1181],[760,1199],[740,1199],[740,1199],[740,1199],[740,1199]];
 const damageFinal=Array.from({length:4},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Damage/frame_0${i+1}.png`;return img;});
 // Centro corporal e apoio dos pés estimados nos quatro PNGs originais.
 const ancoraDamageFinal=[[650,1199],[650,1199],[650,1199],[650,1199]];
 // Balanceamento por vida restante; intervalos já iniciados não são recalculados.
 const perfisFinal=[
  {velocidade:240,attack_final_1:1200,attack_final_2:2500,attack_final_3:5000,defesa:8000,chanceDefesa:.30,chanceOnda:.35},
  {velocidade:270,attack_final_1:1000,attack_final_2:2200,attack_final_3:4500,defesa:7000,chanceDefesa:.35,chanceOnda:.45},
  {velocidade:300,attack_final_1:800,attack_final_2:1800,attack_final_3:4000,defesa:6000,chanceDefesa:.40,chanceOnda:.55}
 ];
 function perfilFinal(){return perfisFinal[vida>400?0:vida>200?1:2];}
 const defesaFinal=Array.from({length:6},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Defense/frame_0${i+1}.png`;return img;});
 const ancoraDefesa=[[650,1180],[650,1180],[650,1180],[650,1160],[650,1170],[650,1180]];
 let cansaco=-1; // -1: inativo; 0..5000: recuperação em ms
 let cooldownDefesa=0, ameacasAvaliadas=new WeakSet();
 function emDefesa(){return transformado&&estado==='defense';}
 function avaliarDefesa(ameaca,distancia,face){
  if(!transformado||vida<=0||cansaco>=0||energia<=0||!['idle','run'].includes(estado)||energia<30||cooldownDefesa>0||distancia>350||!ameaca||ameacasAvaliadas.has(ameaca))return false;
  ameacasAvaliadas.add(ameaca);
  if(Math.random()>=perfilFinal().chanceDefesa)return false;
  energia-=30;estado='defense';tempo=0;impacto=false;if(face)direcao=Math.sign(face);return true;
 }
 const energiaMaxima=100, regeneracao=10, regeneracaoFinal=15;
 const custosFinal={attack_final_1:0,attack_final_2:40,attack_final_3:100};
 function iniciarAtaqueFinal(tipo){energia=Math.max(0,energia-custosFinal[tipo]);estado=tipo;tempo=0;impacto=false;}
 let energia=energiaMaxima;
 let vidaMaxima=400, transformado=false;
 const transformacao=Array.from({length:9},(_,i)=>{const img=new Image();img.src=base+`Transformation/frame_0${i+1}.png`;return img;});
 const idleFinal=Array.from({length:4},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Idle/frame_0${i+1}.png`;return img;});
 const runFinal=Array.from({length:8},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Run/frame_0${i+1}.png`;return img;});
 const ataqueFinal=Array.from({length:6},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Attack_1/frame_0${i+1}.png`;return img;});
 // Ancoragem estimada pelo corpo e pés, excluindo a extensão do punho.
 const plasmaFinal=Array.from({length:8},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Attack_2/frame_0${i+1}.png`;return img;});
 // Centro corporal estimado pelos pés, sem incluir a energia projetada.
 const ondaFinal=Array.from({length:8},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Attack_3/frame_0${i+1}.png`;return img;});
 // Centro entre os pés e escala corporal estimados, excluindo a rajada.
 const ancoraOndaFinal=[[630,925,124/875],[630,925,124/890],[550,950,124/930],[610,930,124/900],[470,965,124/945],[470,955,124/900],[430,965,124/840],[350,915,124/720]];
 const ancoraPlasmaFinal=[[650,1024],[650,1024],[650,1024],[650,1024],[450,1024],[470,1024],[470,1024],[800,1024]];
 const ancoraAtaqueFinal=[[750,1024],[750,1024],[760,1024],[750,1024],[750,1024],[760,1024]];
 const limitesRunFinal=[[185,10,1251,1016],[123,15,1256,1012],[200,9,1227,1010],[188,9,1244,998],[192,8,1258,998],[195,10,1219,1005],[210,10,1259,992],[202,17,1274,1001]];
 const framesProjetilPlasma=Array.from({length:3},(_,i)=>{const img=new Image();img.src=base.replace("normal/","transformado/")+`Projetil_Plasma/frame_0${i+1}.png`;return img;});
 const spriteOnda=new Image();spriteOnda.src=base.replace("normal/","transformado/")+"Projetil_Super_Onda/frame_01.png";
 let projeteisOnda=[];
 function hitboxOnda(p){return {x:p.x-115,y:p.y-35,w:230,h:70};}
 function obterHitboxesOnda(){return projeteisOnda.map(hitboxOnda);}
 function atualizarOnda(dt,heroi,area,causarDano,empurrarHeroi){
  for(let i=projeteisOnda.length-1;i>=0;i--){
   const p=projeteisOnda[i], anterior=p.x;p.x+=p.direcao*450*dt/1000;
   const b=hitboxOnda(p),l=Math.max(area.inicio,Math.min(anterior-115,b.x)),r=Math.min(area.fim,Math.max(anterior+115,b.x+b.w));
   if(!p.acertou&&r>l&&sobrepoe({x:l,y:b.y,w:r-l,h:b.h},heroi)){p.acertou=true;empurrarHeroi(p.direcao*120);causarDano(50);}
   if(p.x-130>=area.fim||p.x+130<=area.inicio)projeteisOnda.splice(i,1);
  }
 }
 function desenharOnda(ctx,cameraX,cameraY){if(!spriteOnda.complete||!spriteOnda.naturalWidth)return;for(const p of projeteisOnda){ctx.save();ctx.translate(p.x-cameraX,p.y-cameraY);ctx.scale(p.direcao,1);ctx.drawImage(spriteOnda,-130,-45,260,90);ctx.restore();}}
 let projeteisPlasma=[];
 function hitboxPlasma(p){return {x:p.x-40,y:p.y-18,w:80,h:36};}
 function obterHitboxesPlasma(){return projeteisPlasma.map(hitboxPlasma);}
 function atualizarPlasma(dt,heroi,area,causarDano){
  for(let i=projeteisPlasma.length-1;i>=0;i--){
   const p=projeteisPlasma[i], anterior=p.x;
   p.x+=p.direcao*550*dt/1000;p.tempo+=dt;
   const b=hitboxPlasma(p), esquerda=Math.max(area.inicio,Math.min(anterior-40,b.x)), direita=Math.min(area.fim,Math.max(anterior+40,b.x+b.w));
   if(direita>esquerda&&sobrepoe({x:esquerda,y:b.y,w:direita-esquerda,h:b.h},heroi)){projeteisPlasma.splice(i,1);causarDano(35);continue;}
   if(p.x-50>=area.fim||p.x+50<=area.inicio)projeteisPlasma.splice(i,1);
  }
 }
 function desenharPlasma(ctx,cameraX,cameraY){
  for(const p of projeteisPlasma){const img=framesProjetilPlasma[Math.floor(p.tempo/80)%3];if(!img.complete||!img.naturalWidth)continue;ctx.save();ctx.translate(p.x-cameraX,p.y-cameraY);ctx.scale(p.direcao,1);ctx.drawImage(img,-50,-25,100,50);ctx.restore();}
 }
 function poseTransformacao(t){estado="transformation";tempo=Math.max(0,Math.min(1799,t));impacto=false;}
 function concluirTransformacao(){cansaco=-1;cooldownDefesa=0;ameacasAvaliadas=new WeakSet();projeteisPlasma=[];projeteisOnda=[];transformado=true;vidaMaxima=600;vida=600;energia=100;estado="idle";tempo=0;cooldown=0;impacto=false;}
 let vida=vidaMaxima;
 function obterVida(){return {valor:vida,maxima:vidaMaxima};}
 function receberDano(dano){if(vida<=0||emDefesa()||!Number.isFinite(dano)||dano<=0)return false;vida=Math.max(0,vida-dano);if(transformado){if(vida===0){cansaco=-1;estado="idle";tempo=0;impacto=false;projeteisPlasma=[];projeteisOnda=[];}else{cooldown=Math.max(cooldown,perfilFinal()[estado]||0);estado="damage_final";tempo=0;impacto=false;}return true;}if(ataques[estado])cooldown=Math.max(cooldown,ataques[estado].cooldown);estado=vida===0?'idle':'damage';tempo=0;impacto=false;return true;}
 function iniciarMorteFinal(){if(!transformado||vida!==0||estado!=="idle")return false;estado="death_final";tempo=0;return true;}
 function avancarMorteFinal(dt){if(estado==="death_final"){tempo=Math.min(1200,tempo+dt);if(tempo>=1200)estado="defeated_final";}return estado==="defeated_final";}
 function moverCentro(destino,area){if(emDefesa()||(transformado&&vida<=0))return;const metade=transformado?25:20;x=Math.max(area.inicio+metade,Math.min(area.fim-metade,destino));}

 function obterEnergia(){return {valor:energia,maxima:energiaMaxima};}
 let cooldown=0, impacto=false;
 function sobrepoe(a,b){return a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;}
 function zonaAtaque(chao,area,tipo){const cx=centroX(area),w=ataques[tipo].alcance;return {x:direcao>0?cx+20:cx-20-w,y:chao-85,w,h:65};}
 function obterHitboxAtaque(chao,area,ativo){if(transformado)return ativo&&estado==='attack_final_1'&&tempo>=360&&tempo<480?zonaAtaqueFinal(chao,area):null;const a=ataques[estado];return ativo&&a&&tempo>=a.impacto&&tempo<a.impacto+120?zonaAtaque(chao,area,estado):null;}
 function zonaAtaqueFinal(chao,area){const cx=centroX(area);return {x:direcao>0?cx+25:cx-105,y:chao-105,w:80,h:85};}
 let tempo = 0, x = null, direcao = -1, estado = 'idle';
 function centroX(area) { return x ?? area.inicio + (area.fim-area.inicio)*.83; }
 function atualizar(dt, ativo, heroi, chao, area, vivo, causarDano, empurrado=false, empurrarHeroi=()=>{}) {
  if (!ativo) { cansaco=-1; cooldownDefesa=0;ameacasAvaliadas=new WeakSet();projeteisPlasma=[];projeteisOnda=[];x=null; tempo=0; direcao=-1; estado='idle'; cooldown=0; impacto=false; energia=energiaMaxima; transformado=false;vidaMaxima=400;vida=vidaMaxima; return; }
  if(transformado){
   if(vida===0){if(estado=== "death_final"){tempo=Math.min(1200,tempo+dt);if(tempo>=1200)estado="defeated_final";}return;}
   x=centroX(area);
   if(!vivo){projeteisPlasma=[];projeteisOnda=[];}
   else {
    // O callback retorna false quando o herói acaba de morrer.
    let fatal=false;
    const dano=(valor)=>{if(!fatal&&causarDano(valor)===false)fatal=true;};
    atualizarPlasma(dt,heroi,area,dano);
    if(!fatal)atualizarOnda(dt,heroi,area,dano,empurrarHeroi);
    if(fatal){vivo=false;projeteisPlasma=[];projeteisOnda=[];}
   }
   // Intervalo defensivo corre durante todo o combate, exceto a própria defesa.
   if(vivo&&!emDefesa())cooldownDefesa=Math.max(0,cooldownDefesa-dt);
   // Inicia após o ataque/defesa terminar ou ser interrompido por dano.
   if(vivo&&cansaco<0&&energia<=0&&!emDefesa()&&!Object.hasOwn(custosFinal,estado))cansaco=0;
   if(vivo&&cansaco>=0){
    cansaco=Math.min(5000,cansaco+dt);energia=cansaco/50;
    cooldown=Math.max(0,cooldown-dt);
    if(estado==='damage_final'){tempo+=dt;if(tempo>=400){estado='idle';tempo=0;}}
    else {if(estado!=='idle')tempo=0;estado='idle';tempo=(tempo+dt)%640;}
    if(cansaco>=5000)cansaco=-1;
    return;
   }
   if(!vivo||(!emDefesa()&&empurrado&&estado!=='damage_final')){if(emDefesa())cooldownDefesa=perfilFinal().defesa;if(estado==='attack_final_1')cooldown=perfilFinal().attack_final_1;else if(estado==='attack_final_2')cooldown=perfilFinal().attack_final_2;else if(estado==='attack_final_3')cooldown=perfilFinal().attack_final_3;if(estado!=='idle')tempo=0;estado='idle';impacto=false;tempo=(tempo+dt)%640;return;}
   if(emDefesa()){
    tempo+=dt;
    if(tempo>=2000){estado='idle';tempo=0;cooldownDefesa=perfilFinal().defesa;}
    return;
   }
   if(estado==='damage_final'){
    tempo+=dt;cooldown=Math.max(0,cooldown-dt);
    if(tempo>=400){estado='idle';tempo=0;}
    return;
   }
   if(estado==='attack_final_3'){
    tempo+=dt;
    // A cauda da onda começa junto à mão; centro deslocado pela meia largura.
    if(!impacto&&tempo>=900){impacto=true;projeteisOnda.push({x:x+direcao*(65+130),y:chao-68,direcao,acertou:false});}
    if(tempo>=1200){estado='idle';tempo=0;cooldown=perfilFinal().attack_final_3;}
    return;
   }
   if(estado==='attack_final_2'){
    tempo+=dt;
    // Centro visual estimado a partir da mão estendida no frame 06.
    if(!impacto&&tempo>=600){impacto=true;projeteisPlasma.push({x:x+direcao*65,y:chao-68,direcao,tempo:0});}
    if(tempo>=960){estado='idle';tempo=0;cooldown=perfilFinal().attack_final_2;}
    return;
   }
   if(estado==='attack_final_1'){
    tempo+=dt;
    if(!impacto&&tempo>=360){impacto=true;if(sobrepoe(zonaAtaqueFinal(chao,area),heroi))causarDano(25);}
    if(tempo>=720){estado='idle';tempo=0;cooldown=perfilFinal().attack_final_1;}
    return;
   }
   cooldown=Math.max(0,cooldown-dt);
   energia=Math.min(energiaMaxima,energia+regeneracaoFinal*dt/1000);
   const delta=heroi.x+heroi.w/2-x;
   if(delta!==0)direcao=Math.sign(delta);
   if(cooldown===0&&sobrepoe(zonaAtaqueFinal(chao,area),heroi)){iniciarAtaqueFinal('attack_final_1');return;}
   const distanciaAlvo=Math.abs(delta);
   // Na faixa compartilhada, alternância probabilística sem alterar o golpe físico.
   const podePlasma=energia>=custosFinal.attack_final_2&&distanciaAlvo>=120&&distanciaAlvo<=450;
   const podeOnda=energia>=custosFinal.attack_final_3&&distanciaAlvo>=180&&distanciaAlvo<=600;
   if(cooldown===0&&podeOnda&&(!podePlasma||Math.random()<perfilFinal().chanceOnda)){iniciarAtaqueFinal('attack_final_3');return;}
   if(cooldown===0&&podePlasma){iniciarAtaqueFinal('attack_final_2');return;}
   // Mantém a distância corporal mesmo durante saltos, evitando sobreposição na aterrissagem.
   const distancia=Math.max(0,Math.abs(delta)-(25+heroi.w/2));
   const destino=Math.max(area.inicio+25,Math.min(area.fim-25,x+Math.sign(delta)*Math.min(distancia,perfilFinal().velocidade*dt/1000)));
   const novo=Math.abs(destino-x)>0.00001?'run':'idle';
   x=destino;
   if(estado!==novo){estado=novo;tempo=0;}else tempo=(tempo+dt)%640;
   return;
  }
  if(vida===0){estado='idle';tempo=(tempo+dt)%640;return;}
  if (!vivo) {estado='idle';tempo=0;impacto=false;return;}
  if(estado==='damage'){
   tempo+=dt;
   cooldown=Math.max(0,cooldown-dt);
   if(tempo>=800){estado='idle';tempo=0;}
   return;
  }
  x=centroX(area);
  const delta=heroi.x+heroi.w/2-x;
  if(ataques[estado]){
   const a=ataques[estado];
   const anterior=tempo; tempo+=dt;
   if(!impacto && anterior<a.impacto+120 && tempo>=a.impacto){
    impacto=true;
    if(sobrepoe(zonaAtaque(chao,area,estado),heroi)) causarDano(a.dano);
   }
   if(tempo>=a.duracao){estado='idle';tempo=0;cooldown=a.cooldown;}
   return;
  }
  energia=Math.min(energiaMaxima,energia+regeneracao*dt/1000);
  cooldown=Math.max(0,cooldown-dt);
  if(Math.abs(delta)<=450 && delta!==0) direcao=Math.sign(delta);
  if(cooldown===0&&!empurrado){
   const pode1=sobrepoe(zonaAtaque(chao,area,'attack_1'),heroi);
   const pode2=energia>=ataques.attack_2.custo&&sobrepoe(zonaAtaque(chao,area,'attack_2'),heroi);
   if(pode1||pode2){estado=pode1&&pode2?(Math.random()<.6?'attack_1':'attack_2'):pode1?'attack_1':'attack_2';energia-=ataques[estado].custo;tempo=0;impacto=false;return;}
  }
  if(empurrado){estado='idle';tempo=(tempo+dt)%640;return;}
  let destino=x;
  if (Math.abs(delta)<=450) {
   if(delta!==0) direcao=Math.sign(delta);
   destino=x+Math.sign(delta)*Math.min(Math.abs(delta),180*dt/1000);
   destino=Math.max(area.inicio+20,Math.min(area.fim-20,destino));
   // Bloqueio bilateral: nunca empurrar nem atravessar o herói.
   if(heroi.y<chao && heroi.y+heroi.h>chao-100) {
    if(destino>x) destino=Math.max(x,Math.min(destino,heroi.x-20));
    if(destino<x) destino=Math.min(x,Math.max(destino,heroi.x+heroi.w+20));
   }
  }
  const novo=Math.abs(destino-x)>0.00001?'run':'idle';
  x=destino;
  if(novo!==estado){estado=novo;tempo=0;}
  else tempo=(tempo+dt)%(estado==='run'?800:640);
 }
 // Movimento cinematografico independente da IA e do combate.
 function poseCena(centro,face,correndo,dt){
  x=centro;direcao=face;const novo=correndo?'run':'idle';
  if(estado!==novo){estado=novo;tempo=0;}
  else tempo=(tempo+dt)%(correndo?800:640);
  impacto=false;
 }
 function obterHitbox(chao,area,ativo) {
  if (!ativo || (transformado&&estado==="defeated_final")) return null;
  const w=transformado?50:40,h=transformado?124:100;
  return {x:centroX(area)-w/2,y:chao-h,w,h};
 }
 function desenhar(ctx,cameraX,cameraY,chao,area) {
  desenharCorpo(ctx,cameraX,cameraY,chao,area);
  if(transformado&&vida>0&&cansaco>=0&&Math.floor(cansaco/500)%2===0){
   ctx.save();ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#111';ctx.fillStyle='#ffdf00';
   const cx=centroX(area)-cameraX,cy=chao-cameraY-140;
   ctx.strokeText('CANSADO!',cx,cy);ctx.fillText('CANSADO!',cx,cy);ctx.restore();
  }
 }
 function desenharCorpo(ctx,cameraX,cameraY,chao,area) {
  if(transformado&&estado==="defeated_final")return;
  if(transformado&&estado==="death_final"){
   const i=Math.min(7,Math.floor(tempo/150)),img=deathFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b]=ancoraDeathFinal[i],esc=124/1199;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  desenharPlasma(ctx,cameraX,cameraY);
  desenharOnda(ctx,cameraX,cameraY);
  if(transformado&&estado==='damage_final'){
   const i=Math.min(3,Math.floor(tempo/100)),img=damageFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b]=ancoraDamageFinal[i],esc=124/1199;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(emDefesa()){
   const i=Math.floor(tempo/100)%6,img=defesaFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b]=ancoraDefesa[i],esc=124/1150;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(transformado&&estado==='attack_final_3'){
   const i=Math.min(7,Math.floor(tempo/150)),img=ondaFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b,esc]=ancoraOndaFinal[i];
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(transformado&&estado==='attack_final_2'){
   const i=Math.min(7,Math.floor(tempo/120)),img=plasmaFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b]=ancoraPlasmaFinal[i],esc=124/1024;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(transformado&&estado==='attack_final_1'){
   const i=Math.min(5,Math.floor(tempo/120)),img=ataqueFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b]=ancoraAtaqueFinal[i],esc=124/1024;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(transformado&&estado==='run'){
   const i=Math.min(7,Math.floor(tempo/80)),img=runFinal[i];
   if(!img.complete||!img.naturalWidth)return;
   const [l,t,r,b]=limitesRunFinal[i],esc=124/1024;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-(l+r)/2*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(estado==='transformation'||transformado){
   const trans=estado==='transformation',i=Math.min(trans?8:3,Math.floor(tempo/(trans?200:160))),img=(trans?transformacao:idleFinal)[i];
   if(!img.complete||!img.naturalWidth)return;
   const esc=(trans?100+i*3:124)/img.naturalHeight;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);ctx.drawImage(img,-img.naturalWidth*esc/2,-img.naturalHeight*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(estado==='damage'){
   const i=Math.min(7,Math.floor(tempo/100)),img=damage[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b]=ancoraDamage[i],esc=100/1312;
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  if(ataques[estado]){
   const a=ataques[estado],i=Math.min(a.frames.length-1,Math.floor(tempo/120)),img=a.frames[i];
   if(!img.complete||!img.naturalWidth)return;
   const [cx,b,esc]=a.ancoras[i];
   ctx.save();ctx.translate(centroX(area)-cameraX,chao-cameraY);ctx.scale(direcao,1);
   ctx.imageSmoothingEnabled=true;ctx.drawImage(img,-cx*esc,-b*esc,img.naturalWidth*esc,img.naturalHeight*esc);ctx.restore();return;
  }
  const correndo=estado==='run';
  const i = Math.floor(tempo/(correndo?100:160)), img = (correndo?run:frames)[i];
  if (!img.complete || !img.naturalWidth) return;
  const [l,t,r,b] = (correndo?limitesRun:limites)[i];
  const escalaAtual=correndo?100/1024:escala;
  const x = centroX(area);
  ctx.save(); ctx.translate(x-cameraX,chao-cameraY); ctx.scale(direcao,1);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img,-(l+r)/2*escalaAtual,-b*escalaAtual,img.naturalWidth*escalaAtual,img.naturalHeight*escalaAtual);
  ctx.restore();
 }
 return {estadoAudio:()=>({estado,tempo,transformado,vida,cansaco}),iniciarMorteFinal,avancarMorteFinal,atualizar,desenhar,emDefesa,avaliarDefesa,obterHitboxesPlasma,obterHitboxesOnda,obterHitbox,obterHitboxAtaque,obterEnergia,obterVida,receberDano,moverCentro,poseCena,poseTransformacao,concluirTransformacao};
})();
