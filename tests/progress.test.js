const { Progress, ACHIEVEMENTS, RANKING_SIZE, NAME_MAX, levelGrade, GRADE_BONUS } = require('../js/progress.js');

function memoryStorage(initial) {
    const data = { ...initial };
    return {
        getItem: k => (k in data ? data[k] : null),
        setItem: (k, v) => { data[k] = v; },
        data,
    };
}

describe('Progress', () => {
    test('empieza con valores por defecto si no hay nada guardado o está corrupto', () => {
        for (const storage of [memoryStorage(), memoryStorage({ freddyProgress: '{roto' }), null]) {
            const p = new Progress(storage);
            expect(p.data.unlocked).toBe(1);
            expect(p.settings.difficulty).toBe('normal');
            expect(p.difficulty.lives).toBe(3);
        }
    });

    test('guarda y recupera ajustes nuevos sobre los valores por defecto', () => {
        const storage = memoryStorage({ freddyProgress: JSON.stringify({ unlocked: 3, settings: { shake: false } }) });
        const p = new Progress(storage);
        expect(p.data.unlocked).toBe(3);
        expect(p.settings).toMatchObject({ shake: false, flash: true, volume: 70 });
    });

    test('los ajustes iniciales del dispositivo valen hasta que se guarda otro', () => {
        expect(new Progress(memoryStorage(), { difficulty: 'easy' }).settings.difficulty).toBe('easy');
        const saved = memoryStorage({ freddyProgress: JSON.stringify({ settings: { difficulty: 'hard' } }) });
        expect(new Progress(saved, { difficulty: 'easy' }).settings.difficulty).toBe('hard');
    });

    test('un logro solo se desbloquea una vez y se persiste', () => {
        const storage = memoryStorage();
        const p = new Progress(storage);
        const id = Object.keys(ACHIEVEMENTS)[0];
        expect(p.unlock(id)).toBe(true);
        expect(p.unlock(id)).toBe(false);
        expect(p.unlock('no-existe')).toBe(false);
        expect(new Progress(storage).data.achievements[id]).toBe(true);
    });

    test('el ranking se ordena y se queda con los 10 mejores', () => {
        const p = new Progress(memoryStorage());
        for (let i = 1; i <= RANKING_SIZE; i++) p.addToRanking(`J${i}`, i * 100, 'normal');
        expect(p.addToRanking('  Freddy  ', 550, 'hard')).toBe(5);
        expect(p.data.ranking).toHaveLength(RANKING_SIZE);
        expect(p.data.ranking[0].score).toBe(1000);
        expect(p.data.ranking[5]).toEqual({ name: 'Freddy', score: 550, difficulty: 'hard' });
        p.addToRanking('Un nombre demasiado largo', 2000, 'normal');
        expect(p.data.ranking[0].name).toHaveLength(NAME_MAX);
    });

    test('recordLevel guarda la mejor marca y desbloquea el siguiente nivel', () => {
        const p = new Progress(memoryStorage());
        p.recordLevel(0, 2, 80);
        const best = p.recordLevel(0, 1, 70);
        expect(best).toEqual({ stars: 2, time: 70 });
        expect(p.data.unlocked).toBe(2);
    });

    test('la mejor nota del nivel no empeora', () => {
        const p = new Progress(memoryStorage());
        expect(p.recordLevel(0, 2, 90, 'A').grade).toBe('A');
        expect(p.recordLevel(0, 1, 120, 'C').grade).toBe('A');
        expect(p.recordLevel(0, 3, 80, 'S').grade).toBe('S');
    });

    test('guardados antiguos reciben los contadores nuevos', () => {
        const p = new Progress(memoryStorage({ freddyProgress: JSON.stringify({ stats: { stomps: 7 } }) }));
        expect(p.data.stats).toEqual({ stomps: 7, parries: 0 });
    });
});

describe('Nota del nivel', () => {
    const perfect = { collected: 10, total: 10, hits: 0, seconds: 50, par: 60, maxCombo: 5 };

    test('nivel perfecto: S', () => {
        expect(levelGrade(perfect)).toBe('S');
    });

    test('nada recogido, 3 golpes y el doble de tiempo: D', () => {
        expect(levelGrade({ collected: 0, total: 10, hits: 3, seconds: 120, par: 60, maxCombo: 0 })).toBe('D');
    });

    test('cada golpe recibido baja la nota', () => {
        expect(levelGrade({ ...perfect, hits: 1, maxCombo: 4 })).toBe('A');
        expect(levelGrade({ ...perfect, hits: 2, maxCombo: 1 })).toBe('B');
    });

    test('pasarse de la referencia de tiempo resta poco a poco', () => {
        expect(levelGrade({ ...perfect, seconds: 75 })).toBe('S');
        expect(levelGrade({ ...perfect, seconds: 120 })).toBe('A');
    });

    test('las notas dan más puntos cuanto mejores', () => {
        expect(GRADE_BONUS.S).toBeGreaterThan(GRADE_BONUS.A);
        expect(GRADE_BONUS.A).toBeGreaterThan(GRADE_BONUS.B);
        expect(GRADE_BONUS.D).toBe(0);
    });
});
