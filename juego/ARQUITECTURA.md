# EL TORNEO DE LA TERTULIA — Arquitectura

Juego de pelea 2D original. Canvas 2D + JS clásico. Se abre con doble clic en `index.html`.
## 1. Reglas globales
- Prohibido: `import/export`, `fetch`, XHR, workers, CDN, fuentes externas, build. Nada de nombres, música, sprites, escenarios ni rótulos de sagas existentes.
- `file://` contamina el canvas: **no usar `getImageData`, `toDataURL` ni `ctx.filter`**. Para teñir: canvas auxiliar + `source-atop`.
- Cada archivo es una IIFE con `'use strict'` y solo crea su parte de `window.BL = window.BL || {}`. Cargar un archivo no dibuja, no suena y no toca el DOM.
- Tono: humor amable. Sin sangre, insultos, chistes sobre cuerpo, género, etnia, religión o política. Los KO son estrellitas y globos. Texto visible en título y créditos: "Parodia amistosa. Frases y finales son ficción."
- Simulación a 60 pasos/s fijos con acumulador (máx. 5 pasos por cuadro). Tiempos en frames (f); distancias en px de mundo. La lógica nunca depende del dibujo.
- Canvas lógico **960×540**, escalado por CSS manteniendo proporción. Mundo: 1400 de ancho. Suelo: `y=470`. `x,y` del luchador = punto entre los pies.
## 2. Archivos (en este orden dentro de index.html) y dueño
| Archivo | Dueño | Responsabilidad |
|---|---|---|
| `index.html` | núcleo | canvas, CSS mínimo, `<script>` en orden |
| `js/datos.js` | núcleo | constantes, personajes, ataques, sedes (solo datos) |
| `js/lore.js` | agente de lore | textos editables (solo datos) |
| `js/audio.js` | **Antigravity** | música y efectos WebAudio |
| `js/escenarios.js` | **Gemini** | fondos en canvas |
| `js/musica/<id>.js` | un agente por sede | pista de combate de esa sede (`BL.audio.registrarPista`); se carga tras `audio.js` |
| `js/sedes/<id>.js` | un agente por sede | fondo de esa sede (`BL.escenarios.registrar`); se carga tras `escenarios.js` |
| `js/entrada.js` | núcleo | teclado, buffer, entrada virtual para CPU |
| `js/efectos.js`, `js/animador.js` | núcleo | partículas, estelas, textos, temblor · deformación y dibujo del sprite |
| `js/luchador.js`, `js/especiales.js` | núcleo | estados, física, cajas, daño · 8 especiales y entidades (proyectiles, trampa...) |
| `js/ia.js`, `js/combate.js` | núcleo | CPU · rounds, tiempo, colisiones, cámara, HUD |
| `js/jefes_poderes.js` | jefes (poderes) | especiales `espejo` y `eco`, fase 2 y súper de los jefes; se carga tras `super.js` |
| `js/pitucos_poderes.js` | pitucos (poderes) | especiales `teoria`, `ladrido`, `rasta` y arte de sus súper; se carga tras `jefes_poderes.js`. Detalle en [`DISENO_PITUCOS.md`](DISENO_PITUCOS.md) |
| `js/sedes/pitucorp.js`, `js/musica/pitucorp.js` | pitucos (arte y música) | fondo y pista de la Pitucorp |
| `js/sedes/{biblioteca,dudas}.js`, `js/musica/{biblioteca,dudas}.js` | jefes (arte y música) | fondos y pistas de los jefes. Detalle en [`DISENO_JEFES.md`](DISENO_JEFES.md) |
| `js/pantallas.js`, `js/main.js` | núcleo | flujo de pantallas · carga de imágenes, bucle, modo prueba |

Cada dueño edita solo sus archivos. El núcleo debe funcionar si faltan `lore`, `audio` o `escenarios` (textos genéricos, silencio, degradado con suelo).
## 3. Contratos
### 3.1 `BL.datos` (datos.js)
```js
BL.datos = { ANCHO:960, ALTO:540, MUNDO:1400, SUELO:470, personajes:{/*id:Personaje*/},
  orden:['alex','gianna','amigable','lucho','sofia','librero','francisco','matt'],
  jefes:['merlin','kevin'], pitucos:['cinesmero','porro','abogado'],
  ataques:{/*§7*/}, sedes:{/*id:Sede*/} };
Personaje = {
  id:'alex', nombre:'ÁLEX FEBRERO', sprite:'img/alex.png', cara:'img/cara_alex.png',
  recorte:{x:0,y:0,w:98,h:185},   // zona útil del PNG, en px
  miraBase:-1,                    // hacia dónde mira el PNG: 1 derecha, -1 izquierda
  alturaPx:250, color:'#d33', color2:'#fff', sede:'trujillo',
  rig:{ brazo:{x,y,w,h}|null, pierna:{x,y,w,h} }, // fracciones 0..1 del recorte, SIN voltear
  vida:1000, vel:4.2, retroceso:3.4, salto:19,
  especial:{ id:'tirapiedra', nombre:'TIRAPIEDRA', costo:40, params:{/*§8*/} },
  ficha:{ altura:"5'10\"", peso:'169 lbs', medidas:'44-32-33', sangre:'B' } };
Sede = { id:'lima', nombre:'LIMA', lugar:'Plaza Mayor', musica:'sede_lima', mapa:{x:177,y:113} }; // px de mapa.png
```
La ficha solo muestra altura, tipo de sangre y especial. Peso y medidas quedan guardados pero **no se muestran ni influyen en el balance**.

| id | nombre | recorte (x,y,w,h) | miraBase | alturaPx | vida | vel | rig.brazo | ficha (altura; peso; medidas; sangre) | sede |
|---|---|---|---|---|---|---|---|---|---|
| alex | ÁLEX FEBRERO | 0,0,98,185 | **-1** | 250 | 1000 | 4.2 | 0,.23,.33,.24 | 5'10"; 169; 44-32-33; B | trujillo |
| gianna | GIANNA | 0,0,90,253 | 1 | 238 | 950 | 4.7 | null | 5'5"; 121; 34-26-36; B | iquitos |
| amigable | AMIGABLE SUJETO | 0,0,121,220 | 1 | 242 | 970 | 4.5 | .74,.15,.26,.27 | 5'7"; 148; 38-30-34; O | arequipa |
| lucho | LUCHO | 0,0,123,234 | 1 | 250 | 1030 | 4.0 | null | 5'10"; 350; 44-31-33; O | huancayo |
| sofia | SOFÍA | 0,0,125,230 | 1 | 250 | 1000 | 4.3 | .73,.16,.27,.27 | 5'10"; 350; 44-31-33; O | piura |
| librero | LIBRERO | **0,6,163,319** | 1 | 240 | 1000 | 4.1 | null | 5'6"; 165; 42-36-40; B | lima |
| francisco | FRANCISCO | 0,0,127,227 | 1 | 270 | 1040 | 3.8 | .68,.07,.32,.34 | 6'5"; 210; 44-33-37; O | cusco |
| matt | MATT | 0,0,129,230 | 1 | 255 | 990 | 4.1 | .69,.07,.31,.34 | 6'0"; 176; 42-32-36; O | puno |

- `rig.pierna`: `{x:.5,y:.6,w:.5,h:.4}`; en alex `{x:0,y:.6,w:.5,h:.4}`. Los rig son estimaciones: ajustarlos mirando el juego.
- El recorte de librero evita un resto del título que quedó sobre su pelo. Gianna está de frente. La cara de librero mira a la izquierda, pero su sable apunta a la derecha: manda el sable.
- `cara_*.png` trae el nombre impreso, y la de alex un marco "1P". Dibujar siempre solo la zona `(9,13,57,63)` y escribir el nombre con canvas.
- `sede` es un reparto de escenarios, **no** el origen de la persona. En pantalla: "SEDE", nunca "de" ni "nacido en".
- Sedes `mapa` (px): lima 177,113 · trujillo 135,81 · piura 37,65 · cusco 274,17 · arequipa 233,113 · puno 344,113 · huancayo 219,65 · iquitos 148,32. Música: `sede_<id>`; si falta ese archivo suena la genérica de su zona: costa (lima, trujillo, piura), sierra (cusco, arequipa, puno, huancayo), selva (iquitos).
### 3.2 `BL.lore` (lore.js)
```js
BL.lore = { alex:{ apodo:'', resumen:'',      // ≤40 y ≤180 caracteres
  fraseInicio:'', frasesVictoria:['','',''], fraseDerrota:'',   // ≤80 c/u, ficticias
  final:['','',''],                           // 3 páginas ≤200, fantasía evidente
  fuentes:['https://...'] }, /* ...8 ids */ };
```
`resumen` solo usa datos públicos con fuente. Si no hay fuente fiable, se describe al personaje del juego, no a la persona. `BL.textoLore(id,campo)` (en pantallas.js) aplica el texto genérico si falta.
### 3.3 `BL.audio` (audio.js) — Antigravity
```js
BL.audio = { iniciar(),            // en la 1.ª tecla; crea/reanuda AudioContext; idempotente
  musica(id), pararMusica(),       // bucle; repetir el id actual no reinicia; fundido ~150 ms
  sfx(id, {pan:0, tono:1}),        // pan -1..1; tono multiplica la frecuencia
  silenciar(bool), estaSilenciado(), volumen(musica0a1, sfx0a1), pausar(bool) };
```
- Todo método es seguro antes de `iniciar()` y sin WebAudio: no lanza errores. Una música pedida antes de iniciar queda pendiente. Id desconocido: se ignora con un `console.warn`.
- Músicas: `titulo, seleccion, vs, combate_costa, combate_sierra, combate_selva, victoria, continuar, final`. Combate: bucle ≥ 32 compases, 130–160 bpm, melodías **originales** (2 pulsos + triángulo + ruido); colores de cajón/criollo, huayno pentatónico y cumbia amazónica sin citar canciones existentes. `vs` y `victoria` ≤ 5 s y sin bucle.
- Pistas por sede `sede_<id>`: género, compás y tempo propios según `DISENO_SEDES.md` (manda sobre el rango 130–160 bpm).
- Sfx: `mover, elegir, atras, golpe, patada, impacto, impacto_fuerte, bloqueo, salto, caida, agarre, energia_llena, sin_energia, ko, round, pelea, tic, piedra, lluvia, latigo, notificacion, lazo, carga, rayo, rayo_critico, trampa, descarga, contra, exorcismo`.
- Planificador con anticipación (`setInterval` 25 ms, ventana 120 ms), compresor maestro, máx. 16 voces de sfx, nodos desconectados al terminar. Sin voces grabadas ni samples.
### 3.4 `BL.escenarios` (escenarios.js) — Gemini
```js
BL.escenarios = { ids:['lima','trujillo','piura','cusco','arequipa','puno','huancayo','iquitos'],
  preparar(id),                    // opcional: precalcula capas en canvas auxiliares
  dibujarFondo(ctx, id, info),     // cubre TODO 960×540, incluido el suelo desde y=470
  dibujarFrente(ctx, id, info) };  // delante de luchadores; solo y>500 y alfa ≤ .6
info = { t, camX, ancho:960, alto:540, sueloY:470, mundo:1400, intensidad } // t en frames; camX 0..440; intensidad 0..1
```
- `ctx` llega en coordenadas de pantalla. Paralaje: capa lejana `-camX*.2`, media `*.5`, suelo `*1`. `save/restore` siempre; no cambiar el tamaño del canvas.
- Dibujo función pura de `(id, info)`; nada de `Math.random` por cuadro. Capas estáticas en caché; ≤ 4 ms por cuadro. Id desconocido: dibujar `lima`.
- Fondo menos saturado y más oscuro entre y=200 y 470 para que se lean los luchadores. Mín. 3 capas y 2 elementos animados por sede. Sin marcas, sin carteles políticos, sin personas reconocibles.
- **Lugares, fichas de arte y plantillas por sede: `DISENO_SEDES.md`.** Los fondos integrados en `escenarios.js` quedan como respaldo, con estos temas: lima malecón con puestos de libros al atardecer · trujillo plaza colonial de colores · piura playa y algarrobos · cusco calle de piedra inca y tejados de noche · arequipa sillar blanco y volcán · puno lago y balsas de totora · huancayo feria con toldos y cerros · iquitos malecón de río y selva con lluvia fina.
### 3.5 Contratos internos del núcleo
```js
BL.entrada.leer(jug) -> {izq,der,arr,aba, golpe,patada,especial, pulsado:{golpe,patada,especial,arr}, soltado:{especial}} // jug 1|2
BL.entrada.fijarVirtual(jug, obj|null);  BL.entrada.menu() -> {izq,der,arr,aba,ok,atras,pausa} // solo flancos
BL.ia.decidir(yo, rival, combate, nivel) -> mismo formato que leer()
new BL.Luchador(idPersonaje, lado); .actualizar(entrada, rival, combate); .recibir(golpe, atacante) -> 'golpe'|'bloqueo'|'contra'|'nada'
BL.especiales[idEspecial] = { iniciar(l,c), actualizar(l,c,entrada), dibujar?(ctx,l,c) } // idEspecial en §8
Entidad = { duenio, x,y,vx,vy,w,h, vida, golpe, actualizar(c), dibujar(ctx,c), alGolpear?(victima,resultado,c), muerta }
Golpe = { danio, hitstun, blockstun, empuje, altura:'alto'|'medio'|'bajo', derriba, imbloqueable, esAgarre, esProyectil }
BL.animador.dibujar(ctx, l, t);  BL.efectos.{chispa,estela,texto,temblor,polvo,actualizar,dibujar,limpiar}
```
## 4. Controles (por `KeyboardEvent.code`)
| Acción | J1 | J2 |
|---|---|---|
| Mover / saltar / agacharse | A D / W / S | ← → / ↑ / ↓ |
| Golpe · Patada · Especial | F · G · H | K · L · Semicolon (Ñ) — o Numpad 1 · 2 · 3 |
| Agarre | F+G (≤3 f entre sí) cerca | K+L cerca |
| Bloquear | mantener atrás (de pie) o atrás+abajo | igual |

Enter = aceptar/empezar · Esc = pausa/atrás · M = silencio · F2 = ver cajas. `preventDefault` en flechas y teclas de juego. Al perder el foco: soltar todo y pausar. Buffer de botones: 6 f. Izq+der a la vez = neutro. En menús J1 confirma con F/Enter y J2 con K/Numpad1.
## 5. Flujo de pantallas
`carga → titulo → modo → seleccion → vs → combate → resultado → …`
- **carga**: precarga con `Image`. Si falla una, silueta de color y `console.warn`; el juego sigue. Pide pulsar una tecla (inicia el audio).
- **modo**: ARCADE (1J vs CPU) · VERSUS (2J) · ENTRENAMIENTO (vida y energía infinitas, CPU quieta) · CONTROLES · CRÉDITOS. Dificultad fácil/normal/difícil.
- **seleccion**: rejilla por filas (tertulia en dos; debajo, bloque PITUCOS MARRONES), ficha con sprite grande y lore, `mapa.png` con marcador pulsante en la sede. "ELIGE TU LUCHADOR", diseño propio. En versus eligen los dos a la vez; mismo personaje permitido (J2 con tinte `color2` al 25 %).
- **vs**: 180 f, saltable; caras, nombres y `fraseInicio`. Sede: la del rival en arcade, la de J2 en versus.
- **resultado**: ganador con una `frasesVictoria`. Versus: revancha / selección / menú.
- **Arcade**: 7 combates: 3 de la tertulia y 3 pitucos barajados (con un pituco: 4 y 2) y Librero siempre último (Matt si juegas con Librero). El primer pituco pelea en `pitucorp`; los siguientes, en sedes de tertulianos que no salen. La dificultad sube un 5 % por combate. Al perder: **continuar** con cuenta de 9 a 0 (60 f por número; Enter repite el combate; 0 → título). Tras los 7: **jefes finales** Merlín Mirror y Kevin Zavaleta (`jefe → vs → combate` cada uno; pantalla `jefe` de 300 f, saltable tras 30 f; `BL.datos.jefes`, no seleccionables; ver [`DISENO_JEFES.md`](DISENO_JEFES.md)). Al ganar a los dos: **final** del personaje (3 páginas) → créditos → título.
- **Combate**: `intro(90 f "ROUND N") → pelea → finRound(150 f) → intro | finCombate`. 2 de 3 rounds, 99 s (1 s = 60 f; el reloj para en hitstop y pausa). Tiempo agotado: gana el mayor % de vida. Doble KO o empate exacto: punto para ambos; si ambos llegan a 2, round decisivo único; si vuelve a empatar, gana quien causó más daño total y, si persiste, J1.
## 6. Luchador: estados y física
```
libre: quieto, andar, retroceder, agachado
quieto→presalto(4f)→aire→aterriza(4f)→quieto     libre→ataque|agarre|especial→quieto
aire→ataqueAire→aterriza      cualquiera→golpeado|bloqueando→quieto      golpeado→derribado(30f)→levantarse(18f)→quieto
finales: ko, victoria
```
- Cada estado guarda `f` (frames dentro). Solo `cambiarEstado()` modifica el estado. Gira hacia el rival solo en estados libres.
- Gravedad .9; salto `vy=-19` (≈42 f, ≈200 px); horizontal ±6 fijado al saltar, sin control en el aire. Fricción de empuje ×.85/f.
- Caja de daño: de pie `90 × .88·alturaPx`; agachado `96 × 145` (igual para todos); en aire `84 × .7·alturaPx`. Caja de cuerpo 70 de ancho: los solapes se reparten a medias; en la esquina se mueve el otro. Se ignora si hay >120 px de diferencia de altura (permite pasar por encima).
- Invulnerable: `derribado`, `levantarse`, `ko`, y 8 f tras levantarse solo a agarres. Un golpe en el aire siempre derriba (sin malabares).
- Bloqueo: `alto` (aéreos) solo de pie; `bajo` solo agachado; `medio` ambos. Especial bloqueado: 10 % de daño, nunca mata.
- Hitstop: 6 f débil, 9 f fuerte, 12 f especial, 20 f KO (congela a los dos y al reloj; no a los efectos). Cámara centrada en ambos, limitada a 0..440; separación máx. 860.
- `sinSalto`: una entidad lo marca en el luchador en cada paso para impedirle saltar; se limpia al final de `actualizar` y en cada round. `cambios` cuenta las llamadas a `cambiarEstado`.
- Orden por paso: entrada → estados → movimiento → cuerpos → entidades → **reunir todos los impactos → aplicarlos a la vez** (permite intercambio) → KO → efectos.
- Escalado de combo por golpe: 100, 80, 65, 50, 40 % (mínimo). Cada ataque impacta una vez, salvo que §8 diga otra cosa.
- Cancelación: `golpe`/`patada` en el suelo que toca (o es bloqueado) puede cancelarse en especial durante los 8 f siguientes al hitstop.
- Energía: máx. 100, empieza cada round con 40; +8 al golpear, +4 si te bloquean, +6 al recibir, +1 cada 60 f. El especial cuesta 40 al iniciar. Sin energía: `sin_energia` y no pasa nada. Solo en el suelo y uno propio activo a la vez.
## 7. Frame data común (preparación/activos/recuperación)
| id | P/A/R | Daño | Stun golpe/bloqueo | Empuje | Alcance×alto, y sobre el suelo | Altura |
|---|---|---|---|---|---|---|
| golpe | 5/3/9 | 45 | 14/10 (+3/−1) | 6 | 115×40, 150 | medio |
| patada | 9/4/17 | 80 | 20/14 (0/−6) | 10 | 145×50, 110 | medio |
| golpeBajo | 6/3/10 | 40 | 14/11 (+2/−1) | 6 | 110×35, 80 | medio |
| barrido | 8/4/20 | 70 | derriba/14 (−9) | 6 | 145×35, 20 | bajo |
| golpeAire | 5/8/hasta caer | 55 | 16/12 | 6 | 100×60, 60 bajo el torso | alto |
| patadaAire | 7/8/hasta caer | 75 | 18/14 | 8 | 120×50, 40 bajo el torso | alto |
| agarre | 5/2/22 | 110 | derriba | 12 | 70 entre centros | imbloqueable |

Librero (sable): golpe, golpeBajo y golpeAire miden 150 de ancho; R 13 y 14 en golpe y golpeBajo, y 6 f extra al aterrizar en golpeAire.

El primer frame activo es el P+1. Ventaja = stun − (A−1+R). El agarre no toca a quien está en aire, golpeado o bloqueando un impacto; se escapa pulsando agarre en ≤8 f.
## 8. Especiales (todos con costo 40; nivel de poder 110–160 en uso normal)
| id · personaje | Mecánica única | Números | Cómo se vence |
|---|---|---|---|
| `tirapiedra` alex | **Proyectil en arco** con rebote. Atrás/neutro/adelante elige distancia | P14, R22; sale a 170 de alto, vx 7/10/13, vy −9, g .6; 130, tras 1 rebote 80; stun 22/16 | avanzar por debajo, bloquear |
| `lluvia` gianna | **Zona desde arriba**: 5 corazones de colores caen donde estaba el rival en f1 (sombra de aviso) | P18, R20; x fijada + [−80,−40,0,40,80], uno cada 9 f, 14 px/f, ancho 44; 45 c/u, máx. 3 impactos; stun 14/10 | moverse al ver las sombras |
| `latigo` amigable | **Alcance con punto dulce**: la punta pega más | P12, A5, R24; 60–200 px: 90; 200–330 px: 150 y chispa; alto 120–155; stun 22/14 (−6/−14) | bloquear o saltar anticipándose |
| `funa` lucho | **Teledirigido + estado**: globo "!" lento. Si golpea: FUNADO 240 f (vel −30 %, sin especial) | P20, R22; 4.5 px/f, giro 1.5°/f, vida 200 f; 70; stun 18/12. Bloqueado no aplica estado | romperlo con cualquier ataque |
| `lazo` sofia | **Agarre a distancia**: lazo verde y violeta que atrae | P18, extiende 26 px/f hasta 400, R34 si falla; altura 165–200; 110, imbloqueable, `esAgarre`; deja al rival a 80 px con +4 | agacharse, estar en el aire |
| `rayo` librero | **Carga con ventana crítica**: mantener y soltar | P16 mínimo. Soltar <30 f: 110; 30–59 o >66: 140; **60–66: 200, derriba, "¡CRÍTICO!"**; a 90 f sale solo. A10, R28; todo el ancho visible, altura 160–190; stun 26/18 | agacharse, interrumpir la carga |
| `chamanismo` francisco | **Trampa**: orbe eléctrico en el suelo, detona por cercanía o al pulsar especial otra vez (gratis) | P16, R18; a 110 px delante; arma en 30 f, dura 360 f, radio 70; 140; stun 40/16; desaparece si golpean a Francisco | saltarla, bloquear, golpearlo |
| `espejo` merlin (jefe) | **Reflejo por la espalda**: un espejo aparece detrás del rival y su reflejo patea; en fase 2, dos | P18, R22, aviso 34; 120 (segundo 70); stun 22/14 | avanzar, saltar, bloquear, golpear a Merlín durante el aviso |
| `eco` kevin (jefe) | **Dos ondas de megáfono**, alta y baja (abajo al lanzar invierte el orden); en fase 2, tres | P16, R20, una cada 26 f, 9 px/f hasta 620; 40 c/u; stun 18/12 | agacharse ante la alta, saltar la baja |
| `exorcismo` matt | **Contraataque**: absorbe el golpe y saca un fantasmita cómico que vuelve al cuerpo | P4, A26 (guardia), R22; melé: 160 y derriba; proyectil/zona/trampa: lo anula y +20 energía | esperar, agarrar, lazo |

- Mientras carga, Librero no se mueve; al recibir un golpe pierde la carga y la energía gastada. Sonido `tic` en f60 como ayuda.
- "Romper" la funa: la caja activa de cualquier ataque la toca. Rayo y látigo cuentan como melé para `exorcismo` solo a ≤160 px; más lejos se anulan y dan +20.
- Referencia: el combate normal dura 25–60 s. Ajustar solo números en `datos.js` (`params`), nunca en la lógica.
## 9. Animación por cuadros
- `js/poses.js` (generado) define `BL.poses[id] = {img, altoGuardia, frames}`; cada cuadro `{x,y,w,h,ax,ay}`, `ax,ay` = punto entre los pies. Todos miran a la derecha (`miraBase` no se usa con atlas). Escala `alturaPx/altoGuardia`.
- `animador.js` elige cuadro por estado y fase P/A/R: andar alterna `andar1, guardia, andar2`; golpe `golpePrep → golpe → golpePrep → guardia`; patada igual con sus cuadros; `golpeBajo` = piernas de `agachado` + torso de `golpe`; `barrido` = `patada` girada a ras de suelo; aéreos girados hacia abajo; especiales según tabla `ESPECIALES`; derribado/KO `caido` (volteado en alex, sofia y francisco).
- Las hojas de los pitucos son 4×4: añaden `esp1`, `esp2`, `victoria` y `saludo`; si faltan, se usan `golpePrep`, `golpe`, `golpePrep` y `guardia`.
- Sin franjas ni rig: solo squash e inclinación leves. El dibujo se desplaza para que la punta (tabla `PUNTAS`) coincida con el alcance de la caja; efectos y especiales salen de `BL.animador.punta(l)`. La lógica y el balance no cambian.
- Sin `poses.js` o sin un atlas se dibuja el sprite único, entero.
## 10. CPU
Lee el estado del rival con retraso (fácil 24 f, normal 15, difícil 9). Decide cada 8–20 f por distancia: lejos (>330) acercarse/saltar/especial; media, patada/barrido/especial; cerca, golpe/agarre/bloqueo. Probabilidad de bloqueo 25/50/70 %. Usa un perfil por especial (rango útil y respuesta de §8). Solo produce entradas: sin trampas de daño, energía ni lectura de botones.
## 11. HUD
Barras de vida (con rastro blanco que baja tarde), caras, nombres, puntos de round, reloj, energía con marca en 40, "N GOLPES" si combo ≥2, estado FUNADO con su duración. Textos con contorno; fuente del sistema (`"Courier New", monospace` en negrita). Tamaño mínimo 14 px lógicos.
## 12. Modo prueba (`index.html?debug=1`)
`BL.prueba = { irA(pantalla,{p1,p2,sede,modo,nivel}), avanzar(nFrames), estado(), fijar(jug,{vida,energia,x}), entrada(jug,obj|null), pausarBucle(bool) }`. `avanzar` ejecuta la simulación de forma síncrona sin `requestAnimationFrame`. `estado()` → `{pantalla, round, tiempo, victorias:[a,b], l:[{id,x,y,vida,energia,estado,f,mira,estados}], entidades}`. Sin `?debug=1` no existe.
## 13. Criterios de aceptación
1. `node --check` pasa en todos los `.js`; abrir por `file://` da 0 errores en consola y ninguna petición de red externa.
2. La búsqueda de `import |export |fetch\(|getImageData|toDataURL|https?://` en `js/` solo halla URLs en `lore.js`. **3.** Quitando `lore.js`, `audio.js` o `escenarios.js` (uno por uno), se puede terminar un combate sin errores.
4. Los 8 personajes se eligen, salen completos, sin restos sobre el pelo de librero, y **miran al rival** en ambos lados (alex incluido). **5.** En los 8 casos el especial resta 40 de energía y cumple su fila de §8 (medido con `BL.prueba`): daño, alcance y forma de evitarlo.
6. Con `golpe`, el primer impacto ocurre en el frame 6 y la ventaja es +3 al golpear y −1 al bloquear. **7.** Barrido golpea a quien bloquea de pie; aéreo golpea a quien bloquea agachado; el agarre golpea a ambos.
8. Dos jugadores con teclado: J1 anda y golpea mientras J2 salta y patea, sin perder teclas en el código. **9.** Reloj 99→0 en 99 s ±1 sin hitstop; gana el mayor % de vida; doble KO y empate acaban siempre en un ganador.
10. Gana quien llega a 2 rounds; vida, posición, entidades, FUNADO y energía se reinician en cada round. **11.** Arcade completo con cada personaje: 7 rivales sin repetir, jefe correcto, continuar funciona y sale su final.
12. CPU contra CPU (normal), 20 combates por pareja con `avanzar`: ninguno se bloquea, y cada personaje gana entre 35 y 65 % en total. **13.** ≥ 55 fps en un portátil común con 2 luchadores, lluvia y efectos; sin crecimiento sostenido de entidades o nodos de audio.
14. Música y sfx tras la primera tecla; M silencia; Esc y perder el foco pausan también la música. **15.** Los 8 fondos cubren todo el canvas con `camX` 0, 220 y 440, sin huecos ni saltos.
16. Ninguna animación es un simple desplazamiento rígido: quieto, andar, golpe, patada, golpeado y agachado se distinguen en captura. **17.** Revisión de textos: aviso de parodia visible, sin insultos, sin peso/medidas en pantalla, sin datos personales sin fuente.

## Súper ataque (`js/super.js`)
- Energía 100 + abajo, abajo, golpe (`BL.datos.super.secuencia`, flancos, ≤24 f entre pulsaciones). Cancela el golpe de la combinación; en el aire espera 45 f. Consume 100.
- `combate.sup`: 70 f de congelación (sin reloj, invulnerable) + 100 f de animación; 7×30 + 120 = 330, derriba al final; bloqueado 15 % sin matar. Si golpean al lanzador tras el primer impacto, se corta.
- Capas de dibujo: `dibujarFondo`, `dibujarFrente`, `dibujarCine`. Nombres en `personajes[id].super`. Prueba: `BL.prueba.super(jug)`.
