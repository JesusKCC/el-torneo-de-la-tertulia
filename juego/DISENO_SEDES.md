# SEDES — lugares, arte y música

Cada sede son **dos archivos independientes**: `js/sedes/<id>.js` (fondo) y `js/musica/<id>.js` (pista). Quien los escribe no toca ningún otro archivo y no necesita leer `escenarios.js` ni `audio.js`: todo lo necesario está aquí. Si un archivo falta o lanza un error, el juego avisa con `console.warn` y usa el fondo o la pista genérica anterior.

| id | Región | Lugar | Género | Compás · bpm |
|---|---|---|---|---|
| lima | Lima | Plaza Mayor de Lima (Catedral, balcones, pileta) | festejo | 6/8 · 120 |
| trujillo | La Libertad | Chan Chan, palacio Nik An | marinera norteña | 6/8 · 108 |
| piura | Piura | Playa de Máncora | tondero | 6/8 · 124 |
| cusco | Cusco | Santuario de Machu Picchu | huayno cusqueño | 2/4 · 112 |
| arequipa | Arequipa | Plaza de Armas, Catedral y volcán Misti | pampeña | 2/4 · 100 |
| puno | Puno | Islas flotantes de los Uros, lago Titicaca | sikuri | 2/4 · 104 |
| huancayo | Junín | Parque de la Identidad Huanca (San Antonio, Huancayo) | huaylarsh | 2/4 · 138 |
| iquitos | Loreto | Malecón Tarapacá (ex Hotel Palace, río y casas de Belén) | cumbia amazónica | 4/4 · 104 |

En 6/8 el bpm es de la negra con punto; en 2/4 y 4/4, de la negra.

---
## 1. Contrato de fondo

```js
BL.escenarios.registrar(id, {
  construir: function (far, mid, near) {},      // una vez: pinta 3 contextos 2D ya creados, en vpx
  lejos:  function (ctx, t, cam, inten, x) {},  // opcional, por cuadro: ENTRE far y mid
  animar: function (ctx, t, cam, inten, x) {},  // por cuadro: sobre las 3 capas, DETRÁS de los luchadores
  frente: function (ctx, t, cam, inten, x) {},  // opcional: DELANTE; recortado a y>500, alfa ≤ .6
  velo: { color: '#14121f', alfa: .24 }         // oscurecido automático de la zona de lucha (se aplica solo; no lo pintes tú)
});
```

**Dos sistemas de coordenadas**
- `construir` usa **vpx** (píxel virtual = 2×2 px de pantalla). Alto 270. El suelo empieza en `y=235`.
- `lejos`, `animar`, `frente` usan **px de pantalla** (960×540, suelo en 470). Un punto `(vx, vy)` de una capa está en pantalla en `x.far + vx*2`, `x.mid + vx*2` o `x.near + vx*2`, y en `vy*2`. Usa siempre la `x` de la capa donde está el objeto.

| Capa | Lienzo (vpx) | Visible con cam 0 / 220 / 440 | **Siempre visible** | Qué lleva |
|---|---|---|---|---|
| far (.2) | 544×270 | 10–490 / 32–512 / 54–534 | 54–490 | opaca, cubre TODO (0–270): cielo, montañas, mar |
| mid (.5) | 610×270 | 10–490 / 65–545 / 120–600 | 120–490 | transparente donde se vea far; edificios hasta y=235 |
| near (1) | 720×270 | 10–490 / 120–600 / 230–710 | 230–490 | solo suelo 235–270 y objetos bajos (≤ 20 vpx) en x<110 o x>610 |

**Legibilidad (obligatorio)**
- Los luchadores ocupan 200–470 px (vy 100–235). Ahí: tonos medios u oscuros, contraste bajo, sin blancos puros ni detalles finos brillantes. Lo luminoso e icónico va en **vy 30–100**.
- El marcador tapa vy 0–32 a los lados y vy 10–58 en el centro (vx mid ≈ 285–325 con cam 220). Las siluetas principales deben leerse por debajo o a los lados.
- `animar` se dibuja sobre el suelo pero detrás de los luchadores. En vy 100–235, partículas pequeñas (≤ 6 px) y alfa ≤ .7.
- Sin marcas, logotipos, textos, carteles políticos ni personas reconocibles. Figurantes: solo `u.espectador`, máximo 3.
- Nada de `Math.random` ni `Date` por cuadro: todo es función de `t` (frames, 60/s) e índices, con `u.hash01(n)`. ≤ 200 `fillRect` por cuadro. Nada de `getImageData`, `toDataURL`, `ctx.filter`, imágenes ni degradados suaves (rompen el estilo píxel).
- Si usas `save()` dentro de una función, ciérralo con `restore()`.

### 1.1 Utilidades: `var u = BL.escenarios.util`
`c` = contexto de capa (`far`, `mid`, `near`). Medidas en vpx enteros. Colores hex.

| Firma | Hace |
|---|---|
| `u.FAR_W, u.MID_W, u.NEAR_W, u.VH, u.SUELO_VY` | 544, 610, 720, 270, 235 |
| `u.px(c, x, y, w, h, col)` | rectángulo |
| `u.elipse(c, cx, cy, rx, ry, col)` | elipse rellena |
| `u.trapecio(c, xTop, wTop, yTop, xBot, wBot, yBot, col)` | trapecio; x = borde izquierdo de cada base; `wTop=0` es un triángulo |
| `u.linea(c, x0, y0, x1, y1, col, grosor=1)` | línea |
| `u.vano(c, x, yTop, w, yBase, col, colBorde)` | puerta o arco de medio punto; `colBorde` (opcional) pinta un marco de 2 |
| `u.muro(c, x, y, w, h, {tonos:[..], junta, luz, sombra, alto:10, ancho:16, semilla})` | muro de piedras irregulares |
| `u.cielo(c, w, y0, y1, [colores])` | bandas con tramado, de arriba abajo (sirve para mar) |
| `u.nube(c, x, y, w, h, cTop, cMid, cBot)` | nube (w ≥ 40, h ≥ 11) |
| `u.cordillera(c, w, baseY, semilla, amp, paso, cLit, cMid, cShad, nieveY)` | cerros aleatorios desde x=0 hasta w; `nieveY` = y por encima de la cual hay nieve, o `null` |
| `u.follaje(c, cx, cy, rx, ry, semilla, cDark, cMid, cLit)` | mata o copa |
| `u.tejado(c, x, y, w, h, cBase, cLit, cDark)` | tejas o paja |
| `u.palmera(c, x, baseY, alto, curva, cTronco, cTroncoLit, cHojaDark, cHojaLit)` | palmera; `curva` ± inclina |
| `u.farol(c, x, yTop, baseY, cHierro, cLuz, cHalo)` | farol de poste |
| `u.suelo(c, w, y0, y1, vx, {base, alt, linea, borde, luz, estilo, filas:8, pasoX:26, semilla})` | suelo en perspectiva. `estilo`: `adoquin`, `sillar` (ajedrez), `mosaico`, `azulejo`, `totora` (sirve de paja, hierba y arena), `tablas` |
| `u.espectador(ctx, xPant, yPant, ropa, pelo, acento, fase, estilo)` | figurante de 34 px de alto, **en px de pantalla**, solo en `animar`; `yPant` ≈ 412; `fase` = `t*.06`; `estilo`: `''`, `'anima'`, `'sombrero'`, `'lee'` |
| `u.crearRng(semilla)` → `fn()` 0..1 · `u.hash01(n)` 0..1 · `u.clamp(v, a, b)` | azar repetible |

### 1.2 Plantilla `js/sedes/<id>.js`
```js
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  function construir(far, mid, near) {
    // FAR: opaca de 0 a 270
    u.cielo(far, u.FAR_W, 0, 150, ['#1d3f7a', '#3a6ea8', '#7fb0cc', '#e6c79a']);
    px(far, 0, 150, u.FAR_W, u.VH - 150, '#4c5468');
    u.cordillera(far, u.FAR_W, 180, 11, 50, 30, '#7d8aa0', '#66748c', '#4f5c74', null);
    // MID: transparente arriba; los edificios llegan a SUELO_VY
    px(mid, 180, 80, 250, u.SUELO_VY - 80, '#6b5a48');
    u.vano(mid, 290, 150, 30, u.SUELO_VY, '#241a18', '#8c7860');
    // NEAR: suelo completo
    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#6e6258', alt: '#5e534b', linea: '#3a332f', borde: '#8c7d6e', luz: '#7f7265',
      estilo: 'adoquin', filas: 8, pasoX: 26, semilla: 5
    });
  }

  function lejos(ctx, t, cam, inten, x) {
    // nube a la deriva, por delante de los cerros y detrás de los edificios
    var nx = x.far + (t * .2) % 1160 - 80;
    ctx.fillStyle = 'rgba(255,250,235,.6)';
    ctx.fillRect(Math.round(nx), 120, 70, 8);
  }

  function animar(ctx, t, cam, inten, x) {
    // luz que late en el vano (vx 305, vy 170 de la capa mid)
    var a = .16 + .08 * Math.sin(t * .1);
    ctx.fillStyle = 'rgba(255,196,96,' + a.toFixed(2) + ')';
    ctx.fillRect(x.mid + 305 * 2 - 20, 170 * 2 - 20, 40, 40);
    // motas deterministas
    ctx.fillStyle = 'rgba(248,226,166,.5)';
    for (var i = 0; i < 8; i++) {
      var mx = (u.hash01(i * 7) * 1000 + t * (.5 + (i % 3) * .2)) % 1000 - 20;
      ctx.fillRect(Math.round(mx), Math.round(180 + u.hash01(i * 13) * 240 + Math.sin(t * .05 + i) * 8), 4, 2);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    ctx.globalAlpha = .36;
    ctx.fillStyle = '#1c1618';
    ctx.fillRect(0, 526, 960, 14);
  }

  BL.escenarios.registrar('ID', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#1a1622', alfa: .24 } });
})();
```

---
## 2. Fichas de arte (posiciones en vpx de su capa)

Las composiciones condensan el lugar: se acercan elementos reales para que quepan, con luz y colores de videojuego.

### 2.1 lima — Plaza Mayor de Lima
**Hora:** atardecer dorado con garúa alta. **Suelo:** baldosa clara de plaza.
- **far:** cielo 0–175 en bandas violeta → salmón → ámbar. Cerro San Cristóbal (cónico, x 70–200, cima y 104) con cruz pequeña y lucecitas. Techos lejanos planos en y 165–190. Base oscura hasta 270.
- **mid (protagonista): Catedral**, x 200–420, base 235. Cuerpo de piedra ocre-gris y 112–235; frontón y portada central en tres calles x 280–340 con puerta `vano` (x 298, w 24, y 178) y dos puertas laterales; hornacinas oscuras. **Dos torres** de 38 de ancho en x 204 y x 378, de y 58 a 112, con cuerpo de campanas (vano oscuro) y **chapitel gris pizarra** en trapecio hasta y 34. Izquierda, **Palacio Arzobispal**, x 60–196, y 122–235: fachada crema apagada, **dos grandes balcones de cajón de madera oscura** (52×40, celosía de líneas) en y 142, portada central. Derecha, x 430–610, y 126–235: **edificio amarillo ocre con portales** (arcos w 22 cada 32) y balcones de cajón.
- **mid, delante:** **pileta de bronce** en x 305, base ancha 64 en y 222–235, dos tazas y remate pequeño hasta y 168, en verde bronce oscuro. Palmeras altas en x 176 y x 446 (alto 130). Faroles en x 130 y x 484.
- **near:** `mosaico`; bancas bajas de mármol en x 30 y x 650.
- **Paleta:** cielo `#2a1d4a #5a2f62 #a34c5e #dd7c50 #f3b765` · piedra `#8f7d66 #6e5f50 #b09a7c` · pizarra `#4a4f5e` · cedro `#4a2c1e #6b432c` · ocre `#96702f #6d5024` · bronce `#3c5148 #587264` · suelo `#6f6258 #5d524b #3b332f`
- **Animaciones:** (1) agua de la pileta en arcos y gotas; (2) bandada de palomas que cruza las torres; (3) ventanas y faroles que laten; (4) dos figurantes en x 150 y 470.
- **Velo:** `#1e1524`, .26

### 2.2 trujillo — Chan Chan, palacio Nik An
**Hora:** media tarde, sol costeño lateral. **Suelo:** tierra apisonada.
- **far:** cielo celeste arenoso 0–150. Sol pálido en x 420, y 60. Cerros áridos (`cordillera` baseY 172, amp 40, sin nieve) y, a la izquierda, x 0–190, franja de mar en y 150–166 con reflejos. Murallas de adobe erosionadas en y 160–185, borde superior irregular.
- **mid (protagonista): muralla de la plaza ceremonial**, x 0–610, y 118–235, coronación redondeada. **Vano de acceso** central x 282–328 a cielo abierto (deja ver far hasta y 190, con rampa detrás). Dos **figuras-guardián de madera** genéricas, sencillas, a cada lado del vano (10×30). **Frisos en relieve:** banda superior y 126–142 de **olas/peces** en zigzag; zócalo y 196–222 con **hilera de animalitos de cola alzada** (12×10, mirando al centro, cada 18) entre dos líneas horizontales. A los lados, x 20–130 y x 480–590, paño más alto (y 92) con **red de rombos** calada (rombos 12×12, hueco oscuro).
- **mid, detalle:** dos **caballitos de totora** apoyados en vertical en x 150 y x 168 (8×54, punta curva); cántaros chimú negros en x 452.
- **near:** `totora` en tonos tierra, `linea` casi igual a `base`; montículos de adobe bajos en los extremos.
- **Paleta:** cielo `#3f86b5 #74aac6 #aecbcb #e8d6a8` · adobe claro `#b58f5c` (solo sobre y 118) · adobe `#8c6b43 #75583a #5a432e` · hueco `#33261d` · totora `#8f8350` · mar `#3d7488` · suelo `#8a6c48 #7a5f40 #665036`
- **Animaciones:** (1) polvo y arena a ras de suelo hacia la derecha; (2) gallinazos planeando en círculos; (3) destellos del mar (en `lejos`); (4) sombra de nube que barre la muralla, alfa ≤ .12.
- **Velo:** `#241a18`, .24

### 2.3 piura — Playa de Máncora
**Hora:** ocaso encendido. **Suelo:** arena húmeda.
- **far:** cielo 0–140 turquesa oscuro → coral → amarillo. **Sol grande** (radio 24) en x 300, y 118, con cortes horizontales. Mar y 140–215 en bandas con reflejo vertical del sol. Punta con acantilado ocre a la derecha, x 400–544, y 104–145, y **faro** blanco liso en x 452, y 66–104 (licencia: silueta genérica). Arena 215–270.
- **mid:** orilla de arena desde y 206 (transparente por encima). **Tres botes de pesca** varados o fondeados: x 150–215, x 330–385 y x 420–470, cascos de color apagado, mástil corto, y 186–222. **Ramada** de caña a la izquierda, x 20–118, techo y 148, postes y hamaca. **Palmeras** en x 128 (alto 140, curva 16), x 505 (alto 128, curva −14) y x 560 (alto 150). Tablas de surf clavadas en x 96, 104 y 112, sin logotipos. Cerca baja de palos en x 480–600.
- **near:** `totora` color arena, `linea` ≈ `base`; huellas, conchas, algas en los extremos.
- **Paleta:** cielo `#1f4f7a #3f7f96 #d9786a #f39a5c #ffd27a` · sol `#fff0b0 #ffc85e #f08a4c` · mar `#1c5570 #2a7486 #4a9494` · acantilado `#7a5a44 #5c4436` · madera `#46311f #6a4a30` · hojas `#1e3a2a #34603a` · suelo `#9a7c56 #8a6e4c #7d6344`
- **Animaciones:** (1) olas con espuma que avanzan y se retiran (en `lejos`); (2) reflejo del sol titilando (en `lejos`); (3) pelícanos en fila; (4) hamaca meciéndose; (5) botes que cabecean 1–2 px si se dibujan en `lejos`.
- **Velo:** `#1c1a2a`, .20

### 2.4 cusco — Machu Picchu
**Hora:** amanecer con neblina. **Suelo:** terraza de hierba con borde de piedra.
- **far (protagonista): Huayna Picchu**, pico empinado y redondeado en x 330, cima y 44, base x 235–430 en y 190: ladera izquierda iluminada, derecha en sombra, manchas verdes. A su izquierda el pico menor **Huchuy Picchu**, x 215–265, cima y 112. Cordillera azulada detrás (baseY 170, amp 60) y cielo 0–170 de azul frío a rosa y oro. Rayos de sol diagonales sutiles desde la izquierda.
- **mid: ciudadela** en dos masas que dejan libre x 235–400 hasta y 178. **Izquierda**, x 0–235: andenes escalonados (6 escalones de 14 de alto, muro de piedra + hierba) de y 235 a y 130, con dos **recintos de hastial triangular sin techo** (x 60 y x 130, ventanas trapezoidales oscuras) y una **casa con techo de paja** en x 180. **Derecha**, x 400–610: muro del **Templo de las Tres Ventanas** (tres vanos trapezoidales, x 430–520, y 168–205), más recintos, y arriba en x 560, y 118 la piedra **Intihuatana** en silueta. Centro: plaza verde y 200–235 con muro bajo.
- **near:** `totora` en verdes (hierba); borde superior de piedra; matas de ichu en los extremos.
- **Paleta:** cielo `#24406e #4a6f9c #8fa8bc #e2b9a0 #f6d9a0` · montañas `#3f5f58 #2f4a48 #5d7f66` · lejanas `#6f87a0 #5b7390` · piedra `#77756c #625f58 #4c4a46`, luz `#918e82`, junta `#33322f` · hierba `#4d6a3a #3f5832 #5f7d44` · paja `#7d6a40`
- **Animaciones:** (1) jirones de neblina que cruzan delante del Huayna Picchu (en `lejos`, bandas alfa .15–.35); (2) **dos llamas** en los andenes (x 90, y 176 y x 470, y 214) que mueven cuello y orejas; (3) cóndor en círculo lento; (4) briznas al viento en `frente`.
- **Velo:** `#141c22`, .22

### 2.5 arequipa — Plaza de Armas, Catedral y Misti
**Hora:** mañana de cielo limpísimo. **Suelo:** ajedrez de sillar y laja.
- **far (protagonista): volcán Misti**, cono simétrico de cima x 372, y 40, base x 230–520 en y 170; ladera izquierda clara, derecha en sombra, nieve solo en la cumbre (y 40–62) con lenguas. A la izquierda **Chachani**, macizo ancho y dentado x 0–210, cimas y 84–100, con nieve. Cielo azul intenso 0–170.
- **mid: Catedral de sillar**, x 70–540, cuerpo largo y bajo y 128–235: pilastras cada 34, tres portadas en `vano`, cornisa y balaustrada clara en y 120–128. **Dos torres** de 34 de ancho en x 150 y x 426, de y 62 a 120, con campanario de vanos oscuros y **aguja escalonada** hasta y 40. La cima del Misti debe verse entre las dos torres con cam 0, 220 y 440 (compruébalo). A los lados, x 0–66 y x 544–610, **portales de dos pisos** (arcos w 20).
- **mid, delante:** **pileta** de tres tazas en x 305, y 176–235, con figurita genérica de duende trompetero (4×8). Palmeras en x 112 y x 498 (alto 110). Faroles en x 200 y x 410. Geranios rojos.
- **near:** `sillar`.
- **Paleta:** cielo `#17509c #2f74bd #5b9ad2 #a3cbe6 #dbe6ec` · Misti `#7f7688 #5a546c #46425a` · nieve `#f2f6fb #bccadf` · sillar alto `#ded8cf #c4bdb6` (solo sobre y 100) · sillar en zona de lucha `#8f8a94 #757080 #5c5868` · vanos `#2a2838` · geranio `#b0404a` · suelo `#6a6572 #4c4858 #322f3d`
- **Animaciones:** (1) agua de la pileta; (2) nube lenticular que roza la cumbre (en `lejos`); (3) palomas que alzan vuelo; (4) campanas que oscilan cada 600 f; (5) pétalos de geranio.
- **Velo:** `#1a182c`, .28

### 2.6 puno — Islas flotantes de los Uros
**Hora:** mediodía de altura, luz nítida. **Suelo:** totora trenzada.
- **far:** cielo cobalto 0–130 con nubes muy blancas. Cordillera nevada baja en el horizonte (baseY 142, amp 34, `nieveY` 122). **Lago** y 140–240 en azules con bandas; totorales verdes en manchas y 150–160.
- **mid:** transparente sobre y 180 salvo objetos; franja de lago visible hasta y 205 y plataforma de totora desde ahí. **Balsa de totora de doble cabeza de puma** (protagonista), x 330–480: casco amarillo tostado de proas curvadas hacia arriba (altura y 140–214), cabezas felinas geométricas en los extremos, toldillo central. **Tres casas de totora**: x 40–100 y x 112–165 (techo a dos aguas de paja, puerta oscura) y x 520–585; cimas y 150. **Mirador** de troncos y totora en x 205–235, y 96–206. Arco de totora en x 270. Hileras de textiles colgados en x 180–260, y 172, de colores apagados.
- **near:** `totora`, filas 8.
- **Paleta:** cielo `#0f3f8c #1f5fae #4a8fcb #a4cfe4` · nieve `#f0f5fa` · lago `#174a7c #1f5e92 #2f78a4 #4b93b2` · totora `#a08a4c #857140 #665632`, luz `#b8a262` · junco verde `#4f6b3a #3c5430` · textiles `#8c3550 #33607c #a0632e` · suelo `#8f7a45 #7d6a3c #6b5a34`
- **Animaciones:** (1) balsa que cabecea 2 px (dibújala en una capa propia en `lejos` o anima solo reflejos bajo ella); (2) destellos y ondas del lago (en `lejos`); (3) humito de cocina en x 105; (4) textiles que ondean; (5) aves del lago.
- **Velo:** `#14202c`, .20

### 2.7 huancayo — Parque de la Identidad Huanca
**Hora:** mañana tibia de valle. **Suelo:** canto rodado en dibujo.
- **far:** cielo celeste 0–150 con nubes. **Nevado Huaytapallana** al fondo, x 150–420, tres cumbres anchas (y 78, 66, 84) con glaciar. Colinas verdes y doradas del valle del Mantaro (baseY 190, amp 30) con chacras en parches. Hilera de eucaliptos en y 160–190.
- **mid (protagonista): mate burilado gigante**, calabaza en x 305: cuerpo `elipse` 44×40 centrado en y 142, cuello corto hasta y 92, sobre pedestal de piedra y 182–235. Fondo miel con **bandas buriladas** de grecas, espirales, flores y casitas en marrón (líneas de 1). A los lados, **arquerías y muros de piedra de canto** (`muro` con tonos cálidos, alto 7, ancho 9): x 30–230 y x 380–590, y 165–235, con **torrecillas cilíndricas de techo cónico de piedra** en x 60, x 220, x 390 y x 560 (y 122–235). Pérgola de troncos en x 100–200. Puentecito y espejo de agua en x 420–520, y 220.
- **mid, plantas:** `follaje` con retama amarilla y cantutas; queñual en x 20 y x 598.
- **near:** `mosaico` de cantos con motivos.
- **Paleta:** cielo `#2f7cb8 #62a6d0 #a6d0de #ecdfb8` · nevado `#eef4f8 #a9bfd4 #6d86a0` · valle `#6f8a48 #8f9a50 #56703e` · mate `#b0793a #8c5a2a #5a3518` (de y 100 abajo, usar los dos últimos como fondo) · piedra `#7f7466 #6a6055 #564d45`, luz `#968a78`, junta `#38322d` · retama `#b89a32` · suelo `#75695c #645a4f #433c35`
- **Animaciones:** (1) guirnaldas de banderines sobre las torrecillas, y 112; (2) nubes con sombra sobre el nevado (en `lejos`); (3) agua con ondas y brillo; (4) mariposas y pétalos de retama; (5) dos figurantes con `'sombrero'`.
- **Velo:** `#1f1c1c`, .24

### 2.8 iquitos — Malecón Tarapacá
**Hora:** hora azul con lluvia fina y faroles encendidos. **Suelo:** loseta mojada.
- **far:** cielo 0–140 de índigo a naranja quemado en el horizonte, nubarrones. Banda de selva en y 128–150 (copas irregulares). **Río** y 150–235, ancho, con reflejos cálidos. **Casas flotantes y palafitos** tipo Belén en x 330–530, y 146–172: cajas de madera con techo de palma o zinc y ventanas encendidas, sobre troncos.
- **mid:** izquierda, x 0–265: **ex Hotel Palace** (protagonista), esquina redondeada en x 215–265, tres pisos y 70–235, fachada verde agua/crema apagada, **balcones corridos de hierro**, vanos de arco, **franjas de azulejo** azul-blanco-amarillo entre pisos (cuadrícula de 4) y **cupulín** sobre la esquina, y 40–70. Derecha, x 265–610: **balaustrada** del malecón y 200–235 (balaustres cada 8, pilares cada 58), transparente por encima: deja ver río y selva. Faroles de globo en x 300, 400 y 500 (yTop 132). Palmeras en x 455 y x 575. Bancas en x 345.
- **near:** `azulejo` mojado, con reflejos verticales cálidos.
- **Paleta:** cielo `#141a3c #2a2c5a #5a3f66 #b0604e #e59a58` · selva `#14281f #1f3b2a #2d5236` · río `#3f3a4c #544858 #6e564f` · fachada `#5f7f74 #4c675f #8f9a86` (la clara solo sobre y 100) · azulejo `#2f5f8c #b8b89a #a88436` · hierro `#1c2428` · luz `#ffd98a` · suelo `#38444a #2f3a40 #1c2429`
- **Animaciones:** (1) lluvia fina diagonal (40 gotas + 25·`inten`); (2) halos de faroles y su reflejo en el suelo; (3) peque-peque que cruza el río (en `lejos`); (4) ondas en charcos; (5) relámpago lejano muy tenue cada ~900 f, alfa ≤ .12 y sin parpadeo rápido; (6) helechos en `frente`.
- **Velo:** `#101a22`, .22

---
## 3. Contrato de música

```js
BL.audio.registrarPista('sede_<id>', {
  bpm: 120,      // pulsos por minuto
  pulso: 6,      // pasos por pulso: 6 en 6/8 (compás = 12 pasos) · 4 en 2/4 (compás = 8) y en 4/4 (compás = 16)
  steps: 384,    // 32 compases: 384 en 6/8 · 256 en 2/4 · 512 en 4/4
  loop: true,
  fn: function (s, t, d, bus) {}   // paso s (0..steps-1), hora exacta t (s), duración de un paso d (s), destino bus
});
```
- Un paso es siempre una **semicorchea**. `fn` programa lo que **empieza** en ese paso; nunca usa `setTimeout` ni guarda estado entre llamadas.
- El bucle debe enlazar: el compás 32 lleva a la tónica del compás 1 (dominante o redoble).
- Melodías **originales**: componer desde la semilla de cada ficha; no citar ni parafrasear canciones, ni usar nombres de temas en el código.
- Máximo ~6 notas simultáneas por paso. Volúmenes: melodía .10–.14, segunda voz .05–.08, acompañamiento .035–.06 por nota, bajo .16–.22, percusión 0..1 (ya equilibrada).
- Melodía entre C4 y C6; bajo entre E2 y G3. Cada sección debe distinguirse por melodía, instrumento o densidad.

### 3.1 Utilidades: `var a = BL.audio.util`

**Escritura (sin sonido; se pueden usar al cargar el archivo)**

| Firma | Hace |
|---|---|
| `a.linea(texto, pasosCompas)` | convierte notas en línea. Ficha `NOTA:pasos`; `-:2` silencio; `C5+E5:2` acorde; `\|` separa compases. **Avisa en consola si un compás no suma `pasosCompas`** |
| `a.tocar(linea, s, d, function (m, dur) {})` | llama a la función por cada nota que empieza en `s`; repite la línea en bucle; `m` midi, `dur` segundos |
| `a.golpe('X..x..o.....', s)` | patrón rítmico: `X`=1, `x`=.6, `o`=.3, `.`=0; se repite |
| `a.acorde('Am', octava=3)` | `[midi…]`. Calidades: mayor, `m`, `7`, `m7`, `maj7`, `dim`, `5` |
| `a.nota('F#4')`, `a.fMidi(midi)` | midi · frecuencia en Hz |

Notas con letra inglesa y octava (`C D E F G A B`, `#`, `b`; `A4` = 440 Hz).

**Instrumentos**, todos `(bus, t, midi, durSeg, vol)`: `guitarra`, `bajo`, `charango`, `arpa`, `electrica`, `organo`, `quena`, `zampona`, `saxo`, `clarinete`, `violin`, `metal`. Eco: `a.eco(a.electrica, bus, t, midi, dur, vol, separacionSeg, repeticiones, caida)`.

**Percusión**, todas `(bus, t, vol)`: `cajonGrave`, `cajonAgudo`, `bombo`, `tarola`, `platillo`, `chajchas`, `guiro(bus,t,vol,largo)`, `conga(bus,t,vol,aguda)`, `timbal`, `cencerro`, `palmas`, `quijada`. No llamar con vol 0.

**Bajo nivel:** `a.oscNota(bus, tipo, f0, f1, t, dur, vol, ataque)` · `a.ruidoNota(bus, t, dur, vol, frec, filtro, q)` · `a.voz(bus, {tipo, f, t, dur, vol, a, r, s, lp, lp2, q, vib, vibHz, desde})` (ataque, relajación, sostén 0..1, corte inicial y final en Hz, vibrato en cents, deslizamiento inicial en semitonos).

### 3.2 Plantilla `js/musica/<id>.js`
```js
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 8; // pasos por compás (2/4)

  // 32 compases = 4 secciones de 8; un acorde por compás
  var ACORDES = ('Am Am C C E7 E7 Am Am ' + 'F F C C E7 E7 Am Am ' +
    'Am Am C C E7 E7 Am Am ' + 'F C E7 Am F C E7 E7').split(' ').map(function (n) { return a.acorde(n, 3); });
  // melodía por sección (8 compases, o 4 que se repiten)
  var MEL = [
    a.linea('A4:4 C5:2 E5:2 | D5:2 C5:2 A4:4 | G4:4 C5:4 | E5:2 D5:2 C5:4 | B4:4 G#4:4 | B4:2 D5:2 B4:4 | C5:2 B4:2 A4:4 | A4:6 -:2', C),
    a.linea('F5:4 E5:4 | C5:4 A4:4 | E5:2 D5:2 C5:4 | G4:8 | B4:4 E5:4 | D5:2 B4:2 G#4:4 | A4:8 | -:8', C)
  ];

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3, ac = ACORDES[cmp], v;
    a.tocar(MEL[sec & 1], s % (8 * C), d, function (m, dur) {
      (sec < 2 ? a.quena : a.violin)(bus, t, m, dur, .12);
      if (sec === 3) a.charango(bus, t, m - 12, dur, .05);
    });
    if (st === 0) a.bajo(bus, t, ac[0] - 12, d * 3, .2);
    if (st === 4) a.bajo(bus, t, ac[2] - 12, d * 3, .16);
    if (a.golpe('..x...xx', s)) ac.forEach(function (m, i) { a.charango(bus, t + i * .008, m + 12, d * 1.5, .04); });
    if ((v = a.golpe('X...x...', s))) a.bombo(bus, t, v);
    if ((v = a.golpe('..x.o.xo', s))) a.chajchas(bus, t, v);
    if (cmp % 8 === 7 && st >= 4) a.tarola(bus, t, .3 + st * .06); // cierre de sección
  }

  BL.audio.registrarPista('sede_ID', { bpm: 112, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
```

---
## 4. Fichas musicales
Forma común: 4 secciones de 8 compases. Las semillas fijan carácter y registro: son originales, se desarrollan y varían, no se repiten sin más 8 veces. Acordes: uno por compás, separados por `·`.

### 4.1 `sede_lima` — festejo
6/8, bpm 120, `pulso:6`, 384 pasos. **La menor** (menor armónica).
- **A** (1–8) Am·Am·E7·E7·E7·E7·Am·Am — guitarra con bordón, melodía en guitarra. **B** (9–16) Dm·Dm·Am·Am·E7·E7·Am·A7 — llamada (guitarra) y respuesta (clarinete como "coro"). **C** (17–24) F·G·C·C·E7·E7·Am·Am — solo **cajón, quijada, palmas y bajo** los 4 primeros, luego entra melodía. **D** (25–32) = B con octavas; el compás 32 es corte en E7.
- **Ritmo:** cajón grave `X.....x.x...`, agudo `..x.x..x..xo`; quijada en el paso 0 cada 2 compases; cencerro `x..x..x..x..`; palmas `......X.....`. Bajo: 0 (fundamental), 6 (quinta), 10 (sensible hacia el siguiente).
- **Timbres:** `guitarra`, `bajo`, `clarinete`, `cajonGrave/Agudo`, `quijada`, `cencerro`, `palmas`.
- **Semilla:** `E5:2 E5:2 D5:2 C5:4 A4:2 | -:2 C5:2 B4:2 A4:6 | G#4:2 B4:2 D5:2 E5:4 D5:2 | B4:4 G#4:2 E4:6`

### 4.2 `sede_trujillo` — marinera norteña
6/8 contra 3/4 (hemiola), bpm 108, `pulso:6`, 384 pasos. **Do mayor** con giros a La menor.
- **A** (1–8, primera) C·G7·G7·C·C·G7·G7·C. **B** (9–16) F·C·G7·C·E7·Am·E7·Am. **C** (17–24, segunda, más brillante) = A con contracanto. **D** (25–32, fuga) F·C·E7·Am·F·C·G7·G7, todo el conjunto y zapateo de tarola.
- **Ritmo:** tarola de banda `X.xx.xX.x.x.`, bombo `X.....x.....`, platillo en 6; en los compases pares, bajo en **3/4** (pasos 0, 4, 8) y en los impares en 6/8 (0, 6): esa alternancia es la seña del género. Redoble de tarola en los compases 8, 16, 24 y 32.
- **Timbres:** `metal` a dos voces en terceras, `clarinete` en contracanto, `guitarra` en rasgueo `..x.x...x.x.`, `bajo`, `tarola`, `bombo`, `platillo`, `cajonAgudo`.
- **Semilla:** `G4:2 C5:2 E5:2 G5:4 E5:2 | F5:4 D5:4 B4:4 | D5:2 F5:2 D5:2 B4:4 G4:2 | C5:6 E5:4 -:2`

### 4.3 `sede_piura` — tondero
6/8, bpm 124, `pulso:6`, 384 pasos. **Re menor ↔ Fa mayor** (vaivén menor–relativo mayor, típico del género).
- **A** (1–8, glosa) Dm·Dm·A7·A7·Dm·Dm·A7·Dm — guitarra sola con bordón y cajón suave. **B** (9–16, dulce) F·F·C7·C7·F·F·A7·Dm. **C** (17–24) Bb·F·A7·Dm·Bb·F·A7·Dm. **D** (25–32, fuga) Dm·C7·F·A7·Dm·C7·A7·A7, notas cortas y repetidas, palmas a tope.
- **Ritmo:** bordón de guitarra grave `X..x..x.x...`; golpe seco (`cajonGrave`) `X.....X..x..`, agudo `..xx..x...xx`; palmas `X..x..X..x..` solo en B y D; `conga` grave como calabaza en 0 y 8.
- **Timbres:** `guitarra` (melodía y bordón), `arpa` en B, `bajo`, `violin` doblando en D, `cajon`, `palmas`, `conga`.
- **Semilla:** `D5:2 C#5:2 D5:2 F5:4 D5:2 | A4:6 D5:4 -:2 | C#5:2 E5:2 G5:2 F5:4 E5:2 | E5:2 C#5:4 A4:6`

### 4.4 `sede_cusco` — huayno cusqueño
2/4, bpm 112, `pulso:4`, 256 pasos. **Mi menor pentatónica** (E G A B D).
- **A** (1–8) Em·Em·G·G·D·G·Em·Em — quena sola, arpa y bombo. **B** (9–16) G·G·D·D·G·Bm·Em·Em — quena y violín en terceras. **C** (17–24) C·G·D·G·C·G·Bm·Em — charango en trémolo lleva la melodía. **D** (25–32, fuga) Em·G·D·Em·Em·G·Bm·Em — todos, una octava arriba.
- **Ritmo:** célula de huayno **corchea + dos semicorcheas** `X.xx X.xx`; bajo de arpa en 0 y 4 (fundamental–quinta); charango a contratiempo `..xx..xx`; bombo `X...x...`; chajchas `..x...x.`.
- **Timbres:** `quena`, `violin`, `charango`, `arpa`, `bajo`, `bombo`, `chajchas`. Quena con `eco` (sep 3 pasos, 1 repetición, .3): valle amplio.
- **Semilla:** `B4:2 D5:1 E5:1 G5:2 E5:2 | D5:1 E5:1 D5:1 B4:1 A4:4 | G4:2 A4:1 B4:1 D5:2 B4:2 | A4:1 B4:1 G4:2 E4:4`

### 4.5 `sede_arequipa` — pampeña
Variante arequipeña del huayno, 2/4, bpm 100, `pulso:4`, 256 pasos. **La menor** con paso al relativo; melancolía de yaraví que se vuelve baile.
- **A** (1–8, aire de yaraví: notas largas) Am·Am·C·C·E7·E7·Am·Am. **B** (9–16) F·F·C·C·E7·E7·Am·Am. **C** (17–24) C·G7·C·C·Dm·E7·Am·Am — entra el baile pleno. **D** (25–32, fuga) F·C·E7·Am·F·C·E7·E7.
- **Ritmo:** guitarra con bajo caminado (pasos 0, 2, 4, 6) y rasgueo `..x...xx`; en A sin percusión salvo bombo en 0; en C y D bombo `X..xX...`, tarola `..x.x.xx`.
- **Timbres:** **dos `guitarra` en terceras o sextas** (melodía), `charango` rasgueado, `bajo`, `quena` en C, `metal` suave (.07) en D, `bombo`, `tarola`.
- **Semilla:** `E5:6 D5:1 C5:1 | B4:2 C5:2 A4:4 | G4:2 C5:2 E5:3 D5:1 | C5:8`

### 4.6 `sede_puno` — sikuri
2/4, bpm 104, `pulso:4`, 256 pasos. **La menor pentatónica** (A C D E G). Sin rasgueos ni acordes completos: masa de vientos en **octavas y quintas paralelas**.
- **A** (1–8) motivo grave, solo sikus y bombos. **B** (9–16) sube una quinta. **C** (17–24) pregunta–respuesta marcada, bombo doblado y platillo. **D** (25–32) tema A a tres octavas, tarola y platillos.
- **Centros por compás** (bajo): A·A·C·C·G·G·A·A en A y D; C·C·G·G·D·E·A·A en B y C.
- **Ritmo:** **diálogo ira/arca**: las notas alternan entre dos grupos (índice par: vol .12; impar: .09 y `oscNota` 'sine' una quinta arriba a .03). Bombo de paso marcial `X...X.x.`, segundo bombo `....x...`; tarola `x.xxx.xx` en C y D; platillo en 0 cada 2 compases.
- **Timbres:** `zampona` en 3 registros (melodía, −12, +7 suave), `bombo`, `tarola`, `platillo`, `chajchas`. `bajo` muy leve (.08).
- **Semilla:** `A4:2 C5:2 D5:2 C5:2 | E5:4 D5:2 C5:2 | A4:2 G4:2 A4:2 C5:2 | A4:6 -:2`

### 4.7 `sede_huancayo` — huaylarsh
2/4, bpm 138, `pulso:4`, 256 pasos. **Re menor pentatónica** (D F G A C) con relativo Fa. La más veloz y festiva.
- **A** (1–8) Dm·Dm·F·F·C·F·Dm·Dm. **B** (9–16) F·F·C·C·F·A7·Dm·Dm. **C** (17–24, zapateo) Dm·F·Dm·F·C·F·A7·Dm — 4 compases casi solo de percusión y frases cortas de clarinete. **D** (25–32, fuga) F·C·F·Dm·F·C·A7·Dm, todos.
- **Ritmo:** bajo y bombo en 0 y 4 (`X...X...`); **zapateo** de tarola y palmas `X.xxX.x.`; arpa a contratiempo `..x...x.`; platillo en 0 de cada sección.
- **Timbres:** **dos `saxo` en terceras** (melodía), `clarinete` agudo con mordentes, `violin` en B, `arpa`, `bajo`, `bombo`, `tarola`, `palmas`.
- **Semilla:** `A4:1 C5:1 D5:2 F5:2 D5:2 | C5:1 D5:1 C5:1 A4:1 G4:2 A4:2 | F4:1 G4:1 A4:2 C5:2 A4:2 | G4:1 A4:1 F4:2 D4:4`

### 4.8 `sede_iquitos` — cumbia amazónica
4/4, bpm 104, `pulso:4`, 512 pasos. **Sol menor** (pentatónica con cromatismos de paso).
- **A** (1–8) Gm·Gm·F·F·Eb·Eb·D7·Gm — guitarra eléctrica con eco. **B** (9–16) Bb·Bb·F·F·Gm·Gm·D7·Gm — responde el órgano. **C** (17–24) Cm·Gm·Cm·Gm·Eb·F·D7·D7 — solo de guitarra con trémolo en semicorcheas. **D** (25–32) = A con guitarra y órgano en terceras; corte de timbal en el 32.
- **Ritmo:** güiro `X.xxX.xxX.xxX.xx` (en X, `largo`); conga `....x...x.....xx` (aguda en 14 y 15); bajo de cumbia en 0, 8 y 12 (fundamental, quinta, octava); órgano a contratiempo en 4 y 12, acorde corto; bombo en 0 y 8; cencerro `x...x...x...x...` solo en C y D.
- **Timbres:** `electrica` con `eco` (sep 3 pasos, 2 repeticiones, .35), `organo`, `bajo`, `guiro`, `conga`, `timbal`, `cencerro`, `bombo`.
- **Semilla:** `G4:2 Bb4:2 D5:3 C5:1 Bb4:2 C5:2 A4:2 Bb4:2 | G4:6 -:2 D5:2 C#5:1 C5:1 Bb4:4 | A4:2 C5:2 F5:3 Eb5:1 D5:2 C5:2 A4:4 | C5:2 A4:2 F4:8 -:4`

---
## 5. Lista de comprobación
1. `node --check` del archivo. Solo se creó ese archivo.
2. Con `index.html?debug=1`, en consola: `BL.prueba.irA('combate',{p1:'alex',p2:'matt',sede:'lima'})`. `BL.escenarios.registradas()` y `BL.audio.pistas()` incluyen la sede y no hay `console.warn`.
3. Fondo: sin huecos con el jugador en ambos extremos (cámara 0, 220 y 440); el lugar se reconoce en 1 segundo; los dos luchadores se leen; ≥ 2 animaciones; nada salta al repetirse.
4. Música: 32 compases, enlace limpio, compases que suman (sin avisos de `linea`), el género se reconoce por el ritmo.
