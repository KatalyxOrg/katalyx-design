"""Le script `polices` (récit 14, ADR 0009 et 0014) : `pnpm polices`.

Part des TTF variables versionnés dans `assets/polices/` (dépôt google/fonts, commit épinglé dans
`assets/polices/SOURCES.md`) et écrit dans `packages/design/polices/` :

- les woff2 variables du web (`produit.css`, `editorial-web.css`), coupés en deux par `unicode-range`
  (#115) : `-latin`, la plage latin de Google Fonts avec « → » et « ≈ », que le texte français
  charge seule, et `-reste`, tous les autres glyphes, chargés au besoin. Bricolage Grotesque y est
  figée à la chasse 100 : aucun Support n'emploie la chasse étroite sur le web ;
- les woff2 variables complets, tous axes gardés, que la 1.x a livrés et garde ;
- les instances statiques en TTF, pour l'impression (`editorial.css`) et, plus tard, Flutter ;
- les licences OFL, que la redistribution impose de joindre ;
- `couverture.json`, les points de code de chaque police livrée, que la vérification n° 2 de
  `katalyx-doc` consomme (un caractère absent des trois polices bloque le rendu) ;
- `manifeste.json`, les empreintes des sources, de ce script et de chaque sortie : le test de dérive
  le vérifie sans relancer fontTools.

La couverture reste entière : un sous-ensemble latin seul retirait « ≈ » et les flèches (note 08),
c'est pourquoi le web a ses deux moitiés, et `-reste` tout ce que `-latin` n'a pas. On ne relance ce script que si une police source ou ce script change.
fontTools et brotli sont épinglés dans le script `polices` du `package.json` : leurs sorties ne sont
pas identiques d'une version à l'autre.
"""

import hashlib
import io
import json
import shutil
import sys
from pathlib import Path

import brotli
import fontTools
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RACINE = Path(__file__).resolve().parents[2]
SOURCES = RACINE / "assets" / "polices"
SORTIES = RACINE / "packages" / "design" / "polices"

# Les graisses des instances statiques (note 01 § 4) : 650 et 750 des prototypes restent à trancher
# dans #26, et s'ajoutent ici si l'arbitrage les garde.
GRAISSES = [400, 500, 600, 700, 800]

# (fichier source, slug, famille CSS, style, licence, axes figés des instances statiques)
POLICES = [
    ("bricolage-grotesque.ttf", "bricolage-grotesque", "Bricolage Grotesque", "normal",
     "OFL-bricolage-grotesque.txt", {"wdth": 100, "opsz": 96}),
    ("schibsted-grotesk.ttf", "schibsted-grotesk", "Schibsted Grotesk", "normal",
     "OFL-schibsted-grotesk.txt", {}),
    ("schibsted-grotesk-italique.ttf", "schibsted-grotesk-italique", "Schibsted Grotesk", "italic",
     "OFL-schibsted-grotesk.txt", {}),
    ("jetbrains-mono.ttf", "jetbrains-mono", "JetBrains Mono", "normal",
     "OFL-jetbrains-mono.txt", {}),
]


# La plage `latin` de Google Fonts, plus « → » (la flèche de suite, #113) et « ≈ » : le texte
# français d'une page tient dans ce fichier.
LATIN = [
    (0x0000, 0x00FF), (0x0131, 0x0131), (0x0152, 0x0153), (0x02BB, 0x02BC), (0x02C6, 0x02C6),
    (0x02DA, 0x02DA), (0x02DC, 0x02DC), (0x0304, 0x0304), (0x0308, 0x0308), (0x0329, 0x0329),
    (0x2000, 0x206F), (0x20AC, 0x20AC), (0x2122, 0x2122), (0x2191, 0x2193), (0x2212, 0x2212),
    (0x2215, 0x2215), (0x2248, 0x2248), (0xFEFF, 0xFEFF), (0xFFFD, 0xFFFD),
]


def dans_latin(point: int) -> bool:
    return any(debut <= point <= fin for debut, fin in LATIN)


def unicode_range(plages_hex: list[str]) -> str:
    """Des plages `0020-007e` en descripteur CSS : `U+0020-007E, U+00A0`."""
    return ", ".join(f"U+{p.upper()}" for p in plages_hex)


def sous_ensemble(police: TTFont, points: list[int], chemin: Path) -> None:
    """Le woff2 de ces seuls points de code, axes, fonctionnalités OpenType et hinting gardés."""
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.flavor = "woff2"
    decoupe = subset.Subsetter(options)
    decoupe.populate(unicodes=points)
    decoupe.subset(police)
    police.flavor = "woff2"
    police.save(chemin)


def empreinte(chemin: Path) -> str:
    return hashlib.sha256(chemin.read_bytes()).hexdigest()


def plages(points: list[int]) -> list[str]:
    """Les points de code en plages hexadécimales : `0020-007e`, ou `00a0` seul."""
    resultat: list[str] = []
    debut = precedent = None
    for p in sorted(points):
        if precedent is not None and p == precedent + 1:
            precedent = p
            continue
        if debut is not None:
            resultat.append(f"{debut:04x}" if debut == precedent else f"{debut:04x}-{precedent:04x}")
        debut = precedent = p
    if debut is not None:
        resultat.append(f"{debut:04x}" if debut == precedent else f"{debut:04x}-{precedent:04x}")
    return resultat


NOMS_DES_GRAISSES = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}


def nommer(police: TTFont, famille: str, graisse: int, italique: bool) -> None:
    """Les noms d'une instance statique : ceux de la police variable resteraient ceux de son
    instance par défaut, et `pdffonts` lirait « ExtraBold » pour toutes les graisses."""
    sous_famille = NOMS_DES_GRAISSES[graisse] + (" Italic" if italique else "")
    if sous_famille == "Regular Italic":
        sous_famille = "Italic"
    ribbi = graisse in (400, 700)
    noms = {
        1: famille if ribbi else f"{famille} {NOMS_DES_GRAISSES[graisse]}",
        2: ("Bold" if graisse == 700 else "Regular") + (" Italic" if italique else "")
        if ribbi
        else ("Italic" if italique else "Regular"),
        4: f"{famille} {sous_famille}",
        6: f"{famille.replace(' ', '')}-{sous_famille.replace(' ', '')}",
        16: famille,
        17: sous_famille,
    }
    noms[2] = noms[2].replace("Regular Italic", "Italic")
    table = police["name"]
    table.names = [n for n in table.names if n.nameID not in {*noms, 3, 25}]
    for identifiant, valeur in noms.items():
        table.setName(valeur, identifiant, 3, 1, 0x409)
    table.setName(f"{noms[6]};Katalyx", 3, 3, 1, 0x409)
    police["OS/2"].usWeightClass = graisse
    selection = police["OS/2"].fsSelection & ~0b1100001
    selection |= (1 if italique else 0) | (0b100000 if graisse == 700 else 0)
    if not italique and graisse != 700:
        selection |= 0b1000000
    police["OS/2"].fsSelection = selection
    police["head"].macStyle = (1 if graisse == 700 else 0) | (2 if italique else 0)


def ouvrir(chemin: Path) -> TTFont:
    # Sans horodatage recalculé : la même source donne les mêmes octets.
    return TTFont(chemin, recalcTimestamp=False)


def main() -> None:
    if SORTIES.exists():
        shutil.rmtree(SORTIES)
    SORTIES.mkdir(parents=True)
    sorties = []
    couverture: dict[str, list[str]] = {}
    for fichier, slug, famille, style, licence, figes in POLICES:
        source = SOURCES / fichier
        axes = {a.axisTag: a for a in ouvrir(source)["fvar"].axes}
        couverture[slug] = plages(list(ouvrir(source).getBestCmap().keys()))

        variable = ouvrir(source)
        variable.flavor = "woff2"
        nom = f"{slug}.woff2"
        variable.save(SORTIES / nom)
        wght = axes["wght"]
        entree = {
            "fichier": nom,
            "famille": famille,
            "style": style,
            "graisse": f"{int(wght.minValue)} {int(wght.maxValue)}",
            "variable": True,
        }
        if "wdth" in axes:
            entree["etirement"] = f"{axes['wdth'].minValue:g}% {axes['wdth'].maxValue:g}%"
        entree["complet"] = True
        sorties.append(entree)

        # Le web : la chasse figée à 100, puis deux moitiés par `unicode-range`.
        points = sorted(ouvrir(source).getBestCmap().keys())
        moities = {
            "latin": [p for p in points if dans_latin(p)],
            "reste": [p for p in points if not dans_latin(p)],
        }
        for moitie, retenus in moities.items():
            web = ouvrir(source)
            if "wdth" in axes:
                # Relue depuis ses octets : le sous-ensemble ne lit pas une instance encore en mémoire.
                tampon = io.BytesIO()
                instantiateVariableFont(web, {"wdth": 100}, updateFontNames=False).save(tampon)
                tampon.seek(0)
                web = TTFont(tampon, recalcTimestamp=False)
            nom = f"{slug}-{moitie}.woff2"
            sous_ensemble(web, retenus, SORTIES / nom)
            sorties.append({
                "fichier": nom,
                "famille": famille,
                "style": style,
                "graisse": entree["graisse"],
                "variable": True,
                "plage": unicode_range(plages(retenus)),
            })

        for graisse in GRAISSES:
            if not wght.minValue <= graisse <= wght.maxValue:
                continue
            statique = instantiateVariableFont(
                ouvrir(source), {"wght": graisse, **figes}, updateFontNames=False
            )
            nommer(statique, famille, graisse, style == "italic")
            nom = f"{slug}-{graisse}.ttf"
            statique.save(SORTIES / nom)
            sorties.append({
                "fichier": nom,
                "famille": famille,
                "style": style,
                "graisse": str(graisse),
                "variable": False,
            })
        licence_livree = SORTIES / licence
        if not licence_livree.exists():
            shutil.copyfile(SOURCES / licence, licence_livree)

    (SORTIES / "couverture.json").write_text(json.dumps(couverture, indent=2) + "\n")
    for entree in sorties:
        entree["sha256"] = empreinte(SORTIES / entree["fichier"])
    autres = sorted(
        p.name for p in SORTIES.iterdir() if p.name not in {e["fichier"] for e in sorties}
    )
    manifeste = {
        "genere": "Généré par `pnpm polices` (chaine/polices/polices.py) : ne pas modifier à la main.",
        "fontTools": fontTools.version,
        "brotli": brotli.version,
        "recette": empreinte(Path(__file__)),
        "sources": {p.name: empreinte(p) for p in sorted(SOURCES.iterdir()) if p.suffix in {".ttf", ".txt"}},
        "sorties": sorties,
        "autres": {nom: empreinte(SORTIES / nom) for nom in autres},
    }
    (SORTIES / "manifeste.json").write_text(json.dumps(manifeste, indent=2, ensure_ascii=False) + "\n")
    for entree in sorties:
        print(f"polices : {entree['fichier']}", file=sys.stderr)


if __name__ == "__main__":
    main()
