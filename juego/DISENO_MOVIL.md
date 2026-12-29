# Diseño: jugar en celular (un solo jugador)

Meta: al abrir el juego en un celular se juega cómodo con los pulgares y solo hay modos de una persona. **En PC no cambia nada.**

## 0. Reparto (nadie toca archivos del otro)

| Quién | Archivos |
|---|---|
| **A** | `js/tactil.js` (nuevo), `index.html`, `js/entrada.js` (solo §2), `js/audio.js` (solo la línea de §4.6) |
| **B** | `js/pantallas.js` |

No se tocan `main.js`, `combate.js`, `luchador.js` ni `super.js`. Mismo estilo del proyecto: IIFE, `'use strict'`, `var`, ES5, sin dependencias.
Orden en `index.html`: `tactil.js` va **justo después de `entrada.js`** (B necesita `BL.tactil.movil` al cargarse `pantallas.js`).

## 1. Contrato A ↔ B

```js
BL.tactil = {
  movil: Boolean,          // fijo desde la carga del script; nunca cambia
  tomarToque: function ()  // devuelve {x, y} del último toque de menú sin consumir y lo borra; o null
}
```
- `x, y` en coordenadas del canvas (960x540), calculadas con `lienzo.getBoundingClientRect()`. Un toque en las franjas negras también llega, con valores fuera de 0..960 / 0..540: sirve para «toca para continuar».
- Un toque = `pointerup` de un dedo que empezó fuera de los controles y se movió menos de 24 px CSS. Se guarda solo el último (sin cola). Se borra en `blur`.
- B llama a `tomarToque()` **una vez en cada `P.paso`, en cualquier pantalla** (así los toques del combate se descartan y no se cuelan en el menú siguiente).
- B lee con seguridad: `var movil = !!(BL.tactil && BL.tactil.movil);`. Con `movil === false`, `tomarToque` devuelve siempre `null`.
- A solo **lee** `BL.pantallas.estado`: `pantalla`, `pausa`, `sinFoco`, `combate`. No escribe en él.
- B dibuja **todo** lo de menús en el canvas (incluidos los botones ATRÁS). A crea **solo** en DOM los controles de combate y el aviso de giro.

Quién muestra qué:

| Estado | Controles DOM (A) | Canvas (B) |
|---|---|---|
| `combate` y `!pausa` | palanca, botones, pausa (también en la intro del round) | toques ignorados |
| `combate` y `pausa` | ocultos | menú de pausa tocable |
| cualquier otra pantalla | ocultos | zonas tocables |
| teléfono en vertical sin aceptar (§4.5) | ocultos, aviso encima | nada recibe toques |

## 2. `js/entrada.js` (A): dos funciones nuevas en `BL.entrada`

```js
function pulsarCodigo(c) { nuevas[c] = true; pulsadas[c] = true; oyentes.forEach(function (fn) { fn(c, false); }); }
function soltarCodigo(c) { delete pulsadas[c]; }   // NO borra nuevas
```
`soltarCodigo` deja `nuevas` intacta: así un toque que empieza y acaba dentro del mismo paso (16 ms) conserva su flanco hasta `finPaso()`. No cambiar nada más del archivo.
No usar `fijarVirtual`: sustituiría al teclado y no pasa por `menu()`.

## 3. Detección (A)

1. `?movil=1` fuerza sí; `?movil=0` fuerza no (`/[?&]movil=([01])\b/`).
2. Si no: sí cuando el UA contiene `Android|iPhone|iPad|iPod|Mobi`, o es `Macintosh` con `navigator.maxTouchPoints > 1` (iPad), o `maxTouchPoints > 0` y `matchMedia('(hover: none) and (pointer: coarse)')`. Un portátil con pantalla táctil sigue siendo PC.

Si es no: publicar el contrato y salir, sin DOM, clases ni escuchas. Si es sí: clase `movil` en `<html>`; el DOM y las escuchas se crean en `DOMContentLoaded`. Con `?movil=1` en PC todo debe funcionar con ratón, y el teclado sigue activo.

## 4. `js/tactil.js` e `index.html` (A)

### 4.1 Página
- Viewport: `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`. Añadir `mobile-web-app-capable`, `apple-mobile-web-app-capable` = `yes`, `apple-mobile-web-app-status-bar-style` = `black-translucent` y `theme-color` `#0b0a12`.
- Todo el CSS nuevo va bajo `html.movil`. `body` con `position:fixed; inset:0`; `touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; overscroll-behavior:none; -webkit-tap-highlight-color:transparent`.
- Canvas: `width:min(100vw,177.78vh);height:min(100vh,56.25vw)` y a continuación lo mismo en `dvw/dvh` (con `vh` la barra del navegador tapa el borde inferior).
- En `document`, con `{passive:false}`, `preventDefault` en `touchstart`, `touchmove`, `gesturestart`, `dblclick` y `contextmenu`, **salvo** dentro del aviso de giro (sus botones usan `click`).

### 4.2 Controles (`<div id="tactil">`, con `pointer-events:none`)
Unidad `u = clamp(50px, 17vmin, 84px)`. Origen: esquina inferior derecha + `env(safe-area-inset-*)` + 8 px. Centros medidos en `u` desde esa esquina:

| Botón | derecha | abajo | diámetro | Códigos |
|---|---|---|---|---|
| GOLPE | 1.90 | 0.75 | 1 | `KeyF` |
| PATADA | 0.75 | 1.00 | 1 | `KeyG` |
| ESPECIAL | 1.75 | 1.95 | 1 | `KeyH` |
| AGARRE | 3.05 | 0.70 | 0.85 | `KeyF` y `KeyG` en la misma llamada |
| SÚPER | 0.70 | 2.30 | 1.1 | ver 4.4 |

- PAUSA: 44 px, centrada en horizontal, justo debajo del nombre de la sede (en vertical, fuera del canvas). Pulsa `Escape`.
- Opacidad en reposo ~.5, pulsado ~.9; texto legible, colores de la paleta (`#ffd23f`, `#3ee6e0`, `#120d1f`). ESPECIAL atenuado si `l[0].energia < l[0].p.especial.costo` (pero sigue activo).
- PALANCA: base de radio `R = 1.05u`, en reposo abajo a la izquierda (safe-area + 24 px, para esquivar el gesto «atrás»). **Flotante**: se centra donde cae el pulgar en el 45 % izquierdo de la pantalla, por debajo del 30 % superior. Si el dedo se aleja más de `1.25R`, la base lo sigue.
  - Zona muerta `0.28R`. Sectores: izquierda/derecha ±30°, arriba/abajo ±25°, diagonales el resto (35°): caminar no debe hacer saltar sin querer. Histéresis de 6° para cambiar de sector y salida de la zona muerta en `0.22R`.
  - Emite `KeyA/KeyD/KeyW/KeyS` (dos en las diagonales). Al cambiar de sector solo suelta lo que sobra y pulsa lo que falta; lo que sigue mantenido no genera otro flanco.

### 4.3 Dedos
- Pointer Events en `window`: `pointerdown/move/up/cancel`. El acierto se calcula por geometría (centro más cercano a menos de `0.62 × diámetro`), no por `e.target`.
- Tabla `pointerId → {tipo: 'palanca'|'boton'|'toque', …}`. El tipo se fija al bajar. Solo un dedo a la vez en la palanca. Eventos de un `pointerId` desconocido: ignorar.
- Deslizar: un dedo de tipo `boton` puede pasar entre GOLPE, PATADA, ESPECIAL y AGARRE: suelta los códigos del anterior y pulsa los del nuevo. Fuera de todos, suelta y sigue vivo. SÚPER y PAUSA solo se activan con `pointerdown` directo.
- Contar dedos por código (GOLPE y AGARRE comparten `KeyF`): `soltarCodigo` solo cuando el último lo deja. Cada pulsación nueva sí llama a `pulsarCodigo`.
- `pointercancel` = soltar, y nunca genera toque.
- `soltarDedos()`: suelta todos los códigos y vacía la tabla. Se llama al ocultarse los controles y en `blur`. Un dedo que siga apoyado no hace nada hasta levantarlo y volver a tocar.

### 4.4 SÚPER
Visible siempre en combate, atenuado; con `listo` brilla. `listo` = `c.fase === 'pelea' && !c.sup && c.l[0].energia >= 100 && c.l[0].vida > 0`, con `c = estado.combate`. En `pointerdown`, si `listo`: `BL.super.pedir(c.l[0])`. Si no, nada. (`pedir` por sí solo no comprueba la energía; `intentar` lo lanza al tocar suelo.)

### 4.5 Orientación y pantalla completa
- `girar` = alto > ancho y el usuario no ha aceptado jugar en vertical. Muestra un aviso a pantalla completa «GIRA TU TELÉFONO» con dos botones: **PANTALLA COMPLETA** (solo si hay `requestFullscreen`; en Android el bloqueo la gira solo) y **Jugar en vertical** (salida para quien tiene el giro bloqueado: clase `vertical`, canvas arriba, controles abajo; dura hasta recargar).
- Pantalla completa: en el `pointerup` de un toque en `carga` o `titulo`, si no hay ya: `documentElement.requestFullscreen({navigationUI:'hide'})` (o `webkitRequestFullscreen`) y después `screen.orientation.lock('landscape')`. Todo con detección de función y `catch` mudo: el iPhone puede no tener ninguna. No insistir en otras pantallas.

### 4.6 Audio en iOS
- Llamar a `BL.audio.iniciar()` en cada `pointerup` (y `touchend`), también los de los controles. **No basta `pointerdown`**: para el tacto no cuenta como gesto del usuario.
- `audio.js`, en `iniciar`: `if (ctx.state === 'suspended')` → `if (ctx.state !== 'running')`; iOS usa `'interrupted'` tras una llamada o al volver de otra app.

### 4.7 Foco (`main.js` no avanza con `est.sinFoco`)
Se reutilizan sus escuchas con `window.dispatchEvent(new Event('blur' | 'focus'))`:
- `visibilitychange` a oculto → `blur`.
- Un `requestAnimationFrame` propio, en cada cuadro: (a) si `girar` o la página está oculta y `!est.sinFoco` → `blur` (congela también la cuenta de «¿CONTINUAR?»); (b) si no, y `est.sinFoco && document.hasFocus()` → `focus`; (c) actualiza visibilidad y clases de los controles, tocando el DOM solo cuando algo cambia.
- En `pointerdown`, si `est.sinFoco`, visible y sin `girar` → `focus`. iOS a veces no manda `focus` al volver y el juego se quedaría congelado.
- El combate vuelve en pausa (lo hace `P.pausar`): el jugador toca CONTINUAR.

## 5. `js/pantallas.js` (B)

### 5.1 Mecánica
- `P.zonas()` devuelve `[{id, x, y, w, h}]` de la pantalla actual. **Los mismos rectángulos sirven para dibujar y para acertar.** Exportada para pruebas.
- En `P.paso`: `var m = BL.entrada.menu(); if (movil) aplicarToque(BL.tactil.tomarToque(), m);` y después la lógica de siempre. `aplicarToque` solo ajusta el cursor (`est.cursor`, `est.pausaCursor`, `est.sel[0].i`) y pone `m.ok` o `m.atras`. Así no se duplica lógica y valen las guardas de `est.t` existentes.
- Altura mínima de zona: 60 unidades (≈ 40 px CSS en un celular). Dibujarlas como botones (rectángulo oscuro translúcido, borde de color).
- Todo cambio de dibujo va tras `if (movil)`. El camino de PC queda igual.

### 5.2 Pantallas en celular

| Pantalla | Zonas y efecto |
|---|---|
| `carga`, `titulo`, `jefe`, `vs`, `final` | tocar en cualquier sitio → `m.ok` |
| `modo` | filas de 400x62 centradas en x=480, centros y = 130 + 72·i: `est.cursor = i; m.ok`. DIFICULTAD cambia al siguiente nivel. ATRÁS |
| `controles`, `creditos` | tocar en cualquier sitio → `m.ok` |
| `seleccion` | ver 5.3 |
| `combate` en pausa | 3 filas de 400x70, centros y = 250 + 84·i: `est.pausaCursor = i; m.ok` |
| `resultado` | arcade: cualquier sitio → `m.ok`. Entrenamiento: 3 filas de 400x60 centradas en x=620, centros y = 380 + 62·i: `est.cursor = i; m.ok` |
| `continuar` | REPETIR (370,350,230,70) → `m.ok`; SALIR (620,350,210,70) → `est.arcade = null; ir('titulo')`. Quitar el texto «Enter: repetir…» |

ATRÁS: rectángulo (12,12,130,60) → `m.atras`, en `modo` y `seleccion`. En `controles` y `creditos` basta el toque.
Fuera de una zona no pasa nada (salvo donde dice «cualquier sitio»).

### 5.3 Selección en celular (las caras actuales, de 52x58, son demasiado pequeñas)
- Se quitan el perfil (`lore`) y el mapa; queda el nombre de la sede en texto (490,466).
- Izquierda: ficha centrada en x=170, por debajo de ATRÁS: nombre y=96, apodo y=124 (2 líneas), sprite con pies en 420 y alto 250, datos y=446, especial y=470.
- Derecha: rejilla con las `filas()` de siempre, área x de 340 a 940, paso 120. Caras de 84x92 con zona táctil de 120x104; filas en y = 80, 184 y 308, rótulo PITUCOS MARRONES en y=291; la tercera fila, centrada en el área.
- Botón **¡PELEAR!** (640,424,300,84).
- Tocar otra cara: la selecciona (`est.sel[0].i = i; sfx('mover')`). Tocar la ya elegida o ¡PELEAR! → `m.ok`. Con `listo`, solo ATRÁS responde (deshace).

### 5.4 Un solo jugador
Si `movil`, `MODOS` se filtra al cargar sin `versus` y ARCADE se llama solo `ARCADE`. Quedan arcade, entrenamiento, controles, créditos y dificultad. En `abrirSeleccion`, si `movil && est.modo === 'versus'` → `'arcade'`.

### 5.5 Textos (ninguna mención a teclas en celular)
- «PULSA UNA TECLA» y «PULSA ENTER» → «TOCA PARA EMPEZAR». «Enter para seguir / saltar / volver» y «· Enter» → «Toca para seguir / saltar / volver» y «· Toca».
- Pie de `modo` y de `seleccion`: quitar. «ENTRENAMIENTO · Esc para salir» → «ENTRENAMIENTO», en y=520.
- `controles`: tabla de dos columnas (acción, cómo): Moverse = palanca a los lados; Saltar = palanca arriba; Agacharse = palanca abajo; Golpe, Patada, Especial = su botón; Golpe bajo / Barrido = palanca abajo + GOLPE / PATADA; Agarre = botón AGARRE, cerca del rival; Bloquear = palanca hacia atrás; Bloqueo bajo = atrás y abajo; Súper = botón SÚPER con la barra al 100 %; Pausa = botón de arriba.

## 6. Aceptación (`juego/?movil=1&debug=1`, 844x390, 667x375 y 390x844)
1. `?movil=0`: menús, VERSUS, textos y teclado idénticos a hoy; no existe `#tactil`.
2. De `carga` al combate de arcade solo con toques; VERSUS no aparece.
3. `pointerdown` + `pointerup` sin ningún paso en medio: sale el golpe. Palanca a la derecha + GOLPE a la vez funcionan.
4. Deslizar de GOLPE a PATADA suelta F y pulsa G. Con un dedo en GOLPE y otro en AGARRE, levantar uno no suelta F.
5. `pointercancel`, pausa o `blur` con la palanca apretada: nadie sigue caminando solo.
6. SÚPER con energía 99 no hace nada; con 100 lanza (`BL.prueba.fijar(1,{energia:100})`).
7. En vertical: aviso y juego parado; al girar, sigue (combate en pausa). «Jugar en vertical» permite jugar.
8. Ocultar y volver a la página: nunca queda congelado; suena la música tras tocar.
9. Sin scroll, zoom, selección de texto ni menú contextual. Consola sin errores.
