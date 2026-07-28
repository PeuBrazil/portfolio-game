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

// ============================================================================
// 2. GERAÇÃO PROCEDURAL DO MAPA (MAPA REDUZIDO E OTIMIZADO)
// ============================================================================

const MAPA_LARGURA = 80;
const MAPA_ALTURA = 48;
const chaoMapa = []; 

for (let y = 0; y < MAPA_ALTURA; y++) {
    let linha = "";
    for (let x = 0; x < MAPA_LARGURA; x++) {
        
        // Estrada centralizada proporcionalmente ao novo tamanho (8 blocos de largura)
        let isRoad = (y >= 20 && y <= 27) || (x >= 36 && x <= 43);
        let isBorder = x === 0 || x === MAPA_LARGURA - 1 || y === 0 || y === MAPA_ALTURA - 1;

        if (isRoad) {
            linha += "D"; 
        } else {
            linha += "G"; 
            
            let posX = x * 16;
            let posY = y * 16;

            if (isBorder) {
                // Árvores da Borda (Visuais)
                k.add([ 
                    k.sprite("arvore_verde"), 
                    k.pos(posX + 8, posY + 16), 
                    k.anchor("bot"),            
                    k.z(10) 
                ]);
            } else {
                let chance = Math.random();
                if (chance < 0.01) { 
                    k.add([ 
                        k.sprite("arvore_grande"), 
                        k.pos(posX + 8, posY + 16), 
                        k.anchor("bot"), 
                        k.area({ shape: new k.Rect(k.vec2(0, -10), 24, 20) }), 
                        k.body({ isStatic: true }), k.z(10) 
                    ]);
                } else if (chance < 0.04) { 
                    k.add([ 
                        k.sprite(k.choose(["arvore_verde", "arvore_amarela"])), 
                        k.pos(posX + 8, posY + 16), 
                        k.anchor("bot"), 
                        k.area({ shape: new k.Rect(k.vec2(0, -8), 16, 16) }), 
                        k.body({ isStatic: true }), k.z(10) 
                    ]);
                } else if (chance < 0.10) { 
                    k.add([ 
                        k.sprite("vegetacao_atlas", { frame: k.choose([50, 51, 52, 75, 76]) }), 
                        k.pos(posX, posY), 
                        k.z(-0.5) 
                    ]);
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
        k.z(100), 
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