/* Choque no Sistema Remake — gerenciador compartilhado, etapa 2 */
(function () {
  'use strict';
  const base = new URL('../audio/', document.currentScript.src);
  const catalogo = new Set(["heroi/idle", "heroi/run", "heroi/jump", "heroi/pouso", "heroi/voo", "heroi/attack", "heroi/attack_02", "heroi/bola_eletrica", "heroi/super_onda_carga", "heroi/super_onda_eletrica", "heroi/north", "heroi/damage", "heroi/death", "raio_de_fogo/idle", "raio_de_fogo/run", "raio_de_fogo/attack_01", "raio_de_fogo/attack_02", "raio_de_fogo/attack_03", "raio_de_fogo/bola_de_fogo", "raio_de_fogo/defesa", "raio_de_fogo/damage", "raio_de_fogo/death", "senhor_das_sombras/idle", "senhor_das_sombras/run", "senhor_das_sombras/cross_punch", "senhor_das_sombras/tentaculos", "senhor_das_sombras/tentaculos_retorno", "senhor_das_sombras/energia_sombria", "senhor_das_sombras/fireball", "senhor_das_sombras/damage", "senhor_das_sombras/death", "senhor_das_sombras/backflip", "senhor_das_sombras/slide", "senhor_das_sombras/surprise_uppercut", "dr_vektor/normal/idle", "dr_vektor/normal/run", "dr_vektor/normal/attack_1", "dr_vektor/normal/attack_2", "dr_vektor/normal/damage", "dr_vektor/normal/death", "dr_vektor/normal/transformation", "dr_vektor/transformado/idle", "dr_vektor/transformado/run", "dr_vektor/transformado/attack_1", "dr_vektor/transformado/attack_2", "dr_vektor/transformado/projetil_plasma", "dr_vektor/transformado/attack_3", "dr_vektor/transformado/projetil_super_onda", "dr_vektor/transformado/defense", "dr_vektor/transformado/damage", "dr_vektor/transformado/death", "dr_vektor/transformado/cansado", "assassino_das_sombras/idle", "assassino_das_sombras/run", "assassino_das_sombras/cross_punch", "assassino_das_sombras/damage", "assassino_das_sombras/death", "soldado_cibernetico/idle", "soldado_cibernetico/run", "soldado_cibernetico/attack_1", "soldado_cibernetico/attack_2", "soldado_cibernetico/damage", "soldado_cibernetico/death", "interface/botao", "interface/coracao", "interface/checkpoint", "interface/game_over", "interface/fase_completa", "interface/entrada_chefao", "interface/portao", "interface/dialogo", "interface/impacto", "ambiente/mundo1_cidade", "ambiente/mundo2_metro", "ambiente/mundo3_laboratorio"]);
  const ambientes = {1:'ambiente/mundo1_cidade',2:'ambiente/mundo2_metro',3:'ambiente/mundo3_laboratorio'};
  const ativos = new Set();
  let ambiente = null, pausado = false, oculto = document.hidden;
  const limite = 24;
  const clamp = (v, padrao=1) => Number.isFinite(Number(v)) ? Math.max(0,Math.min(1,Number(v))) : padrao;
  function ler(chave) { try { const v=localStorage.getItem(chave); const padrao=chave.endsWith("musica")?0.7:0.8; return v===null ? padrao : clamp(Number(v)/100,padrao); } catch (_) { return 0.8; } }
  let musica = ler('choque_volume_musica'), efeitos = ler('choque_volume_efeitos');
  function atualizar() { for(const s of ativos) s.audio.volume=clamp(s.ganho*(s.tipo==='ambiente'?musica:efeitos)* (s.tipo==='ambiente'?0.75:0.85)); }
  function parar(s) { if(!s || !ativos.has(s)) return; ativos.delete(s); s.audio.pause(); s.audio.removeAttribute('src'); s.audio.load(); if(ambiente===s) ambiente=null; }
  function executar(s) { if(!ativos.has(s)||pausado||oculto) return; s.audio.play().catch(e=>{ if(!ativos.has(s)||pausado||oculto||e.name==='AbortError') return; if(e.name==='NotAllowedError') { s.bloqueado=true; } else { console.warn('[AudioJogo]',s.nome,e.message); parar(s); } }); }
  function criar(nome,op={},tipo='efeito') {
    if(!catalogo.has(nome)) { console.warn('[AudioJogo] Som desconhecido:',nome); return null; }
    if(tipo==='efeito'&&(pausado||oculto)) return null;
    if(ativos.size>=limite) { const velho=[...ativos].find(s=>s.tipo==='efeito'); if(velho) parar(velho); else return null; }
    const audio=new Audio(new URL(nome+'.ogg',base).href);
    const s={audio,nome,tipo,ganho:clamp(op.volume??1),bloqueado:false};
    audio.loop=tipo==='ambiente'||op.loop===true;
    audio.preload='auto'; ativos.add(s); atualizar();
    audio.addEventListener('ended',()=>parar(s),{once:true});
    audio.addEventListener('error',()=>{if(ativos.has(s)){console.warn('[AudioJogo] Falha ao carregar:',nome);parar(s);}},{once:true});
    executar(s); return s;
  }
  function sincronizar() { for(const s of ativos) { if(pausado||oculto) s.audio.pause(); else executar(s); } }
  function desbloquear() { if(pausado||oculto)return; for(const s of ativos) if(s.bloqueado){s.bloqueado=false;executar(s);} }
  document.addEventListener('pointerdown',desbloquear,true);
  document.addEventListener('keydown',desbloquear,true);
  document.addEventListener('visibilitychange',()=>{oculto=document.hidden;sincronizar();});
  window.addEventListener('pagehide',()=>{for(const s of [...ativos])parar(s);});
  window.addEventListener('storage',()=>{musica=ler('choque_volume_musica');efeitos=ler('choque_volume_efeitos');atualizar();});
  window.AudioJogo=Object.freeze({
    tocar(nome,op){return criar(nome,op);},
    iniciarAmbiente(mundo,op){const nome=ambientes[mundo];if(!nome)return null;if(ambiente?.nome===nome)return ambiente;parar(ambiente);ambiente=criar(nome,op,'ambiente');return ambiente;},
    parar, pararAmbiente(){parar(ambiente);}, pararTudo(){for(const s of [...ativos])parar(s);},
    pausar(){pausado=true;sincronizar();}, retomar(){pausado=false;sincronizar();},
    definirVolumes(m,e){musica=clamp(m,musica);efeitos=clamp(e,efeitos);atualizar();},
    recarregarVolumes(){musica=ler('choque_volume_musica');efeitos=ler('choque_volume_efeitos');atualizar();},
    estado(){return {ativos:ativos.size,ambiente:ambiente?.nome??null,pausado,oculto,musica,efeitos};},
    catalogo(){return [...catalogo];}
  });
})();
