# El Torneo de la Tertulia

Juego de pelea 2D estilo arcade de los 90, con los 8 personajes de las tarjetas y el equipo de Pitucos Marrones (Cinesmero, Porro que Ladra y The Stoners Lawyer). Parodia amistosa: frases y finales son ficción.

**Para jugar:** doble clic en `juego/index.html`.

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Mover / saltar / agacharse | A D / W / S | ← → / ↑ / ↓ |
| Golpe / patada / especial | F / G / H | K / L / Ñ (o teclado numérico 1 / 2 / 3) |
| Agarre (cerca) | F + G | K + L |
| **Súper** (barra de energía al 100 %) | S, S, F (abajo, abajo, golpe) | ↓, ↓, K |
| Bloquear | mantener atrás | mantener atrás |

Enter: aceptar. Esc: pausa o volver. M: silencio.

En el arcade, los 7 combates mezclan la tertulia y los pitucos (`juego/DISENO_PITUCOS.md`). Tras ellos esperan dos jefes finales: Merlín Mirror y Kevin Zavaleta (`juego/DISENO_JEFES.md`).

## Carpetas
- `juego/`: el juego. Los textos de cada personaje están en `juego/js/lore.js`; los números de balance, en `juego/js/datos.js`.
- `assets_originales/`: capturas extraídas del zip.
- `assets_poses/`: hojas de 12 poses por personaje (16 los pitucos), dibujadas con Gemini.
- `herramientas/extraer_sprites.py`: vuelve a generar los sprites y retratos (requiere Pillow y numpy).
- `herramientas/extraer_poses.py`: recorta las hojas y genera las animaciones (`juego/img/poses_*.png` y `juego/js/poses.js`).

## Sobre el lore
Los apellidos y biografías solo se usan donde había una fuente pública (ver `fuentes` en `lore.js`). De Lucho no se encontró fuente fiable.

## Merlín y Kevin
Se pueden elegir desde el inicio en arcade, versus y entrenamiento, con fuerza de personaje normal. También siguen siendo los jefes finales del arcade, ahí con su fuerza de jefe.

## En el celular
- Se abre en https://jesuskcc.github.io/el-torneo-de-la-tertulia/ (una vez publicados los cambios).
- Se juega en horizontal.
- Solo hay modos de una persona.
- Controles táctiles: palanca, Golpe, Patada, Especial, Agarre, Súper y Pausa.
