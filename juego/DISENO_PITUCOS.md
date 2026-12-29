# PITUCOS MARRONES — tres luchadores nuevos

**Estado: aprobado por el usuario (2026-12-28).** Rigen `ARQUITECTURA.md`, `DISENO_JEFES.md` y `DISENO_SEDES.md`; esto solo añade. Los números son de partida: se ajustan en `datos.js` al medir el balance.

## 0. Reglas de este paquete
- Humor amable, §1 de ARQUITECTURA. Los nombres artísticos se usan tal cual; **los nombres legales no aparecen en el juego**.
- **Se queda fuera aunque sea parte del programa:** el lema y los premios que juegan con "marrón", "crolo" y "Crolitud Kamikaze" (etnia); recetas, pipa u hojas; Marvel y toda franquicia; clubes de fútbol reales; La Roro y los apellidos de terceros; el retiro del video por derechos de autor y cualquier conflicto real. **Excepción pedida por el usuario:** el especial del abogado usa disfraz rasta y humo de puro.
- **Se usa:** Pitucorp, cuyes dorados, membresías Cuy/Hámster, "¡El Barbas lo confirma!", "Marciano de Guayaba" (el helado) y "Separa Turno" (solo los títulos: ni letra ni melodía).
- `ficha` con cuatro `'—'`: no hay datos verificados. En vez de altura y sangre, la selección muestra `EQUIPO: PITUCOS MARRONES`.

## 1. Resumen y datos
| id | `nombre` | Concepto | color / color2 | alturaPx | vida | vel | Especial | Súper |
|---|---|---|---|---|---|---|---|---|
| `cinesmero` | CINESMERO | Crítico que gana adivinando la siguiente escena | `#4f6144` / `#ffcf5a` | 248 | 980 | 4.1 | `teoria` · TEORÍA CONFIRMADA | EL BARBAS LO CONFIRMA |
| `porro` | PORRO QUE LADRA | Músico que encadena ladridos al compás | `#2b2b33` / `#e8b64c` | 250 | 940 | 4.2 | `ladrido` · LADRIDO A COMPÁS | SEPARA TURNO |
| `abogado` | THE STONERS LAWYER | Abogado que se pone en modo rasta y llena la pista de humo | `#25304a` / `#d8c08a` | 252 | 1030 | 3.9 | `rasta` · MODO RASTA | RELAXO-O-VISION |

Todos: `miraBase` 1, `recorte` R(0,0,160,230), brazo `null`, costo 40, sede `pitucorp`, sin `ataques` propios.

## 2. Especiales (formato §8)
| id · personaje | Mecánica única | Números | Cómo se vence |
|---|---|---|---|
| `teoria` cinesmero | **Predicción**: cuelga sobre el rival un cartel con lo que "va a hacer". Neutro = ATACA, adelante = SALTA, abajo = RETROCEDE. Si lo hace, cae una claqueta | P16, R16; dura 150 f; al cumplirse, aviso 10 f y caja 90×260 sobre el rival. ATACA/SALTA 130, stun 24/14; RETROCEDE (20 f acumulados andando atrás) 100, imbloqueable. En el aire derriba | leer el icono y no hacerlo durante 2,5 s; golpear a Cinesmero borra el cartel si aún no se cumplió |
| `ladrido` porro | **Cadena rítmica**: hasta 3 ladridos; cada uno sale solo si se pulsa especial en el compás | P12, A4 por ladrido, ventana de pulsación 14–24 f tras el anterior, R24. Alcance 170 / 230 / 300, alto 90–200; 50 / 50 / 80 (142 con escalado), el 3.º derriba; stun 28/12; empuje 4. Fuera de ventana: "¡FUERA DE COMPÁS!" y recuperación | bloquear y castigar el hueco (−15 al final), saltar, quedarse a >300 px |
| `rasta` abogado | **Nube que se queda**: se viste de rasta y exhala humo de puro. La nube avanza lento y dentro no se puede saltar | P18, R22; nube 150×130 que nace a 60 px, 1.5 px/f, dura 150 f; dentro: 30 cada 40 f (máx. 3), stun 12/8, sin salto. Una nube a la vez; se disipa si golpean al abogado | salir retrocediendo antes de que alcance, saltarla desde fuera, golpearlo de lejos |

**Notas de implementación (comprobadas en el código actual)**
- `teoria`: entidad `{unica, trampa:true, estalla:0}` que sigue al rival; `romperTrampa` ya borra lo que tenga `trampa && !estalla`, así que basta poner `estalla = 1` al cumplirse. Cuenta solo acciones **iniciadas después** de colgar el cartel (cambio de `estado` a `ataque|ataqueAire|agarre|especial`, o a `presalto`).
- `ladrido`: leer `ent.pulsado.especial`, no el buffer; contar con `l.f` (se detiene en el hitstop). Reiniciar `l.yaImpacto` en cada ladrido.
- `rasta`: el disfraz son los cuadros `esp1`/`esp2`; la nube es una entidad con caja propia que marca al rival `sinSalto` mientras la toca (se limpia cada paso y al reiniciar el round). Bloqueada, sus golpes quitan el 10 % y no matan.
- Contra `exorcismo`: la claqueta y la nube se anulan (+20); el ladrido cuenta como melé a ≤160 px.

**Perfil de CPU** (`iaEspecial` y reglas en `ia.js`)
| id | min–max | prob | superProb · ahorro | Uso propio | Respuesta del rival CPU |
|---|---|---|---|---|---|
| `teoria` | 120–700 | .35 | .003 · .1 | 50 % ATACA, 25 % SALTA, 25 % RETROCEDE; luego presiona | `foto()` copia `prediccion`; según `acierto`, descarta planes con esa acción |
| `ladrido` | 60–165 | .4 | .004 · .1 | repite dentro de la ventana con probabilidad `acierto` | bloquear; tras el último, golpe |
| `rasta` | 130–340 | .4 | .003 · .1 | exhala y avanza detrás de la nube | retroceder o saltar antes de entrar; a distancia, especial |

## 3. Súper (daño y tiempos comunes: 7×30 + 120; arte con `BL.super.registrarArte`)
- **cinesmero · EL BARBAS LO CONFIRMA.** Fondo: sala de cine con haz de proyector y pizarra de hilos rojos. Siete fotogramas en silueta (tren, isla, robot genérico, luna, puerta, sombrero, `?`) se clavan alrededor del rival, uno por impacto, unidos por hilo. Final: claqueta gigante y sello `¡CONFIRMADO!`. Sonido `contra`.
- **porro · SEPARA TURNO.** Fondo: concierto con focos ámbar y público en silueta. Una máquina de turnos escupe siete boletos (1–7) que golpean al ritmo mientras él canta. Final: cae un marciano de guayaba enorme (helado rosado en bolsita) con `¡SU TURNO!`. Sonido `notificacion`.
- **abogado · RELAXO-O-VISION.** La pantalla entera se pone negra con el rótulo `RELAXO-O-VISION` en letras redondas de colores. No se ve la pelea: solo se oyen siete golpes (uno por impacto) y un octavo más fuerte, con globitos `¡PUM!`/`¡ZAS!` opcionales apagados. Al volver la imagen, el rival está en el suelo y el abogado se acomoda la corbata. Sonidos `impacto` y `impacto_fuerte`.

Límites de siempre: ≤150 formas por cuadro, todo función de `e.t`, sin destellos de más de 3 por segundo.

## 4. Animación por estado
Hoja de **16 cuadros** (4×4): los 12 de siempre más `esp1`, `esp2`, `victoria` y `saludo`. Si faltan los cuatro extra, el animador usa los 12 anteriores.

| Estado | cinesmero | porro | abogado |
|---|---|---|---|
| quieto / andar | se acaricia la barba; paso tranquilo, libreta en mano | cabecea al ritmo; paso con balanceo | erguido, maletín; paso firme |
| agachado / salto | se esconde tras la libreta / libreta en alto | cuclillas marcando el pulso / rodillas recogidas | rodilla en tierra, maletín de escudo / corbata al viento |
| golpe | estocada con claqueta de mano | golpe con micrófono | estocada con carpeta enrollada |
| patada | patada frontal pesada | patada con giro de hombros | patada recta, traje impecable |
| bloqueo / golpeado | libreta delante / se cubre los ojos, como ante un spoiler | antebrazos cruzados / audífonos ladeados | maletín al frente / corbata sobre la cara |
| especial (`esp1` → `esp2`) | mano en la barba, piensa → índice en alto | toma aire → ladra con las manos de bocina | se pone el gorro rasta → exhala el humo |
| caído | claqueta sobre el pecho | gorra en la cara | papeles alrededor |
| `saludo` (intro) | mira a cámara y señala | ajusta los audífonos | se acomoda la corbata |
| `victoria` | brazos abiertos, claqueta en alto | canta al micrófono | cierra el maletín y asiente |

## 5. Textos (`lore.js`)
Frases y finales son ficción. **`fuentes`:** solo hay dos URL; con ellas `resumen` menciona datos públicos. Los otros tres describen al personaje del juego (regla §3.2) hasta que se aporte el enlace.
```js
cinesmero: {
  apodo: 'El Barbas de la Butaca',
  resumen: 'Crítico de cine y youtuber, voz de Pitucos Marrones. En el juego, adivina tu próxima jugada y la confirma con una claqueta.',
  fraseInicio: '¡Tengo una teoría: esta pelea la gano yo!',
  frasesVictoria: ['¡El Barbas lo confirma!', '¡Lo dije en el minuto uno!', '¡Cinco estrellas para mi final!'],
  fraseDerrota: 'Ese giro de guion no lo vi venir.',
  final: ['Cinesmero ganó el torneo y anunció que todo estaba en su teoría número 48. Nadie encontró las otras 47, pero el público aplaudió de pie.',
    'La Pitucorp le construyó un cine de una sola butaca. Los cuyes dorados pidieron entrada y tuvo que ampliar la sala.',
    'Hoy proyecta la final cada noche y siempre descubre un detalle nuevo. El Barbas lo confirma: habrá segunda parte.'],
  fuentes: ['https://www.instagram.com/cinesmero/']
},
porro: {
  apodo: 'El Ladrido con Ritmo',
  resumen: 'Personaje del juego: músico de casaca negra, gorra y audífonos. Ladra a compás y, si no pierdes el ritmo, encadena tres seguidos.',
  fraseInicio: '¡Prueba de sonido: guau, guau, uno, dos!',
  frasesVictoria: ['¡Otra, otra! Bueno, ya, una más.', '¡Ladré en Do y ganaste… no, gané yo!', '¡Separa turno para la revancha!'],
  fraseDerrota: 'Me salí del compás. Desde el coro, por favor.',
  final: ['Porro que Ladra cerró el torneo con un concierto en el ring. El público no sabía la letra, así que todos ladraron el coro.',
    'Repartió marcianos de guayaba hasta que se acabó la congeladora. La fila daba tres vueltas y todos tenían su turno separado.',
    'Desde entonces, los perros del barrio ensayan los martes. Dicen que el más chiquito ya tiene representante.'],
  fuentes: []
},
abogado: {
  apodo: 'El Rey del Relaxo',
  resumen: 'Personaje del juego: abogado de traje oscuro que, cuando la cosa se pone tensa, entra en modo rasta y llena el ring de humo.',
  fraseInicio: 'Queda usted notificado: empieza la masterclass.',
  frasesVictoria: ['Caso cerrado. No hay más preguntas.', 'Conste en actas: gané yo.', 'La masterclass fue gratis. La próxima, con cita.'],
  fraseDerrota: 'Apelaré. Tengo copia de todo.',
  final: ['El abogado ganó el torneo y pidió que el trofeo viniera por escrito, con tres copias y sello. El jurado aún busca la tinta.',
    'Luego citó a todos los rivales a una gran conciliación. Firmaron la paz con apretones de manos y empanadas.',
    'La Pitucorp lo nombró defensor oficial de los cuyes dorados. Su primer caso, media lechuga perdida, sigue en estudio.'],
  fuentes: []
},
```

## 6. Arte: hojas de sprites (Gemini)
**Texto común**, delante de cada ficha:
> Pixel art sprite sheet for a 90s-style 2D arcade fighting game, 16 poses in a strict 4x4 grid, equal cells, same character, same scale and same outfit in every cell, full body, facing right, feet on the same baseline within each row, wide empty margin around each pose, no overlap between cells. Flat pure green background #00FF00, no floor, no shadow, no text, no numbers, no logos, no smoke unless the character sheet asks for it. Dark clean outlines, friendly caricature, no weapons, no blood. Order, row 1: fighting stance, walk A, walk B, crouch. Row 2: jump, punch wind-up, punch extended to the right, kick wind-up. Row 3: high kick to the right, standing block, hit recoil, lying knocked out on the back with head to the left. Row 4: special A, special B, victory, greeting.

- **cinesmero:** `Adult man, black wavy hair, big full black beard, muted olive polo shirt #4f6144, dark jeans, brown shoes, small plain clapperboard in the front hand. Punch thrusts the clapperboard. Special A: hand on beard, thinking. Special B: index finger raised in triumph. Victory: arms open, clapperboard up. Greeting: points at the viewer.`
- **porro:** `Adult man, plain black cap, greying goatee, gold-rimmed dark glasses, black leather jacket over grey t-shirt, black jeans, headphones around the neck, plain microphone in the front hand. Punch thrusts the microphone. Special A: deep breath, chest out. Special B: leaning forward shouting, both hands cupped around the mouth. Victory: singing, one arm up. Greeting: adjusting headphones. No cigarettes, no leaves, no smoke.`
- **abogado:** `Adult man, shaved head, dark navy suit, white shirt, sand-colored tie, black shoes, brown briefcase in the rear hand. Punch thrusts a rolled folder. Special A: putting on a knitted red, yellow and green rasta cap on his shaved head (no dreadlocks, no long hair), no glasses, colorful open shirt, loose tie, brightly colored knee-length bermuda shorts, brown leather sandals without socks; same light skin tone as in every other cell. Special B: same rasta outfit, holding a thick cigar and exhaling to the right. Victory: closing the briefcase, nodding. Greeting: straightening tie.`

**Referencia ya disponible:** `assets_poses/pitucos_concepto.jpg` (los tres en guardia). Manda en rostro, estilo y proporciones. Diferencia por decidir: allí el polo de Cinesmero es verde vivo.

**Cuidado con el verde.** La limpieza que hoy se aplica a los jefes vuelve gris todo lo que tenga `g − max(r,b) > 25` y borra lo que pase de 60. El polo de Cinesmero en la referencia mide unos 50: saldría gris. Por eso los pitucos no usan esa limpieza (§8) y la ficha pide oliva apagado, que además deja quitar motas verdes sin tocar la ropa.

## 7. Integración en el juego
**Datos.** `BL.datos.orden` sigue con 8 ids; se añade `BL.datos.pitucos` con los 3. `esPituco(id)` en `pantallas.js`. Una sede nueva para los tres.

**Selección: rejilla por filas, bloque de equipo propio.** `filas()` devuelve la tertulia en dos filas, más una tercera con los pitucos:
```
fila 1   [ ][ ][ ][ ]        4 (5 con los jefes desbloqueados)
fila 2   [ ][ ][ ][ ]        4 (5 con los jefes desbloqueados)
        PITUCOS MARRONES     rótulo de 14 px, y 197
fila 3    [ ][ ][ ]          3
```
- Celdas 52×58, paso 66, centradas en x 480; filas en y 62, 126 y 208; el mapa baja de y 268 a 282. Con el código Konami quedan 5+5+3.
- Izquierda y derecha giran dentro de la fila; arriba y abajo cambian de fila conservando la columna o la última que exista. `est.sel[j].i` sigue siendo índice de `roster()` (tertulia, jefes si los hay, pitucos); al desbloquear se reinicia la selección. El cálculo actual `n / 2` no admite 11.

**Arcade: se mantienen 7 combates + 2 jefes** (10 + 2 sería demasiado largo).
| Juegas con | Rivales 1–6, barajados | 7.º | Jefes |
|---|---|---|---|
| tertulia | 3 de la tertulia + 3 pitucos | Librero (Matt si eres Librero) | Merlín, Kevin |
| pituco | 4 de la tertulia + 2 pitucos | Librero | Merlín, Kevin |

El primer pituco pelea en `pitucorp`; los siguientes, en la sede de un tertuliano que no salga esa partida, para no repetir fondo ni canción. La lista de sedes se fija en `iniciarArcade`. La portada no cambia en esta entrega.

**Sede `pitucorp` · nombre `PITUCORP` · lugar `Set de la Pitucorp`** (mapa 177,113: licencia, igual que los jefes)
- **Hora:** noche de grabación. **Suelo:** `tablas` oscuras con alfombra turquesa.
- **far:** ventanal con ciudad nocturna genérica en x 200–350, y 34–140; paneles acústicos en rombos a los lados.
- **mid (protagonista): estandarte con dos cuyes dorados** rampantes, x 262–348, y 58–150, sin letras. Mesa de pódcast x 225–385, y 196–235, con **tres micrófonos**. Izquierda, x 20–190: máquina de turnos y repisa con claquetas. Derecha, x 420–590: consola de audio y estante con libros. Dos jaulas-oficina de miniatura (cuy y hámster) en x 205 y x 400.
- **near:** cables y cajas de luces bajas en x<110 y x>610.
- **Paleta:** pared `#1f1a24 #2d2530 #3b303a` · oro `#c9973a #f0cf74 #8f6a28` · turquesa `#1f6f70 #2f9490` · madera `#5a3a28 #3e281c` · metal `#8c8f98` · suelo `#33252a #281d22`
- **Animaciones:** (1) brillo que recorre los cuyes; (2) número de la máquina de turnos que avanza; (3) luz "al aire" que late; (4) ventanas que se encienden; (5) un cuy que asoma cada 600 f; (6) focos según `inten`. **Velo:** `#15111a`, .24.

**Música `sede_pitucorp`: chicha funk con jingle de empresa falsa.** 4/4, bpm 118, `pulso:4`, 512 pasos, La menor. Más funk y seca que Iquitos (104), más liviana que Dudas (164).
- **A** Am·Am·G·G·F·F·E7·E7, guitarra eléctrica con eco. **B** F·G·C·Am·F·G·E7·E7, órgano y metales responden. **C** (jingle) C·G·Am·F·C·G·E7·E7, solo bajo, palmas y órgano. **D** = A con todo, redoble en el compás 32.
- **Ritmo:** `guiro` `X.xxX.xxX.xxX.xx`, `conga` `....x.x.....x.xx`, bombo `X.....x.X.......`, tarola `....X.......X...`, bajo sincopado en 0, 6, 8 y 14.
- **Semilla original:** `A4:2 C5:2 E5:3 D5:1 C5:2 A4:2 G4:2 A4:2 | E4:2 G4:2 A4:4 -:2 C5:2 D5:2 C5:2 | F5:3 E5:1 D5:2 C5:2 A4:4 C5:4 | B4:2 D5:2 E5:4 D5:2 B4:2 G#4:4`

## 8. Plan de trabajo (tras la aprobación)
Opus reparte, revisa cada entrega y es el único que integra. Nadie edita un archivo ajeno: lo anota en su informe.

| Paquete | Ejecuta | Archivos |
|---|---|---|
| **A** núcleo | Sonnet | `datos.js`, `pantallas.js`, `main.js`, `animador.js`, `ia.js`, `luchador.js`, `index.html`, `escenarios.js` (`RESPALDO`), `audio.js` (`ALTERNAS`), `herramientas/extraer_poses.py` y lo que genera, `ARQUITECTURA.md`, `LEEME.md` |
| **B** poderes | Sonnet (otro agente) | nuevo `js/pitucos_poderes.js` (3 especiales y arte de los 3 súper), tras `jefes_poderes.js`; en `super.js`, solo que `pose()` use `esp2` si existe |
| **C** textos | Haiku | `lore.js`: pegar §5 sin tocar otras entradas y medir longitudes |
| **D** sede y música | Antigravity (`agy`) | nuevos `js/sedes/pitucorp.js` y `js/musica/pitucorp.js` |
| **E** arte | Gemini (navegador) | `assets_poses/<id>_hoja.jpeg`, una por personaje, con §6 |

**Orden**
1. **E primero, con una hoja de prueba (Cinesmero).** Si la rejilla 4×4 sale inconsistente, se vuelve a 4×3 y los cuadros extra se descartan. Después, las otras dos. **El usuario aprueba las hojas.**
2. A (datos y contratos) → B, C y D en paralelo.
3. A mide `PUNTAS` sobre los atlas, incluidos `esp1` y `esp2`, y revisa `CAIDO_VOLTEADO`.
4. Opus valida, ajusta el balance y muestra capturas al usuario.

**Cambios de A que no son evidentes.** `extraer_poses.py` fija 12 celdas y 3 filas: pasarlo a filas por hoja, con `PITUCOS` como lista propia que genere `retratos()` **sin** entrar en la limpieza de verde de `JEFES`. `main.js` debe precargar `pitucos`. Las 10 entradas previas de `poses.js` deben quedar idénticas.

## 9. Aceptación (`index.html?debug=1`)
1. `node --check` en todo, búsqueda de prohibidos de §13.2 limpia, consola sin avisos por `file://`. `orden.length === 8`, `pitucos.length === 3`.
2. **Selección:** se llega a los 11 (13 con Konami) con las cuatro direcciones, en 1J y 2J, sin celdas vacías ni textos cortados; "THE STONERS LAWYER" cabe en HUD, vs y ficha.
3. **Arcade** con los 11: 7 rivales sin repetir según la tabla, jefes, final de 3 páginas y créditos; continuar repite el combate en la misma sede.
4. **teoria:** cada predicción se cumple solo con su acción; sin hacerla, 0 de daño en 150 f; golpear a Cinesmero la borra.
5. **ladrido:** pulsar a 13 f o a 25 f corta la cadena; a 14–24 f sigue; 142 en total ±2 sin bloquear.
6. **rasta:** la nube quita 30 por tic y como mucho 90; dentro no se salta y al salir sí; golpear al abogado la borra; un round nuevo la limpia. En el súper la pantalla queda negra con el rótulo y los ocho golpes suenan a tiempo.
7. **Súper** de los tres: 330 sin bloquear, ~15 % bloqueado. Matt anula lo indicado en §2 sin errores.
8. **Balance:** 20 combates CPU contra CPU por pareja, nivel normal: cada uno de los 11 gana 35–65 % en total; ninguna pareja pasa de 80 %; ninguno se cuelga. Los jefes siguen en 60–80 %.
9. **A la vista:** 16 cuadros distinguibles, ropa completa sin huecos verdes, retratos centrados, miran al rival en ambos lados. Fondo con `camX` 0, 220 y 440. Canción sin corte al repetir. ≥55 fps.
10. **Textos:** límites de §3.2, exclusiones de §0 y cada dato de `resumen` respaldado por su fuente.
