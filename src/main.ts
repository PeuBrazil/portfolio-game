import kaboom from "kaboom";

const k = kaboom({
    background: [24, 24, 27],
    global: false,
});

k.loadBean();

// 1. O Sistema de Níveis (Matriz)
// Cada caractere na matriz abaixo representa um espaço no mapa.
// 1. Carregar os recursos visuais (Assets)
// Por enquanto, vamos carregar cores sólidas simulando os elementos, 
// mas o próximo passo será trocar isso por imagens (PNGs) de pixel art!
// O mapa da Feira Renascentista
k.addLevel([
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "A                            A",
    "A    T                  T    A",
    "A                            A",
    "A         CCCCCCCCCC         A",
    "A         CCCCCCCCCC         A",
    "A    B    CCCCCCCCCC    B    A",
    "A         CCCCCCCCCC         A",
    "A         CCCCCCCCCC         A",
    "A         CCCCCCCCCC         A",
    "A    B    CCCCCCCCCC    B    A",
    "A         CCCCCCCCCC         A",
    "A         CCCCCCCCCC         A",
    "A                            A",
    "A    T                  T    A",
    "A                            A",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
], {
    tileWidth: 48,
    tileHeight: 48,
    
    tiles: {
        "A": () => [ k.rect(48, 48), k.color(34, 139, 34), k.area(), k.body({ isStatic: true }), "arvore" ],
        "B": () => [ k.rect(96, 48), k.color(210, 105, 30), k.area(), k.body({ isStatic: true }), "barraca" ],
        "T": () => [ k.rect(48, 48), k.color(139, 69, 19), k.area(), k.body({ isStatic: true }), "estacao_trabalho" ],
        "C": () => [ k.rect(48, 48), k.color(189, 154, 122), k.z(-1), "caminho" ],
    }
});

// 2. Adiciona o jogador ao cenário
const player = k.add([
    k.sprite("bean"),
    k.pos(k.center()),     // Inicializa no centro (agora cercado pelas paredes)
    k.area(),
    k.body(),              // O corpo do player reage às paredes com isStatic
    k.anchor("center"),
    k.scale(1),
    "player"
]);

// 3. Sistema de Movimento
const SPEED = 320;

k.onKeyDown("left", () => {
    player.move(-SPEED, 0);
});

k.onKeyDown("right", () => {
    player.move(SPEED, 0);
});

k.onKeyDown("up", () => {
    player.move(0, -SPEED);
});

k.onKeyDown("down", () => {
    player.move(0, SPEED);
});

// Faz a câmera do jogo seguir a posição do jogador a cada quadro (frame)
k.onUpdate(() => {
    k.camPos(player.pos);
});

// --- 1. SISTEMA DE DIÁLOGO (INTERFACE) ---
// Variável para controlar a caixa que está na tela
let dialogBox: any = null;

function showDialog(text: string) {
    // Se já existe um diálogo aberto, destruímos para não sobrepor
    if (dialogBox) k.destroy(dialogBox);

    // Cria a caixa principal (Fundo escuro com borda verde)
    dialogBox = k.add([
        k.rect(600, 100, { radius: 8 }),
        k.color(24, 24, 27), 
        k.outline(4, k.rgb(34, 197, 94)),
        // k.fixed() é essencial para UI: fixa a caixa na tela do jogador, 
        // ignorando o movimento da câmera pelo mapa
        k.fixed(), 
        k.pos(k.center().x, k.center().y + 200), // Posiciona na parte inferior
        k.anchor("center"),
        k.z(100), // Camada alta para ficar por cima das árvores e do jogador
    ]);

    // Adiciona o texto dentro da caixa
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

// --- 2. GATILHOS DE COLISÃO ---

// Interação com a Barraca de Projetos ('B')
player.onCollide("barraca", () => {
    showDialog("PROJETO EM DESTAQUE: \nRefatoração para o padrão com suporte a múltiplas formas de .");
});
player.onCollideEnd("barraca", hideDialog);

// Interação com a Estação de Trabalho ('T')
player.onCollide("estacao_trabalho", () => {
    showDialog("ESTAÇÃO DE HABILIDADES (BACK-END)\nArquitetura de banco de dados, observers e APIs em PHP/Laravel.");
});
player.onCollideEnd("estacao_trabalho", hideDialog);

// Animação de pulo (escala)
k.onKeyPress("space", () => {
    k.tween(player.scale, k.vec2(1.5), 0.2, (val) => player.scale = val, k.easings.easeOutQuad);
    setTimeout(() => {
        k.tween(player.scale, k.vec2(1), 0.2, (val) => player.scale = val, k.easings.easeOutQuad);
    }, 200);
});