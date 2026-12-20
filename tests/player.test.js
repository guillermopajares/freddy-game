// Física y combate de Freddy con una entrada simulada.
global.Collision = require('../js/collision.js');
global.Projectile = require('../js/projectile.js');
global.PROJECTILE_TYPES = global.Projectile.PROJECTILE_TYPES;
global.Sound = { play() {} };
const Player = require('../js/player.js');

const GROUND = { x: 0, y: 650, width: 960, height: 70 };

function makeInput() {
    return {
        down: new Set(),
        pressed: new Set(),
        isDown(code) { return this.down.has(code); },
        isPressed(code) { return this.pressed.has(code); },
    };
}

function run(player, input, frames, level) {
    for (let i = 0; i < frames; i++) {
        player.update(input, level);
        input.pressed.clear();
    }
}

describe('Player', () => {
    let level, input, player;
    beforeEach(() => {
        level = { platforms: [GROUND], width: 960, leftWall: 0 };
        input = makeInput();
        player = new Player(100, 650 - 108);
        run(player, input, 2, level);
    });

    test('salto y doble salto alcanzan las alturas previstas', () => {
        const floor = player.y;
        input.down.add('jump'); // mantenido: salto completo
        input.pressed.add('jump');
        let top = floor;
        for (let i = 0; i < 30; i++) {
            run(player, input, 1, level);
            top = Math.min(top, player.y);
        }
        expect(floor - top).toBeGreaterThan(130);
        expect(floor - top).toBeLessThan(160);

        input.pressed.add('jump'); // doble salto en el aire
        for (let i = 0; i < 30; i++) {
            run(player, input, 1, level);
            top = Math.min(top, player.y);
        }
        expect(floor - top).toBeGreaterThan(200);
    });

    test('soltar el salto pronto da un salto corto', () => {
        const floor = player.y;
        input.pressed.add('jump');
        let top = floor;
        for (let i = 0; i < 30; i++) {
            run(player, input, 1, level);
            top = Math.min(top, player.y);
        }
        expect(floor - top).toBeLessThan(60);
    });

    test('se puede saltar unos frames después de salir del borde y pulsar justo antes de aterrizar', () => {
        const ledge = { x: 0, y: 650, width: 120, height: 70, ground: true };
        const edgeLevel = { platforms: [ledge], width: 960, leftWall: 0 };
        player.x = 110;
        input.down.add('right');
        run(player, input, 6, edgeLevel); // ya ha salido del borde
        expect(player.onGround).toBe(false);
        input.pressed.add('jump');
        input.down.add('jump');
        run(player, input, 1, edgeLevel);
        expect(player.velocityY).toBeLessThan(-10);
        expect(player.jumpsLeft).toBe(1);

        player.x = 50;
        player.y = 650 - 108 - 30; // cayendo, a punto de aterrizar sin saltos en el aire
        player.velocityY = 4;
        player.jumpsLeft = 0;
        input.down.clear();
        input.pressed.add('jump');
        run(player, input, 10, level);
        expect(player.velocityY).toBeLessThan(0);
    });

    test('lanzar papel gasta munición; el rollo gigante cuesta 3', () => {
        player.ammo = 10;
        input.pressed.add('fire');
        run(player, input, 1, level);
        expect(player.ammo).toBe(9);
        expect(player.projectiles[0].type).toBe('paper');

        run(player, input, 30, level);
        input.down.add('fire');
        run(player, input, 50, level);
        input.down.delete('fire');
        run(player, input, 1, level);
        expect(player.ammo).toBe(6);
        expect(player.projectiles.some(p => p.type === 'paperBig')).toBe(true);
    });

    test('el escudo absorbe un golpe y luego desaparece', () => {
        player.shield = true;
        expect(player.takeDamage(1, 0)).toBe(false);
        expect(player.lives).toBe(3);
        expect(player.shield).toBe(false);
        player.invincibleTimer = 0;
        expect(player.takeDamage(1, 0)).toBe(true);
        expect(player.lives).toBe(2);
        expect(player.hitsTaken).toBe(1);
    });

    test('en Fácil (mercy) la invencibilidad tras un golpe dura más', () => {
        expect(player.takeDamage(1, 0)).toBe(true);
        const normal = player.invincibleTimer;
        const easy = new Player(100, 542, { mercy: 1.6 });
        expect(easy.takeDamage(1, 0)).toBe(true);
        expect(easy.invincibleTimer).toBe(Math.round(normal * 1.6));
    });

    test('caer al vacío quita una vida y reaparece en el checkpoint', () => {
        // Freddy está sobre el vacío; el checkpoint tiene suelo debajo
        level.platforms = [{ x: 250, y: 650, width: 200, height: 70 }];
        player.spawnX = 300;
        run(player, input, 120, level);
        expect(player.lives).toBe(2);
        expect(player.x).toBe(300);
        expect(player.onGround).toBe(true);
    });

    test('no se levanta si hay una plataforma encima de la cabeza', () => {
        input.down.add('down');
        run(player, input, 2, level);
        expect(player.crouching).toBe(true);
        level.platforms = [GROUND, { x: 0, y: player.y - 20, width: 960, height: 10, ground: true }];
        input.down.delete('down');
        run(player, input, 2, level);
        expect(player.crouching).toBe(true);
    });

    // Pulsa golpe, deja pasar el swing y la espera; landed = el juego avisa de que acertó.
    function swing(landed) {
        input.pressed.add('melee');
        run(player, input, 1, level);
        const step = player.comboStep;
        const damage = player.meleeDamage;
        if (landed) player.meleeLanded();
        run(player, input, 30, level);
        return { step, damage };
    }

    test('los golpes que aciertan encadenan hasta el remate, que pega más', () => {
        const first = swing(true);
        const second = swing(true);
        const third = swing(true);
        expect([first.step, second.step, third.step]).toEqual([1, 2, 3]);
        expect(third.damage).toBe(first.damage + 2);
        expect(swing(false).step).toBe(1); // tras el remate empieza otra cadena
    });

    test('un golpe al aire o esperar demasiado reinicia la cadena', () => {
        swing(false);
        expect(swing(true).step).toBe(1);
        run(player, input, 60, level); // se pasa la ventana
        expect(swing(true).step).toBe(1);
    });

    test('el golpe pulsado un poco antes de tiempo no se pierde', () => {
        input.pressed.add('melee');
        run(player, input, 1, level);
        player.meleeLanded();
        run(player, input, 15, level);
        input.pressed.add('melee'); // aún en espera: se recuerda
        run(player, input, 10, level);
        expect(player.comboStep).toBe(2);
    });

    test('picado: abajo en el aire cae rápido y avisa al aterrizar', () => {
        input.down.add('jump');
        input.pressed.add('jump');
        run(player, input, 10, level);
        input.down.delete('jump');
        input.pressed.add('down');
        run(player, input, 1, level);
        expect(player.pounding).toBe(true);
        expect(player.velocityY).toBeGreaterThanOrEqual(15);
        let pounded = false;
        for (let i = 0; i < 30 && !pounded; i++) {
            run(player, input, 1, level);
            pounded = player.pounded;
        }
        expect(pounded).toBe(true);
        expect(player.pounding).toBe(false);
        run(player, input, 1, level);
        expect(player.pounded).toBe(false); // solo un frame
    });

    test('pegado a una pared y empujando hacia ella cae despacio', () => {
        const wall = { x: 200, y: 0, width: 100, height: 720, ground: true };
        level.platforms = [GROUND, wall];
        player.x = 200 - player.width;
        player.y = 100;
        player.velocityY = 10;
        input.down.add('right');
        run(player, input, 3, level);
        expect(player.touchingWall).toBe(1);
        expect(player.velocityY).toBeLessThanOrEqual(3.5); // 3 + gravedad del frame
        expect(player.wallSliding).toBe(true);
    });

    test('mantener el salto flota un poco en la cima sin pasarse de altura', () => {
        const floor = player.y;
        input.down.add('jump');
        input.pressed.add('jump');
        let top = floor, airborne = 0;
        for (let i = 0; i < 80; i++) {
            run(player, input, 1, level);
            top = Math.min(top, player.y);
            if (!player.onGround) airborne++;
            else if (airborne) break;
        }
        expect(floor - top).toBeLessThan(160);
        expect(airborne).toBeGreaterThan(48); // 48 frames: salto completo sin flotar
    });

    test('estira al saltar y aplasta al aterrizar de una caída larga', () => {
        input.pressed.add('jump');
        run(player, input, 1, level);
        expect(player.squash).toBeGreaterThan(0);
        player.y = 200;
        player.velocityY = 0;
        let squashed = false;
        for (let i = 0; i < 60; i++) {
            run(player, input, 1, level);
            if (player.squash < 0) squashed = true;
        }
        expect(squashed).toBe(true);
    });
});


const GROUND_Y = 650;
const groundPlatform = { x: 0, y: GROUND_Y, width: 2000, height: 70, ground: true };

// Simulated input: the given keys are held, none were just pressed.
const fakeInput = (...held) => ({
    isDown: code => held.includes(code),
    isPressed: () => false,
});

const playerOnGround = () => {
    const player = new Player(300, GROUND_Y - 108);
    player.onGround = true;
    return player;
};

describe('Player', () => {
    describe('handleInput', () => {
        it('shrinks to crouch height while keeping the feet on the ground', () => {
            const player = playerOnGround();
            player.handleInput(fakeInput('down'), [groundPlatform]);
            expect(player.crouching).toBe(true);
            expect(player.height).toBe(player.crouchHeight);
            expect(player.y + player.height).toBe(GROUND_Y);
        });

        it('walks at half speed while crouching', () => {
            const player = playerOnGround();
            player.handleInput(fakeInput('down', 'right'), [groundPlatform]);
            expect(player.crouching).toBe(true);
            expect(player.velocityX).toBe(player.speed * 0.5);
            expect(player.facing).toBe(1);

            player.handleInput(fakeInput('down', 'left'), [groundPlatform]);
            expect(player.velocityX).toBe(-player.speed * 0.5);
            expect(player.facing).toBe(-1);
        });

        it('walks at full speed when not crouching', () => {
            const player = playerOnGround();
            player.handleInput(fakeInput('right'), [groundPlatform]);
            expect(player.crouching).toBe(false);
            expect(player.velocityX).toBe(player.speed);
        });

        it('stands up under a floating platform', () => {
            const player = playerOnGround();
            const low = { x: 280, y: 580, width: 120, height: 20 };
            player.handleInput(fakeInput('down'), [groundPlatform, low]);
            expect(player.crouching).toBe(true);

            player.handleInput(fakeInput(), [groundPlatform, low]);
            expect(player.crouching).toBe(false);
            expect(player.height).toBe(player.baseHeight);
        });

        it('stays crouched under solid ground overhead', () => {
            const player = playerOnGround();
            const solidCeiling = { x: 280, y: 520, width: 120, height: 40, ground: true };
            player.handleInput(fakeInput('down'), [groundPlatform, solidCeiling]);
            player.handleInput(fakeInput(), [groundPlatform, solidCeiling]);
            expect(player.crouching).toBe(true);
        });
    });
});

describe('Personajes', () => {
    const level = { platforms: [GROUND], width: 960, leftWall: 0 };

    test('Dani embiste en coche: dash largo, invencible y daña (ramming)', () => {
        const input = makeInput();
        const dani = new Player(100, 650 - 108, { character: { car: true } });
        run(dani, input, 2, level);
        input.pressed.add('dash');
        run(dani, input, 30, level);
        expect(dani.ramming).toBe(true);
        expect(dani.invincible).toBe(true);
        const freddy = new Player(100, 650 - 108);
        input.pressed.add('dash');
        run(freddy, input, 30, level);
        expect(freddy.dashTimer).toBe(0);
        expect(freddy.ramming).toBeFalsy();
    });

    test('las estadísticas del personaje cambian a Player', () => {
        const fer = new Player(0, 0, { character: { punch: 1, speed: 4.2 } });
        expect(fer.meleeDamage).toBe(3);
        expect(fer.speed).toBe(4.2);
    });

    test('jumps: 3 da un salto más en el aire (Elena)', () => {
        const input = makeInput();
        const elena = new Player(100, 650 - 108, { character: { jumps: 3 } });
        run(elena, input, 2, level);
        input.pressed.add('jump');
        run(elena, input, 10, level);
        input.pressed.add('jump');
        run(elena, input, 10, level);
        expect(elena.jumpsLeft).toBe(1);
        input.pressed.add('jump');
        run(elena, input, 1, level);
        expect(elena.velocityY).toBeLessThan(0);
        expect(elena.jumpsLeft).toBe(0);
    });

    test('dash: true alarga el dash y acorta la espera (Tony)', () => {
        const input = makeInput();
        const tony = new Player(100, 650 - 108, { character: { dash: true } });
        run(tony, input, 2, level);
        input.pressed.add('dash');
        run(tony, input, 1, level);
        expect(tony.dashTimer).toBe(21);
        expect(tony.dashCooldown).toBe(36);
    });

    test('la poción turbo acelera mientras dura', () => {
        const input = makeInput();
        const p = new Player(100, 650 - 108);
        run(p, input, 2, level);
        p.powers.turbo = 10;
        input.down.add('right');
        run(p, input, 1, level);
        expect(p.velocityX).toBeCloseTo(3.5 * 1.3);
        run(p, input, 12, level);
        expect(p.velocityX).toBe(3.5);
    });
});

describe('Ulti', () => {
    const level = { platforms: [GROUND], width: 960, leftWall: 0 };
    const DANI = { car: true, speed: 3.5, ultimate: { speed: 4.6, jumpForce: -14.5, punch: 3, jumps: 3, car: false } };

    test('la barra solo carga en personajes con ulti y tiene tope', () => {
        const freddy = new Player(0, 0);
        freddy.addUltimate(50);
        expect(freddy.ultimate).toBe(0);
        const dani = new Player(0, 0, { character: DANI });
        dani.addUltimate(60);
        dani.addUltimate(60);
        expect(dani.ultimate).toBe(Player.ULT_MAX);
    });

    test('no se activa sin la barra llena', () => {
        const input = makeInput();
        const dani = new Player(100, 650 - 108, { character: DANI });
        dani.addUltimate(Player.ULT_MAX - 1);
        input.pressed.add('ultimate');
        run(dani, input, 1, level);
        expect(dani.ultTimer).toBe(0);
    });

    test('con la barra llena transforma: stats de la ulti y, al acabar, las normales', () => {
        const input = makeInput();
        const dani = new Player(100, 650 - 108, { character: DANI });
        run(dani, input, 2, level);
        dani.addUltimate(Player.ULT_MAX);
        input.pressed.add('ultimate');
        dani.update(input, level);
        expect(dani.transformed).toBe(true);
        expect(dani.ultimate).toBe(0);
        expect(dani.speed).toBe(4.6);
        expect(dani.maxJumps).toBe(3);
        expect(dani.meleeDamage).toBe(5);
        // Transformado no embiste en coche
        input.pressed.clear();
        input.pressed.add('dash');
        run(dani, input, 1, level);
        expect(dani.ramming).toBeFalsy();
        // Mientras dura no carga la barra
        dani.addUltimate(50);
        expect(dani.ultimate).toBe(0);
        run(dani, input, 700, level);
        expect(dani.ultTimer).toBe(0);
        expect(dani.speed).toBe(3.5);
        expect(dani.maxJumps).toBe(2);
        expect(dani.form.car).toBe(true);
    });
});

describe('Ultis de cada personaje', () => {
    const level = { platforms: [GROUND], width: 960, leftWall: 0 };
    global.FREDDY_FRAMES = {}; // characters.js lo usa al cargar; aquí solo importan las stats
    const CHARACTERS = require('../js/characters.js');

    // Personaje en el suelo con la ulti recién activada
    function transform(character) {
        const input = makeInput();
        const p = new Player(100, 650 - 108, { character });
        run(p, input, 2, level);
        p.addUltimate(Player.ULT_MAX);
        input.pressed.add('ultimate');
        run(p, input, 1, level);
        return { p, input };
    }

    test('todos los personajes tienen ulti', () => {
        for (const c of Object.values(CHARACTERS)) expect(c.ultimate).toBeDefined();
    });

    test('Freddy: dorado, triple y papel sin gastar', () => {
        const { p, input } = transform(CHARACTERS.freddy);
        expect(p.powers.gold).toBeGreaterThan(0);
        expect(p.powers.triple).toBeGreaterThan(0);
        p.ammo = 0;
        input.pressed.add('fire');
        run(p, input, 1, level); // pulsar y soltar: lanza
        expect(p.projectiles.length).toBe(3);
        expect(p.ammo).toBe(0);
    });

    test('Fer: el golpe alcanza por delante y por detrás', () => {
        const { p, input } = transform(CHARACTERS.fer);
        input.pressed.add('melee');
        run(p, input, 8, level);
        const b = p.getMeleeBounds();
        expect(b.x).toBeLessThan(p.x - 50);
        expect(b.x + b.width).toBeGreaterThan(p.x + p.width + 50);
    });

    test('Guille: un golpe le devuelve atrás sin quitarle vida', () => {
        const { p, input } = transform(CHARACTERS.guille);
        const startX = p.x;
        input.down.add('right');
        run(p, input, 60, level);
        const lives = p.lives;
        expect(p.takeDamage(1, p.x + 50)).toBe(false);
        expect(p.reverted).toBe(true);
        expect(p.lives).toBe(lives);
        expect(p.x).toBeLessThan(startX + 20);
    });

    test('Álvaro: el escudo se recarga', () => {
        const { p, input } = transform(CHARACTERS.alvaro);
        expect(p.shield).toBe(true);
        p.takeDamage(1, p.x + 50);
        expect(p.shield).toBe(false);
        run(p, input, 125, level);
        expect(p.shield).toBe(true);
    });

    test('Tony: el dash golpea y casi no espera', () => {
        const { p, input } = transform(CHARACTERS.tony);
        input.pressed.add('dash');
        run(p, input, 1, level);
        expect(p.ramming).toBe(true);
        expect(p.dashCooldown).toBeLessThanOrEqual(16);
    });

    test('Elena: saltos sin límite que se acaban con la ulti', () => {
        const { p, input } = transform(CHARACTERS.elena);
        expect(p.maxJumps).toBeGreaterThan(10);
        input.pressed.add('jump');
        run(p, input, 1, level);
        p.y = 100; // en el aire cuando se acaba
        p.ultTimer = 1;
        run(p, input, 1, level);
        expect(p.maxJumps).toBe(3);
        expect(p.jumpsLeft).toBeLessThanOrEqual(3);
    });
});
