# Game Design Document – Guayakill

> **Examen 01** · Juegos Interactivos (2026B-sof-jueg-gr1) · EPN<br>
> **Docente:** Ing. Vicente Adrián Eguez Sarzosa · **Estudiante:** Daniel Moncayo<br>
> **Versión:** 1.0 · diciembre 2026<br>
> La versión en PDF, con capturas del juego, se entregó en el canal *03 - Examen* de Teams.

---

## 1. Portada y ficha técnica (High Concept)

| Campo | Detalle |
| --- | --- |
| **Título** | Guayakill |
| **Integrantes y roles** | Daniel Moncayo: Game Designer, Programador, Arte y Sonido, Narrativa/UX y Productor (proyecto individual) |
| **Género** | Acción 2D de desplazamiento lateral (*run and gun*) |
| **Plataforma objetivo** | Navegador web de escritorio (HTML5), publicado en GitHub Pages e itch.io |
| **Motor** | Phaser 3 (física Arcade) |
| **Público objetivo** | 13 años en adelante; jugadores casuales que disfrutan partidas cortas de estilo arcade, en especial ecuatorianos que reconocen Guayaquil |
| **Estilo visual** | Pixel art 2D generado por código, paleta tropical y saturada |
| **Duración de una partida** | 4 a 6 minutos (una misión completa) |
| **Jugar** | <https://2026b-sof-jueg-gr1.github.io/DanielMoncayo-jueg-gr1/> |

**Elevator Pitch**

> *Guayakill es un run and gun 2D en pixel art donde un soldado porteño cruza el Malecón 2000 de Guayaquil disparando y lanzando granadas para rescatar rehenes y destruir el tanque que tiene sitiada a la ciudad.*

---

## 2. Pilares de diseño y experiencia (enfoque MDA)

### 3 pilares de diseño

1. **Acción inmediata.** Del menú al primer disparo en menos de 10 segundos; sin tutoriales de texto.
2. **Siempre hacia adelante.** La cámara nunca retrocede: el jugador avanza por el Malecón y cada metro ganado se siente como progreso.
3. **Guayaquil reconocible.** Cada escenario usa íconos reales de la ciudad (Malecón 2000, Cerro Santa Ana, Las Peñas, Torre del Reloj, río Guayas, iguanas, palmeras).

### MDA

| Capa | En Guayakill |
| --- | --- |
| **Mecánicas** | Correr, saltar, disparar en horizontal, lanzar granadas en arco, rescatar rehenes, tres personajes con estadísticas distintas, vidas y barra de salud |
| **Dinámicas** | Avanzar y limpiar oleadas; decidir cuándo gastar granadas; arriesgarse a avanzar para liberar al rehén que da la ametralladora; esquivar los proyectiles del tanque |
| **Estética (Aesthetics)** | **Desafío** (sobrevivir con pocas vidas), **fantasía** (ser el héroe de tu ciudad), **sensación de poder** (la ametralladora pesada) y **humor** arcade |

---

## 3. Core Loop y mecánicas

### Diagrama del Core Loop

```mermaid
flowchart TD
    A[Avanzar por el Malecón] --> B[Enfrentar oleada<br/>disparo o granada]
    B --> C[Rescatar rehén<br/>+500, ametralladora, +5 granadas]
    C --> D[Avanzar: aparece el GO >>>]
    D --> A
    D -->|fin del nivel| E[Jefe: tanque]
    E -->|tanque destruido| F[MISIÓN CUMPLIDA]
    B -->|recibe daño| G[Pierde salud]
    G -->|salud en 0| H[Pierde una vida<br/>reaparece en pantalla]
    H --> A
    H -->|vidas en 0| I[GAME OVER]
```

*Segundo a segundo:* moverse, saltar y disparar. *Minuto a minuto:* limpiar una oleada, rescatar un rehén y avanzar hasta el tanque.

### Tabla de mecánicas principales

| Mecánica | Input | Descripción / regla | Feedback al jugador |
| --- | --- | --- | --- |
| **Moverse** | A / D o flechas | Velocidad según el personaje (150 a 235 px/s). No se puede salir del borde izquierdo de la cámara. | Animación de correr de 2 cuadros. |
| **Saltar** | W, ↑ o Espacio | Impulso vertical fijo (480 px/s) solo si está en el suelo. Gravedad 1300. | Sonido triangular corto y animación de salto. |
| **Disparar** | J o Z (mantener) | Bala horizontal a 650 px/s; la cadencia depende del personaje (160 a 280 ms). Normal: 1 de daño. | Destello en el cañón y *beep* agudo. |
| **Granada** | K o X | Lanzamiento en arco; explota al tocar suelo o enemigo. Área de 120×120 px, 3 de daño a soldados y 8 al tanque. Munición limitada. | Explosión de partículas, temblor de cámara y sonido grave. |
| **Rescatar rehén** | Tocar al rehén (POW) | +500 puntos, activa la ametralladora pesada y da +5 granadas. Hay 2 rehenes en el nivel. | Rehén salta y desaparece, letra "H" dorada, sonido agudo. |
| **Ametralladora pesada** | Automática tras el rescate | La cadencia baja al 45 % del tiempo normal y las balas se dispersan un poco. Dura el resto de la vida. | Texto "AMETRALLADORA PESADA" en el HUD y sonido de disparo más agudo. |
| **Recibir daño** | — | Contacto con enemigo o proyectil: −1 de salud y 1,5 s de invulnerabilidad. | Parpadeo del personaje, explosión roja y temblor. |

### Personajes jugables

| Personaje | Salud | Velocidad | Cadencia | Granadas | Perfil |
| --- | --- | --- | --- | --- | --- |
| **Lucho** | 3 | 190 | 220 ms | 10 | Equilibrado |
| **Bruno** | 5 | 150 | 280 ms | 8 | Resistente y lento |
| **Maya** | 2 | 235 | 160 ms | 12 | Rápida y ligera |

### Condiciones de victoria y derrota

- **Victoria:** reducir a 0 la vida del tanque jefe (60 puntos de vida). Se muestra "MISIÓN CUMPLIDA" con el puntaje (+3000 por el tanque).
- **Derrota:** perder las 3 vidas. Se muestra "GAME OVER" con el puntaje.
- **Al fallar:** perder toda la salud quita una vida; el personaje reaparece en el borde izquierdo de la pantalla actual con la salud completa y 2 s de invulnerabilidad. No se pierde el progreso del nivel.

---

## 4. Narrativa, mundo y personajes

### Premisa y contexto

Un ejército rebelde ha tomado el Malecón 2000 de Guayaquil y mantiene rehenes amarrados a lo largo del paseo. Al final del Malecón, un tanque bloquea el paso hacia el centro de la ciudad.

El jugador elige a uno de tres soldados porteños y debe cruzar el Malecón de punta a punta, liberar a los rehenes y destruir el tanque antes de quedarse sin vidas. La historia ocurre a plena tarde, bajo el sol de la costa, con el río Guayas de fondo.

### Personaje principal y enemigos

| Entidad | Rol | Comportamiento / patrón |
| --- | --- | --- |
| **Soldado del jugador** (Lucho, Bruno o Maya) | Protagonista | Controlado por el jugador; atributos según la tabla de personajes. |
| **Rebelde** | Enemigo básico | Aparece por la derecha. Si está a más de 260 px del jugador, camina hacia él a 60 px/s; si está cerca, se detiene y dispara una bala horizontal cada 1,6 a 2,6 s. Tiene 2 de vida. Da 100 puntos. |
| **Corredor** | Enemigo kamikaze | Uno de cada cuatro enemigos. Corre hacia el jugador a 170 px/s sin disparar y hace daño por contacto. Tiene 1 de vida. Da 150 puntos. |
| **Rehén (POW)** | NPC de recompensa | Inmóvil y amarrado. Al tocarlo se libera y entrega la ametralladora pesada y 5 granadas. |
| **Tanque jefe** | Jefe final | Entra cuando se acaba el nivel y la cámara se bloquea. Se mueve de un lado a otro en un tramo de 120 px. Cada 1,4 s dispara un proyectil dirigido al jugador; con menos de la mitad de vida dispara dos (uno de ellos más alto). Tiene 60 de vida. |

---

## 5. Diseño de niveles y progresión

### Estructura

| Escena | Objetivo |
| --- | --- |
| **Título** | Mostrar el nombre, los controles y "Presiona Enter". |
| **Selección de personaje** | Elegir entre Lucho, Bruno y Maya comparando sus barras de estadísticas. |
| **Intro de misión** | "Misión 1: Malecón 2000": explica el objetivo en dos líneas. |
| **Misión 1: Malecón 2000** | Nivel de 3600 px con 14 enemigos, 2 rehenes y el tanque jefe. |
| **Fin** | "Misión cumplida" o "Game over" con el puntaje; Enter vuelve a la selección. |

### Curva de dificultad del nivel 1

| Tramo (x en px) | Qué se introduce |
| --- | --- |
| 0 – 500 | Zona segura: el jugador prueba moverse, saltar y disparar. |
| 500 – 1000 | Tres rebeldes tiradores (x = 500, 750 y 900): aprender a disparar a tiempo. |
| 1000 | **Rehén 1:** primera ametralladora pesada, recompensa por avanzar. |
| 1150 – 1950 | Aparece el primer corredor (x = 1150); oleadas más seguidas y las granadas se vuelven útiles. |
| 1950 | **Rehén 2:** recarga de granadas antes del tramo final. |
| 2100 – 2950 | Mayor densidad de enemigos, corredores mezclados con tiradores. |
| 3270 – 3600 | **Jefe:** la cámara se bloquea y aparece el tanque. |

### Mapa del nivel (greybox)

```text
INICIO                                                                         META
  |                                                                              |
  P . . . . R . R . R [H1] C . R . R . R . C [H2] R . R . R . R . C . R . . [ TANQUE ]
  |---------|---------|---------|---------|---------|---------|---------|----------|
  0        500      1000      1500      2000      2500      3000      3600 px

P = jugador · R = rebelde (tirador) · C = corredor · H1/H2 = rehenes · [TANQUE] = jefe
Decoración: palmeras, faroles, bancas, iguanas y sacos de arena a lo largo del paseo.
```

```mermaid
flowchart LR
    S[Inicio x=0] --> Z1[Zona segura]
    Z1 --> O1[Oleada 1<br/>3 enemigos]
    O1 --> H1((Rehén 1<br/>x=1000))
    H1 --> O2[Oleada 2<br/>5 enemigos]
    O2 --> H2((Rehén 2<br/>x=1950))
    H2 --> O3[Oleada 3<br/>6 enemigos]
    O3 --> B{{Tanque jefe}}
    B --> M[Meta]
```

---

## 6. Dirección de arte, audio y UI/UX

### Arte

- **Estilo:** pixel art 2D, sprites de 12×20 px escalados ×2 (×6 en la selección), dibujados con código en `juego/src/sprites.js`; no hay archivos de imagen externos.
- **Fondo con paralaje:** cielo y sol fijos, nubes lentas, montañas lejanas (20 %), skyline de Guayaquil con el Cerro Santa Ana y la Torre del Reloj (50 %) y el piso del Malecón (100 %).
- **Paleta principal:**

| Color | Hex | Uso |
| --- | --- | --- |
| Amarillo sol | `#FDE047` | Títulos, ítems y textos destacados |
| Rojo | `#DC2626` | Salud, explosiones, Lucho |
| Celeste Guayaquil | `#4FB0E5` | Cielo, río y la bandera de la ciudad |
| Verde tropical | `#65A30D` | Palmeras, cerro y Bruno |
| Gris piedra | `#3F3F46` | Piso del Malecón e interfaz |

- **Moodboard (referencias):** las casas de colores del barrio Las Peñas, el faro del Cerro Santa Ana al atardecer y la estética de los *run and gun* arcade de los 90 (solo como referencia de género, sin usar sus recursos).

### Audio

- **BGM:** no hay música en la versión 1.0 (Should have: tema chiptune inspirado en ritmos costeños).
- **SFX** sintetizados con Web Audio API (`beep()` en `scenes.js`):

| Evento | Sonido |
| --- | --- |
| Menú / confirmar | Onda cuadrada 600–800 Hz |
| Salto | Onda triangular 300 Hz |
| Disparo | Cuadrada 520 Hz (700 Hz con ametralladora) |
| Granada lanzada / explosión | Diente de sierra 200 Hz / 80 Hz |
| Enemigo eliminado | Diente de sierra 150 Hz |
| Daño al jugador | Diente de sierra 100 Hz |
| Rescate de rehén | Triangular 900 Hz |
| Tanque destruido | Diente de sierra 60 Hz, 1 s |

### UI / HUD

```text
+--------------------------------------------------------------+
| LUCHO                                        SCORE 004200    |
| ■ ■ □      (salud)                                           |
| VIDAS x3                                          GO  >>>    |
| BOMBAS 10                                                    |
| AMETRALLADORA PESADA (solo si está activa)                   |
|                                                              |
|                 [   TANQUE JEFE  ██████████░░░░  ]           |
+--------------------------------------------------------------+
```

**Flujo de menús:** Título → Selección de personaje → Intro de misión → Juego → Fin (victoria o game over) → Selección de personaje.

*Pausa:* no existe en la versión 1.0 (Should have).

---

## 7. Alcance técnico y plan de producción (MVP)

### Motor y herramientas

| Área | Herramienta |
| --- | --- |
| Motor | Phaser 3 (física Arcade, escalado FIT) |
| Código | JavaScript, VS Code con GitHub Copilot |
| Arte | Canvas 2D generado por código (sin editores externos) |
| Audio | Web Audio API |
| Repositorio | GitHub: `2026B-sof-jueg-gr1/DanielMoncayo-jueg-gr1` |
| Despliegue | GitHub Pages (web) y GitHub Actions + Butler hacia itch.io |

### Matriz MoSCoW

| Prioridad | Elementos | Estado |
| --- | --- | --- |
| **Must have** | Movimiento, salto y disparo · 2 tipos de enemigos · rehenes · tanque jefe · vidas, salud y puntaje · 1 nivel completo · pantallas de título, selección y fin · publicación web | Hecho |
| **Should have** | Música de fondo · menú de pausa · controles táctiles para móvil · tabla de puntajes guardada en `localStorage` · segunda misión (Las Peñas y el Cerro Santa Ana) | Pendiente |
| **Could have** | Modo de dos jugadores en el mismo teclado · vehículo controlable · logros | Ideas |
| **Won't have (esta versión)** | Multijugador en línea · historia con cinemáticas · más de 3 niveles · versión para consolas | Descartado por tiempo |

### Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Dificultad mal balanceada | Probar con 3 compañeros y ajustar las listas de *spawns* y la vida del tanque. |
| Rendimiento en equipos lentos | Pocas entidades a la vez y limpieza de proyectiles fuera de cámara (ya implementado). |
| Derechos de autor | Todos los recursos son propios o con licencia libre; nombres y personajes originales. |
