# Proposal

## Why

El juego funciona, pero se queda corto en dos frentes: todo el audio son pitidos sintetizados sin ambiente ni
mezcla, y el combate se reduce a pulsar el mismo botón (golpe único, la caída rápida no hace nada, los proyectiles
enemigos solo se borran). Además Rober deja de ser jugable. Es el momento de repensar las mecánicas y el sonido
para que el juego tenga una calidad de recreativa: golpes que se sienten, decisiones tácticas y una nota final que
invite a rejugar.

## What Changes

- **BREAKING** Rober sale del plantel: ni elegible ni rival. Su ulti (`tests`) desaparece. Si un guardado lo tenía
  elegido, se juega con Freddy.
- Sonido nuevo basado en galerías CC0 (packs de Kenney, rubberduck y temas chiptune de Juhani Junkala desde
  OpenGameArt): efectos con variantes y tono aleatorio, música por ficheros (menú, niveles, jefe), ambiente por
  nivel, locutor de recreativa, pasos, panorama estéreo según la posición, mezcla por canales con «ducking» y
  volúmenes separados de música y efectos en Ajustes. Con `file://` o si falla la carga se usan los sonidos
  sintetizados de siempre.
- Combate: cadena de tres golpes con remate, «parry» que devuelve los proyectiles enemigos, picado (caída rápida)
  que crea una onda de choque al aterrizar, aviso «!» de los enemigos al detectar a Freddy, chispas de impacto y
  enemigos lanzados por el remate.
- Movimiento: deslizamiento por paredes, flotación breve en la cima del salto, polvo al frenar en seco y
  estiramiento/aplastamiento al saltar y aterrizar.
- Sensaciones: aviso de última vida (viñeta roja y latido), cámara lenta breve al derrotar a un jefe.
- Puntuación: medidor de combo con rango y tiempo restante, combo máximo por nivel y **nota del nivel (S/A/B/C/D)**
  con bonificación de puntos, mejor nota guardada y logro nuevo por sacar una S.

## Capabilities

### New Capabilities
- `personajes`: plantel de personajes elegibles y rivales.
- `audio`: efectos, música, ambiente, locutor, mezcla y volúmenes; respaldo sintetizado.
- `combate`: ataques del jugador, cadena de golpes, parry, picado y reacciones de los enemigos.
- `movimiento`: control del personaje en suelo, aire y paredes.
- `puntuacion`: combo, nota del nivel, bonificaciones y su guardado.
- `sensaciones`: avisos visuales y sonoros de estado (última vida, golpe final a jefe).

### Modified Capabilities
- Ninguna (el proyecto no tenía specs previas).

## Impact

- Código: `js/sound.js` (reescrito), `js/player.js`, `js/enemy.js`, `js/game.js`, `js/projectile.js`,
  `js/progress.js`, `js/characters.js`, `js/story.js`, `js/asset-files.js`, `index.html` (ajustes de volumen).
- Recursos: nuevas carpetas `assets/sfx/` y `assets/music/` (~10 MB, CC0) con `assets/sfx/CREDITOS.md`;
  se borra `assets/rober.jpg` y se regenera `js/assets.js`.
- Tests: nuevos casos en `tests/player.test.js`, `tests/progress.test.js` y un test de audio que comprueba que cada
  fichero referenciado existe.
- Documentación: `CLAUDE.md` y `docs/sprites.md`.
- Sin dependencias nuevas de npm. El ranking online no cambia.
