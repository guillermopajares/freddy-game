# Spec Delta

## Purpose

Da al juego un audio de calidad: efectos grabados con variedad, música, ambiente y locutor, con una mezcla que el
jugador puede ajustar y que sigue funcionando sin ficheros.

## ADDED Requirements

### Requirement: Efectos con muestras y variantes
Cada efecto de juego SHALL reproducirse a partir de muestras de audio CC0 cuando estén cargadas, eligiendo al azar
entre sus variantes y con una ligera variación de tono para no sonar repetido.

#### Scenario: Golpes seguidos
- **WHEN** el jugador acierta tres golpes seguidos
- **THEN** no suenan las tres veces exactamente igual

### Requirement: Respaldo sintetizado
Si una muestra no está disponible (página abierta con `file://`, red caída o fichero que no decodifica), el efecto
SHALL sonar con su versión sintetizada y el juego MUST seguir funcionando.

#### Scenario: Abierto con doble clic
- **WHEN** el juego se abre con `file://`
- **THEN** todos los efectos y la música suenan sintetizados y no hay errores que detengan la partida

### Requirement: Música por pantalla
El juego SHALL reproducir en bucle un tema para el menú, otro para los niveles (alternando entre dos temas según el
nivel) y otro para los jefes, con fundido al cambiar de tema y silencio en las pantallas de fin.

#### Scenario: Aparece el jefe
- **WHEN** Freddy entra en la arena y aparece el jefe
- **THEN** el tema de nivel se funde con el del jefe

#### Scenario: Jefe derrotado
- **WHEN** el jefe muere
- **THEN** vuelve el tema del nivel

### Requirement: Ambiente por nivel
Cada nivel SHALL tener un sonido ambiente en bucle a bajo volumen, y la riada SHALL sonar mientras avanza.

#### Scenario: Riada
- **WHEN** empieza la riada del nivel 4
- **THEN** se oye agua corriendo mientras dura el nivel

### Requirement: Locutor
Un locutor SHALL anunciar el comienzo de cada nivel, los combos grandes, la victoria sin daño, la victoria final y
el fin de partida, bajando la música mientras habla.

#### Scenario: Nivel perfecto
- **WHEN** el jugador termina un nivel sin recibir daño
- **THEN** el locutor lo celebra y la música baja mientras habla

### Requirement: Panorama estéreo
Los efectos que ocurren en el mundo SHALL sonar más a la izquierda o a la derecha según su posición respecto al
centro de la pantalla.

#### Scenario: Enemigo a la derecha
- **WHEN** un enemigo dispara desde el borde derecho de la pantalla
- **THEN** el disparo suena sobre todo por el canal derecho

### Requirement: Volúmenes separados
Ajustes SHALL ofrecer volumen general, de música y de efectos (0-100), guardados entre partidas.

#### Scenario: Silenciar la música
- **WHEN** el jugador pone la música a 0
- **THEN** sigue oyendo los efectos y el ajuste se mantiene al recargar

### Requirement: Sonidos de menú
Moverse por los menús, aceptar y volver SHALL tener sonido propio.

#### Scenario: Navegar el menú
- **WHEN** el jugador baja por los botones del menú con el teclado
- **THEN** cada movimiento suena

### Requirement: Créditos de los sonidos
Los ficheros de audio incluidos SHALL ser de dominio público (CC0) y su origen MUST constar en un fichero de créditos
junto a ellos.

#### Scenario: Revisión de licencias
- **WHEN** alguien revisa `assets/sfx/`
- **THEN** encuentra qué pack y autor originó cada sonido
