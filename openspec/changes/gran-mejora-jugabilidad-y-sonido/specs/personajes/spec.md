# Spec Delta

## Purpose

Define qué personajes se pueden elegir y cuáles pueden aparecer como rivales, y qué pasa con guardados antiguos.

## ADDED Requirements

### Requirement: Plantel sin Rober
El juego SHALL ofrecer como elegibles a Freddy, Dani, Fer, Guille, Charly, David, Juan Carlos, Sergio, Álvaro, Tony y
Elena, y MUST NOT ofrecer a Rober ni como elegible ni como jefe rival.

#### Scenario: Selección de personaje
- **WHEN** el jugador abre la pantalla de elegir personaje
- **THEN** ve once tarjetas y ninguna es Rober

#### Scenario: Rivales
- **WHEN** un nivel saca un jefe rival
- **THEN** el rival es uno de los personajes del plantel distinto del elegido, nunca Rober

### Requirement: Guardado con personaje retirado
Si el ajuste guardado apunta a un personaje que ya no existe, el juego SHALL usar a Freddy sin errores.

#### Scenario: Guardado antiguo con Rober
- **WHEN** el progreso guardado tiene `character: 'rober'`
- **THEN** la partida empieza con Freddy

### Requirement: Cada personaje tiene historia y ulti
Cada personaje del plantel SHALL tener ulti, lema, una frase por nivel, final y frases de rival.

#### Scenario: Comprobación automática
- **WHEN** se ejecutan los tests
- **THEN** fallan si algún personaje del plantel carece de ulti o de alguna frase
