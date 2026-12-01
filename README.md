# Guayakill

Juego de acción y plataformas 2D (*run and gun*) hecho con **Phaser 3**, ambientado en Guayaquil.

- **Estudiante:** Daniel Moncayo
- **Asignatura:** Juegos Interactivos – 2026B-sof-jueg-gr1 (EPN)
- **Página del juego:** https://2026b-sof-jueg-gr1.github.io/DanielMoncayo-jueg-gr1/
- **Jugar directamente:** https://2026b-sof-jueg-gr1.github.io/DanielMoncayo-jueg-gr1/juego/

## De qué trata

Misión 1: cruza el **Malecón 2000**, elimina a los enemigos, rescata a los rehenes (POW) para conseguir la *Ametralladora Pesada* y destruye el tanque enemigo al final del nivel.

## Controles

| Acción | Teclas |
| --- | --- |
| Moverse | A / D o flechas |
| Saltar | W o Espacio |
| Disparar | J o Z |
| Granada | K o X |
| Empezar / confirmar | Enter |

## Estructura

```
index.html               Landing page (logline, características, sección legal, Muro de Honor)
juego/index.html         Canvas del juego en Phaser 3
lib/phaser.min.js        Phaser 3 (lo usa juego/index.html)
juego/src/sprites.js     Personajes (Lucho, Bruno, Maya) y texturas generadas por código
juego/src/scenes.js      Escenas: Boot, Title, Select, Intro, Game, End
juego/src/main.js        Configuración de Phaser (física arcade, escala)
.github/workflows/       CI/CD: publica juego/ en itch.io con Butler en cada push a main
GDD.md                   Game Design Document (examen 01)
```

## Ejecutar localmente

1. Abre la carpeta en VS Code.
2. Instala la extensión **Live Server**.
3. Clic derecho en `index.html` → **Open with Live Server**.

## Despliegue

- **GitHub Pages** desde la rama `main`, carpeta `/(root)`.
- **itch.io** automático con GitHub Actions (`.github/workflows/itchio.yml`). Requiere el secret `BUTLER_CREDENTIALS` (API key de itch.io) y las variables `ITCH_USER` e `ITCH_GAME`.

## Créditos y licencias

- Phaser 3 – Licencia MIT.
- Pixel art y sonidos generados por código (Web Audio API) por Daniel Moncayo.
