# Design

## Context

- Scripts clásicos sin bundler; todo global. Bucle a 60 Hz fijos; la física cuenta frames.
- `Sound` era un objeto con `tone`/`noise` y un secuenciador por `setInterval`. Lo usan `player.js`, `enemy.js` y
  `game.js` con `Sound.play(nombre)`; los tests lo sustituyen por `{ play() {} }`.
- Con `file://` no se puede hacer `fetch` de ficheros sueltos: por eso existe `js/assets.js` para las imágenes. El
  audio no se embebe (pesaría demasiado en base64).
- `tests/levels.test.js` simula el salto con su propio modelo (no usa `Player`): cambiar la física del jugador no lo
  rompe, pero el salto real nunca debe alcanzar menos de lo que el test supone.

## Goals / Non-Goals

**Goals:**
- Muestras CC0 con respaldo sintetizado transparente: el resto del código sigue llamando `Sound.play(nombre)`.
- Mecánicas nuevas que reutilicen lo existente (acciones de `Player`, `hitEnemy`, partículas, `hitstop`).
- Lógica nueva testeable en Node (cadena de golpes, picado, pared, nota del nivel, ficheros de audio).

**Non-Goals:**
- No se embeben los audios en `js/assets.js`; con `file://` se oye la síntesis.
- No se cambian los datos de los niveles ni la física base (gravedad, velocidad, impulso de salto).
- No se tocan el ranking online ni su contrato.

## Decisions

### Audio: banco de muestras + síntesis como respaldo
`SFX_BANK[nombre] = { files: [...], volume, rate: [min, max], bus, layer? }`. `Sound.play(nombre, { x })` usa una
muestra si está decodificada; si no, el `case` sintetizado de siempre (`synth(nombre)`). `layer: true` suena además
la síntesis (moneda: tintineo real + «ding» arcade). Alternativa descartada: elementos `<audio>` (latencia alta,
sin tono variable ni panorama, límite de instancias en móvil).

Mezcla: `master (volumen general) → compresor → salida`, con buses `sfx`, `music`, `amb` y `voice`. El locutor
baja el bus de música («ducking») mientras habla. Panorama: `StereoPannerNode` con
`pan = clamp((x − Sound.listenerX) / 600) · 0,7`; el juego pone `listenerX = camX + 480` cada frame. Antispam: un
mismo efecto no se repite antes de 35 ms (el papel triple sonaba triple).

Carga: al primer gesto (`unlock`) se piden en paralelo los efectos (~1 MB); la música se pide cuando se necesita por
primera vez y empieza cuando llega. Con `file:` no se pide nada.

| Acción | Muestra (pack) |
|---|---|
| pasos / aterrizaje | `footstep00-04`, `dropLeather` (Kenney RPG) |
| salto / doble salto | `phaseJump1` / `phaseJump3` (Kenney Digital) |
| golpe al aire, dash | `cloth1-4` (Kenney RPG) + soplido sintetizado |
| acierto / remate | `hit_01-04` / `slam_01,05` (rubberduck 100 CC0) |
| bug aplastado, pisotón, babas | `slime_*` (rubberduck agua y babas), `spring_04` |
| picado | `lowFrequency_explosion_001` (Kenney Sci-fi) |
| parry, escudo, daño | `impactMetal_000/004`, `forceField_000` (Kenney Sci-fi) |
| papel lanzar/recoger | `paper_01-04` (rubberduck 100 CC0) |
| moneda, estrella, poder, ulti | `handleCoins2`, `threeTone1`, `powerUp2`, `powerUp11` |
| glitch, robo, disparo enemigo | `glitch_001-004` (Kenney Interface), `zapThreeToneDown`, `laserRetro_000-002` |
| jefe, fase, derrota | `lowFrequency_explosion_000`, `explosionCrunch_002/004` |
| riada, cisterna, puerta | `splash_01` + bucle `loop_water_01`, `toilet_02`, `doorOpen_000` |
| aviso «!», checkpoint, menús | `question_002`, `confirmation_001-002`, `select_001`, `back_001` (Kenney Interface) |
| jingles | `jingles_NES05` logro, `NES13` nivel, `NES00` victoria (Kenney Jingles) |
| locutor | `ready`, `fight`, `combo`, `multi_kill`, `flawless_victory`, `you_win`, `game_over`, `prepare_yourself`, `final_round` (Kenney Voiceover Fighter) |
| ambiente | `computerNoise_000/002` (oficina/servidores), `loop_water_03` (baño), `loop_bubbles_1` (desagüe) |
| música | Juhani Junkala «Chiptune Adventures»: Stage Select (menú), Stage 1/2 (niveles), Boss Fight |

Se copian con nombres descriptivos a `assets/sfx/` y `assets/music/` (p. ej. `hit-1.ogg`, `level-1.ogg`).

### Combate
- **Cadena:** `Player.comboStep` (1-3) y `chainTimer`. Un golpe que acierta abre una ventana de 24 frames desde que
  termina el swing; pulsar golpe dentro (o durante el final del swing: se guarda en un búfer de 10 frames) sube el
  paso. El paso 3 (remate) hace `+2` de daño, retroceso ×2,5 y temblor. `Game` marca el acierto con
  `player.meleeLanded()`. Alternativa descartada: combo por pulsaciones sin acierto (machacar el botón).
- **Parry:** en `handlePlayerAttacks`, un proyectil enemigo dentro de la caja del golpe se saca de
  `enemyProjectiles`, se invierte (`vx × −1,4`, `vy × −0,5`), `damage = 2`, `reflected = true` y pasa a
  `player.projectiles`. `Player.draw` recibe la hoja de objetos para dibujar los emojis devueltos.
- **Picado:** el `down` en el aire existente marca `pounding`; al tocar suelo `Player.pounded = true` un frame y
  `Game` aplica la onda (radio 100 px, mismo suelo ±40 px, 2 de daño + aturdir). El pisotón en picado hace 3.
- **Aviso:** `Enemy.raiseAlert()` (`alertTimer = 30`, `alertCooldown = 180`), llamado por `CodeBug` al pasar de
  patrullar a correr y por `Error404` al entrar el jugador en rango. Se dibuja en `Enemy.draw`.
- **Chispas y lanzamiento:** partícula de estrella de líneas en el punto de impacto. Si el remate mata,
  `velocityY = −7` y `knockX = ±9` (el estado `death` ya conserva gravedad y retroceso).

### Movimiento
- Pared: si `touchingWall` y se empuja hacia ella, `velocityY = min(velocityY, 3)` y polvo cada 6 frames.
- Cima: con el salto mantenido y `|vy| < 1,5`, gravedad 0,3 en vez de 0,5 (sube ~1,5 px más; se mantiene < 160 px).
- Estirar/aplastar: `Player.squash` (−1..1) que decae; se aplica como escala alrededor de los pies al dibujar.
- Frenada: cambio de sentido con `|vx| ≥ speed·0,8` en suelo → `Player.skid = true` un frame; `Game` pone polvo.
- Pasos: `Game` reproduce `step` cada 16 frames andando en suelo (8 con turbo).

### Puntuación
- `levelGrade({ collected, total, hits, seconds, par, maxCombo })` pura en `progress.js`:
  objetos 40·ratio, daño `max(0, 30 − 10·hits)`, tiempo 20 si `≤ par` y lineal hasta 0 en `2·par`, combo
  `2·min(maxCombo, 5)`. S ≥ 90, A ≥ 75, B ≥ 55, C ≥ 35, si no D. `GRADE_BONUS = { S: 1000, A: 500, B: 250, C: 100, D: 0 }`.
- Referencia de tiempo: `par = level.width / 40 + (boss ? 45 : 0)` segundos (o `level.par` si se define).
- `recordLevel(index, stars, seconds, grade)` guarda la mejor nota (orden `D < C < B < A < S`).
- Logro `rankS`.

### Sensaciones
- Última vida: viñeta radial roja con pulso (sin ella si `flash` está desactivado) y `heartbeat` cada 55 frames.
- Jefe derrotado: `hitstop = 24`, destello, `explosionBig`.

## Risks / Trade-offs

- [No puedo escuchar las muestras al elegirlas] → nombres descriptivos de los packs, volúmenes por entrada en el
  banco y prueba en el navegador comprobando que decodifican; cambiar una muestra es editar una línea.
- [~9 MB más en el repositorio y en Pages] → la música se baja bajo demanda; los efectos son ~1 MB.
- [La flotación cambia la sensación del salto] → efecto pequeño y cubierto por el test de alturas existente.
- [Parry demasiado fácil] → solo durante la parte activa del swing, igual que el golpe.
- [Regenerar `js/assets.js` (~60 MB) por quitar a Rober] → es un fichero generado; se regenera con su herramienta.

## Migration Plan

Guardados con `character: 'rober'` caen a Freddy por el getter `Game.character`. Ajustes nuevos (`music`, `sfx`)
toman su valor por defecto al mezclarse con `DEFAULT_SETTINGS`. `best[i].grade` ausente = sin nota.
