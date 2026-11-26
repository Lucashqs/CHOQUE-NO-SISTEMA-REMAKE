/* CHOQUE NO SISTEMA REMAKE — Mundo 3 */
window.Mundo3 = {
    largura: 4800, altura: 1080, gravidade: 0.65,
    plataformas: [{x:0,y:780,w:4800,h:100}],
    cenarioCompletoImagem: new Image(),
    desenhar(ctx, cameraX=0, cameraY=0) {
        ctx.fillStyle='#070a16'; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
        const img=this.cenarioCompletoImagem;
        if(img.complete && img.naturalWidth) {
            ctx.imageSmoothingEnabled=false;
            ctx.drawImage(img,-cameraX,-cameraY,this.largura,this.altura);
        }
    },
    obterPlataformas(){return this.plataformas;},
    escadas: []
};
Mundo3.cenarioCompletoImagem.src='sprites/cenarios/mundo3/mundo3_laboratorio_4800x1080.png';
