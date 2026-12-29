"""Recorta las hojas de poses (fondo verde, rejilla 4x3 o 4x4) y genera atlas + js/poses.js."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
HOJAS = RAIZ / "assets_poses"
JUEGO = RAIZ / "juego"
JEFES = ["merlin", "kevin"]  # sin tarjeta: su sprite y retrato salen de la pose de guardia
PITUCOS = ["cinesmero", "porro", "abogado"]  # igual, pero sin la limpieza de verde de los jefes
IDS = ["alex", "gianna", "amigable", "lucho", "sofia", "librero", "francisco", "matt"] + JEFES + PITUCOS
FILAS = {p: 4 for p in PITUCOS}  # el resto, 3; poner 3 si una hoja sale 4x3
# ajuste manual del recorte de la cabeza, en fracciones del alto de la figura (dx, dy)
AJUSTE_CARA = {"merlin": (0.0, 0.0), "kevin": (0.0, 0.0)}
NOMBRES = ["guardia", "andar1", "andar2", "agachado",
           "salto", "golpePrep", "golpe", "patadaPrep",
           "patada", "bloqueo", "golpeado", "caido",
           "esp1", "esp2", "victoria", "saludo"]  # las cuatro últimas, solo en hojas 4x4
ALTO_GUARDIA = 360  # px de la pose de guardia dentro del atlas


def mascara(rgb, con_sombra=False):
    """True donde hay personaje (todo lo que no es el verde del fondo o su sombra)."""
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    fondo = (g > 190) & (r < 130) & (b < 130) & (g - np.maximum(r, b) > 90)
    sombra = (r < 60) & (b < 60) & (g > 85) & (g - np.maximum(r, b) > 55)
    return ~(fondo | sombra) if con_sombra else ~fondo


def componentes(mask):
    """Componentes conexas por tramos horizontales: lista de listas de (y, x0, x1)."""
    padre = []

    def raiz(i):
        while padre[i] != i:
            padre[i] = padre[padre[i]]
            i = padre[i]
        return i

    tramos, anterior = [], []
    for y in range(mask.shape[0]):
        fila = np.concatenate(([0], mask[y].view(np.int8), [0]))
        cortes = np.flatnonzero(np.diff(fila))
        actual = []
        for x0, x1 in zip(cortes[::2], cortes[1::2]):
            i = len(tramos)
            tramos.append((y, x0, x1))
            padre.append(i)
            for j in anterior:
                _, a0, a1 = tramos[j]
                if a0 <= x1 and x0 <= a1:
                    padre[raiz(j)] = raiz(i)
            actual.append(i)
        anterior = actual
    grupos = {}
    for i, t in enumerate(tramos):
        grupos.setdefault(raiz(i), []).append(t)
    return list(grupos.values())


def quitar_halo(rgba):
    """Baja el verde sobrante en los píxeles del borde de la silueta."""
    a = rgba[..., 3] > 0
    p = np.pad(a, 2)
    interior = a.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            interior &= p[2 + dy:p.shape[0] - 2 + dy, 2 + dx:p.shape[1] - 2 + dx]
    borde = a & ~interior
    tope = np.maximum(rgba[..., 0], rgba[..., 2])
    rgba[..., 1] = np.where(borde, np.minimum(rgba[..., 1], tope), rgba[..., 1])


def morfologia(m, r, erosion):
    p = np.pad(m, r)
    res = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            v = p[r + dy:p.shape[0] - r + dy, r + dx:p.shape[1] - r + dx]
            res = res & v if erosion else res | v
    return res


def borrar_grandes(rgba, mask, minimo):
    for comp in componentes(mask):
        if sum(x1 - x0 for _, x0, x1 in comp) >= minimo:
            for y, x0, x1 in comp:
                rgba[y, x0:x1, 3] = 0


def quitar_bloque_negro(rgba, cajas):
    """Borra los rellenos casi negros grandes junto a los puños (los contornos finos se quedan)."""
    h, w = rgba.shape[:2]
    zona = np.zeros((h, w), bool)
    for x0, x1, y0, y1 in cajas:
        zona[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = True
    negro = (rgba[..., 3] > 0) & (rgba[..., :3].max(-1) < 24) & zona
    macizo = morfologia(morfologia(negro, 2, True), 3, False) & negro
    borrar_grandes(rgba, macizo, 80)


def quitar_sombra_gris(rgba):
    """Borra la sombra gris plana dibujada bajo las suelas (franja inferior del cuadro).

    La sombra limita con el fondo; los brillos grises de las botas tienen contorno oscuro.
    """
    c = rgba[..., :3].astype(int)
    alfa = rgba[..., 3] > 0
    abajo = np.zeros(alfa.shape, bool)
    abajo[int(alfa.shape[0] * .9):] = True
    gris = alfa & abajo & (c.max(-1) - c.min(-1) <= 14) & (c.min(-1) >= 46) & (c.max(-1) <= 86)
    junto = morfologia(~alfa, 3, False)
    for comp in componentes(gris):
        area = sum(x1 - x0 for _, x0, x1 in comp)
        fuera = sum(int(junto[y, x0:x1].sum()) for y, x0, x1 in comp)
        if area >= 60 and fuera >= area * .06:
            for y, x0, x1 in comp:
                rgba[y, x0:x1, 3] = 0
    # rebordes de la sombra: líneas de 1-3 px con hueco encima y debajo
    alfa = rgba[..., 3] > 0
    p = np.pad(alfa, ((3, 3), (0, 0)))
    arriba = ~p[2:-4] | ~p[1:-5] | ~p[:-6]
    debajo = ~p[4:-2] | ~p[5:-1] | ~p[6:]
    rgba[..., 3][alfa & abajo & arriba & debajo & (c.max(-1) - c.min(-1) <= 24)] = 0
    for comp in componentes(rgba[..., 3] > 0):
        if sum(x1 - x0 for _, x0, x1 in comp) < 60:
            for y, x0, x1 in comp:
                rgba[y, x0:x1, 3] = 0


def poses(ruta, filas=3):
    rgb = np.asarray(Image.open(ruta).convert("RGB"))
    alto, ancho = rgb.shape[:2]
    celdas = [[] for _ in range(filas * 4)]
    for comp in componentes(mascara(rgb, ruta.name.startswith("alex"))):
        area = sum(x1 - x0 for _, x0, x1 in comp)
        if area < 150:
            continue
        cx = sum((x0 + x1 - 1) / 2 * (x1 - x0) for _, x0, x1 in comp) / area
        cy = sum(y * (x1 - x0) for y, x0, x1 in comp) / area
        celda = min(int(cy * filas / alto), filas - 1) * 4 + min(int(cx * 4 / ancho), 3)
        celdas[celda].append(comp)
    res = []
    for nombre, comps in zip(NOMBRES, celdas):
        if not comps:
            sys.exit(f"{ruta.name}: falta la pose {nombre}")
        tramos = [t for c in comps for t in c]
        y0 = min(t[0] for t in tramos)
        y1 = max(t[0] for t in tramos) + 1
        x0 = min(t[1] for t in tramos)
        x1 = max(t[2] for t in tramos)
        rgba = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
        for y, a, b in tramos:
            rgba[y - y0, a - x0:b - x0, :3] = rgb[y, a:b]
            rgba[y - y0, a - x0:b - x0, 3] = 255
        quitar_halo(rgba)
        if ruta.name.split("_")[0] in JEFES:  # hojas pequeñas: quedan motas verdes en huecos
            exceso = rgba[..., 1].astype(int) - np.maximum(rgba[..., 0], rgba[..., 2])
            rgba[..., 3][exceso > 60] = 0
            rgba[..., 1] = np.where(exceso > 25, np.maximum(rgba[..., 0], rgba[..., 2]), rgba[..., 1])
        if ruta.name.startswith("alex") and nombre not in ("caido", "salto"):
            quitar_sombra_gris(rgba)
        if ruta.name.startswith("francisco") and nombre == "guardia":
            quitar_bloque_negro(rgba, [(0, .27, .07, .32), (.68, 1, .07, .32)])
        # ancla horizontal: el cuerpo principal a la altura de la cadera
        cuerpo = max(comps, key=lambda c: sum(b - a for _, a, b in c))
        arriba = min(t[0] for t in cuerpo)
        h = max(t[0] for t in cuerpo) - arriba
        xs = [x for y, a, b in cuerpo if h * .45 <= y - arriba <= h * .65
              for x in range(a, b, 3)]
        ax = (x1 - x0) / 2 if nombre == "caido" else float(np.median(xs)) - x0
        res.append((nombre, Image.fromarray(rgba, "RGBA"), ax))
    return res


def retratos(pid, figura):
    """img/<id>.png (160x230) e img/cara_<id>.png (75x102, cabeza en la zona 9,13,57,63)."""
    k = min(160 / figura.width, 230 / figura.height)
    chica = figura.resize((round(figura.width * k), round(figura.height * k)), Image.LANCZOS)
    lienzo = Image.new("RGBA", (160, 230))
    lienzo.paste(chica, ((160 - chica.width) // 2, 230 - chica.height))
    lienzo.save(JUEGO / "img" / f"{pid}.png", optimize=True)

    opaco = np.asarray(figura)[..., 3] > 0
    alto = figura.height
    dx, dy = AJUSTE_CARA.get(pid, (0.0, 0.0))
    centro = float(np.median(np.nonzero(opaco[:max(1, round(alto * .06))])[1])) + dx * alto
    h = alto * .36
    w = h * 57 / 63
    x0, y0 = round(centro - w / 2), round(dy * alto)
    cabeza = figura.crop((x0, y0, x0 + round(w), y0 + round(h))).resize((57, 63), Image.LANCZOS)
    px = np.array(cabeza)
    trozos = componentes(px[..., 3] > 128)
    mayor = max(trozos, key=lambda c: sum(b - a for _, a, b in c))
    cuerpo = np.zeros(px.shape[:2], bool)
    for y, a, b in mayor:
        cuerpo[y, a:b] = True
    px[..., 3][~morfologia(cuerpo, 1, False)] = 0  # fuera las puntas sueltas del espejo o del megáfono
    cara = Image.new("RGBA", (75, 102))
    cara.paste(Image.fromarray(px, "RGBA"), (9, 13))
    cara.save(JUEGO / "img" / f"cara_{pid}.png", optimize=True)


def puntas(pid, chicas):
    """Propone la entrada de PUNTAS (animador.js): extremo derecho dibujado desde el punto entre los pies."""
    res = []
    for nombre, im, ax in chicas:
        if nombre not in ("golpe", "patada", "golpePrep", "bloqueo", "esp1", "esp2"):
            continue
        ys, xs = np.nonzero(np.asarray(im)[..., 3] > 128)
        x = int(xs.max())
        y = float(np.median(ys[xs >= x - 6]))
        res.append(f"{nombre}: [{round(x - ax)}, {round(y - im.height)}]")
    print(f"PUNTAS  {pid}: {{ {', '.join(res)} }},")


def datos_previos():
    """El JSON de js/poses.js, para regenerar solo algunos ids."""
    texto = (JUEGO / "js" / "poses.js").read_text(encoding="utf-8")
    ini = texto.index("BL.poses = ") + len("BL.poses = ")
    return json.JSONDecoder().raw_decode(texto, ini)[0]


def main():
    pedidos = sys.argv[1:]
    malos = [p for p in pedidos if p not in IDS]
    if malos:
        sys.exit(f"ids desconocidos: {malos}")
    datos = datos_previos() if pedidos else {}
    for pid in pedidos or IDS:
        hoja = HOJAS / f"{pid}_hoja.jpeg"
        if not hoja.exists():
            print("sin hoja:", pid)
            continue
        filas = FILAS.get(pid, 3)
        lista = poses(hoja, filas)
        if pid in JEFES + PITUCOS:
            retratos(pid, lista[0][1])
        k = ALTO_GUARDIA / lista[0][1].height
        chicas = [(n, im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), ax * k)
                  for n, im, ax in lista]
        cw = max(im.width for _, im, _ in chicas) + 4
        ch = max(im.height for _, im, _ in chicas) + 4
        atlas = Image.new("RGBA", (cw * 4, ch * filas))
        frames = {}
        for i, (n, im, ax) in enumerate(chicas):
            x, y = i % 4 * cw + 2, i // 4 * ch + 2
            atlas.paste(im, (x, y))
            frames[n] = {"x": x, "y": y, "w": im.width, "h": im.height,
                         "ax": round(ax), "ay": im.height}
        atlas.save(JUEGO / "img" / f"poses_{pid}.png", optimize=True)
        datos[pid] = {"img": f"img/poses_{pid}.png", "altoGuardia": ALTO_GUARDIA, "frames": frames}
        print(pid, atlas.size)
        if pid in PITUCOS:
            puntas(pid, chicas)
    (JUEGO / "js" / "poses.js").write_text(
        "// Generado por herramientas/extraer_poses.py: no editar a mano.\n"
        "(function () { 'use strict'; window.BL = window.BL || {};\n"
        f"BL.poses = {json.dumps(datos)};\n}})();\n", encoding="utf-8")


if __name__ == "__main__":
    main()
