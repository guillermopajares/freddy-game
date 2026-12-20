# Spec Delta

## Purpose

Comunica el estado de la partida con efectos de pantalla y sonido para que el jugador sienta el peligro y los
momentos importantes.

## ADDED Requirements

### Requirement: Aviso de última vida
Con una sola vida, la pantalla SHALL mostrar una viñeta roja que late y sonar un latido periódico, que desaparecen
al recuperar vidas. El aviso visual MUST respetar el ajuste de destellos.

#### Scenario: Queda una vida
- **WHEN** al jugador le queda una vida
- **THEN** los bordes de la pantalla laten en rojo y se oye un latido

#### Scenario: Recoge un corazón
- **WHEN** el jugador con una vida recoge un corazón
- **THEN** la viñeta y el latido desaparecen

### Requirement: Golpe final a un jefe
Derrotar a un jefe SHALL congelar la acción un instante, con destello y explosión, antes de seguir.

#### Scenario: Jefe derrotado
- **WHEN** el último golpe deja al jefe sin vida
- **THEN** la acción se detiene unos 0,4 s y suena una explosión
