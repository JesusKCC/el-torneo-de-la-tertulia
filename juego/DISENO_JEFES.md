# JEFES FINALES — Merlín Mirror y Kevin Zavaleta

Tras los 7 combates del arcade: `jefe → vs → combate` contra **merlin** y luego contra **kevin**; después, el final de siempre. Rigen `ARQUITECTURA.md` y `DISENO_SEDES.md`; esto solo añade.

**Reglas:** parodia amable. Sin insultos, chistes sobre el cuerpo ni política (nada de banderas, bandos ni batallas). Ningún dato biográfico sin URL en `fuentes`. `BL.datos.orden` sigue con 8 ids: los jefes no se eligen.

## 0. Propiedad (nadie edita un archivo ajeno)
| Paquete | Archivos |
|---|---|
| **A** núcleo (Sonnet) | `datos.js`, `pantallas.js`, `main.js`, `animador.js`, `ia.js`, `index.html`, `herramientas/extraer_poses.py` (y lo que genera: `poses.js`, `img/*merlin*`, `img/*kevin*`), los permisos de sede en `escenarios.js` y `audio.js` (§1.6), `ARQUITECTURA.md`, `LEEME.md` |
| **B** poderes (Sonnet) | `js/jefes_poderes.js` (nuevo), `super.js`, `combate.js`, `luchador.js` (solo los cambios de §2.1) |
| **C** textos (Haiku) | `lore.js`: solo agregar las entradas `merlin` y `kevin` |
| **D** arte y música (Gemini, Antigravity CLI) | nuevos: `js/sedes/biblioteca.js`, `js/sedes/dudas.js`, `js/musica/biblioteca.js`, `js/musica/dudas.js` |

Las hojas `assets_poses/merlin_hoja.jpeg` y `kevin_hoja.jpeg` llegan aparte (mismo formato: verde, 4×3, mirando a la derecha). Si alguien necesita algo de un archivo ajeno, lo anota en su informe; no lo edita. Los números de balance viven solo en `datos.js`.

### Identificadores compartidos
| | Merlín | Kevin |
|---|---|---|
| id · `nombre` | `merlin` · `MERLÍN MIRROR` | `kevin` · `KEVIN ZAVALETA` |
| sede · nombre · lugar | `biblioteca` · `BIBLIOTECA` · `Salón de los Espejos` | `dudas` · `DUDAS ETERNAS` · `Set del podcast` |
| música | `sede_biblioteca` | `sede_dudas` |
| especial (id · nombre) | `espejo` · `ESPEJO DEL PASADO` | `eco` · `ECO HISTÉRICO` |
| súper | `LA HISTORIA SE REPITE` | `FUNCIÓN ETERNA` |
| `tipo` de entidad | `'espejo'` | `'onda'` |

---
## 1. Paquete A — núcleo

### 1.1 `datos.js`
Añadir a `personajes` con `P(...)`; `ficha` con cuatro `'—'` (no se muestra, no inventar):
| | recorte | miraBase | alturaPx | vida | vel | brazo | color | color2 |
|---|---|---|---|---|---|---|---|---|
| merlin | R(0,0,160,230) | 1 | 244 | 1350 | 4.0 | null | `#27408b` | `#e6b84a` |
| kevin | R(0,0,160,230) | 1 | 262 | 1120 | 4.4 | null | `#3f6f9f` | `#ff5a4d` |
```js
// merlin.especial.params
{ P:18, R:22, distancia:120, aviso:34, A:4, alcance:130, alto:50, y:110,
  danio:120, hitstun:22, blockstun:14, empuje:8, segundo:24, danioSegundo:70 }
// kevin.especial.params
{ P:16, R:20, cada:26, vel:9, recorrido:620, ancho:34, yAlta:190, altoAlta:60, yBaja:30, altoBaja:50,
  danio:40, hitstun:18, blockstun:12, empuje:4 }
// además, en cada jefe
personajes.merlin.fase2 = { umbral:.4, energia:40, texto:'¡LA HISTORIA CONTINÚA!' };
personajes.kevin.fase2  = { umbral:.4, energia:40, texto:'¡SEGUNDA TEMPORADA!' };
```
- `costo:40`. `.super` según la tabla de identificadores. Sin `ataques` propios.
- `BL.datos.jefes = ['merlin','kevin']`.
- `sedes`: las dos nuevas, `musica:'sede_<id>'`, `mapa:{x:177,y:113}`.
- `iaEspecial`: `espejo:{min:120,max:800,prob:.4,superProb:.004,ahorro:.1}`, `eco:{min:180,max:620,prob:.35,superProb:.002,ahorro:.1}`.

### 1.2 `pantallas.js`
```js
function esJefe(id) { return BL.datos.jefes.indexOf(id) >= 0; }
// iniciarArcade(id, desde): rivales = 7 de siempre (mismo barajado y mismo último) + BL.datos.jefes;
//   i = desde || 0; termina en siguienteRival()
function siguienteRival() {               // también la usa `resultado` en vez de prepararVs()
  est.p2 = est.arcade.rivales[est.arcade.i];
  if (!esJefe(est.p2)) { prepararVs(); return; }
  /* fijar est.sede, preparar el fondo y */ ir('jefe');
}
```
- El 7.º combate deja de ser el último: `final` solo llega con `i >= rivales.length` (9). `nivelActual()` no cambia: da ×1.35 y ×1.40 a los jefes.
- **Música:** `jefe` y, si `est.arcade && esJefe(est.p2)`, también `vs` usan la pista de la sede (así no se corta hasta el combate). `ir('jefe')` pone `est.combate` a null como las demás.
- **Pantalla `jefe`** (lógica: `est.t >= 300 || (est.t > 30 && m.ok)` → `prepararVs()`). Dibujo:
  - Fondo: `BL.escenarios.dibujarFondo(ctx, est.sede, {t, camX:220, ancho:960, alto:540, sueloY:470, mundo:1400, intensidad:0})` en `try/catch` con `degradado` de respaldo, y velo `rgba(8,5,20,.6)`.
  - Jefe con `sprite()` a la derecha (x 720, pie 490, alto 380, mira −1), entra deslizándose en 30 f. Antes de t=30 se ve en silueta oscura (rectángulo de alfa sobre el canvas no vale: usar `globalAlpha` .25).
  - Izquierda (centro x 300): `LA TERTULIA AÚN NO TERMINA` (merlin) / `QUEDA UNA ÚLTIMA DUDA` (kevin), 24 px; `JEFE FINAL n DE 2`; nombre a 52 px; apodo; `resumen` con `parrafo` (ancho 500, 18 px, máx. 6 líneas); y la frase entre «»: `fraseLibrero` si `est.p1 === 'librero'`, si no `fraseJefe`. Abajo, `AVISO` y `Enter para seguir`.
- **vs:** normales `COMBATE n DE 7` (longitud menos jefes); jefes `JEFE FINAL n DE 2`.
- **continuar:** contra un jefe muestra también una de sus `frasesVictoria` (elegida al entrar, no por cuadro). Repite el mismo jefe: no se vuelve atrás.
- `generico()` añade `fraseJefe` y `fraseLibrero`: `'Una pregunta más antes de cerrar la tertulia.'`

### 1.3 `main.js`
- Precargar `orden.concat(jefes)` (sprite, cara, atlas).
- `BL.prueba.arcade(id, i)`: `est.modo='arcade'`, `P.iniciarArcade(id, i)`. `i` 7 y 8 caen en los jefes. `irA('jefe',{p1,p2:'merlin'})` debe funcionar sin arcade activo.

### 1.4 `animador.js`
- `ESPECIALES`: `espejo:['golpePrep','bloqueo','guardia']`, `eco:['golpePrep','golpe','golpePrep']`.
- `PUNTAS` provisionales (sin ellas `pose()` lanza error): merlin `golpe:[200,-255], patada:[208,-280], golpePrep:[118,-220], bloqueo:[110,-245]`; kevin `golpe:[215,-275], patada:[222,-300], golpePrep:[115,-215], bloqueo:[108,-245]`. **Medirlas** sobre `poses_*.png` cuando existan (punta del espejo / boca del megáfono / suela), en px desde (`ax`,`ay`). Revisar si `caido` necesita `CAIDO_VOLTEADO`.

### 1.5 `ia.js`
En `reaccion`, antes de los demás casos: 
- `onda` que viene hacia mí con `dx < 330`: se calcula cuánto falta para que llegue; alta (`o.y < 360`) → agacharse; baja → 20 % saltarla justo a tiempo, resto bloquear agachado. A menos de 420 px se responde ya al gesto de `eco` (bloqueo agachado).
- `espejo` con `dx < 190`: 50 % `plan(22,'ade')`, resto `plan(26,'atr')`.

En `decidirPlan`, `eco`: `plan(22, null, azar() < .5, [[1,'especial',18]])` (agachado al disparar invierte el orden de ondas). `espejo` usa el caso general. Sin ventajas ocultas: los jefes leen y pagan energía como todos.

### 1.6 Registro de sedes
- `audio.js`: en `ALTERNAS`, `sede_biblioteca:'combate_costa'`, `sede_dudas:'combate_costa'`.
- `escenarios.js`: `var RESPALDO = { biblioteca:'lima', dudas:'lima' };`
  - `registrar` acepta `IDS_MAPA[id] || RESPALDO[id]`.
  - `resolverId(id)`: si `RESPALDO[id]`, devuelve `id` cuando `REGISTRO[id]` existe y si no el respaldo.
  - `preparar`: `(CONSTRUCTORES[clave] || CONSTRUCTORES[RESPALDO[clave]])()`.
  - `ids` no cambia. (`REGISTRO` se declara con `var` más abajo: solo se consulta en ejecución.)

### 1.7 `index.html`
`js/musica/biblioteca.js` y `dudas.js` tras las otras músicas; `js/sedes/biblioteca.js` y `dudas.js` tras las otras sedes; `js/jefes_poderes.js` justo después de `super.js`.

### 1.8 `extraer_poses.py`
- Añadir los dos ids a `IDS`. Argumentos opcionales: `extraer_poses.py merlin kevin` procesa solo esos y **conserva** las demás entradas del `poses.js` existente (leer el JSON entre `BL.poses = ` y `;`). Sin argumentos, como hoy.
- Solo para los jefes, a partir de `guardia`:
  - `img/<id>.png`: lienzo 160×230 transparente, figura escalada para caber, centrada y apoyada abajo.
  - `img/cara_<id>.png`: lienzo 75×102 transparente con la cabeza en la zona **(9,13,57,63)**, que es la única que dibuja el juego. Cabeza = 36 % superior de la figura, centrada en la mediana de las columnas opacas del 6 % superior (pelo); ajuste manual por id si el espejo o el megáfono invaden el retrato.
- Ejecutar: `uv run --with pillow --with numpy python herramientas/extraer_poses.py merlin kevin` (el `python` del sistema no tiene Pillow).
- Comprobar que el recorte no deja restos verdes ni agujeros en el espejo, el megáfono o el pergamino.

### 1.9 Documentos
`ARQUITECTURA.md`: §2 (archivos y dueños), §5 (flujo con `jefe`), §8 (dos filas) y enlace a este archivo. `LEEME.md`: una línea.

---
## 2. Paquete B — poderes

### 2.1 Cambios permitidos en archivos existentes
- **`super.js`**: (1) `registrarArte(id, {fondo, frente, sonido})` llena `FONDOS[id]`, `FRENTES[id]`, `SONIDO[id]`; (2) exportar en `BL.super` `registrarArte` y `util: {W,H,TAU,azar,lim,mezcla,cielo,circulo,poli,escribir}`; (3) no llamar a `FONDOS/FRENTES[id]` si no existen. Nada más: `registrar` ya existe y es otra cosa (entrada). Daño y tiempos del súper, los comunes.
- **`luchador.js`**: `this.fase2 = false;` en `reiniciar()`.
- **`combate.js`**: en `paso`, justo antes de `if (this.fase === 'pelea') this.impactos();`, `if (BL.jefes) BL.jefes.paso(this);`. En `dibujar`, justo antes de `orden.forEach`, `if (BL.jefes) BL.jefes.dibujarDetras(ctx, this);`.

### 2.2 `js/jefes_poderes.js`
IIFE `'use strict'`. Define `BL.especiales.espejo`, `BL.especiales.eco`, `BL.jefes = { paso(c), dibujarDetras(ctx,c) }` y registra el arte de los dos súper. Contratos de `iniciar/actualizar/dibujar` y de entidad: como `especiales.js` (golpe con `altura`, `especial:true`, `fuerte:true`, `esProyectil:true`; `unica:true`). `l.esp.pose`: `'suelta'` en `f === P`, `'recupera'` 8 f después de lo último que sale. Acabar con `l.liberar(rival, c)`. Leer siempre `l.p.especial.params` (`q`).

**`espejo` — el reflejo del rival lo ataca por la espalda** (la historia se repite)
1. En `f === q.P`: entidad `espejo` en `mx = rival.x + lejos*q.distancia`, con `lejos` = signo de `rival.x − l.x` (0 → `l.mira`). Si cae fuera de [60, MUNDO−60], usar el otro lado. Sfx `contra`. Dirección del reflejo `g` = signo de `rival.x − mx`. La posición queda fija.
2. `t` 1..`aviso`: espejo dorado de cuerpo entero que crece y brilla, con sombra en el suelo; dentro asoma el reflejo del **rival**. Sin golpe; `x = mx`.
3. `t` `aviso+1`..`aviso+A`: el reflejo patea. `golpe` activo; caja `x = mx + g*(alcance/2+5)`, `y = SUELO − q.y`, `w = alcance`, `h = alto`; altura `medio`. `alGolpear` → `golpe = null`.
4. 14 f de desvanecido y `muerta`.
- Si Merlín pasa a `golpeado`, `derribado`, `agarrado` o `ko` durante el aviso, el espejo se quiebra sin daño (`¡CRASH!`, chispas doradas).
- **Fase 2:** un segundo espejo nace `segundo` f después, al lado contrario (posición recalculada, mismas reglas), con `danioSegundo`.
- Total del lanzador: `P + R`.
- Reflejo: un `new BL.Luchador(rival.id, 1)` guardado en `c.reflejos[id]` (crear una vez por combate, tiene canvas propio); fijar `tinte='#7fd8ff'`, `ataque='patada'`, `estado='ataque'`, `f`; `BL.animador.componer(fant, t)` y `drawImage(fant.aux, -400, -450)` con traslado a los pies, `scale(g,1)` y alfa .75. Nunca entra en `c.l`.
- **Cómo se vence:** avanzar hacia Merlín, saltar, bloquear o golpearlo durante el aviso.

**`eco` — dos ondas de megáfono, una alta y una baja**
1. En `f === q.P` y `f === q.P + q.cada`: entidad `onda` en `l.x + l.mira*70`, `vx = l.mira*q.vel`, `w = q.ancho`. Orden alta→baja; si `ent.aba` en `f === q.P`, baja→alta.
2. **Alta** (ámbar `#ffb703`, arcos): `y = SUELO − yAlta`, `h = altoAlta`, altura `'alto'`; pasa sobre quien está agachado. **Baja** (roja `#ff5a4d`, a ras de suelo, con polvo): `y = SUELO − yBaja`, `h = altoBaja`, altura `'bajo'`; se salta o se bloquea agachado. Color y forma deben distinguirse a simple vista.
3. Muere al golpear, a `recorrido` px o fuera del mundo. Sfx `notificacion` y `latigo`.
- Si golpean a Kevin, no salen más ondas; las lanzadas siguen.
- **Fase 2:** tercera onda en `P + 2*cada`, del tipo contrario a la segunda.
- Total: `P + cada*(ondas−1) + R`.
- `dibujar`: destello en la boca del megáfono (`BL.animador.punta(l)`).

**`BL.jefes.paso(c)` — fase 2** Solo si `c.fase === 'pelea'`, sin `c.sup`, `l.p.fase2`, `!l.fase2`, `l.vida > 0`, `l.vida <= umbral*l.p.vida` y `l.libre()`: `l.fase2 = true`; energía +40 (tope 100); texto a 280 px de alto; sfx `carga`; temblor 4; si el rival está a menos de 220 px y `libre()`, `empujeX = ±14` alejándolo. Una vez por round; no da invulnerabilidad ni más daño.
**`dibujarDetras`**: con `fase2`, aura detrás del jefe (merlin: destellos dorados y fragmentos de espejo girando; kevin: tiras de película y signos `?`). ≤ 20 formas, alfa ≤ .5, función de `c.t`.

**Arte de los súper** (`fondo(ctx,e)`, `frente(ctx,e)`; `e` como en `super.js`; todo función de `e.t`, multiplicado por `e.alfa`; final en `e.fin`)
- **merlin, LA HISTORIA SE REPITE.** Fondo: noche azul, estanterías curvas y anillos dorados de reloj que giran hacia atrás. Frente: siete espejos dorados orbitan al rival (uno se enciende en cada `BL.datos.super.golpes[i]`) y lanzan siluetas genéricas de épocas: chasqui, quipu, carabela, tren, vapor, máquina de escribir, cámara. Final: un gran espejo cae y estalla en fragmentos con `CONTINUARÁ…`. Sonido `contra`.
- **kevin, FUNCIÓN ETERNA.** Fondo: cine a oscuras, haz de proyector, cuenta regresiva circular 3-2-1. Frente: dos tiras de película envuelven al rival, un pergamino se desenrolla y vuelan `?` y palomitas; al final, onda gigante de megáfono desde Kevin (`e.A`, `e.dir`) con `¿FIN?`. Sonido `notificacion`.
- Sin destellos a pantalla completa de más de 3 por segundo. ≤ 150 formas por cuadro.

Hasta que A termine, probar inyectando en consola los datos de §1.1.

---
## 3. Paquete C — textos (`lore.js`)
Añadir `merlin` y `kevin` con:
```js
{ apodo:'',            // ≤ 40
  resumen:'',          // ≤ 180, solo datos con fuente
  fraseInicio:'', fraseJefe:'', fraseLibrero:'', fraseDerrota:'',  // ≤ 80 c/u, ficción
  frasesVictoria:['','',''],                                       // ≤ 80 c/u
  fuentes:['https://…'] }
```
Sin `final`: los jefes no se juegan. No tocar otras entradas.
- **Fuente verificada** (Expreso): `https://www.expreso.com.pe/cultural/merlin-gianfranco-y-kevin-estrenan-dudas-eternas-youtubers-se-unen-para-seguir-difundiendo-cultura-noticia/1009636/`. Respalda: Merlín Chambi (La Biblioteca de Merlín), Kevin Zavaleta (Histeria del Perú) y Gianfranco Hereña (El Buen Librero) conducen *Dudas Eternas*, espacio de conversación y difusión cultural.
- Aportado por el encargo pero **sin URL aún**: Merlín, historiador nacido en Tacna, directos semanales con preguntas; Kevin, comunicador de San Marcos, mediador de lectura, literatura y cine. Usarlo en `resumen` solo si se encuentra y se añade la URL; si no, limitarse a lo de Expreso y al personaje del juego.
- `fraseJefe`: aparición de jefe (merlin: espejo, pasado, preguntas del público; kevin: megáfono, función, "una duda más"). `fraseLibrero`: guiño entre compañeros de pódcast, afectuoso.
- Nada sobre la guerra, el cuerpo, la política ni citas atribuidas como reales.

---
## 4. Paquete D — sedes y canciones
Contratos, utilidades, plantillas y límites: `DISENO_SEDES.md` §1, §3 y §5, sin excepciones salvo una: se permite el signo `?` como forma dibujada con rectángulos. Registrar con `'biblioteca'`, `'dudas'`, `'sede_biblioteca'`, `'sede_dudas'`. Hasta que A haga §1.6, el registro avisa "no válida": es lo esperado.

### 4.1 `sedes/biblioteca.js` — Salón de los Espejos
**Hora:** noche de luna, interior con velas. **Suelo:** parqué oscuro con brillo.
- **far:** muro azul noche 0–270 (sin `cordillera`). **Ventanal** de medio punto en x 212–332, y 40–160: cielo estrellado, luna en x 300, y 62, y silueta del **Arco Parabólico de Tacna** en x 242–302, y 78–160 (arco esbelto, dos patas curvas, un solo color). Columnas en x 60, 130, 410 y 480. Zócalo de madera desde y 165.
- **mid (protagonista): dos estanterías monumentales**, x 0–176 y x 434–610, y 30–235: baldas cada 24, lomos de color apagado de ancho 4–9, moldura dorada arriba, escalera corrediza en x 120. **Dos espejos de pie de marco dorado**, x 184–236 y x 374–426, y 58–200, remate ovalado y cristal azul grisáceo (interior: x 190–230 y x 380–420, y 66–190). Centro x 240–370 transparente hasta y 205, con balaustrada baja de madera y 205–235.
- **mid, delante:** atril con libro abierto en x 262, globo terráqueo en x 346 (y 196–235), candelabros en x 150 y x 460 (luz en y 96).
- **near:** `tablas`; alfombra azul con ribete dorado en x 230–490, y 240–264; pilas de libros en x 20–100 y x 625–700.
- **Paleta:** noche `#0b1230 #16224f #24356f` · luna `#f3ecc8` · muro `#1c2140 #262c52` · madera `#2e1c18 #452a20 #5d3a2a` · oro `#c9973a #8f6a28 #f0cf74` (claro solo sobre y 100) · cristal `#33507a #456a94` · lomos `#6b2f3a #2f4f6b #4f6240 #7a5a2c #493c6b` · suelo `#3a2822 #30211d #1c1412`
- **Animaciones:** (1) cada cristal muestra en bucle de 480 f, con fundido y desfasados 240 f, tres escenas en silueta: mar con velero, tren entre cerros, chasqui corriendo (alfa ≤ .45); (2) llamas y halos que laten; (3) motas doradas; (4) un libro que flota y pasa página en x 305, y 80–92; (5) rayo de luna suave (en `lejos`). `frente`: borde de alfombra o sombra, alfa ≤ .4.
- **Velo:** `#0e1022`, .22

### 4.2 `sedes/dudas.js` — set del pódcast en un cine antiguo
**Hora:** función de medianoche. **Suelo:** escenario de tablas.
- **far:** sala oscura con **pantalla de cine** en x 172–372, y 34–142 (crema apagado, marco negro) y palcos laterales con arcos en x 20–150 y x 394–524, y 60–150. Hileras de butacas en silueta en y 165–200.
- **mid (protagonista):** **telón rojo** recogido a ambos lados, x 0–120 y x 490–610, y 0–235, pliegues verticales y borde dorado. **Gran `?` de neón** sobre bastidor en x 150–196, y 58–128 (tubo de 5, turquesa) y otro menor, coral, en x 420–450, y 70–118. **Mesa de pódcast** en x 235–375, y 196–235, con **tres micrófonos** de brazo (x 262, 305 y 348, y 170–196) y tazas; tres sillas vacías detrás (es el set de tres conductores). **Proyector** de carretes sobre trípode en x 462, y 150–235. Focos colgados en x 200, 305 y 410, y 60–72.
- **near:** `tablas`; candilejas cada 60 en el borde superior; latas de película y rollos de pergamino en x 20–100 y x 625–700.
- **Paleta:** sala `#120d1c #1d1530 #2a1e3e` · pantalla `#b9ae90 #8d8570` · telón `#6b1626 #8c2032 #4a0f1c` · oro `#b8862f #e0b658` · neón `#3ee6e0 #ff6f61` · madera `#4a3024 #38241c #20140f` · metal `#4a4f5e #2b2e3a`
- **Animaciones:** (1) la pantalla proyecta en `lejos` un bucle abstracto de 600 f: cuenta circular, paisaje de cerros que se desplaza, libro que se abre; con grano leve; (2) haz del proyector en trapecio, alfa ≤ .14, con polvo; (3) neones que respiran (sin parpadeo rápido); (4) carretes que giran; (5) luz roja "al aire" sin texto en x 305, y 150 que late cada 60 f; (6) candilejas que suben con `inten`.
- **Velo:** `#140e1e`, .22

### 4.3 `musica/biblioteca.js` — vals criollo nocturno
3/4, **bpm 156**, `pulso:4`, **compás = 12 pasos**, `steps:384` (32 compases). **Re menor** armónica: misterioso y elegante, con filo de jefe.
- **A** (1–8) Dm·Dm·Gm·Gm·A7·A7·Dm·Dm — guitarra con bordón; arpa como mecanismo de reloj en corcheas suaves. **B** (9–16) Bb·F·Gm·Dm·Bb·Gm·A7·A7 — violín largo, clarinete responde. **C** (17–24, "espejo") Dm·C·Bb·A7·Gm·Dm·A7·Dm — la melodía de A **al revés** (mismas notas en orden inverso) con arpa y guitarra en octavas. **D** (25–32) Dm·Gm·C7·F·Bb·Gm·A7·A7 — todos, tarola y platillo; redoble en el 32.
- **Ritmo:** bajo en 0; guitarra `....X...X...` (el "chin-chin" del vals); `cajonGrave` `X...........`, `cajonAgudo` `....x...x.o.`; en C y D, bombo en 0 y tarola `....x...x.xx`; platillo en 0 de cada sección.
- **Timbres:** `guitarra`, `arpa`, `violin`, `clarinete`, `bajo`, cajones, `tarola`, `bombo`, `platillo`.
- **Semilla:** `D5:4 F5:4 E5:4 | D5:6 C#5:2 D5:4 | Bb4:4 D5:4 G5:4 | F5:6 E5:2 D5:4`

### 4.4 `musica/dudas.js` — rock de cine a medianoche
4/4, **bpm 164**, `pulso:4`, compás 16, `steps:512`. **Mi menor**: guitarra limeña de garaje sesentera con suspenso de película. La más intensa del juego.
- **A** (1–8) Em·Em·G·A·Em·Em·C·B7 — riff de guitarra eléctrica. **B** (9–16) C·G·D·Em·C·G·B7·B7 — órgano canta, guitarra contesta con eco. **C** (17–24, suspenso) Em·Edim·Em·Edim·Am·Am·B7·B7 — baja la densidad: bajo ostinato, órgano en trémolo, pausas; tarola crece en 23–24. **D** (25–32) Em·G·D·A·C·G·B7·B7 — riff y órgano en octavas, metal en acentos; corte seco en el paso 12 del compás 32.
- **Ritmo:** bombo `X.....x.X.......`, tarola `....X.......X..x`, `chajchas` `x.x.x.x.x.x.x.x.` (hi-hat), `platillo` en 0 de cada sección, `palmas` `....x.......x...` en D, bajo en corcheas (fundamental, con quinta en 6 y octava en 14).
- **Timbres:** `electrica` (con `eco` en B: 3 pasos, 2 rep., .3), `organo`, `metal`, `bajo`, batería.
- **Semilla:** `E4:2 G4:2 A4:2 Bb4:1 B4:3 A4:2 G4:2 E4:2 | D4:2 E4:6 -:2 G4:2 A4:2 B4:2 | D5:4 B4:2 A4:2 G4:4 B4:4 | A4:2 C#5:2 E5:4 D5:2 C#5:2 A4:4`

---
## 5. Aceptación (con `index.html?debug=1`)
**Automático**
1. `node --check` en todos los `.js`; búsqueda de prohibidos (ARQUITECTURA §13.2) limpia; consola sin errores ni avisos al cargar.
2. `BL.escenarios.registradas()` incluye `biblioteca` y `dudas`; `BL.audio.pistas()`, sus dos pistas. `BL.datos.orden.length === 8`. Las 8 entradas previas de `poses.js` no cambiaron.
3. **Flujo:** para cada uno de los 8, `BL.prueba.arcade(id, 0)` y ganar todo: 7 rivales sin repetir (el último, Librero, o Matt si juega Librero) → `jefe` merlin → vs → combate → `jefe` kevin → vs → combate → `final` → `creditos` → `titulo`.
4. Perder contra un jefe → `continuar` → Enter repite **ese** jefe; a 0 → título.
5. Con `librero`, `jefe` muestra `fraseLibrero`; con otro, `fraseJefe`.
6. **espejo** (rival quieto, sin bloquear): −40 energía, 120 de daño en `f = 18+34+1` ±1; 12 si bloquea; 0 si avanza, salta a tiempo o golpea a Merlín en el aviso (el espejo se quiebra). En ambas esquinas el espejo queda dentro del mundo.
7. **eco:** de pie sin bloquear, 40 + 40; la alta no toca a quien está agachado y la baja no toca a quien salta; bloquear de pie detiene solo la alta y agachado solo la baja; `aba` invierte el orden.
8. **Fase 2:** se activa una vez por round con vida ≤ 40 %, añade segundo espejo o tercera onda, y al empezar otro round `fase2 === false`.
9. **Súper** con `BL.prueba.super(2)` en ambos jefes: 330 sin bloquear, ~15 % bloqueado, sin matar bloqueando. Los 8 súper anteriores, iguales.
10. **Contra Matt:** `exorcismo` anula reflejo y ondas (+20 de energía), sin errores.
11. **Balance**, 20 combates por pareja: `c = new BL.Combate(id, jefe, {modo:'demo', nivel:{nombre:'normal', mult:1.35}}); while (!c.terminado) c.paso();` (antes, `BL.efectos.silenciarEfectos(true)`). Cada jefe gana 60–80 % en total y ningún rival baja de 10 % de victorias. Ningún combate se cuelga. Se ajusta solo en `datos.js`.

**A la vista**
12. Pantalla `jefe`, vs, marcador, retratos y resultado: textos dentro de su espacio, retratos centrados en la cara, sin restos verdes. Las 12 poses se distinguen y miran al rival en ambos lados.
13. Los dos fondos con `camX` 0, 220 y 440: sin huecos, luchadores legibles, lugar reconocible, ≥ 3 animaciones, sin saltos al repetir.
14. Las dos canciones enlazan sin corte, no dan avisos de `linea`, se distinguen entre sí y suenan sin interrupción de `jefe` a combate.
15. ≥ 55 fps con súper y fase 2; entidades y nodos de audio no crecen de un round a otro.
16. Versus, entrenamiento, selección, controles y créditos, sin cambios. Textos conformes a las reglas de arriba y cada dato de `resumen` respaldado en `fuentes`.
