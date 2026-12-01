"use strict";
/* =====================================================
   ÁUDIO | efeitos "chiptune" gerados pelo navegador (Web Audio).
   Nada de arquivos .mp3: cada som é uma onda quadrada curta.
   ===================================================== */
(function (G) {
    'use strict';
    let ctx = null;
    let on = true;
    try {
        on = localStorage.getItem('game-sound') !== 'off';
    }
    catch (e) { /* sem storage: segue ligado */ }
    function ensure() {
        if (!ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC)
                ctx = new AC();
        }
        if (ctx && ctx.state === 'suspended')
            ctx.resume();
        return ctx;
    }
    function tone(freq, dur, opt) {
        if (!on)
            return;
        const c = ensure();
        if (!c)
            return;
        const o = opt || {};
        const t0 = c.currentTime + (o.delay || 0);
        const osc = c.createOscillator(), gain = c.createGain();
        osc.type = o.type || 'square';
        osc.frequency.setValueAtTime(freq, t0);
        if (o.slideTo)
            osc.frequency.exponentialRampToValueAtTime(o.slideTo, t0 + dur);
        gain.gain.setValueAtTime(o.vol || 0.045, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
    }
    /* ---------- Música de fundo: um "sequenciador" bem pequeno ----------
       Duas vozes (melodia em onda quadrada + baixo em triângulo) agendadas um pouco à frente do relógio do áudio. */
    const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const hz = (n) => { const o = parseInt(n.slice(-1), 10), name = n.slice(0, -1), semi = NOTE[name[0]] + (name[1] === '#' ? 1 : 0); return 440 * Math.pow(2, (semi - 9) / 12 + (o - 4)); };
    const T1_LEAD = [['E5', .5], ['G5', .5], ['A5', 1], ['G5', .5], ['E5', .5], ['D5', 1], ['C5', .5], ['D5', .5], ['E5', 1], ['D5', 1], ['', 1],
        ['E5', .5], ['G5', .5], ['A5', 1], ['B5', .5], ['A5', .5], ['G5', 1], ['E5', 1], ['D5', .5], ['C5', .5], ['C5', 2]];
    const T1_BASS = [['C3', 1], ['G3', 1], ['C3', 1], ['G3', 1], ['A2', 1], ['E3', 1], ['A2', 1], ['E3', 1], ['F2', 1], ['C3', 1], ['F2', 1], ['C3', 1], ['G2', 1], ['D3', 1], ['G2', 1], ['D3', 1]];
    const chords = [[['A4', 'C5', 'E5', 'A5'], 'A2'], [['F4', 'A4', 'C5', 'F5'], 'F2'], [['C5', 'E5', 'G5', 'C6'], 'C3'], [['G4', 'B4', 'D5', 'G5'], 'G2']];
    const T2_LEAD = [], T2_BASS = [];
    chords.forEach(([notes, root]) => { [0, 1, 2, 3, 2, 1, 2, 1].forEach((i) => T2_LEAD.push([notes[i], .5])); for (let i = 0; i < 8; i++)
        T2_BASS.push([root, .5]); });
    const TRACKS = [
        { bpm: 96, lead: T1_LEAD, bass: T1_BASS, leadWave: 'square' },
        { bpm: 132, lead: T2_LEAD, bass: T2_BASS, leadWave: 'square' },
    ];
    let musicOn = true, playing = false, paused = false, trackNo = 0, timer = 0;
    try {
        musicOn = localStorage.getItem('game-music') !== 'off';
    }
    catch (e) { /* ligada */ }
    const voices = [{ i: 0, t: 0 }, { i: 0, t: 0 }]; // posição de cada voz na trilha
    function noteAt(c, f, t0, dur, type, vol) {
        const osc = c.createOscillator(), gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(vol, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.95);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + dur);
    }
    function schedule() {
        const c = ctx;
        if (!c || !playing || paused || !musicOn)
            return;
        const tr = TRACKS[trackNo], beat = 60 / tr.bpm;
        [[tr.lead, tr.leadWave, 0.02], [tr.bass, 'triangle', 0.05]].forEach(([seq, wave, vol], v) => {
            const voice = voices[v], steps = seq;
            while (voice.t < c.currentTime + 0.25) {
                const [n, b] = steps[voice.i % steps.length], dur = b * beat;
                if (n)
                    noteAt(c, hz(n), voice.t, dur, wave, vol);
                voice.t += dur;
                voice.i++;
            }
        });
    }
    function startMusic(no) {
        const c = ensure();
        if (!c)
            return;
        trackNo = no;
        playing = true;
        paused = false;
        voices.forEach((v) => { v.i = 0; v.t = c.currentTime + 0.05; });
        window.clearInterval(timer);
        timer = window.setInterval(schedule, 40);
    }
    function stopMusic() { playing = false; window.clearInterval(timer); }
    const audio = {
        music: {
            play(no) { if (musicOn)
                startMusic(no);
            else {
                trackNo = no;
                playing = true;
            } },
            stop: stopMusic,
            pause() { paused = true; window.clearInterval(timer); },
            resume() { if (!playing || !musicOn)
                return; paused = false; const c = ensure(); if (c)
                voices.forEach((v) => { v.t = Math.max(v.t, c.currentTime + 0.05); }); window.clearInterval(timer); timer = window.setInterval(schedule, 40); },
            isOn: () => musicOn,
            setOn(v) { musicOn = v; try {
                localStorage.setItem('game-music', v ? 'on' : 'off');
            }
            catch (e) { /* ok */ } if (v) {
                if (playing)
                    startMusic(trackNo);
            }
            else
                window.clearInterval(timer); },
        },
        stomp() { tone(220, 0.1, { slideTo: 90, type: 'square', vol: 0.06 }); tone(660, 0.06, { delay: 0.05 }); },
        hurt() { tone(300, 0.25, { slideTo: 70, type: 'sawtooth', vol: 0.06 }); },
        boom() { [220, 165, 110, 82].forEach((f, i) => tone(f, 0.18, { type: 'sawtooth', vol: 0.06, delay: i * 0.08 })); },
        unlock() { ensure(); }, // precisa de um clique do usuário para liberar o som
        isOn: () => on,
        setOn(v) { on = v; try {
            localStorage.setItem('game-sound', v ? 'on' : 'off');
        }
        catch (e) { /* ok */ } },
        jump() { tone(280, 0.14, { slideTo: 640 }); },
        coin() { tone(880, 0.07); tone(1320, 0.12, { delay: 0.07 }); },
        open() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, { delay: i * 0.07 })); },
        close() { tone(392, 0.1, { slideTo: 196 }); },
        locked() { tone(130, 0.18, { type: 'sawtooth' }); },
        win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, { delay: i * 0.1 })); },
    };
    G.Audio = audio;
})((window.Game = window.Game || {}));
