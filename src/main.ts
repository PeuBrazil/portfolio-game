import kaboom from "kaboom";

const k = kaboom({
    background: [24, 24, 27], // Fundo escuro restaurado
    global: false,
    canvas: document.querySelector("canvas") as HTMLCanvasElement, 
});

// ============================================================================
// 1. CARREGAMENTO DE ASSETS (MIGRATIONS)
// ============================================================================

k.loadSprite("chao_atlas", "/sprites/Floors_Tiles.png", {
    sliceX: 25, 
    sliceY: 26, 
});

k.loadSprite("vegetacao_atlas", "/sprites/vegetation.png", {
    sliceX: 25,
    sliceY: 27,
});

k.loadSpriteAtlas("/sprites/Size_02.png", {
    "arvore_verde": { 
        x: 32, // Começa no pixel 32 (árvore verde adulta)
        y: 0, 
        width: 32,  
        height: 64 
    },
    "arvore_amarela": { 
        x: 64, // Começa no pixel 64 (árvore amarela adulta)
        y: 0, 
        width: 32,  
        height: 64 
    }
});

k.loadSpriteAtlas("/sprites/Size_03.png", {
    "arvore_grande": { 
        x: 0, y: 0, 
        width: 48,  
        height: 96 
    }
});

k.loadSpriteAtlas("/sprites/Props.png", {
    "banco": { 
        x: 80, 
        y: 160, 
        width: 64, 
        height: 32 
    }
});

k.loadSprite("walk_down", "/sprites/Walk_Down-Sheet.png", {
    sliceX: 6, sliceY: 1, 
    anims: { walk: { from: 0, to: 5, loop: true }, idle: 0 }
});

k.loadSprite("walk_up", "/sprites/Walk_Up-Sheet.png", {
    sliceX: 6, sliceY: 1, 
    anims: { walk: { from: 0, to: 5, loop: true }, idle: 0 }
});

k.loadSprite("walk_side", "/sprites/Walk_Side-Sheet.png", {
    sliceX: 6, sliceY: 1, 
    anims: { walk: { from: 0, to: 5, loop: true }, idle: 0 }
});

k.loadSpriteAtlas("/sprites/Furniture.png", {
    "cerca_horizontal": { x: 210, y: 420, width: 27, height: 24 }, 
    "cerca_vertical": { x: 180, y: 422, width: 8, height: 23 }     
});

// ============================================================================
// 2. GERAÇÃO PROCEDURAL DO MAPA (Com Zonas de Exclusão para Bancos)
// ============================================================================

const MAPA_LARGURA = 80;
const MAPA_ALTURA = 48;
const chaoMapa = []; 

// 1. Definimos os 8 bancos (2 espalhados em cada quadrante da grama)
const posicoesBancos = [
    // Quadrante 1 (Superior Esquerdo)
    { x: 128, y: 16 }, { x: 360, y: 16 },
    // Quadrante 2 (Superior Direito)
    { x: 860, y: 16 }, { x: 1100, y: 16 }, //
    // Quadrante 3 (Inferior Esquerdo)
    { x: 64, y: 320 }, { x: 64, y: 460 }, //
    // Quadrante 4 (Inferior Direito)
    { x: 980, y: 320 }, { x: 980, y: 460 }, //
    // Bancos Centrais
    { x: 280, y: 320 }, { x: 750, y: 320 }, //
];

// 2. Desenhamos os bancos fisicamente no mapa primeiro
for (const pos of posicoesBancos) {
    k.add([
        k.sprite("banco"),
        k.pos(pos.x, pos.y),
        k.z(pos.y + 14)
    ]);
}

// ============================================================================
// DECORAÇÃO FIXA (Cercas delineando os quadrantes)
// ============================================================================

// Posições onde as estradas encontram a grama (limites)
const limiteSuperiorY = 304; 
const limiteInferiorY = 448;
const limiteEsquerdoX = 560;
const limiteDireitoX = 704;

function construirCercas() {
    // 1. Cercas Horizontais (Largura de 27px, Altura de 24px)
    for (let x = 0; x < limiteEsquerdoX; x += 27) {
        let isPassagem = (x > 150 && x < 200) || (x > 400 && x < 450);
        
        if (!isPassagem) {
            k.add([ k.sprite("cerca_horizontal"), k.pos(x, limiteSuperiorY), k.area(), k.body({ isStatic: true }), k.z(limiteSuperiorY + 24) ]); // Z dinâmico
            k.add([ k.sprite("cerca_horizontal"), k.pos(x, limiteInferiorY), k.area(), k.body({ isStatic: true }), k.z(limiteInferiorY + 24) ]); // Z dinâmico
        }
    }

    for (let x = limiteDireitoX; x < MAPA_LARGURA * 16; x += 27) {
        let isPassagem = (x > 850 && x < 900) || (x > 1100 && x < 1150);
        
        if (!isPassagem) {
            k.add([ k.sprite("cerca_horizontal"), k.pos(x, limiteSuperiorY), k.area(), k.body({ isStatic: true }), k.z(limiteSuperiorY + 24) ]); // Z dinâmico
            k.add([ k.sprite("cerca_horizontal"), k.pos(x, limiteInferiorY), k.area(), k.body({ isStatic: true }), k.z(limiteInferiorY + 24) ]); // Z dinâmico
        }
    }

    // 2. Cercas Verticais (Altura de 23px)
    for (let y = 0; y < limiteSuperiorY; y += 23) {
        let isPassagem = (y > 100 && y < 150) || (y > 200 && y < 250);
        
        if (!isPassagem) {
            k.add([ k.sprite("cerca_vertical"), k.pos(limiteEsquerdoX, y), k.area(), k.body({ isStatic: true }), k.z(y + 23) ]); // Z dinâmico
            k.add([ k.sprite("cerca_vertical"), k.pos(limiteDireitoX, y), k.area(), k.body({ isStatic: true }), k.z(y + 23) ]); // Z dinâmico
        }
    }

    for (let y = limiteInferiorY; y < MAPA_ALTURA * 16; y += 23) {
        let isPassagem = (y > 550 && y < 600) || (y > 650 && y < 700);
        
        if (!isPassagem) {
            k.add([ k.sprite("cerca_vertical"), k.pos(limiteEsquerdoX, y), k.area(), k.body({ isStatic: true }), k.z(y + 23) ]); // Z dinâmico
            k.add([ k.sprite("cerca_vertical"), k.pos(limiteDireitoX, y), k.area(), k.body({ isStatic: true }), k.z(y + 23) ]); // Z dinâmico
        }
    }
}

// Executa a função para desenhar as cercas
construirCercas();

// 3. Gerador Procedural do Chão e Natureza
// 3. Gerador Procedural do Chão e Natureza
for (let y = 0; y < MAPA_ALTURA; y++) {
    let linha = "";
    for (let x = 0; x < MAPA_LARGURA; x++) {
        
        let isRoad = (y >= 20 && y <= 27) || (x >= 36 && x <= 43);
        let isBorder = x === 0 || x === MAPA_LARGURA - 1 || y === 0 || y === MAPA_ALTURA - 1;

        if (isRoad) {
            linha += "D"; 
        } else {
            linha += "G"; 
            
            // As variáveis nascem aqui e podem ser usadas em todo o bloco abaixo!
            let posX = x * 16;
            let posY = y * 16;

            if (isBorder) {
                // Árvores da Borda (Visuais) - Z-INDEX DINÂMICO APLICADO AQUI
                k.add([ k.sprite("arvore_verde"), k.pos(posX + 8, posY + 16), k.anchor("bot"), k.z(posY + 16) ]);
            } else {
                // ZONA DE EXCLUSÃO 1: Bancos
                let areaOcupadaPorBanco = posicoesBancos.some(banco => {
                    return Math.abs(banco.x - posX) < 80 && Math.abs(banco.y - posY) < 64;
                });

                // ZONA DE EXCLUSÃO 2: Cercas
                let isPertoDaCerca = 
                    (posY >= 288 && posY <= 320) || // Cerca horizontal superior
                    (posY >= 432 && posY <= 464) || // Cerca horizontal inferior
                    (posX >= 544 && posX <= 576) || // Cerca vertical esquerda
                    (posX >= 688 && posX <= 720);   // Cerca vertical direita

                // Só planta natureza se a área estiver livre de Bancos E de Cercas!
                if (!areaOcupadaPorBanco && !isPertoDaCerca) {
                    let chance = Math.random();
                    if (chance < 0.01) { 
                        k.add([ 
                            k.sprite("arvore_grande"), 
                            k.pos(posX + 8, posY + 16), k.anchor("bot"), 
                            k.area({ shape: new k.Rect(k.vec2(0, -10), 24, 20) }), 
                            k.body({ isStatic: true }), 
                            k.z(posY + 16) // Z-INDEX DINÂMICO APLICADO AQUI
                        ]);
                    } else if (chance < 0.04) { 
                        k.add([ 
                            k.sprite(k.choose(["arvore_verde", "arvore_amarela"])), 
                            k.pos(posX + 8, posY + 16), k.anchor("bot"), 
                            k.area({ shape: new k.Rect(k.vec2(0, -8), 16, 16) }), 
                            k.body({ isStatic: true }), 
                            k.z(posY + 16) // Z-INDEX DINÂMICO APLICADO AQUI
                        ]);
                    } else if (chance < 0.10) { 
                        k.add([ 
                            k.sprite("vegetacao_atlas", { frame: k.choose([50, 51, 52, 75, 76]) }), 
                            k.pos(posX, posY), 
                            k.z(-0.5) // MATO RASTEIRO CONTINUA NEGATIVO
                        ]);
                    }
                }
            }
        }
    }
    chaoMapa.push(linha);
}

k.addLevel(chaoMapa, {
    tileWidth: 16,   
    tileHeight: 16,  
    tiles: {
        "G": () => [ k.sprite("chao_atlas", { frame: 251 }), k.z(-2), "grama" ], 
        "D": () => [ k.sprite("chao_atlas", { frame: 282 }), k.z(-1), "caminho" ], 
    }
});

// ============================================================================
// AS 4 MURALHAS INVISÍVEIS (Paredes grossas anti-lag)
// ============================================================================

const ESPESSURA = 200; // 200 pixels de parede sólida para fora do mapa!

// Parede Superior (Cobre a borda de cima e avança 200px para cima)
k.add([ 
    k.pos(-ESPESSURA, -ESPESSURA), 
    k.area({ shape: new k.Rect(k.vec2(0, 0), (MAPA_LARGURA * 16) + (ESPESSURA * 2), ESPESSURA + 16) }), 
    k.body({ isStatic: true }) 
]);

// Parede Inferior (Cobre a borda de baixo e avança 200px para baixo)
k.add([ 
    k.pos(-ESPESSURA, (MAPA_ALTURA - 1) * 16), 
    k.area({ shape: new k.Rect(k.vec2(0, 0), (MAPA_LARGURA * 16) + (ESPESSURA * 2), ESPESSURA + 16) }), 
    k.body({ isStatic: true }) 
]);

// Parede Esquerda (Cobre a borda esquerda e avança 200px para a esquerda)
k.add([ 
    k.pos(-ESPESSURA, 0), 
    k.area({ shape: new k.Rect(k.vec2(0, 0), ESPESSURA + 16, MAPA_ALTURA * 16) }), 
    k.body({ isStatic: true }) 
]);

// Parede Direita (Cobre a borda direita e avança 200px para a direita)
k.add([ 
    k.pos((MAPA_LARGURA - 1) * 16, 0), 
    k.area({ shape: new k.Rect(k.vec2(0, 0), ESPESSURA + 16, MAPA_ALTURA * 16) }), 
    k.body({ isStatic: true }) 
]);

// ============================================================================
// 3. JOGADOR E ESTAÇÕES DE INTERAÇÃO
// ============================================================================

const centroX = (MAPA_LARGURA * 16) / 2;
const centroY = (MAPA_ALTURA * 16) / 2;

const player = k.add([
    k.sprite("walk_down", { anim: "idle" }), 
    k.pos(centroX, centroY), 
    k.area({ shape: new k.Rect(k.vec2(-3, -3), 6, 8) }), 
    k.body(),              
    k.anchor("center"),
    k.z(50), 
    "player"
]);

// Placeholders invisíveis no centro da estrada para testar seus diálogos
k.add([
    k.pos(centroX - 60, centroY), // Fica à esquerda de onde o jogador nasce
    k.area({ shape: new k.Rect(k.vec2(0, 0), 32, 32) }),
    k.body({ isStatic: true }),
    "barraca"
]);

k.add([
    k.pos(centroX + 60, centroY), // Fica à direita de onde o jogador nasce
    k.area({ shape: new k.Rect(k.vec2(0, 0), 32, 32) }),
    k.body({ isStatic: true }),
    "estacao_trabalho"
]);


// ============================================================================
// 4. MOVIMENTO E CÂMERA
// ============================================================================

const SPEED = 80;
let currentDir = "idle"; 

k.onUpdate(() => {
    player.z = player.pos.y + 24;
    k.camPos(player.pos);
    k.camScale(k.vec2(2.5));

    let moveX = 0;
    let moveY = 0;

    if (k.isKeyDown("a")) moveX = -SPEED;
    if (k.isKeyDown("d")) moveX = SPEED;
    if (k.isKeyDown("w")) moveY = -SPEED;
    if (k.isKeyDown("s")) moveY = SPEED;

    if (moveX !== 0 || moveY !== 0) {
        player.move(moveX, moveY);

        if (moveX !== 0) {
            let nextDir = moveX < 0 ? "left" : "right";
            if (currentDir !== nextDir) {
                player.use(k.sprite("walk_side"));
                player.play("walk");
                player.flipX = moveX < 0; 
                currentDir = nextDir;
            }
        } else {
            let nextDir = moveY < 0 ? "up" : "down";
            if (currentDir !== nextDir) {
                player.use(k.sprite(moveY < 0 ? "walk_up" : "walk_down"));
                player.play("walk");
                player.flipX = false;
                currentDir = nextDir;
            }
        }
    } else {
        if (currentDir !== "idle") {
            player.play("idle");
            currentDir = "idle";
        }
    }
});

// ============================================================================
// 5. SISTEMA DE DIÁLOGOS (UI E GATILHOS)
// ============================================================================

let dialogBox: any = null;

function showDialog(text: string) {
    if (dialogBox) k.destroy(dialogBox);

    dialogBox = k.add([
        k.rect(600, 100, { radius: 8 }),
        k.color(24, 24, 27), 
        k.outline(4, k.rgb(34, 197, 94)),
        k.fixed(), 
        k.pos(k.center().x, k.center().y + 200), 
        k.anchor("center"),
        k.z(9999), 
    ]);

    dialogBox.add([
        k.text(text, { size: 18, width: 560, align: "center", font: "sans-serif" }),
        k.color(255, 255, 255),
        k.anchor("center"),
    ]);
}

function hideDialog() {
    if (dialogBox) {
        k.destroy(dialogBox);
        dialogBox = null;
    }
}

player.onCollide("barraca", () => {
    showDialog("PROJETO EM DESTAQUE: SIAT\nRefatoração para o padrão P.A.P. com suporte a múltiplas formas de cumprimento.");
});
player.onCollideEnd("barraca", hideDialog);

player.onCollide("estacao_trabalho", () => {
    showDialog("ESTAÇÃO DE HABILIDADES (BACK-END)\nArquitetura de banco de dados, observers e APIs em PHP/Laravel.");
});
player.onCollideEnd("estacao_trabalho", hideDialog);