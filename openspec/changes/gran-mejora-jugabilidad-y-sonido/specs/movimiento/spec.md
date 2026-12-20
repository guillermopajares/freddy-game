# Spec Delta

## Purpose

Afina el control del personaje para que se sienta preciso y expresivo sin cambiar lo que se puede alcanzar en los
niveles.

## ADDED Requirements

### Requirement: Deslizar por la pared
Al caer pegado a una pared y empujando hacia ella, el jugador SHALL bajar despacio (velocidad de caída limitada) y
soltar polvo, y desde ahí MUST poder saltar de pared como hasta ahora.

#### Scenario: Pegado a la pared
- **WHEN** el jugador cae junto a una pared manteniendo la dirección hacia ella
- **THEN** su velocidad de caída no supera 3 px por frame

### Requirement: Flotación en la cima
Mientras el jugador mantenga el salto, la gravedad SHALL ser menor cerca del punto más alto, sin que la altura del
salto completo pase de 160 px ni baje de 130 px.

#### Scenario: Salto completo
- **WHEN** el jugador salta manteniendo el botón
- **THEN** sube entre 130 y 160 px y pasa más tiempo arriba que sin mantenerlo

### Requirement: Pasos y frenada
Al andar por el suelo SHALL sonar pasos alternos, y al cambiar de sentido corriendo MUST levantarse polvo.

#### Scenario: Cambio de sentido
- **WHEN** el jugador corre a la derecha y pulsa izquierda
- **THEN** sale polvo de los pies

### Requirement: Estirar y aplastar
El sprite del jugador SHALL estirarse al saltar y aplastarse al aterrizar durante unos frames, sin cambiar su caja de
colisión.

#### Scenario: Aterrizaje fuerte
- **WHEN** el jugador aterriza tras una caída larga
- **THEN** se ve achatado un instante y vuelve a su forma
