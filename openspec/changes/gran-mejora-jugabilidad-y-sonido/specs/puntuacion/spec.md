# Spec Delta

## Purpose

Premia jugar bien y da motivos para repetir niveles: combo visible, nota por nivel y bonificación según la nota.

## ADDED Requirements

### Requirement: Medidor de combo
El HUD SHALL mostrar el combo actual con un rango textual (a partir de x2) y una barra con el tiempo que queda para
perderlo; el juego MUST recordar el combo máximo del nivel.

#### Scenario: Combo x3
- **WHEN** el jugador encadena tres muertes seguidas
- **THEN** ve «COMBO x3» con su rango y una barra que se vacía

### Requirement: Nota del nivel
Al terminar un nivel el juego SHALL calcular una nota S, A, B, C o D a partir de los objetos recogidos (40 %), el daño
recibido (30 %), el tiempo frente a un tiempo de referencia (20 %) y el combo máximo (10 %).

#### Scenario: Nivel perfecto
- **WHEN** el jugador recoge todo, no recibe daño, tarda menos que la referencia y logra combo x5
- **THEN** obtiene una S

#### Scenario: Nivel desastroso
- **WHEN** el jugador no recoge nada, recibe 3 golpes o más y tarda el doble de la referencia
- **THEN** obtiene una D

### Requirement: Bonificación por nota
La nota SHALL sumar puntos: S 1000, A 500, B 250, C 100, D 0, que se muestran en la pantalla de nivel superado.

#### Scenario: Nota A
- **WHEN** el jugador saca una A
- **THEN** su puntuación aumenta en 500 y la pantalla lo indica

### Requirement: Mejor nota guardada
El progreso SHALL guardar la mejor nota de cada nivel sin empeorarla, y sacar una S MUST desbloquear un logro.

#### Scenario: Repetir peor
- **WHEN** el jugador tenía una A y repite el nivel con una C
- **THEN** la mejor nota guardada sigue siendo A
