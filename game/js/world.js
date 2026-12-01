"use strict";
/* =====================================================
   WORLD | o mapa (plataformas, moedas, decoração) e o
   desenho do cenário em camadas, com paralaxe: camadas
   mais "longe" se movem mais devagar que as próximas.
   ===================================================== */
(function (G) {
    'use strict';
    const S = G.Sprites, C = S.C, D = G.DATA;
    const W = 320, H = 180, GROUND = 152;
    /* ---------- Layout do mapa ---------- */
    // Plataformas: o jogador pode pular nelas vindo de baixo e pousar em cima.
    const PLATFORMS_1 = [
        { x: 528, y: 116, w: 48 }, { x: 616, y: 90, w: 32 },
        { x: 864, y: 116, w: 64 }, { x: 968, y: 88, w: 32 },
        { x: 1208, y: 116, w: 48 }, { x: 1296, y: 90, w: 48 },
        { x: 1552, y: 116, w: 64 }, { x: 1656, y: 90, w: 32 },
        { x: 1888, y: 116, w: 48 }, { x: 1968, y: 92, w: 48 },
        { x: 2232, y: 116, w: 48 },
    ];
    const ARCS_1 = [[230, 3], [560, 3], [880, 3], [1170, 3], [1520, 3], [1860, 3], [2200, 4], [2360, 3]];
    // As listas abaixo são "do nível atual": setLevel() as troca (mesmo objeto, conteúdo novo).
    const platforms = [];
    const coins = [];
    let level = 1;
    function layout(n) {
        level = n;
        platforms.length = 0;
        coins.length = 0;
        (n === 1 ? PLATFORMS_1 : D.l2.platforms).forEach((p) => platforms.push({ ...p }));
        // Moedas: uma fileira sobre cada plataforma e arcos no chão.
        platforms.forEach((p) => { for (let i = 0; i < p.w / 16; i++)
            coins.push({ x: p.x + 8 + i * 16, y: p.y - 12, got: false }); });
        (n === 1 ? ARCS_1 : D.l2.arcs).forEach(([cx, c]) => {
            for (let i = 0; i < c; i++)
                coins.push({ x: cx + i * 16, y: GROUND - 14 - Math.round(Math.sin(i / (c - 1) * Math.PI) * 14), got: false });
        });
    }
    layout(1);
    const decor = [];
    [30, 300, 590, 910, 1240, 1580, 1920, 2260, 2640].forEach((x) => decor.push({ type: 'lamp', x }));
    const rand = S.rng(21);
    for (let x = 130; x < D.worldW - 60; x += 70 + Math.floor(rand() * 70)) {
        const near = D.stations.some((s) => Math.abs(s.x - x) < 70) || Math.abs(D.castleX - x) < 70;
        if (near)
            continue;
        decor.push({ type: rand() > .55 ? 'tree' : 'bush', x });
    }
    decor.sort((a, b) => (a.type === 'tree' ? -1 : 1) - (b.type === 'tree' ? -1 : 1));
    // Fase 2: racks de servidor no lugar de árvores (seed própria: não mexe na Fase 1)
    const decor2 = [];
    {
        const r2 = S.rng(33);
        for (let x = 120; x < D.l2.worldW - 80; x += 90 + Math.floor(r2() * 90))
            decor2.push({ type: 'rack', x });
    }
    // Estrelas do fundo (posição aleatória fixa)
    const stars = Array.from({ length: 56 }, () => ({
        x: Math.floor(rand() * 480), y: Math.floor(rand() * 96), c: ['#ffffff', '#cfd6ff', '#ffe9a8'][Math.floor(rand() * 3)], o: Math.floor(rand() * 90),
    }));
    const clouds = [{ x: 40, y: 30, s: 0 }, { x: 190, y: 52, s: 1 }, { x: 330, y: 22, s: 2 }, { x: 470, y: 60, s: 0 }, { x: 620, y: 34, s: 1 }, { x: 760, y: 18, s: 2 }];
    // Tufos de grama e florzinhas no chão (posições fixas pelo mundo todo)
    const flowerColors = [C.pink, C.yellow, '#ffffff', '#b7acff'];
    const tufts = [];
    const flowers = [];
    for (let x = 6; x < D.worldW; x += 9 + Math.floor(rand() * 12))
        tufts.push({ x, h: 2 + Math.floor(rand() * 3), ph: rand() * 6 });
    for (let x = 50; x < D.worldW; x += 55 + Math.floor(rand() * 60))
        flowers.push({ x, c: flowerColors[Math.floor(rand() * flowerColors.length)] });
    // Vagalumes: pontinhos de luz que passeiam pelo cenário
    const fireflies = Array.from({ length: 22 }, (_, i) => ({
        x: (i / 22) * D.worldW + rand() * 60, y: GROUND - 80 + rand() * 66, ph: rand() * Math.PI * 2, sp: 0.6 + rand() * 0.8,
    }));
    /* ---------- Funções de desenho ---------- */
    function text(ctx, str, x, y, color, align, noShadow) { G.Font.draw(ctx, str, x, y, color, align, noShadow); }
    /* Balão amarelo "[E] ABRIR" com uma setinha apontando para baixo */
    function prompt(ctx, x, y, label) {
        const w = G.Font.width(label) + 8, left = Math.round(x - w / 2);
        ctx.fillStyle = '#000';
        ctx.fillRect(left + 1, y + 1, w, 12);
        ctx.fillStyle = C.yellow;
        ctx.fillRect(left, y, w, 12);
        ctx.fillStyle = '#000';
        ctx.fillRect(x - 2, y + 13, 5, 1);
        ctx.fillStyle = C.yellow;
        ctx.fillRect(x - 2, y + 12, 5, 1);
        ctx.fillRect(x - 1, y + 13, 3, 1);
        ctx.fillRect(x, y + 14, 1, 1);
        G.Font.draw(ctx, label, x, y + 10, '#1a1500', 'center', true);
    }
    /* Céu em degradê de pixel art: faixas com "dither" (xadrez) entre uma cor e outra.
       É desenhado UMA vez num canvas e só copiado a cada quadro (barato e sem tremer). */
    const skies = {};
    function buildSky(n) {
        const [c, g] = S.make(W, H);
        const stops = n === 1
            ? ['#04030b', '#070514', '#0b0720', '#110a2e', '#1a0e40', '#271456', '#3a1a68', '#55226f']
            : ['#020a12', '#041421', '#061d30', '#08283f', '#0b3550', '#0f4660', '#145a78', '#1b6f8c'];
        const bandH = Math.ceil(GROUND / stops.length);
        stops.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * bandH, W, bandH + 1); });
        for (let i = 1; i < stops.length; i++) {
            g.fillStyle = stops[i];
            for (let x = 0; x < W; x += 2) {
                g.fillRect(x + (i % 2), i * bandH - 2, 1, 1);
                g.fillRect(x + ((i + 1) % 2), i * bandH - 1, 1, 1);
            }
        }
        g.fillStyle = stops[stops.length - 1];
        g.fillRect(0, GROUND - 1, W, H);
        return c;
    }
    // "Chuva de dados" da Fase 2: colunas de bits caindo (posição fixa por coluna)
    const rainCols = Array.from({ length: 34 }, () => ({ x: Math.floor(rand() * 480), y: Math.floor(rand() * 140), sp: 0.25 + rand() * 0.6, len: 3 + Math.floor(rand() * 6) }));
    /* Fundo da Fase 2: sol "synthwave", chuva de dados e prédios azulados */
    function backdrop2(ctx, cam, t) {
        const cx = 250, cy = 62, r = 22;
        for (let dy = -r; dy <= r; dy++) {
            if (dy > 2 && (dy + r) % 6 > 3)
                continue; // listras do sol retrô
            const w = Math.floor(Math.sqrt(r * r - dy * dy));
            ctx.fillStyle = dy < 0 ? '#ff8ad8' : '#ff4fa3';
            ctx.fillRect(cx - w, cy + dy, w * 2, 1);
        }
        rainCols.forEach((c) => {
            const x = Math.floor((((c.x - cam * 0.1) % 480) + 480) % 480);
            if (x >= W)
                return;
            const head = Math.floor((c.y + t * c.sp) % 150);
            for (let k = 0; k < c.len; k++) {
                ctx.globalAlpha = 0.75 - k * 0.11;
                ctx.fillStyle = k === 0 ? '#d9fbff' : '#2de2ff';
                ctx.fillRect(x, head - k * 3, 1, 2);
            }
            ctx.globalAlpha = 1;
        });
        const fx = -Math.floor((cam * 0.16) % 480), nx = -Math.floor((cam * 0.34) % 480);
        ctx.drawImage(S.skylineFar, fx, GROUND - 86);
        ctx.drawImage(S.skylineFar, fx + 480, GROUND - 86);
        ctx.drawImage(S.skyline, nx, GROUND - 64);
        ctx.drawImage(S.skyline, nx + 480, GROUND - 64);
        ctx.fillStyle = 'rgba(0, 150, 220, .30)';
        ctx.fillRect(0, GROUND - 86, W, 86); // tinge os prédios de azul
        ctx.fillStyle = 'rgba(0, 220, 255, .14)';
        ctx.fillRect(0, GROUND - 12, W, 12);
    }
    function backdrop(ctx, cam, t) {
        const sky = skies[level] || (skies[level] = buildSky(level));
        ctx.drawImage(sky, 0, 0);
        if (level === 2) {
            backdrop2(ctx, cam, t);
            return;
        }
        // estrelas: pontinhos brancos; algumas maiores piscam em cruz
        stars.forEach((s, i) => {
            const x = Math.floor((((s.x - cam * 0.06) % 480) + 480) % 480);
            if (x >= W)
                return;
            const big = i % 7 === 0, on = Math.floor((t + s.o) / 36) % 3 !== 0;
            ctx.fillStyle = s.c;
            ctx.globalAlpha = big ? 1 : (on ? .85 : .4);
            ctx.fillRect(x, s.y, 1, 1);
            if (big && on) {
                ctx.globalAlpha = .6;
                ctx.fillRect(x - 1, s.y, 3, 1);
                ctx.fillRect(x, s.y - 1, 1, 3);
            }
            ctx.globalAlpha = 1;
        });
        // estrela cadente de tempos em tempos
        if (t > 0) {
            const cyc = t % 840, n = Math.floor(t / 840) % 3;
            if (cyc < 30) {
                const p = cyc / 30, sx = 30 + n * 70 + p * 120, sy = 8 + n * 6 + p * 52;
                for (let k = 0; k < 8; k++) {
                    ctx.globalAlpha = (1 - k / 8) * (1 - p * .5);
                    ctx.fillStyle = k < 2 ? '#ffffff' : '#cfd6ff';
                    ctx.fillRect(Math.round(sx - k * 2.2), Math.round(sy - k * 1.4), 2, 1);
                }
                ctx.globalAlpha = 1;
            }
        }
        ctx.drawImage(S.moonGlow, 262 - 20, 14 - 20);
        ctx.drawImage(S.moon, 262, 14);
        // duas camadas de prédios com paralaxe (longe move menos que perto)
        const fx = -Math.floor((cam * 0.16) % 480), nx = -Math.floor((cam * 0.34) % 480);
        ctx.drawImage(S.skylineFar, fx, GROUND - 86);
        ctx.drawImage(S.skylineFar, fx + 480, GROUND - 86);
        ctx.drawImage(S.skyline, nx, GROUND - 64);
        ctx.drawImage(S.skyline, nx + 480, GROUND - 64);
        // nuvens flutuando
        clouds.forEach((c) => {
            const span = 900, x = (((c.x - cam * 0.45 - t * 0.12) % span) + span) % span - 60;
            if (x > W)
                return;
            ctx.drawImage(S.clouds[c.s], Math.round(x), c.y);
        });
        // neblina rosada rente ao chão: "cola" os prédios no cenário
        ctx.fillStyle = 'rgba(120, 50, 130, .22)';
        ctx.fillRect(0, GROUND - 12, W, 12);
        ctx.fillStyle = 'rgba(120, 50, 130, .16)';
        ctx.fillRect(0, GROUND - 22, W, 10);
    }
    function ground(ctx, cam, t) {
        const start = -(Math.round(cam) % 32);
        for (let x = start; x < W; x += 32)
            ctx.drawImage(S.ground, x, GROUND);
        if (level === 2) { // chão "circuito": tinge de ciano + linha de luz
            ctx.fillStyle = 'rgba(0, 190, 255, .42)';
            ctx.fillRect(0, GROUND, W, H - GROUND);
            ctx.fillStyle = '#7df9ff';
            ctx.fillRect(0, GROUND, W, 1);
            for (let x = -(Math.round(cam) % 24); x < W; x += 24) {
                ctx.fillStyle = 'rgba(255,255,255,.18)';
                ctx.fillRect(x, GROUND + 5, 12, 1);
                ctx.fillRect(x + 12, GROUND + 11, 6, 1);
            }
            return;
        }
        // tufos de grama balançando com o vento
        tufts.forEach((f) => {
            const x = Math.round(f.x - cam);
            if (x < -3 || x > W + 3)
                return;
            const sway = Math.round(Math.sin(t / 24 + f.ph) * 0.9);
            ctx.fillStyle = C.green;
            ctx.fillRect(x, GROUND - f.h, 1, f.h);
            ctx.fillStyle = C.lime;
            ctx.fillRect(x + sway, GROUND - f.h - 1, 1, 1);
            ctx.fillRect(x + 2, GROUND - f.h + 1, 1, f.h - 1);
            ctx.fillStyle = C.greenD;
            ctx.fillRect(x - 1, GROUND - 1, 1, 1);
        });
        // florzinhas
        flowers.forEach((f) => {
            const x = Math.round(f.x - cam);
            if (x < -4 || x > W + 4)
                return;
            ctx.fillStyle = C.greenD;
            ctx.fillRect(x, GROUND - 3, 1, 3);
            ctx.fillStyle = f.c;
            ctx.fillRect(x - 1, GROUND - 5, 3, 1);
            ctx.fillRect(x - 1, GROUND - 3, 3, 1);
            ctx.fillRect(x - 1, GROUND - 4, 1, 1);
            ctx.fillRect(x + 1, GROUND - 4, 1, 1);
            ctx.fillStyle = C.yellowD;
            ctx.fillRect(x, GROUND - 4, 1, 1);
        });
    }
    function decoration(ctx, cam, t) {
        (level === 1 ? decor : decor2).forEach((d) => {
            const x = Math.round(d.x - cam);
            if (x < -50 || x > W + 50)
                return;
            if (d.type === 'rack') {
                ctx.fillStyle = '#0a1622';
                ctx.fillRect(x - 9, GROUND - 38, 18, 38);
                ctx.fillStyle = '#16314a';
                ctx.fillRect(x - 8, GROUND - 37, 16, 36);
                for (let r = 0; r < 6; r++) {
                    ctx.fillStyle = '#0c2236';
                    ctx.fillRect(x - 7, GROUND - 35 + r * 6, 14, 4);
                    const on = Math.floor((t + d.x + r * 17) / 20) % 5;
                    ctx.fillStyle = on === 0 ? '#ff4fa3' : on < 3 ? '#4cff9a' : '#2de2ff';
                    ctx.fillRect(x + 3, GROUND - 34 + r * 6, 2, 2);
                    ctx.fillStyle = '#2b5a80';
                    ctx.fillRect(x - 6, GROUND - 34 + r * 6, 6, 1);
                }
            }
            else if (d.type === 'tree') {
                const sway = Math.round(Math.sin(t / 50 + d.x) * 0.6); // a copa balança de leve
                ctx.drawImage(S.tree, x - 22 + sway, GROUND - 56);
            }
            else if (d.type === 'bush')
                ctx.drawImage(S.bush, x - 13, GROUND - 11);
            else {
                // poste de luz: cone de luz + halo que pisca de leve
                const flick = 0.07 + Math.sin(t / 9 + d.x) * 0.008;
                ctx.fillStyle = `rgba(255, 243, 160, ${flick.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(x + 6, GROUND - 38);
                ctx.lineTo(x - 22, GROUND);
                ctx.lineTo(x + 34, GROUND);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 243, 160, .08)';
                ctx.beginPath();
                ctx.arc(x + 9, GROUND - 38, 11, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 243, 160, .10)';
                ctx.beginPath();
                ctx.arc(x + 9, GROUND - 38, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.drawImage(S.lamp, x - 5, GROUND - 46);
            }
        });
    }
    function drawPlatforms(ctx, cam) {
        platforms.forEach((p) => {
            for (let i = 0; i < p.w / 16; i++) {
                const x = p.x + i * 16 - Math.round(cam);
                if (x > -16 && x < W) {
                    ctx.drawImage(S.platform, x, p.y);
                    if (level === 2) {
                        ctx.fillStyle = 'rgba(0, 210, 255, .38)';
                        ctx.fillRect(x, p.y, 16, 9);
                    }
                }
            }
        });
    }
    function drawCoins(ctx, cam, t) {
        coins.forEach((c, i) => {
            if (c.got)
                return;
            const x = c.x - Math.round(cam);
            if (x < -8 || x > W + 8)
                return;
            const bob = Math.round(Math.sin((t + i * 9) / 14) * 2);
            const w = 2 + Math.round(Math.abs(Math.cos((t + i * 7) / 12)) * 4); // girando: largura muda
            const px = Math.round(x - w / 2), py = c.y + bob;
            ctx.fillStyle = 'rgba(0,0,0,.22)';
            ctx.fillRect(Math.round(x - 3), GROUND - 1, 6, 1); // sombrinha no chão
            ctx.fillStyle = C.line;
            ctx.fillRect(px - 1, py - 1, w + 2, 10); // contorno
            ctx.fillStyle = C.yellowD;
            ctx.fillRect(px, py, w, 8);
            ctx.fillStyle = C.yellow;
            ctx.fillRect(px + 1, py + 1, Math.max(1, w - 2), 6);
            if (w > 4) {
                ctx.fillStyle = '#fff6b0';
                ctx.fillRect(px + 1, py + 1, 1, 3);
            }
            if ((t + i * 13) % 110 < 5) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(px + w + 1, py - 2, 1, 3);
                ctx.fillRect(px + w, py - 1, 3, 1);
            } // brilhinho
        });
    }
    /* Vagalumes e brilhos (desenhados na frente do cenário, atrás da Thais) */
    function drawFireflies(ctx, cam, t) {
        fireflies.forEach((f) => {
            const x = f.x - cam + Math.sin(t / 60 * f.sp + f.ph) * 7;
            if (x < -6 || x > W + 6)
                return;
            const y = f.y + Math.sin(t / 45 * f.sp + f.ph * 2) * 5;
            const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 22 + f.ph * 3));
            ctx.globalAlpha = a * 0.28;
            ctx.fillStyle = level === 2 ? '#7df9ff' : '#f6ff8a';
            ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
            ctx.globalAlpha = a;
            ctx.fillStyle = level === 2 ? '#e6feff' : '#fffbd0';
            ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
            ctx.globalAlpha = 1;
        });
    }
    /* Vinheta: cantos levemente mais escuros dão "foco" no centro. Calculada uma vez. */
    let vignette = null;
    function drawVignette(ctx) {
        if (!vignette) {
            const [c, g] = S.make(W, H);
            for (let j = 0; j < H; j++)
                for (let i = 0; i < W; i++) {
                    const dx = (i - W / 2) / (W / 2), dy = (j - H / 2) / (H / 2);
                    const d = Math.sqrt(dx * dx * 0.8 + dy * dy * 1.1);
                    const a = Math.floor(Math.min(1, Math.max(0, (d - 0.72) / 0.6)) * 6) / 6 * 0.5; // em degraus: mantém o clima pixel
                    if (a > 0) {
                        g.fillStyle = `rgba(6, 3, 18, ${a.toFixed(3)})`;
                        g.fillRect(i, j, 1, 1);
                    }
                }
            vignette = c;
        }
        ctx.drawImage(vignette, 0, 0);
    }
    /* Estação: pedestal + poste + placa rosa + ícone flutuante */
    const iconCache = {};
    function stationIcon(st) { return iconCache[st.id] || (iconCache[st.id] = S.icon(st.icon, st.color)); }
    function drawStation(ctx, st, cam, t, near, visited) {
        const x = Math.round(st.x - cam);
        if (x < -70 || x > W + 70)
            return;
        // brilho no chão quando o jogador está perto
        if (near) {
            ctx.fillStyle = 'rgba(255, 79, 163, 0.22)';
            ctx.fillRect(x - 30, GROUND - 2, 60, 3);
            ctx.fillStyle = 'rgba(255,79,163,.12)';
            ctx.fillRect(x - 24, GROUND - 6, 48, 4);
        }
        ctx.fillStyle = C.stone;
        ctx.fillRect(x - 14, GROUND - 6, 28, 6);
        ctx.fillStyle = '#b3afd0';
        ctx.fillRect(x - 14, GROUND - 6, 28, 1);
        ctx.fillStyle = C.woodD;
        ctx.fillRect(x - 2, GROUND - 16, 4, 10);
        ctx.fillStyle = C.wood;
        ctx.fillRect(x - 2, GROUND - 16, 2, 10);
        // placa (janela retrô)
        const bx = x - 50, by = GROUND - 38;
        ctx.fillStyle = '#000';
        ctx.fillRect(bx + 2, by + 2, 100, 22);
        ctx.fillStyle = visited ? '#9be8b8' : C.pinkL;
        ctx.fillRect(bx, by, 100, 22);
        ctx.fillStyle = visited ? C.green : C.pink;
        ctx.fillRect(bx, by, 100, 6);
        ctx.fillStyle = '#fff';
        ctx.fillRect(bx + 3, by + 2, 2, 2);
        ctx.fillRect(bx + 7, by + 2, 2, 2);
        ctx.fillStyle = visited ? C.greenD : C.pinkD;
        ctx.fillRect(bx, by + 21, 100, 1);
        ctx.fillRect(bx + 99, by, 1, 22);
        text(ctx, st.label, x, by + 18, '#3b0d3a', 'center', true);
        if (visited) {
            ctx.fillStyle = '#04210f';
            [[93, 1], [94, 2], [95, 3], [96, 2], [97, 1], [98, 0]].forEach(([dx, dy]) => ctx.fillRect(bx + dx - 4, by + dy + 1, 1, 2));
        }
        // ícone flutuando
        const fy = GROUND - 66 + Math.round(Math.sin(t / 18) * 2);
        ctx.fillStyle = '#000';
        ctx.fillRect(x - 12, fy + 2, 24, 24);
        ctx.fillStyle = '#12091f';
        ctx.fillRect(x - 13, fy, 24, 24);
        ctx.fillStyle = st.color;
        ctx.fillRect(x - 13, fy, 24, 1);
        ctx.fillRect(x - 13, fy + 23, 24, 1);
        ctx.fillRect(x - 13, fy, 1, 24);
        ctx.fillRect(x + 10, fy, 1, 24);
        const ic = stationIcon(st);
        ctx.drawImage(ic, Math.round(x - 1 - ic.width / 2), Math.round(fy + 12 - ic.height / 2));
        // brilhinhos girando em volta do ícone enquanto a missão não foi feita
        if (!visited)
            for (let k = 0; k < 3; k++) {
                const a = t / 40 + k * 2.09, sx = Math.round(x - 1 + Math.cos(a) * 19), sy = Math.round(fy + 12 + Math.sin(a) * 17);
                if (Math.floor(t / 8 + k * 3) % 3 === 0)
                    continue;
                ctx.fillStyle = st.color;
                ctx.fillRect(sx, sy - 1, 1, 3);
                ctx.fillRect(sx - 1, sy, 3, 1);
            }
    }
    /* Castelo final: duas torres com telhado rosa, janelas acesas, porta de madeira e cadeado */
    function drawCastle(ctx, cam, t, unlocked, near) {
        const x = Math.round(D.castleX - cam);
        if (x < -80 || x > W + 80)
            return;
        const top = GROUND - 62;
        const rect = (rx, ry, rw, rh, col) => { ctx.fillStyle = col; ctx.fillRect(x + rx, ry, rw, rh); };
        if (near)
            rect(-40, GROUND - 3, 80, 3, 'rgba(255,214,10,.2)');
        // muralha central
        rect(-28, top + 10, 56, 52, C.stoneD);
        rect(-26, top + 10, 52, 50, C.stone);
        for (let i = 0; i < 6; i++)
            rect(-26 + i * 10, top, 6, 10, C.stoneD); // ameias
        for (let r = 0; r < 5; r++)
            rect(-26, top + 16 + r * 10, 52, 1, '#4a4670'); // juntas das pedras
        // torres laterais com telhado pontudo
        [-36, 24].forEach((tx, side) => {
            rect(tx, top - 6, 12, GROUND - (top - 6), C.stoneD);
            rect(tx + 1, top - 6, 10, GROUND - (top - 6), C.stone);
            rect(tx + 1, top - 6, 2, GROUND - (top - 6), '#a8a4c8');
            for (let r = 0; r < 7; r++) {
                rect(tx - 1 + r, top - 7 - r, 14 - 2 * r, 1, C.pink);
                rect(tx + 6, top - 7 - r, 7 - r, 1, C.pinkD);
            }
            rect(tx + 6, top - 21, 1, 8, C.woodD); // mastro
            rect(tx + 7, top - 21, 5, 3 + Math.round(Math.sin(t / 10 + side * 2)), side ? C.yellow : C.lime); // bandeirinha
            rect(tx + 4, top + 6, 4, 7, '#2a2748'); // janela
            rect(tx + 5, top + 7, 2, 5, Math.floor(t / 45 + side) % 7 ? '#ffcf5a' : '#c28a2a'); // luz acesa (pisca raramente)
        });
        // porta
        rect(-12, top + 26, 24, 36, '#2a2748');
        rect(-10, top + 28, 20, 34, unlocked ? C.wood : C.woodD);
        rect(-8, top + 26, 16, 2, '#2a2748');
        rect(-1, top + 28, 2, 34, C.woodD);
        rect(5, top + 46, 2, 2, C.yellow);
        if (!unlocked) {
            rect(-4, top + 40, 8, 6, C.yellow);
            rect(-3, top + 35, 1, 5, C.yellowD);
            rect(2, top + 35, 1, 5, C.yellowD);
            rect(-3, top + 34, 6, 1, C.yellowD);
        }
        else if (Math.floor(t / 20) % 2)
            rect(-12, top + 26, 24, 36, 'rgba(255,214,10,.28)');
        // bandeirinha central
        rect(-1, top - 14, 2, 14, C.woodD);
        rect(1, top - 14, 9, 5 + Math.round(Math.sin(t / 10)), C.pink);
        // placa (fica acima dos telhados)
        rect(-36, GROUND - 98, 74, 14, '#000');
        rect(-38, GROUND - 100, 74, 14, unlocked ? C.yellow : C.pinkL);
        text(ctx, unlocked ? 'CURRÍCULO' : 'TRANCADO', x - 1, GROUND - 89, '#3b0d3a', 'center', true);
    }
    let trophyIcon = null;
    /* Troféu final da Fase 2: aparece quando o MEGA BUG é derrotado */
    function drawTrophy(ctx, x0, cam, t, near) {
        const x = Math.round(x0 - cam);
        if (x < -40 || x > W + 40)
            return;
        if (near) {
            ctx.fillStyle = 'rgba(255,214,10,.25)';
            ctx.fillRect(x - 24, GROUND - 3, 48, 3);
        }
        ctx.fillStyle = C.stone;
        ctx.fillRect(x - 12, GROUND - 8, 24, 8);
        ctx.fillStyle = '#b3afd0';
        ctx.fillRect(x - 12, GROUND - 8, 24, 1);
        const fy = GROUND - 44 + Math.round(Math.sin(t / 16) * 2);
        ctx.fillStyle = 'rgba(255,214,10,.16)';
        ctx.fillRect(x - 16, fy - 4, 32, 36);
        const ic = trophyIcon || (trophyIcon = S.icon('trophy', '#ffd60a'));
        ctx.drawImage(ic, Math.round(x - ic.width / 2), fy);
        text(ctx, G.Lang.tr('CURRÍCULO', 'RÉSUMÉ'), x, GROUND - 56, '#ffd60a', 'center');
    }
    G.World = { setLevel: layout, drawTrophy, W, H, GROUND, platforms, coins, drawBackdrop: backdrop, drawGround: ground, drawDecor: decoration, drawPlatforms, drawCoins, drawStation, drawCastle, drawFireflies, drawVignette, text, prompt };
})((window.Game = window.Game || {}));
