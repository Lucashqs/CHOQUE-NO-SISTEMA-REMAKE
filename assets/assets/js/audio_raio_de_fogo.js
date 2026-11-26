/* Etapa 5 — observadores sonoros; preservam argumentos, retorno e lógica do chefão. */
(function(){
  'use strict';
  const chefe=window.RaioDeFogo;
  if(!chefe || !window.AudioJogo) return;
  const tocar=(nome,volume=1)=>window.AudioJogo.tocar('raio_de_fogo/'+nome,{volume});
  const impacto=()=>window.AudioJogo.tocar('interface/impacto',{volume:.65});
  let passos=0, correndo=false;
  function observar(nome,antes,depois){
    const original=chefe[nome];
    if(typeof original!=='function') return;
    chefe[nome]=function(...args){
      const anterior=antes.call(this,args);
      const resultado=original.apply(this,args);
      depois.call(this,anterior,resultado,args);
      return resultado;
    };
  }
  observar('atacar',()=>null,(_,r)=>{if(r===true)tocar('attack_02');});
  observar('iniciarSoco',()=>null,(_,r)=>{if(r===true)tocar('attack_01');});
  observar('ativarDefesa',()=>null,(_,r)=>{if(r===true)tocar('defesa');});
  observar('criarBolaDeFogo',function(){return this.projeteis.length;},function(n){if(this.projeteis.length>n)tocar('bola_de_fogo');});
  observar('criarRajadaDefesa',function(){return this.projeteisDefesa.length;},function(n){if(this.projeteisDefesa.length>n)tocar('attack_03');});
  observar('receberDano',function(){return this.vida;},function(hp){if(this.vida<hp)tocar(this.vida<=0?'death':'damage');});
  for(const [nome,indice] of [['atualizarProjeteis',2],['atualizarProjeteisDefesa',2],['verificarDanoDefesa',1]]){
    observar(nome,args=>args[indice]?.valor,function(hp,_,args){if(Number.isFinite(hp)&&args[indice]?.valor<hp)impacto();});
  }
  observar('atualizar',function(args){return {acertou:this.acertouNesteAtaque,tipo:this.tipoAtaque,hp:args[2]?.valor};},function(a,_,args){
    if(!a.acertou&&this.acertouNesteAtaque&&this.tipoAtaque==='soco'&&args[2]?.valor<a.hp)impacto();
    const run=this.ativo&&!this.derrotado&&!this.defesaAtiva&&!this.atacando&&this.movendo&&args[2]?.valor>0;
    if(run){passos+=Math.max(0,Number(args[0])||0);if(!correndo||passos>=360){tocar('run',.6);passos=0;}}else passos=0;
    correndo=!!run;
  });
})();
