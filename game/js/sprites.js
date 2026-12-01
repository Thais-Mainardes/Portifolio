"use strict";
/* =====================================================
   SPRITES | toda a pixel art é desenhada em código.
   Cada função cria um <canvas> pequeno (1 pixel = 1 pixel
   lógico do jogo) que depois é só "carimbado" na tela.
   Nenhuma imagem externa: o jogo todo cabe em texto.
   Novidade: os personagens ganham um contorno escuro de
   1 pixel (outline), o truque que deixa pixel art "bonitinha".
   ===================================================== */
(function (G) {
    'use strict';
    const C = {
        ink: '#0b0716', line: '#1b1033', pink: '#ff4fa3', pinkD: '#c2186b', pinkL: '#ffc2e2',
        green: '#22c55e', greenD: '#15803d', lime: '#7dffb0',
        yellow: '#ffd60a', yellowD: '#d99a00',
        lilac: '#8b7bff', lilacD: '#5b4fd6', white: '#f6f3ff', whiteD: '#d9d2f0',
        hair: '#6b3a2a', hairD: '#4a2418', hairL: '#9a5f4a',
        skin: '#f0b08a', skinD: '#c98462',
        teal: '#1fb89a', tealD: '#0e7c6b', tealL: '#52e3c2', stone: '#8a86a8', stoneD: '#5d5a80',
        wood: '#b8662e', woodD: '#7a3d18',
    };
    const PAD = 1; // espaço que o contorno ocupa em volta do desenho
    function make(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const x = c.getContext('2d');
        x.imageSmoothingEnabled = false;
        return [c, x];
    }
    const R = (x, px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
    /* Transforma um desenho em texto ('#' = pixel pintado) em um canvas colorido */
    function bitmap(rows, color) {
        const [c, x] = make(rows[0].length, rows.length);
        x.fillStyle = color;
        rows.forEach((row, y) => [...row].forEach((ch, i) => { if (ch === '#')
            x.fillRect(i, y, 1, 1); }));
        return c;
    }
    /* Contorno: pinta 1px em volta de todo pixel que não é transparente.
       O resultado é 2px maior (1 de cada lado), por isso existe a constante PAD. */
    function outline(src, color) {
        const w = src.width, h = src.height;
        const [c, x] = make(w + 2, h + 2);
        const data = src.getContext('2d').getImageData(0, 0, w, h).data;
        const solid = (i, j) => i >= 0 && j >= 0 && i < w && j < h && data[(j * w + i) * 4 + 3] > 0;
        x.fillStyle = color;
        for (let j = -1; j <= h; j++)
            for (let i = -1; i <= w; i++) {
                if (!solid(i, j) && (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1)))
                    x.fillRect(i + 1, j + 1, 1, 1);
            }
        x.drawImage(src, 1, 1);
        return c;
    }
    /* ---------- Personagem: Thais (16x24 + contorno) ----------
       kind: idle | blink (piscando) | walkA | walkB | jump */
    function playerFrame(kind) {
        const [c, x] = make(16, 24);
        const ox = 1, oy = 1;
        const up = kind === 'jump';
        // cabelo comprido, com brilho e sombra
        R(x, ox + 2, oy + 2, 10, 8, C.hair);
        R(x, ox + 1, oy + 5, 2, 10, C.hair);
        R(x, ox + 11, oy + 5, 2, 10, C.hair);
        R(x, ox + 3, oy, 8, 3, C.hair);
        R(x, ox + 4, oy, 4, 1, C.hairL);
        R(x, ox + 3, oy + 1, 2, 1, C.hairL);
        R(x, ox + 1, oy + 11, 1, 4, C.hairD);
        R(x, ox + 12, oy + 11, 1, 4, C.hairD);
        R(x, ox + 2, oy + 14, 2, 1, C.hairD);
        R(x, ox + 10, oy + 14, 2, 1, C.hairD);
        // rosto
        R(x, ox + 4, oy + 3, 6, 6, C.skin);
        R(x, ox + 3, oy + 2, 8, 2, C.hair); // franja
        R(x, ox + 4, oy + 3, 2, 1, C.hairL);
        if (kind === 'blink') {
            R(x, ox + 5, oy + 6, 1, 1, C.ink);
            R(x, ox + 8, oy + 6, 1, 1, C.ink);
        } // olhos fechados
        else {
            R(x, ox + 5, oy + 5, 1, 2, C.ink);
            R(x, ox + 8, oy + 5, 1, 2, C.ink);
        } // olhos
        R(x, ox + 4, oy + 7, 1, 1, C.pink);
        R(x, ox + 9, oy + 7, 1, 1, C.pink); // bochechas
        R(x, ox + 6, oy + 8, 2, 1, C.pinkD); // boca
        // laço rosa
        R(x, ox + 9, oy, 4, 3, C.pink);
        R(x, ox + 10, oy + 1, 1, 1, C.pinkD);
        R(x, ox + 12, oy + 2, 1, 1, C.pinkD);
        R(x, ox + 9, oy, 1, 1, C.pinkL);
        // pescoço e blusa branca com emblema verde
        R(x, ox + 6, oy + 9, 2, 1, C.skinD);
        R(x, ox + 3, oy + 10, 8, 5, C.white);
        R(x, ox + 3, oy + 14, 8, 1, C.whiteD);
        R(x, ox + 6, oy + 12, 2, 2, C.green);
        R(x, ox + 6, oy + 12, 1, 1, C.lime);
        // braços
        if (up) {
            R(x, ox + 0, oy + 8, 2, 3, C.white);
            R(x, ox + 0, oy + 6, 2, 2, C.skin);
            R(x, ox + 12, oy + 8, 2, 3, C.white);
            R(x, ox + 12, oy + 6, 2, 2, C.skin);
        }
        else {
            const sw = kind === 'walkA' ? 1 : kind === 'walkB' ? -1 : 0;
            R(x, ox + 1, oy + 10 + sw, 2, 3, C.white);
            R(x, ox + 1, oy + 13 + sw, 2, 2, C.skin);
            R(x, ox + 11, oy + 10 - sw, 2, 3, C.white);
            R(x, ox + 11, oy + 13 - sw, 2, 2, C.skin);
        }
        // saia verde com pregas
        R(x, ox + 3, oy + 15, 8, 3, C.green);
        R(x, ox + 4, oy + 15, 1, 3, C.lime);
        R(x, ox + 7, oy + 15, 1, 3, C.lime);
        R(x, ox + 10, oy + 15, 1, 3, C.lime);
        R(x, ox + 2, oy + 17, 10, 1, C.greenD);
        // pernas e tênis
        let l = 0, r = 0;
        if (kind === 'walkA') {
            l = -1;
            r = 1;
        }
        else if (kind === 'walkB') {
            l = 1;
            r = -1;
        }
        R(x, ox + 4 + l, oy + 18, 2, 3, C.skin);
        R(x, ox + 8 + r, oy + 18, 2, 3, C.skin);
        R(x, ox + 3 + l, oy + 21, 4, 1, C.white);
        R(x, ox + 7 + r, oy + 21, 4, 1, C.white);
        R(x, ox + 3 + l, oy + 21, 1, 1, C.pink);
        R(x, ox + 7 + r, oy + 21, 1, 1, C.pink);
        return outline(c, C.line);
    }
    /* ---------- Gatinho branco (18x13 + contorno) ---------- */
    function catFrame(kind) {
        const [c, x] = make(18, 13);
        const tail = kind === 'idleB' ? 0 : 1;
        R(x, 3, 5, 10, 6, C.white); // corpo
        R(x, 3, 9, 10, 2, '#cfc9ff'); // barriga
        R(x, 5, 5, 1, 3, '#cfc9ff');
        R(x, 8, 5, 1, 2, '#cfc9ff'); // listras de sombra
        R(x, 12, 3, 5, 5, C.white); // cabeça
        R(x, 12, 1, 1, 2, C.white);
        R(x, 16, 1, 1, 2, C.white); // orelhas
        R(x, 12, 1, 1, 1, C.pink);
        R(x, 16, 1, 1, 1, C.pink);
        R(x, 14, 5, 1, 1, C.ink);
        R(x, 16, 5, 1, 1, C.ink); // olhos
        R(x, 15, 6, 1, 1, C.pink); // focinho
        R(x, 13, 6, 1, 1, C.pinkL); // bochecha
        R(x, 0, tail ? 1 : 3, 2, 7, C.white);
        R(x, 1, tail ? 0 : 2, 2, 2, C.white); // rabo
        const a = kind === 'walkA' ? 1 : 0, b = kind === 'walkB' ? 1 : 0;
        R(x, 4 + a, 10, 2, 3 - a, C.white);
        R(x, 10 - b, 10, 2, 3 - b, C.white);
        return outline(c, C.line);
    }
    /* ---------- Ícones das estações (desenho em texto) ---------- */
    const ICONS = {
        heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
        star: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
        cap: ['...##...', '..####..', '.######.', '########', '.#.##.#.', '...##...', '...##...'],
        rocket: ['...#...', '..###..', '..###..', '.#####.', '.#####.', '.#####.', '#.###.#', '#..#..#', '...#...'],
        flag: ['#####..', '######.', '#######', '######.', '#####..', '#......', '#......', '#......', '#......'],
        mail: ['#########', '##.....##', '#.#...#.#', '#..#.#..#', '#...#...#', '#########'],
        trophy: ['#########', '#.#####.#', '#.#####.#', '..#####..', '...###...', '....#....', '...###...', '..#####..'],
    };
    function icon(name, color) { return bitmap(ICONS[name], color); }
    /* ---------- Cenário ---------- */
    function cloud(w, pinkMain) {
        const [c, x] = make(w, 13);
        const main = pinkMain ? '#ffd1ea' : '#d8c9ff', shade = pinkMain ? '#e98bc9' : '#a58bff';
        R(x, 3, 5, w - 6, 6, main);
        R(x, 6, 2, 8, 4, main);
        if (w >= 26)
            R(x, 14, 0, 9, 6, main);
        R(x, 3, 9, w - 6, 2, shade);
        R(x, 1, 7, 2, 3, main);
        R(x, w - 3, 7, 2, 3, main);
        R(x, 7, 2, 3, 1, '#fff');
        if (w >= 26)
            R(x, 15, 0, 4, 1, '#fff');
        return c;
    }
    /* Lua crescente com crateras suaves */
    function moon() {
        const [c, x] = make(30, 30);
        for (let j = 0; j < 30; j++)
            for (let i = 0; i < 30; i++) {
                const d1 = Math.hypot(i - 14, j - 15), d2 = Math.hypot(i - 20, j - 12);
                if (d1 < 12 && d2 >= 10) {
                    x.fillStyle = d1 < 7 ? '#fff6b0' : d1 < 10 ? '#ffe98a' : '#ffd95a';
                    x.fillRect(i, j, 1, 1);
                }
            }
        R(x, 7, 18, 2, 2, '#f2c94c');
        R(x, 10, 22, 2, 1, '#f2c94c');
        R(x, 5, 13, 1, 2, '#f2c94c');
        return c;
    }
    /* Halo da lua: anéis translúcidos (em degraus, para manter o estilo pixel) */
    function moonGlow() {
        const S = 70, [c, x] = make(S, S);
        for (let j = 0; j < S; j++)
            for (let i = 0; i < S; i++) {
                const d = Math.hypot(i - S / 2, j - S / 2);
                const a = d < 14 ? 0 : Math.max(0, 1 - (d - 14) / 21);
                const step = Math.floor(a * 5) / 5;
                if (step > 0) {
                    x.fillStyle = `rgba(255, 224, 140, ${(step * 0.12).toFixed(3)})`;
                    x.fillRect(i, j, 1, 1);
                }
            }
        return c;
    }
    function rng(seed) {
        return function () {
            seed |= 0;
            seed = seed + 0x6D2B79F5 | 0;
            let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    /* Prédios: camada que repete sem emenda (a última casa fecha exatamente em 480 px).
       "far" = longe, azulada e sem janelas; "near" = perto, escura, com janelas acesas em grade. */
    function skylineLayer(seed, height, minH, maxH, body, edge, windows) {
        const W = 480, [c, x] = make(W, height), rand = rng(seed);
        let px = 0;
        while (px < W) {
            let bw = 18 + Math.floor(rand() * 18);
            if (W - (px + bw) < 20)
                bw = W - px; // último prédio fecha a faixa
            const bh = minH + Math.floor(rand() * (maxH - minH)), top = height - bh;
            R(x, px, top, bw, bh, body);
            R(x, px, top, bw, 1, edge); // beirada de luz no topo
            R(x, px + bw - 1, top, 1, bh, edge); // lateral iluminada
            if (rand() > .6)
                R(x, px + (bw >> 1), top - 5, 1, 5, edge); // antena
            if (windows)
                for (let wy = top + 5; wy < height - 4; wy += 6)
                    for (let wx = px + 4; wx < px + bw - 4; wx += 6) {
                        if (rand() > .78)
                            R(x, wx, wy, 2, 3, rand() > .45 ? '#c9a23a' : '#c25a9a');
                    }
            px += bw;
        }
        return c;
    }
    const skyline = () => skylineLayer(7, 64, 22, 56, '#120d2b', '#2c2160', true);
    const skylineFar = () => skylineLayer(19, 86, 30, 78, '#1d1445', '#33266f', false);
    /* Árvore fofa: copa em 3 tons, florzinhas rosa */
    function tree() {
        const [c, x] = make(44, 58);
        R(x, 19, 28, 6, 30, '#4b3a9a');
        R(x, 22, 30, 2, 28, '#3a2c7a');
        R(x, 12, 36, 8, 3, '#4b3a9a');
        R(x, 26, 40, 8, 3, '#4b3a9a');
        R(x, 6, 12, 32, 18, C.teal);
        R(x, 11, 5, 22, 10, C.teal);
        R(x, 2, 18, 40, 8, C.teal);
        R(x, 11, 5, 22, 3, C.tealL);
        R(x, 6, 12, 12, 3, C.tealL);
        R(x, 2, 18, 8, 2, C.tealL); // luz vinda de cima
        R(x, 6, 26, 32, 4, C.tealD);
        R(x, 2, 24, 40, 2, C.tealD);
        const r = rng(3);
        for (let i = 0; i < 26; i++)
            R(x, 5 + Math.floor(r() * 34), 6 + Math.floor(r() * 20), 2, 2, i % 4 === 0 ? C.pinkL : i % 3 ? C.lime : '#ffffff');
        return c;
    }
    function lamp() {
        const [c, x] = make(18, 48);
        R(x, 7, 8, 3, 40, '#4a5ad0');
        R(x, 7, 8, 1, 40, '#7b8bff');
        R(x, 4, 44, 9, 4, '#3a47a8');
        R(x, 7, 4, 9, 3, '#4a5ad0');
        R(x, 13, 6, 4, 3, '#4a5ad0');
        R(x, 13, 8, 4, 2, '#fff3a0');
        return c;
    }
    /* Arbusto com florzinhas e contorno */
    function bush() {
        const [c, x] = make(24, 12);
        R(x, 2, 4, 20, 8, C.greenD);
        R(x, 5, 1, 8, 6, C.green);
        R(x, 12, 3, 8, 5, C.green);
        R(x, 5, 1, 8, 1, C.lime);
        R(x, 12, 3, 8, 1, C.lime);
        R(x, 7, 2, 2, 1, C.lime);
        R(x, 14, 4, 2, 1, C.lime);
        R(x, 4, 7, 2, 2, C.pink);
        R(x, 4, 7, 1, 1, C.pinkL);
        R(x, 17, 6, 2, 2, C.yellow);
        R(x, 11, 8, 2, 2, '#fff');
        return outline(c, '#0f3a2a');
    }
    function groundTile() {
        const [c, x] = make(32, 30);
        R(x, 0, 0, 32, 3, C.green);
        R(x, 0, 3, 32, 2, C.greenD);
        for (let i = 0; i < 32; i += 4)
            R(x, i, 0, 2, 1, C.lime);
        for (let row = 0; row < 3; row++) {
            const y = 5 + row * 8, off = row % 2 ? 8 : 0;
            R(x, 0, y, 32, 8, row % 2 ? '#3b3bd6' : '#4c4cff');
            R(x, 0, y + 7, 32, 1, '#23236e');
            for (let bx = off; bx < 32; bx += 16)
                R(x, bx, y, 1, 8, '#23236e');
            for (let bx = off + 2; bx < 32; bx += 16)
                R(x, bx, y + 1, 5, 1, '#7a7aff');
        }
        return c;
    }
    /* Plataforma flutuante com sombra por baixo e brilho em cima */
    function platformTile() {
        const [c, x] = make(16, 10);
        R(x, 0, 0, 16, 2, '#ff9ad1');
        R(x, 0, 0, 16, 1, '#ffd1ea');
        R(x, 0, 2, 16, 1, C.pink);
        R(x, 0, 3, 16, 5, C.lilac);
        R(x, 0, 7, 16, 1, C.lilacD);
        R(x, 7, 3, 1, 5, C.lilacD);
        R(x, 2, 4, 3, 1, '#b7acff');
        R(x, 0, 8, 16, 2, 'rgba(0,0,0,.28)');
        return c;
    }
    G.Sprites = {
        C, make, R, rng, PAD,
        player: { idle: playerFrame('idle'), blink: playerFrame('blink'), walkA: playerFrame('walkA'), walkB: playerFrame('walkB'), jump: playerFrame('jump') },
        cat: { idleA: catFrame('idleA'), idleB: catFrame('idleB'), walkA: catFrame('walkA'), walkB: catFrame('walkB') },
        icon,
        clouds: [cloud(22, true), cloud(30, false), cloud(26, true)],
        moon: moon(), moonGlow: moonGlow(), skyline: skyline(), skylineFar: skylineFar(), tree: tree(), lamp: lamp(), bush: bush(),
        ground: groundTile(), platform: platformTile(),
    };
})((window.Game = window.Game || {}));
