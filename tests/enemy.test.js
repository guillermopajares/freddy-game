const { ENEMY_TYPES } = require('../js/enemy');

describe('Enemy', () => {
    describe('heartDropChance', () => {
        it('gives normal enemies a 15% chance', () => {
            expect(new ENEMY_TYPES.CodeBug(0, 0).heartDropChance).toBe(0.15);
            expect(new ENEMY_TYPES.Error404(0, 0).heartDropChance).toBe(0.15);
        });

        it('always drops a heart for elite enemies', () => {
            expect(new ENEMY_TYPES.CodeBug(0, 0, { elite: true }).heartDropChance).toBe(1);
            expect(new ENEMY_TYPES.Error404(0, 0, { elite: true }).heartDropChance).toBe(1);
        });

        it('always drops a heart for bosses', () => {
            expect(new ENEMY_TYPES.Boss404(0, 0).heartDropChance).toBe(1);
            expect(new ENEMY_TYPES.BossSpider(0, 0).heartDropChance).toBe(1);
        });
    });

    describe('aviso al detectar a Freddy', () => {
        global.Collision = require('../js/collision.js');
        const played = [];
        global.Sound = { play: name => played.push(name) };
        const level = { platforms: [{ x: 0, y: 650, width: 2000, height: 70, ground: true }], width: 2000 };
        const player = { x: 0, y: 542, width: 40, height: 108, dead: false };

        function settledBug() {
            const bug = new ENEMY_TYPES.CodeBug(1000, 570);
            bug.cooldown = 999; // que no muerda: solo interesa la persecución
            for (let i = 0; i < 10; i++) bug.update({ ...player, x: 0 }, level, {});
            return bug;
        }

        it('el bug que patrulla avisa al pasar a perseguir, con enfriamiento', () => {
            const bug = settledBug();
            expect(bug.alertTimer).toBe(0);
            played.length = 0;
            const near = { ...player, x: bug.x - 200 };
            bug.update(near, level, {});
            expect(bug.state).toBe('run');
            expect(bug.alertTimer).toBeGreaterThan(0);
            expect(played).toContain('alert');

            // Se aleja y vuelve enseguida: no repite el aviso
            for (let i = 0; i < 5; i++) bug.update({ ...player, x: 0 }, level, {});
            played.length = 0;
            bug.update({ ...player, x: bug.x - 200 }, level, {});
            expect(played).not.toContain('alert');
        });

        it('los jefes no avisan', () => {
            const boss = new ENEMY_TYPES.Boss404(0, 0);
            boss.raiseAlert();
            expect(boss.alertTimer).toBe(0);
        });
    });
});
