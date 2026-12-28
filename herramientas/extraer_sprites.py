"""Recorta sprites y retratos de las capturas y quita el fondo negro."""
from pathlib import Path
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
ORIG = RAIZ / "assets_originales"
OUT = RAIZ / "juego" / "img"
BASE = "WhatsApp Image 2026-12-27 at 11.39."

# id: (archivo, caja del sprite de cuerpo entero)
SPRITES = {
    "librero":   ("44 PM",     (228, 306, 408, 634)),
    "matt":      ("44 PM (1)", (368, 356, 510, 604)),
    "francisco": ("44 PM (2)", (366, 374, 506, 612)),
    "gianna":    ("44 PM (3)", (364, 306, 472, 562)),
    "sofia":     ("45 PM",     (376, 352, 512, 604)),
    "lucho":     ("45 PM (1)", (356, 356, 504, 612)),
    "amigable":  ("45 PM (2)", (374, 380, 510, 612)),
    "alex":      ("45 PM (3)", (250, 783, 372, 968)),
}
# Retratos de la pantalla de selección (orden de la rejilla)
RETRATOS = ["alex", "gianna", "amigable", "lucho", "sofia", "librero", "francisco", "matt"]


def abrir(nombre):
    return Image.open(ORIG / f"{BASE}{nombre}.jpeg").convert("RGB")


def quitar_fondo(img, umbral):
    a = np.asarray(img).astype(int)
    h, w = a.shape[:2]
    oscuro = a.max(axis=2) <= umbral
    fondo = np.zeros((h, w), bool)
    cola = deque()
    for x in range(w):
        cola.extend([(0, x), (h - 1, x)])
    for y in range(h):
        cola.extend([(y, 0), (y, w - 1)])
    while cola:
        y, x = cola.popleft()
        if 0 <= y < h and 0 <= x < w and not fondo[y, x] and oscuro[y, x]:
            fondo[y, x] = True
            cola.extend([(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)])
    return ~fondo


def componentes_grandes(mask, minimo=250):
    """Elimina motas sueltas (texto de la tarjeta, ruido JPEG)."""
    h, w = mask.shape
    visto = np.zeros_like(mask)
    res = np.zeros_like(mask)
    for sy, sx in zip(*np.nonzero(mask)):
        if visto[sy, sx]:
            continue
        pila, comp = [(sy, sx)], []
        visto[sy, sx] = True
        while pila:
            y, x = pila.pop()
            comp.append((y, x))
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not visto[ny, nx]:
                    visto[ny, nx] = True
                    pila.append((ny, nx))
        if len(comp) >= minimo:
            ys, xs = zip(*comp)
            res[ys, xs] = True
    return res


UMBRAL = {"alex": 9, "librero": 16}


def rellenar_huecos(mask, cierre):
    """Cierra rendijas y rellena los huecos interiores (ropa negra sobre negro)."""
    img = Image.fromarray((mask * 255).astype(np.uint8))
    img = img.filter(ImageFilter.MaxFilter(cierre)).filter(ImageFilter.MinFilter(cierre))
    negativo = 255 - np.asarray(img)
    return quitar_fondo(Image.fromarray(negativo).point(lambda v: 0 if v else 255).convert("RGB"), 0)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for pid, (archivo, caja) in SPRITES.items():
        rec = abrir(archivo).crop(caja)
        mask = componentes_grandes(quitar_fondo(rec, UMBRAL.get(pid, 20)))
        mask = rellenar_huecos(mask, 7 if pid == "alex" else 3)
        alfa = Image.fromarray((mask * 255).astype(np.uint8))
        rgba = rec.convert("RGBA")
        rgba.putalpha(alfa)
        rgba = rgba.crop(alfa.getbbox())
        rgba.save(OUT / f"{pid}.png")
        print(pid, rgba.size)

    sel = abrir("45 PM (4)")
    xs = [(137, 212), (224, 299), (311, 386), (398, 473)]
    ys = [(755, 857), (864, 965)]
    for i, pid in enumerate(RETRATOS):
        (x0, x1), (y0, y1) = xs[i % 4], ys[i // 4]
        sel.crop((x0, y0, x1, y1)).save(OUT / f"cara_{pid}.png")
    sel.crop((100, 312, 512, 486)).save(OUT / "mapa.png")


if __name__ == "__main__":
    main()
