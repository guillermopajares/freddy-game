# Spec Delta

## Purpose

Hace el combate más rico y legible: golpes encadenados, defensa activa contra proyectiles, un ataque aéreo con
recompensa y enemigos que avisan y reaccionan a los golpes.

## ADDED Requirements

### Requirement: Cadena de golpes
Si un golpe cuerpo a cuerpo acierta y el jugador vuelve a golpear poco después, SHALL encadenar el siguiente golpe
de una cadena de tres; el tercero (remate) MUST hacer más daño y lanzar al enemigo más lejos. Fallar o esperar
reinicia la cadena.

#### Scenario: Remate
- **WHEN** el jugador acierta dos golpes y pulsa golpe de nuevo a tiempo
- **THEN** el tercer golpe hace 2 de daño extra y empuja al enemigo con fuerza

#### Scenario: Golpe al aire
- **WHEN** el primer golpe no toca a nadie
- **THEN** el siguiente golpe vuelve a ser el primero de la cadena

### Requirement: Parry
Un golpe cuerpo a cuerpo que toque un proyectil enemigo SHALL devolverlo hacia donde vino como proyectil del
jugador con 2 de daño, dando puntos y una micro-pausa.

#### Scenario: Devolver un píxel
- **WHEN** el desatascador toca un píxel disparado por un Error 404
- **THEN** el píxel sale en sentido contrario, más rápido, y daña a los enemigos que toque

### Requirement: Picado
Pulsar abajo en el aire SHALL lanzar al jugador en picado; al aterrizar del picado MUST crear una onda de choque que
daña y aturde a los enemigos en el suelo cercano, y un pisotón en picado hace 3 de daño en lugar de 1.

#### Scenario: Onda de choque
- **WHEN** el jugador aterriza en picado a menos de 100 px de un bug en el mismo suelo
- **THEN** el bug recibe daño y el suelo levanta polvo con temblor de pantalla

### Requirement: Aviso de los enemigos
Los enemigos normales SHALL mostrar un «!» sobre la cabeza y sonar un aviso cuando empiezan a perseguir o a apuntar
al jugador, como mucho una vez cada pocos segundos.

#### Scenario: Bug que detecta a Freddy
- **WHEN** un bug que patrullaba pasa a correr hacia Freddy
- **THEN** aparece un «!» sobre él durante medio segundo

### Requirement: Impactos visibles
Cada golpe que acierta SHALL mostrar una chispa en el punto de impacto; un enemigo muerto por un remate MUST salir
despedido.

#### Scenario: Remate mortal
- **WHEN** el remate mata a un bug
- **THEN** el bug sale volando en la dirección del golpe
