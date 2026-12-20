// El banco de sonidos apunta a ficheros reales y cada efecto que pide el juego existe.
const fs = require('fs');
const path = require('path');
const { SFX_BANK, VOICES, MUSIC_FILES, AMBIENCE_FILES, SFX_DIR, MUSIC_DIR } = require('../js/sound.js');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'js/sound.js'), 'utf8');
const synthCases = new Set([...source.matchAll(/case '(\w+)':/g)].map(m => m[1]));
const gameCode = ['player.js', 'enemy.js', 'game.js']
    .map(f => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join('\n');

describe('Sonido', () => {
    test('cada fichero del banco, del locutor, del ambiente y de la música existe', () => {
        const files = [
            ...Object.values(SFX_BANK).flatMap(e => e.files).map(f => SFX_DIR + f),
            ...Object.values(VOICES).map(f => SFX_DIR + f),
            ...Object.values(AMBIENCE_FILES).map(f => SFX_DIR + f),
            ...Object.values(MUSIC_FILES).map(f => MUSIC_DIR + f),
        ];
        for (const f of files) expect(fs.existsSync(path.join(root, f))).toBe(true);
    });

    test('cada efecto que pide el juego tiene muestra o síntesis', () => {
        const used = new Set([...gameCode.matchAll(/Sound\.play\('(\w+)'/g)].map(m => m[1]));
        expect(used.size).toBeGreaterThan(20);
        for (const name of used) expect(SFX_BANK[name] || synthCases.has(name) ? name : `${name} sin sonido`).toBe(name);
    });

    test('los efectos «also» apuntan a efectos del banco', () => {
        for (const entry of Object.values(SFX_BANK)) {
            for (const other of entry.also || []) expect(SFX_BANK[other]).toBeDefined();
        }
    });

    test('el locutor y la música que pide el juego existen', () => {
        for (const [, name] of gameCode.matchAll(/Sound\.voice\('(\w+)'/g)) expect(VOICES[name]).toBeDefined();
        for (const [, name] of gameCode.matchAll(/Sound\.music\('(\w+)'/g)) expect(MUSIC_FILES[name]).toBeDefined();
    });

    test('el ambiente de cada nivel existe', () => {
        const { levels } = require('../js/level.js');
        for (const level of levels) expect(AMBIENCE_FILES[level.ambience]).toBeDefined();
    });
});
