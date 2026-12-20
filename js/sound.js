// Audio del juego: muestras CC0 de assets/sfx y assets/music (origen en assets/sfx/CREDITOS.md) con la síntesis
// de siempre como respaldo: con file:// no se pueden pedir ficheros, y si la red falla o una muestra no decodifica
// el efecto suena sintetizado. El navegador solo deja arrancar el audio tras una pulsación (ver main.js).
const midi = n => 440 * 2 ** ((n - 69) / 12);
const SFX_DIR = 'assets/sfx/';
const MUSIC_DIR = 'assets/music/';
const REPEAT_GAP = 0.035; // s: el mismo efecto no se repite antes (el papel triple sonaba triple)
const PAN_RANGE = 600; // px desde el centro de la pantalla hasta el panorama máximo

const variants = (name, n, ext = 'ogg') => Array.from({ length: n }, (_, i) => `${name}-${i + 1}.${ext}`);

// files: variantes (se elige una al azar) · volume · rate: [min, max] de tono aleatorio · bus (sfx por defecto)
// layer: suena además la versión sintetizada · also: otros efectos que suenan a la vez
const SFX_BANK = {
    step: { files: variants('step', 5), volume: 0.22, rate: [0.9, 1.12] },
    land: { files: ['land.ogg'], volume: 0.55, rate: [0.9, 1.05] },
    jump: { files: ['jump.mp3'], volume: 0.3, rate: [0.96, 1.06] },
    doubleJump: { files: ['jump-double.mp3'], volume: 0.3, rate: [0.96, 1.06] },
    dash: { files: ['dash.ogg'], volume: 0.6, rate: [1.1, 1.3], layer: true },
    melee: { files: variants('swing', 3), volume: 0.55, rate: [1, 1.25], layer: true },
    hit: { files: variants('hit', 4), volume: 0.75, rate: [0.9, 1.12] },
    hitHeavy: { files: variants('hit-heavy', 2), volume: 0.85, rate: [0.9, 1.05], also: ['hit'] },
    kill: { files: variants('squish', 4), volume: 0.7, rate: [0.85, 1.15] },
    stomp: { files: ['boing.ogg'], volume: 0.55, rate: [0.95, 1.15], also: ['kill'] },
    pound: { files: ['pound.ogg'], volume: 0.9, rate: [0.95, 1.05] },
    parry: { files: ['parry-1.ogg', 'parry-2.ogg'], volume: 0.7, rate: [1, 1.15] },
    hurt: { files: ['hurt.ogg'], volume: 0.7, layer: true },
    shield: { files: ['shield.ogg'], volume: 0.6 },
    throw: { files: variants('throw', 2), volume: 0.6, rate: [0.95, 1.2] },
    throwBig: { files: ['throw-big.ogg'], volume: 0.7, rate: [0.8, 0.9], layer: true },
    paper: { files: ['paper.ogg'], volume: 0.6 },
    coin: { files: ['coin.ogg'], volume: 0.45, rate: [0.95, 1.1], layer: true },
    star: { files: ['star.mp3'], volume: 0.45 },
    power: { files: ['power.mp3'], volume: 0.5 },
    ultimate: { files: ['ultimate.mp3'], volume: 0.6, also: ['ultimateField'] },
    ultimateField: { files: ['ultimate-field.ogg'], volume: 0.6 },
    glitch: { files: variants('glitch', 4), volume: 0.55 },
    steal: { files: ['steal.mp3'], volume: 0.45 },
    enemyShot: { files: variants('shot', 3), volume: 0.3, rate: [0.9, 1.1] },
    goo: { files: ['goo.ogg'], volume: 0.6, rate: [0.9, 1.1] },
    alert: { files: ['alert.ogg'], volume: 0.4, rate: [1.05, 1.2] },
    checkpoint: { files: ['checkpoint.ogg'], volume: 0.6 },
    boss: { files: ['boss.ogg'], volume: 0.9 },
    bossPhase: { files: ['boss-phase.ogg'], volume: 0.8 },
    bossDown: { files: ['explosion-big.ogg'], volume: 0.9 },
    flood: { files: ['splash.ogg'], volume: 0.9, layer: true },
    flush: { files: ['flush.ogg'], volume: 0.8 },
    door: { files: ['door.ogg'], volume: 0.6 },
    achievement: { files: ['jingle-achievement.ogg'], volume: 0.6 },
    levelClear: { files: ['jingle-clear.ogg'], volume: 0.6 },
    victory: { files: ['jingle-victory.ogg'], volume: 0.7 },
    uiMove: { files: ['ui-move.ogg'], volume: 0.35 },
    uiAccept: { files: ['ui-accept.ogg'], volume: 0.45 },
    uiBack: { files: ['ui-back.ogg'], volume: 0.4 },
};

// Locutor de recreativa: baja la música mientras habla. Sin muestra, calla.
const VOICES = {
    ready: 'voice-ready.ogg', fight: 'voice-fight.ogg', combo: 'voice-combo.ogg', multiKill: 'voice-multi-kill.ogg',
    flawless: 'voice-flawless.ogg', youWin: 'voice-you-win.ogg', gameOver: 'voice-game-over.ogg',
    prepare: 'voice-prepare.ogg', finalRound: 'voice-final-round.ogg',
};

const MUSIC_FILES = { menu: 'menu.ogg', level: 'level-1.ogg', level2: 'level-2.ogg', boss: 'boss.ogg' };
// Bucles de ambiente por nivel (campo `ambience` de cada nivel) y de la riada.
const AMBIENCE_FILES = {
    office: 'amb-office.ogg', servers: 'amb-servers.ogg', drip: 'amb-drip.ogg', sewer: 'amb-sewer.ogg', flood: 'amb-flood.ogg',
};
const AMBIENCE_VOLUME = { office: 0.35, servers: 0.3, drip: 0.5, sewer: 0.45, flood: 0.8 };

// Secuencias para la música sintetizada de respaldo.
const MUSIC = {
    menu: {
        step: 190,
        bass: [45, null, null, null, 48, null, null, null, 43, null, null, null, 40, null, 43, null],
        lead: [69, null, 72, null, 76, null, null, null, 74, null, 72, null, 71, null, null, null],
    },
    level: {
        step: 150,
        bass: [45, null, 45, null, 48, null, 50, null, 45, null, 45, null, 43, null, 40, null],
        lead: [69, null, 72, null, 76, null, 74, 72, null, null, 69, null, 67, null, 64, null],
    },
    boss: {
        step: 110,
        bass: [40, 40, 52, 40, 40, 52, 43, 44, 40, 40, 52, 40, 47, 46, 45, 44],
        lead: [76, null, null, 75, null, null, 74, null, 76, null, null, 79, null, null, 77, null],
    },
};
MUSIC.level2 = MUSIC.level;

const Sound = {
    ctx: null,
    master: null,
    buses: {},
    buffers: {},  // ruta → AudioBuffer, o null si no se pudo cargar
    loading: {},  // ruta → promesa de carga
    last: {},     // efecto → último instante en que sonó
    muted: false,
    volume: 0.7,
    musicVolume: 0.7,
    sfxVolume: 0.8,
    listenerX: 480, // centro de la pantalla en coordenadas de mundo (lo pone el juego cada frame)
    musicName: null,
    musicNode: null,
    musicTimer: null,
    ambNames: [],
    ambNodes: {},
    out: null, // destino de tone/noise mientras suena una síntesis (panorama o bus de música)
    canLoad: typeof location !== 'undefined' && location.protocol !== 'file:' && typeof fetch === 'function',

    unlock() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') this.ctx.resume();
            return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        // Compresor al final: con muchos golpes a la vez la suma saturaba
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 4;
        comp.connect(this.ctx.destination);
        this.master = this.ctx.createGain();
        this.master.connect(comp);
        for (const name of ['sfx', 'music', 'amb', 'voice']) {
            this.buses[name] = this.ctx.createGain();
            this.buses[name].connect(this.master);
        }
        this.applyVolumes();
        if (this.canLoad) {
            const files = new Set([...Object.values(SFX_BANK).flatMap(e => e.files), ...Object.values(VOICES)]);
            files.forEach(f => this.load(SFX_DIR + f));
        }
        // Lo que se pidió antes de poder sonar
        if (this.musicName) this.startMusic(this.musicName);
        this.ambience(this.ambNames);
    },

    musicLevel() {
        return this.musicVolume * 0.5;
    },

    applyVolumes() {
        if (!this.master) return;
        this.master.gain.value = this.muted ? 0 : this.volume;
        const music = this.buses.music.gain;
        music.cancelScheduledValues(this.ctx.currentTime);
        music.value = this.musicLevel();
        this.buses.sfx.gain.value = this.sfxVolume;
        this.buses.voice.gain.value = this.sfxVolume;
        this.buses.amb.gain.value = this.sfxVolume * 0.7;
    },

    setVolume(volume) {
        this.volume = volume;
        this.applyVolumes();
    },

    setMusicVolume(volume) {
        this.musicVolume = volume;
        this.applyVolumes();
    },

    setSfxVolume(volume) {
        this.sfxVolume = volume;
        this.applyVolumes();
    },

    toggleMute() {
        this.muted = !this.muted;
        this.applyVolumes();
        return this.muted;
    },

    load(path) {
        if (!this.loading[path]) {
            this.loading[path] = fetch(path)
                .then(r => {
                    if (!r.ok) throw new Error(`${path}: ${r.status}`);
                    return r.arrayBuffer();
                })
                .then(data => this.ctx.decodeAudioData(data))
                .then(buffer => { this.buffers[path] = buffer; })
                .catch(() => { this.buffers[path] = null; });
        }
        return this.loading[path];
    },

    panFor(x) {
        if (x === undefined) return 0;
        return Math.max(-1, Math.min(1, (x - this.listenerX) / PAN_RANGE)) * 0.7;
    },

    // Nodo de entrada de un sonido: con panorama si hace falta, acabando en el bus.
    input(bus, pan) {
        const dest = this.buses[bus];
        if (!pan || !this.ctx.createStereoPanner) return dest;
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = pan;
        panner.connect(dest);
        return panner;
    },

    playBuffer(buffer, { bus = 'sfx', volume = 1, rate = 1, pan = 0, loop = false } = {}) {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buffer;
        src.loop = loop;
        src.playbackRate.value = rate;
        gain.gain.value = volume;
        src.connect(gain).connect(this.input(bus, pan));
        src.start();
        return { src, gain };
    },

    // opts.x: posición en el mundo (panorama) · opts.volume: multiplica el volumen del banco.
    play(name, opts = {}) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        if (now - (this.last[name] ?? -1) < REPEAT_GAP) return;
        this.last[name] = now;
        const pan = this.panFor(opts.x);
        const entry = SFX_BANK[name];
        const file = entry && entry.files[Math.floor(Math.random() * entry.files.length)];
        const buffer = file && this.buffers[SFX_DIR + file];
        if (!buffer) {
            this.synth(name, pan);
            return;
        }
        const [lo, hi] = entry.rate || [1, 1];
        this.playBuffer(buffer, { bus: entry.bus, volume: (entry.volume ?? 1) * (opts.volume ?? 1), rate: lo + Math.random() * (hi - lo), pan });
        if (entry.layer) this.synth(name, pan, 0.5);
        if (entry.also) entry.also.forEach(n => this.play(n, opts));
    },

    // Locutor: la música baja mientras habla y vuelve después.
    voice(name) {
        const buffer = this.ctx && this.buffers[SFX_DIR + VOICES[name]];
        if (!buffer) return;
        this.playBuffer(buffer, { bus: 'voice', volume: 0.9 });
        const t = this.ctx.currentTime;
        const music = this.buses.music.gain;
        music.cancelScheduledValues(t);
        music.setTargetAtTime(this.musicLevel() * 0.35, t, 0.05);
        music.setTargetAtTime(this.musicLevel(), t + buffer.duration, 0.3);
    },

    // --- Música ---------------------------------------------------------------

    music(name) {
        if (this.musicName === name) return;
        this.musicName = name;
        this.stopMusic();
        if (name && this.ctx) this.startMusic(name);
    },

    stopMusic() {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
        if (!this.musicNode) return;
        const { src, gain } = this.musicNode;
        const t = this.ctx.currentTime;
        gain.gain.setTargetAtTime(0, t, 0.25);
        src.stop(t + 1.5);
        this.musicNode = null;
    },

    startMusic(name) {
        if (this.musicNode || this.musicTimer) return;
        const path = MUSIC_DIR + MUSIC_FILES[name];
        const buffer = this.buffers[path];
        if (buffer) {
            this.musicNode = this.playBuffer(buffer, { bus: 'music', loop: true, volume: 0 });
            this.musicNode.gain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.4); // fundido de entrada
        } else if (!this.canLoad || buffer === null) {
            this.synthMusic(name);
        } else {
            // Llega en unos segundos: empieza cuando esté, si sigue tocando ese tema
            this.load(path).then(() => { if (this.musicName === name) this.startMusic(name); });
        }
    },

    synthMusic(name) {
        const track = MUSIC[name];
        if (!track) return;
        let step = 0;
        this.musicTimer = setInterval(() => {
            const i = step++ % track.bass.length;
            const len = track.step / 1000;
            this.out = this.buses.music;
            if (track.bass[i]) this.tone(midi(track.bass[i]), len * 0.9, { type: 'triangle', volume: 0.14 });
            if (track.lead[i]) this.tone(midi(track.lead[i]), len * 0.8, { volume: 0.05 });
            this.out = null;
        }, track.step);
    },

    // --- Ambiente -------------------------------------------------------------

    // names: bucles que deben sonar; los demás se funden a silencio.
    ambience(names) {
        this.ambNames = names;
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        for (const [name, node] of Object.entries(this.ambNodes)) {
            if (names.includes(name)) continue;
            node.gain.gain.setTargetAtTime(0, t, 0.4);
            node.src.stop(t + 2);
            delete this.ambNodes[name];
        }
        if (!this.canLoad) return;
        for (const name of names) {
            if (this.ambNodes[name] || !AMBIENCE_FILES[name]) continue;
            const path = SFX_DIR + AMBIENCE_FILES[name];
            this.load(path).then(() => {
                const buffer = this.buffers[path];
                if (!buffer || this.ambNodes[name] || !this.ambNames.includes(name)) return;
                const node = this.playBuffer(buffer, { bus: 'amb', loop: true, volume: 0 });
                node.gain.gain.setTargetAtTime(AMBIENCE_VOLUME[name] ?? 0.4, this.ctx.currentTime, 0.6);
                this.ambNodes[name] = node;
            });
        }
    },

    // --- Síntesis (respaldo y capas) -----------------------------------------

    tone(freq, duration, { type = 'square', volume = 0.12, slide = 0, delay = 0 } = {}) {
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + duration);
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.connect(gain).connect(this.out || this.buses.sfx);
        osc.start(t);
        osc.stop(t + duration);
    },

    // filter: frecuencia de un paso bajo (golpes sordos) o nada (ruido blanco).
    noise(duration, volume = 0.15, delay = 0, filter = 0) {
        const length = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buffer;
        gain.gain.value = volume;
        let node = src;
        if (filter) {
            const lp = this.ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = filter;
            node = src.connect(lp);
        }
        node.connect(gain).connect(this.out || this.buses.sfx);
        src.start(this.ctx.currentTime + delay);
    },

    // scale: volumen relativo (las capas bajo una muestra suenan más flojas).
    synth(name, pan = 0, scale = 1) {
        const master = this.ctx.createGain();
        master.gain.value = scale;
        master.connect(this.input('sfx', pan));
        this.out = master;
        switch (name) {
            case 'step': this.noise(0.04, 0.05, 0, 900); break;
            case 'jump': this.tone(300, 0.12, { slide: 300, volume: 0.07 }); break;
            case 'doubleJump': this.tone(450, 0.12, { slide: 400, volume: 0.07 }); break;
            case 'land': this.noise(0.08, 0.15, 0, 600); break;
            case 'dash': this.noise(0.14, 0.1, 0, 2500); this.tone(800, 0.12, { type: 'sine', slide: -500, volume: 0.06 }); break;
            case 'throw': this.tone(600, 0.08, { type: 'triangle', slide: -300 }); break;
            case 'throwBig': this.tone(200, 0.3, { type: 'sawtooth', slide: 400 }); break;
            case 'melee': this.noise(0.09, 0.12, 0, 3000); this.tone(150, 0.1, { type: 'sine', slide: -80, volume: 0.2 }); break;
            case 'hit': this.noise(0.06, 0.2, 0, 1500); this.tone(180, 0.08, { slide: -100 }); break;
            case 'hitHeavy':
                this.noise(0.15, 0.3, 0, 800);
                this.tone(110, 0.2, { type: 'sine', slide: -70, volume: 0.35 });
                break;
            case 'kill':
                this.tone(500, 0.08);
                this.tone(250, 0.15, { delay: 0.06, slide: -150 });
                this.noise(0.15, 0.08);
                break;
            case 'stomp': this.tone(120, 0.15, { type: 'sine', slide: -60, volume: 0.3 }); this.noise(0.1, 0.1); break;
            case 'pound':
                this.noise(0.35, 0.35, 0, 400);
                this.tone(70, 0.4, { type: 'sine', slide: -40, volume: 0.45 });
                break;
            case 'parry':
                this.tone(1800, 0.25, { type: 'triangle', slide: -200, volume: 0.12 });
                this.tone(2700, 0.18, { type: 'sine', volume: 0.06 });
                break;
            case 'hurt': this.tone(220, 0.25, { type: 'sawtooth', slide: -150 }); break;
            case 'shield': this.tone(1000, 0.25, { type: 'sine', slide: -600, volume: 0.15 }); break;
            case 'coin': this.tone(988, 0.06, { volume: 0.06 }); this.tone(1319, 0.12, { delay: 0.06, volume: 0.06 }); break;
            case 'star': [784, 988, 1319].forEach((f, i) => this.tone(f, 0.1, { type: 'triangle', delay: i * 0.05, volume: 0.08 })); break;
            case 'paper':
                this.tone(660, 0.08, { type: 'triangle' });
                this.tone(880, 0.1, { type: 'triangle', delay: 0.07 });
                break;
            case 'power':
                [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', delay: i * 0.07 }));
                break;
            case 'ultimate': // transformación: subida con zumbido
                this.tone(200, 0.5, { type: 'sawtooth', slide: 600, volume: 0.1 });
                [523, 784, 1047, 1568].forEach((f, i) => this.tone(f, 0.14, { type: 'square', delay: 0.3 + i * 0.06, volume: 0.06 }));
                break;
            case 'spiderSense': // sentido arácnido: vibrato agudo corto
                [1400, 1700, 1400, 1700].forEach((f, i) => this.tone(f, 0.05, { type: 'sine', delay: i * 0.045, volume: 0.04 }));
                break;
            case 'heartbeat': // última vida: «pum-pum» grave
                this.tone(60, 0.12, { type: 'sine', slide: -15, volume: 0.4 });
                this.tone(55, 0.14, { type: 'sine', slide: -15, volume: 0.3, delay: 0.18 });
                break;
            case 'alert': this.tone(1200, 0.06, { type: 'square', volume: 0.05 }); this.tone(1600, 0.08, { type: 'square', volume: 0.05, delay: 0.07 }); break;
            case 'steal': this.tone(900, 0.2, { type: 'square', slide: -700, volume: 0.06 }); break;
            case 'glitch':
                [1800, 300, 1400, 200].forEach((f, i) => this.tone(f, 0.04, { delay: i * 0.035, volume: 0.05 }));
                break;
            case 'flood': this.noise(1.5, 0.2, 0, 1200); this.tone(60, 1.5, { type: 'sawtooth', slide: 30, volume: 0.1 }); break;
            case 'achievement':
                [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.15, { type: 'triangle', delay: i * 0.09, volume: 0.08 }));
                break;
            case 'enemyShot': this.tone(1200, 0.07, { slide: -800, volume: 0.04 }); break;
            case 'goo': this.tone(100, 0.15, { type: 'sine', slide: 200, volume: 0.12 }); break;
            case 'checkpoint': this.tone(659, 0.1, { type: 'triangle' }); this.tone(784, 0.2, { type: 'triangle', delay: 0.1 }); break;
            case 'boss':
                this.tone(110, 0.9, { type: 'sawtooth', slide: -50, volume: 0.12 });
                this.tone(116, 0.9, { type: 'sawtooth', slide: -50, volume: 0.12 });
                break;
            case 'bossPhase': this.noise(0.5, 0.2); this.tone(80, 0.6, { type: 'sawtooth', slide: 200, volume: 0.15 }); break;
            case 'bossDown':
                this.noise(1.2, 0.35, 0, 700);
                this.tone(90, 1, { type: 'sawtooth', slide: -60, volume: 0.15 });
                break;
            case 'door': this.tone(300, 0.3, { type: 'triangle', slide: 300, volume: 0.1 }); break;
            case 'flush': // cisterna al cruzar la puerta
                this.noise(1.1, 0.18);
                this.tone(420, 0.9, { type: 'sine', slide: -320, volume: 0.1 });
                break;
            case 'uiMove': this.tone(880, 0.04, { type: 'triangle', volume: 0.05 }); break;
            case 'uiAccept': this.tone(660, 0.06, { type: 'triangle', volume: 0.07 }); this.tone(990, 0.1, { type: 'triangle', volume: 0.07, delay: 0.06 }); break;
            case 'uiBack': this.tone(660, 0.06, { type: 'triangle', volume: 0.06 }); this.tone(440, 0.1, { type: 'triangle', volume: 0.06, delay: 0.06 }); break;
            case 'levelClear':
                [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, { type: 'square', delay: i * 0.11, volume: 0.06 }));
                break;
            case 'gameOver':
                [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', delay: i * 0.22 }));
                break;
            case 'victory':
                [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.18, { type: 'square', delay: i * 0.13, volume: 0.07 }));
                break;
        }
        this.out = null;
    },
};

if (typeof module !== 'undefined') {
    module.exports = { Sound, SFX_BANK, VOICES, MUSIC_FILES, AMBIENCE_FILES, SFX_DIR, MUSIC_DIR };
}
