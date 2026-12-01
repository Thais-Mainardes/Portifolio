"use strict";
/* =====================================================
   UI | tudo que é HTML por cima do canvas:
   janelas, avisos (toast) e o HUD.
   ===================================================== */
(function (G) {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const win = $('win'), body = $('win-body'), titleEl = $('win-title'), okBtn = $('win-ok'), closeBtn = $('win-close'), toastEl = $('toast');
    let isOpen = false, onClose = null, lastFocus = null, toastTimer = 0;
    /* Abre a janela rosa. "mount" roda depois que o HTML entrou (para ligar botões, buscar dados...) */
    function openWindow(opt) {
        titleEl.textContent = opt.title;
        body.innerHTML = opt.html || '';
        okBtn.textContent = (opt.okLabel || G.Lang.tr('CONTINUAR', 'CONTINUE')) + ' >';
        // botões extras no rodapé (ex.: "Jogar de novo")
        win.querySelectorAll('.win__extra').forEach((n) => n.remove());
        (opt.extra || []).forEach((b) => {
            const el = document.createElement(b.href ? 'a' : 'button');
            el.className = 'pbtn win__extra ' + (b.cls || '');
            el.textContent = b.label;
            if (b.href) {
                el.href = b.href;
                el.target = '_blank';
                el.rel = 'noopener';
            }
            else {
                el.type = 'button';
                el.addEventListener('click', () => { close(); if (b.onClick)
                    b.onClick(); });
            }
            okBtn.before(el);
        });
        win.hidden = false;
        isOpen = true;
        onClose = opt.onClose || null;
        lastFocus = document.activeElement;
        body.scrollTop = 0;
        if (opt.mount)
            opt.mount(body);
        okBtn.focus({ preventScroll: true });
    }
    function close() {
        if (!isOpen)
            return;
        win.hidden = true;
        isOpen = false;
        const cb = onClose;
        onClose = null;
        if (lastFocus instanceof HTMLElement)
            lastFocus.focus({ preventScroll: true });
        if (cb)
            cb();
    }
    okBtn.addEventListener('click', close);
    closeBtn.addEventListener('click', close);
    // "Prender" o Tab dentro da janela enquanto ela está aberta (acessibilidade)
    win.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab')
            return;
        const f = [...win.querySelectorAll('a[href], button:not([disabled])')];
        if (!f.length)
            return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        }
        else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });
    function toast(msg, ms) {
        toastEl.textContent = msg;
        toastEl.classList.add('on');
        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toastEl.classList.remove('on'), ms || 2800);
    }
    const pad = (n) => String(n).padStart(2, '0');
    let lastHud = null;
    function updateHud(s) {
        lastHud = s;
        const tr = G.Lang.tr, two = s.level === 2;
        $('hud-title').textContent = two ? tr('XP: DADOS & IA | FASE', 'XP: DATA & AI | STAGE') : tr('XP: FULL STACK | LEVEL', 'XP: FULL STACK | LEVEL');
        $('hud-sub1').textContent = tr('MOEDAS', 'COINS');
        $('hud-sub2').textContent = tr('VIDAS', 'LIVES');
        $('hud-level').textContent = two ? '02' : pad(1 + s.visited);
        $('hud-coins').textContent = pad(s.coins);
        $('hud-total').textContent = pad(s.totalCoins);
        $('hud-lives-wrap').hidden = !two;
        $('hud-lives').textContent = String(s.hearts ?? 0);
        const max = s.barMax ?? s.stations;
        $('hud-bar').style.width = (s.visited / max * 100) + '%';
        const bar = document.querySelector('.bar');
        bar.setAttribute('aria-valuenow', String(s.visited));
        bar.setAttribute('aria-valuemax', String(max));
    }
    G.UI = { refresh: () => { if (lastHud)
            updateHud(lastHud); }, openWindow, close, isOpen: () => isOpen, toast, updateHud };
})((window.Game = window.Game || {}));
