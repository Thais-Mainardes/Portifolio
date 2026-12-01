"use strict";
/* =====================================================
   FONT | fonte pixel 5x7 desenhada em código.
   Por que não usar fillText? Porque o texto do canvas é
   suavizado e fica borrado em 320x180. Aqui cada letra é
   um desenho de pixels: nítida em qualquer tela e sem
   depender de fonte baixada da internet.
   ===================================================== */
(function (G) {
    'use strict';
    // Cada letra: 7 linhas separadas por "/" ('#' = pixel pintado)
    const RAW = {
        A: '.###./#...#/#...#/#####/#...#/#...#/#...#', B: '####./#...#/#...#/####./#...#/#...#/####.',
        C: '.###./#...#/#..../#..../#..../#...#/.###.', D: '####./#...#/#...#/#...#/#...#/#...#/####.',
        E: '#####/#..../#..../####./#..../#..../#####', F: '#####/#..../#..../####./#..../#..../#....',
        G: '.###./#...#/#..../#.###/#...#/#...#/.###.', H: '#...#/#...#/#...#/#####/#...#/#...#/#...#',
        I: '.###./..#../..#../..#../..#../..#../.###.', J: '..###/...#./...#./...#./...#./#..#./.##..',
        K: '#...#/#..#./#.#../##.../#.#../#..#./#...#', L: '#..../#..../#..../#..../#..../#..../#####',
        M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
        O: '.###./#...#/#...#/#...#/#...#/#...#/.###.', P: '####./#...#/#...#/####./#..../#..../#....',
        Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#', R: '####./#...#/#...#/####./#.#../#..#./#...#',
        S: '.####/#..../#..../.###./....#/....#/####.', T: '#####/..#../..#../..#../..#../..#../..#..',
        U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.', V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
        W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#', X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
        Y: '#...#/#...#/.#.#./..#../..#../..#../..#..', Z: '#####/....#/...#./..#../.#.../#..../#####',
        0: '.###./#...#/#..##/#.#.#/##..#/#...#/.###.', 1: '..#../.##../..#../..#../..#../..#../.###.',
        2: '.###./#...#/....#/...#./..#../.#.../#####', 3: '####./....#/....#/.###./....#/....#/####.',
        4: '...#./..##./.#.#./#..#./#####/...#./...#.', 5: '#####/#..../####./....#/....#/#...#/.###.',
        6: '.###./#..../#..../####./#...#/#...#/.###.', 7: '#####/....#/...#./..#../.#.../.#.../.#...',
        8: '.###./#...#/#...#/.###./#...#/#...#/.###.', 9: '.###./#...#/#...#/.####/....#/....#/.###.',
        '[': '.###./.#.../.#.../.#.../.#.../.#.../.###.', ']': '.###./...#./...#./...#./...#./...#./.###.',
        '-': '...../...../...../#####/...../...../.....', '!': '..#../..#../..#../..#../..#../...../..#..',
        '.': '...../...../...../...../...../.##../.##..', ':': '...../..#../..#../...../..#../..#../...../',
    };
    const GLYPH = {};
    Object.keys(RAW).forEach((k) => { GLYPH[k] = RAW[k].split('/'); });
    // Acentos: 2 linhas desenhadas ACIMA da letra (cedilha: 1 linha ABAIXO)
    const ACCENT = { tilde: ['.##.#', '#.##.'], circ: ['..#..', '.#.#.'], acute: ['...#.', '..#..'], cedil: ['..#..'] };
    const DECOMP = { 'Ã': ['A', 'tilde'], 'Õ': ['O', 'tilde'], 'Á': ['A', 'acute'], 'É': ['E', 'acute'], 'Í': ['I', 'acute'], 'Ó': ['O', 'acute'],
        'Ú': ['U', 'acute'], 'Â': ['A', 'circ'], 'Ê': ['E', 'circ'], 'Ô': ['O', 'circ'], 'Ç': ['C', 'cedil'] };
    const cache = new Map();
    const advance = (ch) => (ch === ' ' ? 4 : 6);
    function width(str) { return Math.max(1, [...str.toUpperCase()].reduce((w, ch) => w + advance(ch), 0) - 1); }
    function render(str, color) {
        const key = color + '|' + str;
        const hit = cache.get(key);
        if (hit)
            return hit;
        const [c, x] = G.Sprites.make(width(str), 10); // 2 linhas de acento + 7 de letra + 1 de cedilha
        x.fillStyle = color;
        let cx = 0;
        [...str.toUpperCase()].forEach((ch) => {
            const d = DECOMP[ch], rows = GLYPH[d ? d[0] : ch];
            if (rows)
                rows.forEach((row, y) => [...row].forEach((p, i) => { if (p === '#')
                    x.fillRect(cx + i, y + 2, 1, 1); }));
            if (d) {
                const acc = ACCENT[d[1]];
                acc.forEach((row, y) => [...row].forEach((p, i) => { if (p === '#')
                    x.fillRect(cx + i, d[1] === 'cedil' ? 9 : y, 1, 1); }));
            }
            cx += advance(ch);
        });
        cache.set(key, c);
        return c;
    }
    /* y = linha de base (onde a letra "pisa"); align: left | center | right */
    function draw(ctx, str, x, y, color, align, noShadow) {
        const w = width(str);
        const left = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
        if (!noShadow)
            ctx.drawImage(render(str, '#000'), left + 1, y - 8); // sombra preta (só em texto claro)
        ctx.drawImage(render(str, color), left, y - 9);
    }
    G.Font = { draw, width };
})((window.Game = window.Game || {}));
