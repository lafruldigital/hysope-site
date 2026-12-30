"""Donne à toutes les photos le même rendu de nuit (bleu Hysope dans les ombres, lumière chaude de lampe).
Usage : python3 traiter-photos.py dossier_sources dossier_sortie (public/ronde/images)
Les photos sources restent intactes : le script travaille sur des copies."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

# nom de sortie : (début du nom du fichier source, cadrage gauche/haut/droite/bas de 0 à 1, luminosité)
PHOTOS = {
    "portail": ("gardiennage.BzK55Xn1_ZgKuQU", (0, 0, 1, 1), 1.25),
    "chantier": ("surveillance-chantier.Cn53z5wl_hWTLr", (.15, .255, 1, .97), 1.0),
    "magasin": ("agents-magasin.MR7c61Iq_2fPQmu", (.08, .12, .92, .92), .8),
    "immeuble": ("erp-igh.BAAMnx0l_Z27EP5v", (0, .1, 1, .52), 1.15),
    "agent": ("gardiennage.B3CNALSE_1BhISK", (0, .1, 1, 1), 1.05),
}
OMBRE = np.array([20, 15, 56]) / 255      # bleu nuit de la charte
MILIEU = np.array([112, 104, 128]) / 255
LUMIERE = np.array([255, 236, 200]) / 255  # lampe

def ciel_de_nuit(im):
    """Assombrit un grand ciel clair et retourne l'image pour placer la façade à droite, sous la lampe."""
    masque = im.convert("L").filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 205 else 0)
    ImageDraw.floodfill(masque, (int(im.width * .9), int(im.height * .1)), 128)  # le ciel seul, pas les fenêtres
    masque = masque.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
    return ImageOps.mirror(Image.composite(Image.new("RGB", im.size, (16, 14, 34)), im, masque))

def traiter(source, cadre, gain):
    im = Image.open(source).convert("RGB")
    w, h = im.size
    im = im.crop((int(cadre[0] * w), int(cadre[1] * h), int(cadre[2] * w), int(cadre[3] * h)))
    a = np.asarray(im, dtype=np.float32) / 255
    gris = (a @ np.array([.3, .59, .11], dtype=np.float32))[..., None]
    a = np.clip((gris * .72 + a * .28) * gain, 0, 1)
    l = np.clip(gris * gain, 0, 1)
    teinte = np.where(l < .5, OMBRE + (MILIEU - OMBRE) * l * 2, MILIEU + (LUMIERE - MILIEU) * (l - .5) * 2)
    grain = np.random.default_rng(7).normal(0, .018, l.shape)
    a = np.clip(teinte * .74 + a * .26 + grain, 0, 1)
    return Image.fromarray((a * 255).astype("uint8"))

src, out = Path(sys.argv[1]), Path(sys.argv[2])
for nom, (debut, cadre, gain) in PHOTOS.items():
    source = next(src.glob(debut + "*"))
    if nom == "immeuble":
        import io
        tampon = io.BytesIO(); ciel_de_nuit(Image.open(source).convert("RGB")).save(tampon, "PNG"); source = tampon
    im = traiter(source, cadre, gain)
    for suffixe, largeur in (("", 1600), ("-m", 900)):
        v = im.copy(); v.thumbnail((largeur, largeur * 2))
        v.save(out / f"{nom}{suffixe}.webp", quality=72, method=6)
        print(nom + suffixe, v.size)
