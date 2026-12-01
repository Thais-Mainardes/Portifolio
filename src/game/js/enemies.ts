/* =====================================================
   ENEMIES | sprites dos "bugs" e do chefe MEGA BUG (pixel art feito em código).
   ===================================================== */
(function (G: GameNS) {
  'use strict';
  const S = G.Sprites;
  interface Pal { body: string; dark: string; shine: string }

  /* Contorno escuro de 1px em volta do desenho (igual ao resto do jogo) */
  function outline(src: Cnv): Cnv {
    const w = src.width + 2, h = src.height + 2, [c, g] = S.make(w, h);
    g.drawImage(src, 1, 1);
    const img = g.getImageData(0, 0, w, h), a = img.data, out = new Uint8ClampedArray(a);
    const alpha = (x: number, y: number): number => (x < 0 || y < 0 || x >= w || y >= h ? 0 : a[(y * w + x) * 4 + 3]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (alpha(x, y) === 0 && (alpha(x - 1, y) || alpha(x + 1, y) || alpha(x, y - 1) || alpha(x, y + 1))) {
        const i = (y * w + x) * 4; out[i] = 14; out[i + 1] = 6; out[i + 2] = 26; out[i + 3] = 255;
      }
    }
    g.putImageData(new ImageData(out, w, h), 0, 0);
    return c;
  }

  function bug(frame: number, pal: Pal): Cnv {
    const [c, g] = S.make(14, 11);
    const R = (x: number, y: number, w: number, h: number, col: string): void => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(3, 0, 1, 2, pal.dark); R(10, 0, 1, 2, pal.dark); R(2, 0, 1, 1, pal.shine); R(11, 0, 1, 1, pal.shine);   // antenas
    R(3, 2, 8, 1, pal.body); R(2, 3, 10, 5, pal.body); R(3, 8, 8, 1, pal.body);                                 // corpo
    R(2, 7, 10, 1, pal.dark); R(3, 8, 8, 1, pal.dark);                                                          // sombra
    R(4, 3, 3, 1, pal.shine);                                                                                    // brilho
    R(3, 4, 3, 3, '#ffffff'); R(8, 4, 3, 3, '#ffffff');                                                         // olhos
    R(frame ? 5 : 4, 5, 1, 2, '#c4001a'); R(frame ? 10 : 9, 5, 1, 2, '#c4001a');                               // pupilas bravas
    R(3, 3, 3, 1, pal.dark); R(8, 3, 3, 1, pal.dark);                                                           // sobrancelhas
    if (frame) { R(2, 9, 1, 2, pal.dark); R(5, 9, 1, 1, pal.dark); R(8, 9, 1, 1, pal.dark); R(11, 9, 1, 2, pal.dark); }
    else { R(1, 9, 1, 1, pal.dark); R(2, 9, 1, 1, pal.dark); R(5, 9, 1, 2, pal.dark); R(8, 9, 1, 2, pal.dark); R(11, 9, 1, 1, pal.dark); R(12, 9, 1, 1, pal.dark); }
    return c;
  }

  function boss(frame: number, flash: boolean): Cnv {
    const base = bug(frame, flash ? { body: '#ffffff', dark: '#ffd0e6', shine: '#ffffff' } : { body: '#a24cff', dark: '#5a1aa8', shine: '#e2baff' });
    const [c, g] = S.make(28, 24);
    g.imageSmoothingEnabled = false; g.drawImage(base, 0, 4, 28, 20);
    g.fillStyle = flash ? '#ffffff' : '#ffd60a';                      // coroa
    g.fillRect(7, 1, 2, 5); g.fillRect(13, 0, 2, 6); g.fillRect(19, 1, 2, 5); g.fillRect(7, 5, 14, 2);
    g.fillStyle = '#ff4fa3'; g.fillRect(13, 2, 2, 2);
    return c;
  }

  const green: Pal = { body: '#46d37a', dark: '#1d7a45', shine: '#a6ffc4' };
  G.Enemies = {
    bug: [outline(bug(0, green)), outline(bug(1, green))],
    boss: [outline(boss(0, false)), outline(boss(1, false))],
    bossHit: [outline(boss(0, true)), outline(boss(1, true))],
  };
})((window.Game = window.Game || ({} as GameNS)));
