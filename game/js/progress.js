"use strict";
/* =====================================================
   PROGRESS | conquistas, melhor tempo e moedas salvas no navegador.
   O site profissional lê "game-coins-best" para liberar adesivos.
   ===================================================== */
(function (G) {
    'use strict';
    const tr = G.Lang.tr;
    const KEY = { ach: 'game-ach', time: 'game-best-time', coins: 'game-coins-best' };
    const read = (k) => { try {
        return localStorage.getItem(k);
    }
    catch (e) {
        return null;
    } };
    const write = (k, v) => { try {
        localStorage.setItem(k, v);
    }
    catch (e) { /* sem storage: só nesta visita */ } };
    const defs = [
        { id: 'first-coin', name: () => tr('PRIMEIRA MOEDA', 'FIRST COIN'), desc: () => tr('Colete 1 moeda.', 'Collect 1 coin.') },
        { id: 'coins-25', name: () => tr('COLECIONADORA', 'COLLECTOR'), desc: () => tr('Colete 25 moedas na Fase 1.', 'Collect 25 coins in Stage 1.') },
        { id: 'coins-all', name: () => tr('MILIONÁRIA', 'MILLIONAIRE'), desc: () => tr('Colete todas as 57 moedas da Fase 1.', 'Collect all 57 coins in Stage 1.') },
        { id: 'explorer', name: () => tr('EXPLORADORA', 'EXPLORER'), desc: () => tr('Conclua todas as missões do mapa.', 'Complete every mission on the map.') },
        { id: 'finish1', name: () => tr('FASE 1 COMPLETA', 'STAGE 1 CLEAR'), desc: () => tr('Chegue ao castelo.', 'Reach the castle.') },
        { id: 'speedrun', name: () => tr('SPEEDRUN', 'SPEEDRUN'), desc: () => tr('Termine a Fase 1 em menos de 3 minutos.', 'Clear Stage 1 in under 3 minutes.') },
        { id: 'bug-hunter', name: () => tr('CAÇA-BUGS', 'BUG HUNTER'), desc: () => tr('Esmague 5 bugs.', 'Squash 5 bugs.') },
        { id: 'boss', name: () => tr('DEBUGGER SUPREMA', 'SUPREME DEBUGGER'), desc: () => tr('Derrote o MEGA BUG.', 'Defeat the MEGA BUG.') },
        { id: 'no-hit', name: () => tr('SEM ARRANHÃO', 'FLAWLESS'), desc: () => tr('Termine a Fase 2 sem perder vida.', 'Clear Stage 2 without losing a heart.') },
    ];
    let got = [];
    try {
        const raw = read(KEY.ach);
        if (raw) {
            const a = JSON.parse(raw);
            if (Array.isArray(a))
                got = a.filter((x) => typeof x === 'string');
        }
    }
    catch (e) {
        got = [];
    }
    G.Progress = {
        defs,
        has: (id) => got.includes(id),
        /* Libera uma conquista. Devolve o nome só na primeira vez (para mostrar o aviso). */
        unlock(id) {
            if (got.includes(id))
                return null;
            const d = defs.find((x) => x.id === id);
            if (!d)
                return null;
            got.push(id);
            write(KEY.ach, JSON.stringify(got));
            return d.name();
        },
        count: () => got.length,
        bestTime: () => { const v = parseFloat(read(KEY.time) || ''); return Number.isFinite(v) && v > 0 ? v : null; },
        /* Salva se for o melhor. Devolve true quando é recorde. */
        saveTime(sec) { const b = G.Progress.bestTime(); if (b === null || sec < b) {
            write(KEY.time, String(sec));
            return true;
        } return false; },
        bestCoins: () => parseInt(read(KEY.coins) || '0', 10) || 0,
        saveCoins(n) { if (n > G.Progress.bestCoins())
            write(KEY.coins, String(n)); },
        fmt(sec) { const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return `${m}:${String(s).padStart(2, '0')}`; },
        reset() { got = []; write(KEY.ach, '[]'); },
    };
})((window.Game = window.Game || {}));
