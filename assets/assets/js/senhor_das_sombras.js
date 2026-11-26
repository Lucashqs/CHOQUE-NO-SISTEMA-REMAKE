
/*
 CHOQUE NO SISTEMA REMAKE
 MUNDO 2 — SENHOR DAS SOMBRAS
 ALENCAR GAME STUDIO
*/

window.SenhorDasSombras = (() => {
    "use strict";

    const BASE =
    "sprites/chefoes/senhor_das_sombras/animations/";

    // =====================================
    // CARREGAR SPRITES
    // =====================================

    function carregar(caminhos) {
        return caminhos.map(caminho => {
            const imagem = new Image();

            imagem.src = BASE + caminho;

            imagem.onerror = () => {
                console.warn(
                    "Sprite não encontrada:",
                    imagem.src
                );
            };

            return imagem;
        });
    }

    // ANIMAÇÕES DE REPOUSO E MOVIMENTAÇÃO (sprites originais)
    const idle = carregar(Array.from({ length: 8 }, (_, i) =>
        `Fight_Stance_Idle/east/frame_${String(i).padStart(3, "0")}.png`));
    const andando = carregar(Array.from({ length: 4 }, (_, i) =>
        `Running/east/frame_${String(i).padStart(3, "0")}.png`));

    // MORTE — 7 FRAMES (somente após o diálogo final)
    const morte = carregar(Array.from({ length: 7 }, (_, i) =>
        `Falling_Back_Death/east/frame_${String(i).padStart(3, "0")}.png`));

    // CROSS PUNCH — 6 FRAMES

    const soco = carregar(
        Array.from({ length: 6 }, (_, i) =>
            `Cross_Punch/east/frame_${String(i).padStart(3, "0")}.png`
        )
    );

    // TENTÁCULOS DAS SOMBRAS — 16 FRAMES

    const tentaculos = carregar(
        Array.from({ length: 16 }, (_, i) =>
            `Tentaculos_Sombras/tentaculos_sombras_${String(i + 1).padStart(2, "0")}.png`
        )
    );


    // =====================================
    // CONFIGURAÇÕES DO CHEFÃO
    // =====================================

    const chefe = {
        x: 4280,
        y: 815, // Ajuste visual: pés do chefe alinhados ao plano do herói (Y=910)

        largura: 72,
        altura: 110,


        vida: 300,
        vidaMaxima: 300,

        // Energia exclusiva do chefão (independente da energia do herói).
        energia: 100,
        energiaMaxima: 100,
        custoTentaculos: 40,
        regeneracaoEnergia: 10, // EN por segundo
        recargaEspecial: 0, // ms até poder lançar outro especial

        ativo: false,
        emEntrada: false,
        derrotado: false,
        morteIniciada: false,
        morteConcluida: false,

        direcao: -1,

        estado: "parado",

        frame: 0,
        tempoFrame: 0,

        espera: 900,
        acertou: false,

        ultimoGolpe: null
    };

    // =====================================
    // COLISÕES
    // =====================================

    function colide(a, b) {
        return (
            a.x < b.x + b.w &&
            a.x + a.w > b.x &&
            a.y < b.y + b.h &&
            a.y + a.h > b.y
        );
    }

    function hitHeroi(heroi) {
        return {
            x: heroi.x,
            y: heroi.y,
            w: heroi.largura,
            h: heroi.altura
        };
    }

    // =====================================
    // INICIAR ATAQUE
    // =====================================

    function iniciarAtaque(tipo) {
        if (tipo === "tentaculos") {
            if (chefe.energia < chefe.custoTentaculos || chefe.recargaEspecial > 0) {
                return false;
            }
            chefe.energia -= chefe.custoTentaculos;
            chefe.recargaEspecial = 2400;
        }
        chefe.estado = tipo;
        chefe.frame = 0;
        chefe.tempoFrame = 0;
        chefe.acertou = false;
        return true;
    }

    // =====================================
    // INTELIGÊNCIA ARTIFICIAL
    // =====================================

    function atualizar(dt, heroi, vidaHeroi) {

        if (
            chefe.derrotado ||
            !heroi ||
            !vidaHeroi
        ) {
            return;
        }

        // Ativar somente na Área 4

        if (
            heroi.x < 3600 ||
            vidaHeroi.valor <= 0
        ) {
            return;
        }

        // A entrada é liberada somente após a derrota de todos os assassinos.
        if (!chefe.ativo || chefe.emEntrada) return;
        const delta = Math.max(0, Math.min(Number(dt) || 0, 100));
        chefe.energia = Math.min(chefe.energiaMaxima,
            chefe.energia + chefe.regeneracaoEnergia * delta / 1000);
        chefe.recargaEspecial = Math.max(0, chefe.recargaEspecial - delta);

        const distancia =
            (heroi.x + heroi.largura / 2) -
            (chefe.x + 70);

        chefe.direcao =
            distancia < 0 ? -1 : 1;

        // =================================
        // ESCOLHER ATAQUE
        // =================================

        if (chefe.estado === "parado" || chefe.estado === "andando") {

            chefe.espera -= dt;

            if (chefe.espera > 0) {
                chefe.tempoFrame += delta;
                if (chefe.tempoFrame >= 120) {
                    chefe.tempoFrame %= 120;
                    chefe.frame = (chefe.frame + 1) % (chefe.estado === "andando" ? andando.length : idle.length);
                }
                return;
            }

            const abs = Math.abs(distancia);

            if (abs < 120) {
                // Perto: priorizar soco sem custo de energia.
                iniciarAtaque("soco");
            } else if (abs <= 500 && chefe.energia >= chefe.custoTentaculos &&
                       chefe.recargaEspecial <= 0) {
                iniciarAtaque("tentaculos");
            } else {
                // Sem energia para especial: perseguir até entrar no alcance do soco.
                const alvo = abs < 120 ? 0 : Math.max(0, abs - 95);
                const passo = Math.min(2.5 * delta / 16.6667, alvo);
                chefe.x += Math.sign(distancia) * passo;
                chefe.x = Math.max(3650, Math.min(4600, chefe.x));
                if (passo > 0) {
                    if (chefe.estado !== "andando") {
                        chefe.estado = "andando";
                        chefe.frame = 0;
                        chefe.tempoFrame = 0;
                    }
                    chefe.tempoFrame += delta;
                    if (chefe.tempoFrame >= 105) {
                        chefe.tempoFrame %= 105;
                        chefe.frame = (chefe.frame + 1) % andando.length;
                    }
                    chefe.espera = 0;
                } else {
                    chefe.estado = "parado";
                    chefe.frame = 0;
                    chefe.espera = 200;
                }
            }

            return;
        }

        // =================================
        // ATUALIZAR ANIMAÇÃO
        // =================================

        const atacandoSoco =
            chefe.estado === "soco";

        const total =
            atacandoSoco ? 6 : 16;

        const msFrame =
            atacandoSoco ? 105 : 85;

        chefe.tempoFrame += dt;

        while (
            chefe.tempoFrame >= msFrame &&
            chefe.estado !== "parado"
        ) {

            chefe.tempoFrame -= msFrame;

            chefe.frame++;

            if (chefe.frame >= total) {

                chefe.estado = "parado";
                chefe.frame = 0;
                chefe.espera = 950;

            }
        }

        if (
            chefe.estado === "parado" ||
            chefe.acertou ||
            vidaHeroi.tempoDano > 0
        ) {
            return;
        }

        // =================================
        // DANO DOS ATAQUES
        // =================================

        let golpe = null;

        if (
            atacandoSoco &&
            chefe.frame >= 2 &&
            chefe.frame <= 4
        ) {

            golpe = {
                x: chefe.direcao === 1
                    ? chefe.x + 105
                    : chefe.x - 55,

                y: chefe.y + 55,
                w: 70,
                h: 80
            };

        } else if (
            chefe.estado === "tentaculos" &&
            chefe.frame >= 3 &&
            chefe.frame <= 13 &&
            tentaculosEncostamNoHeroi(heroi)
        ) {
            // A sprite realmente encostou no herói: usar sua caixa somente
            // para aproveitar o fluxo de dano existente abaixo.
            golpe = hitHeroi(heroi);
        }

        if (
            golpe &&
            colide(golpe, hitHeroi(heroi))
        ) {

            const dano =
                atacandoSoco ? 20 : 25;

            vidaHeroi.valor = Math.max(
                0,
                vidaHeroi.valor - dano
            );

            vidaHeroi.tempoDano = 750;

            chefe.acertou = true;
        }
    }

    // Colisão por pixels visíveis do frame, usando exatamente a escala e o
    // espelhamento usados em desenhar(). Não atinge o herói pelo espaço vazio
    // do canvas nem por um alcance fixo maior que os tentáculos desenhados.
    const cacheAlphaTentaculos = new WeakMap();

    function tentaculosEncostamNoHeroi(heroi) {
        const img = tentaculos[chefe.frame];
        if (!img || !img.complete || !img.naturalWidth) return false;

        const largura = 400;
        const altura = 110;
        const baseX = chefe.x - 22;
        const esquerda = chefe.direcao === -1 ? baseX + 110 - largura : baseX;
        const topo = chefe.y;
        const hx0 = Math.max(heroi.x, esquerda);
        const hx1 = Math.min(heroi.x + heroi.largura, esquerda + largura);
        const hy0 = Math.max(heroi.y, topo);
        const hy1 = Math.min(heroi.y + heroi.altura, topo + altura);
        if (hx1 <= hx0 || hy1 <= hy0) return false;

        let dados = cacheAlphaTentaculos.get(img);
        if (!dados) {
            try {
                const cv = document.createElement('canvas');
                cv.width = img.naturalWidth;
                cv.height = img.naturalHeight;
                const contexto = cv.getContext('2d', {willReadFrequently:true});
                contexto.drawImage(img, 0, 0);
                dados = contexto.getImageData(0, 0, cv.width, cv.height);
                cacheAlphaTentaculos.set(img, dados);
            } catch (erro) {
                console.warn('Não foi possível ler a máscara dos tentáculos:', erro);
                return false;
            }
        }

        // Amostra cada 2 pixels na tela; ignora transparência e sombras suaves.
        for (let y = Math.ceil(hy0); y < hy1; y += 2) {
            const sy = Math.min(dados.height - 1,
                Math.max(0, Math.floor((y - topo) / altura * dados.height)));
            for (let x = Math.ceil(hx0); x < hx1; x += 2) {
                const fracao = chefe.direcao === -1
                    ? (esquerda + largura - x) / largura
                    : (x - esquerda) / largura;
                const sx = Math.min(dados.width - 1,
                    Math.max(0, Math.floor(fracao * dados.width)));
                if (dados.data[(sy * dados.width + sx) * 4 + 3] >= 120) return true;
            }
        }
        return false;
    }

    // =====================================
    // RECEBER DANO DO HERÓI
    // =====================================

    function receberAtaque(hitbox, idGolpe) {

        if (
            !chefe.ativo ||
            chefe.emEntrada ||
            chefe.derrotado ||
            !hitbox
        ) {
            return;
        }

        const corpo = {
            x: chefe.x + 30,
            y: chefe.y + 15,
            w: 90,
            h: 160
        };

        const golpe = {
            x: hitbox.x,
            y: hitbox.y,
            w: hitbox.w ?? hitbox.largura ?? 0,
            h: hitbox.h ?? hitbox.altura ?? 0
        };

        if (
            !colide(corpo, golpe) ||
            idGolpe === chefe.ultimoGolpe
        ) {
            return;
        }

        chefe.ultimoGolpe = idGolpe;

        // A Super Onda Elétrica empurra o chefão apenas uma vez por projétil.
        // O identificador do golpe impede dano/empurrão repetidos a cada frame.
        if (hitbox.tipo === "super") {
            const direcaoEmpurrao = hitbox.direcao === -1 ? -1 : 1;
            const deslocamento = 105;
            chefe.x = Math.max(3650, Math.min(4600, chefe.x + direcaoEmpurrao * deslocamento));
            // Interromper o ataque atual para representar o impacto.
            chefe.estado = "parado";
            chefe.frame = 0;
            chefe.tempoFrame = 0;
            chefe.espera = 450;
            chefe.acertou = false;
        }

        chefe.vida = Math.max(
            0,
            chefe.vida - (Number.isFinite(hitbox.dano) ? Math.max(0, hitbox.dano) : 20)
        );

        if (chefe.vida === 0) {
            chefe.derrotado = true;
            chefe.estado = "parado";
            chefe.frame = 0;
            chefe.tempoFrame = 0;
            chefe.morteIniciada = false;
            chefe.morteConcluida = false;
        }
        return true;
    }

    // =====================================
    // DESENHAR CHEFÃO
    // =====================================

    function desenhar(ctx, cameraX, cameraY, exibirDerrotadoNaCena = false) {

        if (
            !chefe.ativo ||
            (chefe.derrotado && !exibirDerrotadoNaCena && !chefe.morteIniciada)
        ) {
            return;
        }

        const lista = chefe.morteIniciada ? morte : chefe.derrotado ? idle : chefe.estado === "tentaculos" ? tentaculos
            : chefe.estado === "soco" ? soco
            : chefe.estado === "andando" ? andando : idle;
        const img = lista[chefe.frame % lista.length] || lista[0];

        // Todas as animações compartilham o mesmo chão (base do desenho).
        // Os tentáculos têm canvas 640x176; as demais sprites, 176x176.
        // Ajustar o canvas inteiro para 110px de altura preserva a proporção
        // e mantém os pés na mesma linha vertical do Idle.
        const alturaVisual = 110;
        const larguraVisual = chefe.estado === "tentaculos" ? 400 : 110;
        const px = chefe.x - cameraX;
        const py = chefe.y - cameraY;
        const baseX = px - 22; // mantém o corpo do chefe alinhado ao Idle

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (img.complete && img.naturalWidth > 0) {
            if (chefe.direcao === -1) {
                ctx.translate(baseX + 110, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(img, 0, py, larguraVisual, alturaVisual);
            } else {
                ctx.drawImage(img, baseX, py, larguraVisual, alturaVisual);
            }
        }

        ctx.restore();

        // =================================
        // BARRA DE VIDA DO CHEFÃO
        // =================================

        ctx.save();
        ctx.translate(0, ctx.canvas.height * 0.09 - 12);
        const bw = Math.min(190, ctx.canvas.width * 0.20);

        const bx = Math.max(
            8,
            ctx.canvas.width - bw - Math.max(8, ctx.canvas.width * 0.02) - 5
        );

        ctx.fillStyle =
            "rgba(0,0,0,0.8)";

        ctx.fillRect(
            bx - 5,
            12,
            bw + 10,
            40
        );

        ctx.fillStyle = "#ffffff";

        ctx.font = "bold 14px Arial";

        ctx.textAlign = "center";

        ctx.fillText(
            "SENHOR DAS SOMBRAS",
            bx + bw / 2,
            27
        );

        ctx.fillStyle = "#40124f";

        ctx.fillRect(
            bx,
            34,
            bw,
            12
        );

        ctx.fillStyle = "#b44cff";

        ctx.fillRect(
            bx,
            34,
            bw * chefe.vida / chefe.vidaMaxima,
            12
        );

        // Barra de energia sombria, abaixo da barra de vida.
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(bx - 5, 54, bw + 10, 24);
        ctx.fillStyle = "#211233";
        ctx.fillRect(bx, 60, bw, 10);
        ctx.fillStyle = "#7c3aed";
        ctx.fillRect(bx, 60, bw * chefe.energia / chefe.energiaMaxima, 10);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`ENERGIA SOMBRIA ${Math.floor(chefe.energia)}/100`, bx + bw / 2, 76);
        ctx.restore();
    }

    // =====================================
    // EXPORTAR SISTEMA
    // =====================================

    // Entrada cinematográfica: corrida da direita até o contato com o herói.
    function iniciarEntrada(xInicial) {
        if (chefe.derrotado || chefe.ativo) return false;
        chefe.x = xInicial;
        chefe.ativo = true;
        chefe.emEntrada = true;
        chefe.direcao = -1;
        chefe.estado = "andando";
        chefe.frame = 0;
        chefe.tempoFrame = 0;
        return true;
    }

    function atualizarEntrada(dt, heroi) {
        if (!chefe.emEntrada || !heroi) return false;
        const delta = Math.max(0, Math.min(dt || 0, 40));
        // O corpo desenhado ocupa x-22..x+88; parar quando sua borda tocar o herói.
        const alvo = heroi.x + heroi.largura + 22;
        chefe.x = Math.max(alvo, chefe.x - 5.2 * delta / 16.6667);
        chefe.direcao = -1;
        chefe.tempoFrame += delta;
        while (chefe.tempoFrame >= 95) {
            chefe.tempoFrame -= 95;
            chefe.frame = (chefe.frame + 1) % andando.length;
        }
        if (chefe.x <= alvo + 0.5) {
            pararEntrada();
            return true;
        }
        return false;
    }

    function pararEntrada() {
        chefe.emEntrada = false;
        chefe.estado = "parado";
        chefe.frame = 0;
        chefe.tempoFrame = 0;
        chefe.espera = 950;
    }

    // A morte é iniciada somente depois da última fala da cutscene.
    function iniciarMorte() {
        if (!chefe.derrotado || chefe.morteIniciada) return false;
        chefe.morteIniciada = true;
        chefe.morteConcluida = false;
        chefe.frame = 0;
        chefe.tempoFrame = 0;
        chefe.estado = "morte";
        return true;
    }

    function atualizarMorte(dt) {
        if (!chefe.morteIniciada || chefe.morteConcluida) return chefe.morteConcluida;
        chefe.tempoFrame += Math.max(0, Math.min(Number(dt) || 0, 100));
        while (chefe.tempoFrame >= 140) {
            chefe.tempoFrame -= 140;
            chefe.frame++;
            if (chefe.frame >= morte.length) {
                chefe.frame = morte.length - 1;
                chefe.morteConcluida = true;
                return true;
            }
        }
        return false;
    }

    function ativar() {
        if (chefe.derrotado) return false;
        chefe.ativo = true;
        chefe.estado = "parado";
        chefe.frame = 0;
        chefe.tempoFrame = 0;
        chefe.espera = 900;
        return true;
    }

    return {
        chefe,
        ativar,
        iniciarEntrada,
        atualizarEntrada,
        pararEntrada,
        atualizar,
        desenhar,
        receberAtaque,
        iniciarMorte,
        atualizarMorte
    };

})();
