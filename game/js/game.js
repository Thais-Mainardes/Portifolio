"use strict";
/* =====================================================
   GAME | o motor: entrada (teclado/toque), física, regras
   e o laço principal que roda 60 vezes por segundo.
   ===================================================== */
(function (G) {
    'use strict';
    const S = G.Sprites, A = G.Audio, UI = G.UI, D = G.DATA, Wd = G.World, E = G.Enemies, P = G.Progress, tr = G.Lang.tr;
    const { W, H, GROUND } = Wd;
    const SPEED = 1.9, GRAV = 0.32, JUMP = -6.5, MAXFALL = 8; // números do "feeling" do pulo
    const COARSE = matchMedia('(pointer: coarse)').matches;
    const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (id) => document.getElementById(id);
    /* Renderização nítida em qualquer tela:
       1) o jogo desenha num "buffer" de 320x180 (o pixel art de verdade);
       2) ampliamos o buffer por um número INTEIRO (pixels todos do mesmo tamanho);
       3) reduzimos suavemente até o tamanho real da tela (sem "pixel torto" ao rolar). */
    const cv = $('screen'), dctx = cv.getContext('2d');
    const buf = document.createElement('canvas');
    buf.width = W;
    buf.height = H;
    const ctx = buf.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const mid = document.createElement('canvas'), mctx = mid.getContext('2d');
    let outW = 0, outH = 0, k = 1;
    function fit() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(W, Math.round(cv.clientWidth * dpr)), h = Math.round(w * H / W);
        if (w === outW && h === outH)
            return;
        outW = cv.width = w;
        outH = cv.height = h;
        k = Math.max(1, Math.ceil(w / W));
        mid.width = W * k;
        mid.height = H * k;
        mctx.imageSmoothingEnabled = false;
        dctx.imageSmoothingEnabled = true;
        dctx.imageSmoothingQuality = 'high';
    }
    function present() {
        fit();
        if (outW === W * k) {
            dctx.imageSmoothingEnabled = false;
            dctx.drawImage(buf, 0, 0, outW, outH);
            return;
        } // múltiplo exato: totalmente nítido
        mctx.drawImage(buf, 0, 0, W * k, H * k);
        dctx.imageSmoothingEnabled = true;
        dctx.drawImage(mid, 0, 0, outW, outH);
    }
    new ResizeObserver(fit).observe(cv);
    /* ---------- Estado do jogo ---------- */
    const state = {
        scene: 'title', t: 0, cam: 0, coins: 0, visited: new Set(), unlocked: false,
        level: 1, hearts: 3, invul: 0, kb: 0, kbDir: 1, runT: 0, stomped: 0, hit: false, bossDead: false, pct: -1,
    };
    const player = { x: 70, y: GROUND - 20, w: 10, h: 20, vx: 0, vy: 0, onGround: true, facing: 1, step: 0, coyote: 0 };
    let enemies = [];
    const cat = { x: 44, facing: 1, step: 0, moving: false };
    const parts = []; // partículas (poeira, brilhos, confete)
    const castle = { id: 'castle', x: D.castleX };
    const trophy = { id: 'trophy', x: D.l2.trophyX };
    const input = { left: false, right: false, jump: false, act: false };
    let jumpPressed = false, actPressed = false;
    let totalCoins = Wd.coins.length;
    /* ---------- Entrada: teclado ---------- */
    const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyE: 'act', Enter: 'act', ArrowDown: 'act', KeyS: 'act' };
    addEventListener('keydown', (e) => {
        if (UI.isOpen()) {
            if (e.code === 'Escape')
                UI.close();
            return;
        } // com a janela aberta, o jogo "pausa"
        if (state.scene === 'title') {
            if (e.code === 'Enter' || e.code === 'Space') {
                e.preventDefault();
                start();
            }
            return;
        }
        if (e.code === 'KeyM') {
            toggleMusic();
            return;
        }
        const k = KEYMAP[e.code];
        if (!k)
            return;
        e.preventDefault();
        if (e.repeat)
            return;
        if (k === 'jump')
            jumpPressed = true;
        if (k === 'act')
            actPressed = true;
        input[k] = true;
    });
    addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k)
        input[k] = false; });
    addEventListener('blur', () => { input.left = input.right = input.jump = input.act = false; });
    /* ---------- Entrada: toque (botões na tela) ---------- */
    document.querySelectorAll('.tbtn').forEach((b) => {
        const k = b.dataset.key;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (UI.isOpen())
            return; if (k === 'jump')
            jumpPressed = true; if (k === 'act')
            actPressed = true; input[k] = true; });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { input[k] = false; }));
        b.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    /* ---------- Começar / reiniciar ---------- */
    function start() {
        A.unlock();
        state.scene = 'play';
        $('title').hidden = true;
        $('hud').hidden = false;
        $('touch').classList.add('on');
        try {
            document.fonts.load('8px "Press Start 2P"');
        }
        catch (e) { /* ok */ }
        A.music.play(0);
        UI.updateHud(hudData());
    }
    function reset() {
        Object.assign(state, { scene: 'title', cam: 0, coins: 0, unlocked: false, level: 1, hearts: 3, invul: 0, kb: 0, runT: 0, stomped: 0, hit: false, bossDead: false, pct: -1 });
        state.visited.clear();
        Wd.setLevel(1);
        D.worldW = 2700;
        totalCoins = Wd.coins.length;
        enemies = [];
        Object.assign(player, { x: 70, y: GROUND - 20, vx: 0, vy: 0, onGround: true, facing: 1 });
        cat.x = 44;
        A.music.stop();
        $('title').hidden = false;
        $('hud').hidden = true;
        $('touch').classList.remove('on');
    }
    /* FASE 2: Dados & IA */
    function mkBug(b) {
        const base = b.y ?? GROUND;
        return { kind: 'bug', x: b.x, y: base - 9, w: 10, h: 9, vx: 0.5, vy: 0, min: b.min, max: b.max, hp: 1, alive: true, flash: 0, ph: Math.floor(b.x), base };
    }
    function startLevel2() {
        state.level = 2;
        Wd.setLevel(2);
        D.worldW = D.l2.worldW;
        totalCoins = Wd.coins.length;
        Object.assign(state, { scene: 'play', coins: 0, hearts: 3, invul: 0, kb: 0, hit: false, bossDead: false, cam: 0, pct: -1 });
        Object.assign(player, { x: 70, y: GROUND - 20, vx: 0, vy: 0, onGround: true, facing: 1 });
        cat.x = 44;
        const bs = D.l2.boss;
        enemies = D.l2.bugs.map(mkBug);
        enemies.push({ kind: 'boss', x: bs.x, y: GROUND - 18, w: 22, h: 18, vx: -0.8, vy: 0, min: bs.min, max: bs.max, hp: 3, alive: true, flash: 0, ph: 0, base: GROUND });
        parts.length = 0;
        A.music.play(1);
        UI.updateHud(hudData());
        UI.toast(tr('FASE 2: DADOS & IA | ESMAGUE OS BUGS PULANDO NELES!', 'STAGE 2: DATA & AI | SQUASH THE BUGS BY JUMPING ON THEM!'), 4200);
    }
    $('btn-start').addEventListener('click', start);
    $('rotate-ok').addEventListener('click', () => $('rotate').classList.add('off'));
    /* ---------- Botões do HUD ---------- */
    const soundBtn = $('btn-sound');
    function syncSound() { soundBtn.setAttribute('aria-pressed', String(A.isOn())); soundBtn.setAttribute('aria-label', A.isOn() ? tr('Efeitos sonoros ligados', 'Sound effects on') : tr('Efeitos sonoros desligados', 'Sound effects off')); }
    soundBtn.addEventListener('click', () => { A.setOn(!A.isOn()); syncSound(); if (A.isOn())
        A.coin(); });
    const musicBtn = $('btn-music');
    function syncMusic() { musicBtn.setAttribute('aria-pressed', String(A.music.isOn())); musicBtn.setAttribute('aria-label', A.music.isOn() ? tr('Música ligada', 'Music on') : tr('Música desligada', 'Music off')); }
    function toggleMusic() { A.unlock(); A.music.setOn(!A.music.isOn()); syncMusic(); }
    musicBtn.addEventListener('click', toggleMusic);
    syncSound();
    syncMusic();
    G.Lang.onChange(() => { syncSound(); syncMusic(); UI.refresh(); });
    // o site avisa quando a aba do jogo é aberta/fechada: a música para junto
    window.addEventListener('message', (e) => {
        const d = e.data;
        if (!d || d.type !== 'portfolio:tab')
            return;
        if (d.tab === 'game')
            A.music.resume();
        else
            A.music.pause();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        A.music.pause();
    else
        A.music.resume(); });
    const achBtn = $('btn-ach');
    achBtn.addEventListener('click', openAchievements);
    const fullBtn = $('btn-full');
    if (!document.fullscreenEnabled)
        fullBtn.hidden = true;
    fullBtn.addEventListener('click', () => { if (document.fullscreenElement)
        document.exitFullscreen();
    else
        $('stage').requestFullscreen().catch(() => { }); });
    // "Ver portfólio profissional": se o jogo está dentro do site, pede para a página trocar de aba
    $('skip').addEventListener('click', (e) => { if (window.parent !== window) {
        e.preventDefault();
        goProfessional();
    } });
    function goProfessional() { window.parent.postMessage({ type: 'portfolio:switch', tab: 'pro' }, '*'); }
    /* ---------- Regras ---------- */
    const hudData = () => state.level === 2
        ? { visited: Math.min(100, Math.round(player.x / D.worldW * 100)), stations: 100, barMax: 100, coins: state.coins, totalCoins, level: 2, hearts: state.hearts }
        : { visited: state.visited.size, stations: D.stations.length, coins: state.coins, totalCoins, level: 1 };
    function ach(id) { const n = P.unlock(id); if (n) {
        A.win();
        UI.toast(tr('CONQUISTA: ', 'ACHIEVEMENT: ') + n, 3200);
    } }
    function nearStation() {
        const cx = player.x + player.w / 2;
        if (state.level === 2)
            return state.bossDead && Math.abs(cx - D.l2.trophyX) < 30 ? trophy : null;
        for (const s of D.stations)
            if (Math.abs(cx - s.x) < 26)
                return s;
        return Math.abs(cx - castle.x) < 30 ? castle : null;
    }
    function burst(x, y, n, colors, spread) {
        for (let i = 0; i < n; i++)
            parts.push({ x, y, vx: (Math.random() - .5) * (spread || 2), vy: -Math.random() * 2 - .5, life: 24 + Math.random() * 20, c: colors[i % colors.length], g: .12 });
    }
    function openStation(st) {
        state.scene = 'panel';
        A.open();
        const content = st.build();
        UI.openWindow({
            title: content.title, html: content.html, mount: content.mount,
            onClose: () => { state.scene = 'play'; A.close(); markVisited(st); },
        });
    }
    function markVisited(st) {
        if (state.visited.has(st.id))
            return;
        state.visited.add(st.id);
        UI.updateHud(hudData());
        const left = D.stations.length - state.visited.size;
        if (left === 0) {
            state.unlocked = true;
            A.win();
            UI.toast(tr('TODAS AS MISSÕES COMPLETAS! A PORTA DO CASTELO ABRIU', 'ALL MISSIONS COMPLETE! THE CASTLE DOOR IS OPEN'), 4200);
            ach('explorer');
            burst(player.x + 5, player.y, 40, ['#ffd60a', '#ff4fa3', '#7dffb0', '#8b7bff'], 5);
        }
        else
            UI.toast(tr(`MISSÃO CONCLUÍDA! FALTAM ${left}`, `MISSION COMPLETE! ${left} TO GO`), 2200);
    }
    const lines = () => `<p class="center">${tr('Conquistas', 'Achievements')}: ${P.count()}/${P.defs.length}</p>`;
    const cvLinks = () => `<a class="big-cv" href="${D.CV_PATH}" target="_blank" rel="noopener">${tr('Baixar CV (PDF)', 'Download résumé (PDF)')}</a>
             <p class="center">${tr('Quer conversar? Chame no', 'Want to chat? Reach me on')} <a href="https://www.linkedin.com/in/thais-mainardes" target="_blank" rel="noopener">LinkedIn</a> ${tr('ou por', 'or by')} <a href="mailto:thaismainardes0708@gmail.com">e-mail</a>.</p>`;
    const backPro = () => { if (window.parent !== window)
        goProfessional();
    else
        location.href = '../index.html'; };
    function openEnd() {
        state.scene = 'panel';
        A.win();
        for (let i = 0; i < 3; i++)
            burst(player.x + 5, player.y - 10, 30, ['#ffd60a', '#ff4fa3', '#7dffb0', '#8b7bff'], 7);
        const sec = state.runT / 60, record = P.saveTime(sec), best = P.bestTime() ?? sec;
        P.saveCoins(state.coins);
        ach('finish1');
        if (sec < 180)
            ach('speedrun');
        UI.openWindow({
            title: tr('FASE 1 COMPLETA!', 'STAGE 1 CLEAR!'),
            html: `<p class="center"><b>${tr('Obrigada por jogar meu portfólio!', 'Thanks for playing my portfolio!')}</b></p>
             <p class="center">${tr('Moedas', 'Coins')}: ${state.coins}/${totalCoins} · ${tr('Tempo', 'Time')}: ${P.fmt(sec)}${record ? ' ★ ' + tr('RECORDE!', 'NEW RECORD!') : ''} · ${tr('Melhor', 'Best')}: ${P.fmt(best)}</p>
             ${lines()}
             <p class="center"><b>${tr('Tem mais! A Fase 2 (Dados & IA) tem bugs e um chefe.', 'There is more! Stage 2 (Data & AI) has bugs and a boss.')}</b></p>
             ${cvLinks()}`,
            okLabel: tr('VOLTAR AO MAPA', 'BACK TO MAP'),
            extra: [
                { label: tr('FASE 2 >', 'STAGE 2 >'), cls: 'pbtn--yellow', onClick: startLevel2 },
                { label: tr('PORTFÓLIO PROFISSIONAL', 'PROFESSIONAL PORTFOLIO'), cls: 'pbtn--yellow', onClick: backPro },
                { label: tr('JOGAR DE NOVO', 'PLAY AGAIN'), cls: 'pbtn--pink', onClick: reset },
            ],
            onClose: () => { if (state.scene === 'panel')
                state.scene = 'play'; },
        });
    }
    function openEnd2() {
        state.scene = 'panel';
        A.win();
        for (let i = 0; i < 3; i++)
            burst(player.x + 5, player.y - 10, 30, ['#ffd60a', '#7df9ff', '#ff4fa3'], 7);
        if (!state.hit)
            ach('no-hit');
        UI.openWindow({
            title: tr('FASE 2 COMPLETA!', 'STAGE 2 CLEAR!'),
            html: `<p class="center"><b>${tr('MEGA BUG derrotado! Código limpo.', 'MEGA BUG defeated! Clean code.')}</b></p>
             <p class="center">${tr('Moedas', 'Coins')}: ${state.coins}/${totalCoins} · ${tr('Vidas restantes', 'Hearts left')}: ${state.hearts}</p>
             ${lines()}${cvLinks()}`,
            okLabel: tr('FICAR AQUI', 'STAY HERE'),
            extra: [
                { label: tr('PORTFÓLIO PROFISSIONAL', 'PROFESSIONAL PORTFOLIO'), cls: 'pbtn--yellow', onClick: backPro },
                { label: tr('JOGAR DE NOVO', 'PLAY AGAIN'), cls: 'pbtn--pink', onClick: reset },
            ],
            onClose: () => { if (state.scene === 'panel')
                state.scene = 'play'; },
        });
    }
    function openAchievements() {
        if (state.scene === 'panel')
            return;
        const prev = state.scene;
        state.scene = 'panel';
        const best = P.bestTime();
        UI.openWindow({
            title: tr('CONQUISTAS', 'ACHIEVEMENTS') + ` ${P.count()}/${P.defs.length}`,
            html: `<p class="center">${tr('Melhor tempo da Fase 1', 'Best Stage 1 time')}: <b>${best === null ? '--:--' : P.fmt(best)}</b> · ${tr('Moedas (recorde)', 'Coins (best)')}: <b>${P.bestCoins()}</b></p>` +
                P.defs.map((d) => `<div class="quest ach ${P.has(d.id) ? 'is-on' : ''}"><strong>${P.has(d.id) ? '★' : '☐'} ${d.name()}</strong><small>${d.desc()}</small></div>`).join(''),
            onClose: () => { state.scene = prev === 'title' ? 'title' : 'play'; },
        });
    }
    /* ---------- Atualização (1 "tick" = 1/60 s) ---------- */
    function update() {
        state.t++;
        if (state.scene === 'play') {
            state.runT++;
            updatePlayer();
            if (state.level === 2)
                updateEnemies();
        }
        updateCat();
        for (let i = parts.length - 1; i >= 0; i--) {
            const p = parts[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.g;
            if (--p.life <= 0)
                parts.splice(i, 1);
        }
        // câmera suave que segue a Thais
        const target = Math.max(0, Math.min(D.worldW - W, player.x + player.w / 2 - W / 2 + player.facing * 14));
        state.cam += (target - state.cam) * 0.12;
        jumpPressed = actPressed = false;
    }
    function updatePlayer() {
        const p = player;
        const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        p.vx = dir * SPEED;
        if (state.kb > 0) {
            p.vx = state.kbDir * 1.7;
            state.kb--;
        }
        if (state.invul > 0)
            state.invul--;
        if (dir) {
            p.facing = dir;
            p.step += 0.18;
            if (p.onGround && state.t % 9 === 0)
                burst(p.x + 5 - dir * 4, p.y + 19, 1, ['#8b7bff', '#cfc9ff'], 0.6);
        }
        else
            p.step = 0;
        p.coyote = p.onGround ? 6 : Math.max(0, p.coyote - 1); // "coyote time": perdoa pulo logo após sair da borda
        if (jumpPressed && p.coyote > 0) {
            p.vy = JUMP;
            p.onGround = false;
            p.coyote = 0;
            A.jump();
            burst(p.x + 5, p.y + 20, 5, ['#8b7bff', '#ffffff'], 1.5);
        }
        if (!input.jump && p.vy < -2.5)
            p.vy += 0.35; // soltou o botão: pulo mais curto
        p.vy = Math.min(p.vy + GRAV, MAXFALL);
        p.x = Math.max(4, Math.min(D.worldW - 14, p.x + p.vx));
        const prevBottom = p.y + p.h;
        p.y += p.vy;
        const bottom = p.y + p.h;
        let landed = false;
        if (p.vy >= 0) {
            if (prevBottom <= GROUND && bottom >= GROUND) {
                p.y = GROUND - p.h;
                landed = true;
            } // chão
            else
                for (const pl of Wd.platforms) { // plataformas: só pousa vindo de cima
                    if (prevBottom <= pl.y + 0.01 && bottom >= pl.y && p.x + p.w > pl.x && p.x < pl.x + pl.w) {
                        p.y = pl.y - p.h;
                        landed = true;
                        break;
                    }
                }
        }
        if (landed) {
            if (!p.onGround && p.vy > 3)
                burst(p.x + 5, p.y + 20, 4, ['#8b7bff', '#cfc9ff'], 1.6);
            p.vy = 0;
            p.onGround = true;
        }
        else
            p.onGround = false;
        // moedas
        const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
        Wd.coins.forEach((c) => {
            if (c.got || Math.abs(c.x - cx) > 9 || Math.abs(c.y + 4 - cy) > 13)
                return;
            c.got = true;
            state.coins++;
            A.coin();
            burst(c.x, c.y + 4, 6, ['#ffd60a', '#fff6b0'], 2);
            UI.updateHud(hudData());
            ach('first-coin');
            if (state.level === 1) {
                P.saveCoins(state.coins);
                if (state.coins >= 25)
                    ach('coins-25');
                if (state.coins >= totalCoins)
                    ach('coins-all');
            }
        });
        // interação com as estações
        const near = nearStation();
        if (actPressed && near) {
            if (near.id === 'trophy')
                openEnd2();
            else if (near.id === 'castle') {
                if (state.unlocked)
                    openEnd();
                else {
                    const n = D.stations.length - state.visited.size;
                    A.locked();
                    UI.toast(tr(`FALTAM ${n} MISSÕES PARA DESTRANCAR A PORTA`, `${n} MISSIONS LEFT TO UNLOCK THE DOOR`), 2600);
                }
            }
            else
                openStation(near);
        }
        if (state.level === 2) {
            touchEnemies(prevBottom);
            const pct = Math.min(100, Math.round(p.x / D.worldW * 100));
            if (pct !== state.pct) {
                state.pct = pct;
                UI.updateHud(hudData());
            }
        }
    }
    /* ---------- Inimigos (Fase 2) ---------- */
    function updateEnemies() {
        enemies.forEach((e) => {
            if (!e.alive)
                return;
            if (e.flash > 0)
                e.flash--;
            if (e.kind === 'bug') {
                e.x += e.vx;
                if (e.x < e.min) {
                    e.x = e.min;
                    e.vx = Math.abs(e.vx);
                }
                else if (e.x > e.max) {
                    e.x = e.max;
                    e.vx = -Math.abs(e.vx);
                }
                return;
            }
            // MEGA BUG: só acorda quando ela chega perto; fica mais rápido a cada golpe
            if (player.x < e.min - 220)
                return;
            const speed = 0.8 + (3 - e.hp) * 0.45;
            e.vx = Math.sign(e.vx || -1) * speed;
            e.x += e.vx;
            if (e.x < e.min) {
                e.x = e.min;
                e.vx = speed;
            }
            else if (e.x > e.max) {
                e.x = e.max;
                e.vx = -speed;
            }
            e.vy += GRAV;
            e.y += e.vy;
            if (e.y >= GROUND - e.h) {
                e.y = GROUND - e.h;
                e.vy = 0;
                if ((state.t + e.ph) % Math.max(60, 130 - (3 - e.hp) * 28) === 0)
                    e.vy = -5.4;
            }
        });
    }
    function hurtPlayer(fromX) {
        if (state.invul > 0)
            return;
        state.hearts--;
        state.hit = true;
        state.invul = 100;
        state.kb = 10;
        state.kbDir = player.x + player.w / 2 < fromX ? -1 : 1;
        player.vy = -3.6;
        player.onGround = false;
        A.hurt();
        burst(player.x + 5, player.y + 8, 10, ['#ff4f6d', '#ffffff'], 3);
        UI.updateHud(hudData());
        if (state.hearts <= 0) {
            UI.toast(tr('SEM VIDAS! VOLTANDO AO INÍCIO DA FASE', 'OUT OF HEARTS! RESTARTING THE STAGE'), 2400);
            const keep = state.stomped;
            startLevel2();
            state.stomped = keep;
        }
    }
    function touchEnemies(prevBottom) {
        const p = player;
        for (const e of enemies) {
            if (!e.alive)
                continue;
            const ex = e.x - (e.kind === 'boss' ? 0 : 0);
            if (p.x + p.w <= ex || p.x >= ex + e.w || p.y + p.h <= e.y || p.y >= e.y + e.h)
                continue; // não encostou
            const stomp = p.vy > 0 && prevBottom <= e.y + 6;
            if (!stomp) {
                hurtPlayer(ex + e.w / 2);
                continue;
            }
            p.vy = e.kind === 'boss' ? -6 : -4.8;
            p.onGround = false;
            A.stomp();
            burst(ex + e.w / 2, e.y + 2, e.kind === 'boss' ? 14 : 8, e.kind === 'boss' ? ['#a24cff', '#ffd60a'] : ['#46d37a', '#a6ffc4'], 3);
            if (e.kind === 'boss') {
                if (e.flash > 0)
                    continue; // já levou golpe agora há pouco
                e.hp--;
                e.flash = 36;
                if (e.hp <= 0) {
                    e.alive = false;
                    state.bossDead = true;
                    A.boom();
                    burst(ex + 11, e.y + 8, 60, ['#ffd60a', '#a24cff', '#ff4fa3', '#7df9ff'], 6);
                    UI.toast(tr('MEGA BUG DERROTADO! PEGUE O TROFÉU', 'MEGA BUG DEFEATED! GRAB THE TROPHY'), 3600);
                    ach('boss');
                }
                else
                    UI.toast(tr(`MEGA BUG: FALTAM ${e.hp} GOLPES`, `MEGA BUG: ${e.hp} HITS LEFT`), 1400);
            }
            else {
                e.alive = false;
                state.stomped++;
                if (state.stomped >= 5)
                    ach('bug-hunter');
            }
        }
    }
    function updateCat() {
        // o gatinho segue a Thais um pouquinho atrás
        const tx = player.x - player.facing * 20;
        const d = tx - cat.x;
        cat.moving = Math.abs(d) > 4;
        if (cat.moving) {
            cat.x += Math.sign(d) * Math.min(1.7, Math.abs(d) * 0.06 + 0.4);
            cat.facing = Math.sign(d);
            cat.step += 0.2;
        }
    }
    /* ---------- Desenho ---------- */
    function drawPlayer(cam) {
        const p = player, sp = S.player;
        let frame = sp.idle;
        if (!p.onGround)
            frame = sp.jump;
        else if (p.vx)
            frame = Math.floor(p.step) % 2 ? sp.walkA : sp.walkB;
        else if (state.t % 260 < 9)
            frame = sp.blink; // pisca de vez em quando
        if (state.invul > 0 && Math.floor(state.invul / 4) % 2)
            return; // pisca enquanto está protegida
        const x = Math.round(p.x - cam) - 3 - S.PAD, y = Math.round(p.y) - 3 - S.PAD;
        // sombra no chão (encolhe quando ela pula)
        const lift = Math.min(10, Math.max(0, GROUND - (p.y + p.h)));
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(Math.round(p.x - cam) - 1 + Math.round(lift / 5), GROUND, 12 - Math.round(lift / 2.5), 2);
        if (p.facing < 0) {
            ctx.save();
            ctx.translate(x + frame.width, y);
            ctx.scale(-1, 1);
            ctx.drawImage(frame, 0, 0);
            ctx.restore();
        }
        else
            ctx.drawImage(frame, x, y);
    }
    function drawEnemies(cam) {
        enemies.forEach((e) => {
            if (!e.alive)
                return;
            const x = Math.round(e.x - cam), f = Math.floor((state.t + e.ph) / 10) % 2;
            if (x < -40 || x > W + 40)
                return;
            const img = e.kind === 'boss' ? (e.flash > 0 && Math.floor(e.flash / 4) % 2 ? E.bossHit[f] : E.boss[f]) : E.bug[f];
            const dx = x - (e.kind === 'boss' ? 3 : 2), dy = Math.round(e.y) - (e.kind === 'boss' ? 4 : 2);
            ctx.fillStyle = 'rgba(0,0,0,.35)';
            ctx.fillRect(x + 1, GROUND, e.w - 2, 1);
            if (e.vx > 0) {
                ctx.save();
                ctx.translate(dx + img.width, dy);
                ctx.scale(-1, 1);
                ctx.drawImage(img, 0, 0);
                ctx.restore();
            }
            else
                ctx.drawImage(img, dx, dy);
            if (e.kind === 'boss' && player.x > e.min - 220) { // barra de vida do chefe
                const bx = x + 11 - 14;
                ctx.fillStyle = '#000';
                ctx.fillRect(bx - 1, dy - 7, 29, 5);
                for (let i = 0; i < 3; i++) {
                    ctx.fillStyle = i < e.hp ? '#ff4f6d' : '#3a2040';
                    ctx.fillRect(bx + i * 9, dy - 6, 8, 3);
                }
            }
        });
    }
    function drawCat(cam) {
        const k = cat.moving ? (Math.floor(cat.step) % 2 ? 'walkA' : 'walkB') : (Math.floor(state.t / 40) % 2 ? 'idleA' : 'idleB');
        const img = S.cat[k], x = Math.round(cat.x - cam) - S.PAD, y = GROUND - 13 - S.PAD;
        if (cat.facing < 0) {
            ctx.save();
            ctx.translate(x + img.width, y);
            ctx.scale(-1, 1);
            ctx.drawImage(img, 0, 0);
            ctx.restore();
        }
        else
            ctx.drawImage(img, x, y);
    }
    function draw() {
        const cam = Math.round(state.cam), t = state.t, near = state.scene === 'play' ? nearStation() : null;
        const tt = REDUCE ? 0 : t; // quem prefere menos movimento recebe cenário parado
        Wd.drawBackdrop(ctx, cam, tt);
        Wd.drawDecor(ctx, cam, tt);
        Wd.drawGround(ctx, cam, tt);
        Wd.drawPlatforms(ctx, cam);
        if (state.level === 1) {
            D.stations.forEach((s) => Wd.drawStation(ctx, s, cam, t, near === s, state.visited.has(s.id)));
            Wd.drawCastle(ctx, cam, t, state.unlocked, near === castle);
        }
        else if (state.bossDead)
            Wd.drawTrophy(ctx, D.l2.trophyX, cam, t, near === trophy);
        Wd.drawCoins(ctx, cam, t);
        if (state.level === 2)
            drawEnemies(cam);
        if (!REDUCE)
            Wd.drawFireflies(ctx, cam, t);
        drawCat(cam);
        drawPlayer(cam);
        // balão "[E] ABRIR": fica acima da estação, sem cobrir a placa nem a Thais
        if (near)
            Wd.prompt(ctx, Math.round(near.x - cam), near === castle ? GROUND - 118 : near === trophy ? GROUND - 68 : GROUND - 98, COARSE ? tr('[OK] ABRIR', '[OK] OPEN') : tr('[E] ABRIR', '[E] OPEN'));
        parts.forEach((p) => { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x - cam), Math.round(p.y), 2, 2); });
        Wd.drawVignette(ctx);
    }
    /* ---------- Laço principal: passo fixo de 60 Hz, independente do monitor ---------- */
    const STEP = 1000 / 60;
    let last = performance.now(), acc = 0;
    function frame(now) {
        acc += Math.min(100, now - last);
        last = now;
        while (acc >= STEP) {
            update();
            acc -= STEP;
        }
        draw();
        present();
        requestAnimationFrame(frame);
    }
    UI.updateHud(hudData());
    requestAnimationFrame(frame);
    // Acesso para testes no console: window.Game.debug
    G.debug = { state, player, start, nearStation, openStation, castle, markVisited, startLevel2, enemies: () => enemies, openEnd, openEnd2, openAchievements };
})((window.Game = window.Game || {}));
