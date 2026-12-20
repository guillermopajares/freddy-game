# Tasks

## 1. Personajes

- [x] 1.1 Quitar a Rober de `CHARACTERS`, `ASSET_FILES`, `CHARACTER_STORY` y la ulti `tests` (`runTests`); borrar `assets/rober.jpg` y regenerar `js/assets.js`. Verificar con `npm test` (los tests recorren el plantel) y `grep -ri rober js` vacío salvo el generado.
- [x] 1.2 Actualizar `docs/sprites.md` y `CLAUDE.md` (lista de ultis) y verificar que no mencionan a Rober ni `tests`.

## 2. Audio

- [x] 2.1 Copiar las muestras elegidas a `assets/sfx/` y `assets/music/` con nombres descriptivos y escribir `assets/sfx/CREDITOS.md` (pack, autor, licencia CC0, URL). Verificar que todos los ficheros existen y pesan lo esperado.
- [x] 2.2 Reescribir `js/sound.js`: buses, compresor, banco `SFX_BANK`, carga al desbloquear, variantes y tono aleatorio, panorama, antispam, respaldo sintetizado, música por ficheros con fundido, ambiente, locutor con ducking. Exportar para Node. Verificar con `node --check js/sound.js` y un test nuevo `tests/sound.test.js` que comprueba que cada fichero del banco y de la música existe y que cada efecto usado con `Sound.play(...)` en `js/` tiene muestra o síntesis.
- [x] 2.3 Ajustes de volumen de música y efectos (`index.html`, `DEFAULT_SETTINGS`, `bindSettings`). Verificar en el navegador que mover los deslizadores cambia el volumen y persiste al recargar.
- [x] 2.4 Conectar el juego: `listenerX`, `x` en efectos del mundo, música por estado y nivel, ambiente por nivel, riada, locutor (inicio de nivel, combos, nivel perfecto, victoria, fin), pasos, sonidos de menú y puerta abierta. Verificar en el navegador por http que las muestras se decodifican (sin errores en consola) y con `file://` que suena la síntesis.

## 3. Combate

- [x] 3.1 Cadena de tres golpes con remate en `Player` y `Game.hitEnemy`. Verificar con tests en `tests/player.test.js` (acierto abre la cadena, fallo la reinicia, el remate añade daño).
- [x] 3.2 Parry: devolver proyectiles enemigos como proyectiles del jugador con 2 de daño; dibujar emojis devueltos. Verificar en el navegador contra un Error 404 (`Game.parry` depende del DOM, sin test unitario).
- [x] 3.3 Picado con onda de choque y pisotón de 3. Verificar con test de `Player` (`pounding` → `pounded` al aterrizar) y en el navegador.
- [x] 3.4 Aviso «!» de enemigos (`raiseAlert`) y chispas de impacto y lanzamiento del remate. Verificar con test en `tests/enemy.test.js` (el bug avisa al pasar a correr, con enfriamiento).

## 4. Movimiento y sensaciones

- [x] 4.1 Deslizar por pared, flotación en la cima, estirar/aplastar y frenada. Verificar con tests (caída limitada a 3 px/frame en pared; el test de alturas de salto sigue entre 130 y 160).
- [x] 4.2 Viñeta y latido de última vida (respetando `flash`) y cámara lenta al derrotar jefes. Verificar en el navegador con `game.player.lives = 1`.

## 5. Puntuación

- [x] 5.1 `levelGrade`, `GRADE_BONUS`, `recordLevel` con mejor nota y logro `rankS` en `progress.js`. Verificar con tests en `tests/progress.test.js` (S perfecto, D desastre, la nota guardada no empeora).
- [x] 5.2 Medidor de combo con rango y barra, combo máximo del nivel y nota con bonificación en la pantalla de nivel superado. Verificar en el navegador terminando el nivel 1.

## 6. Integración

- [x] 6.1 `node --check` de cada `js/*.js` tocado, `npm test` en verde y partida de prueba por http de los niveles 1 y 4 sin errores en consola.
- [x] 6.2 `openspec validate gran-mejora-jugabilidad-y-sonido` sin errores.

## Workflow follow-up

- Archivar el cambio con `/opsx:archive` cuando el usuario lo dé por bueno.
