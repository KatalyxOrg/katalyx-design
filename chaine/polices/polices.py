"""Le script `polices` (récit 14, ADR 0009 et 0014) : `pnpm polices`.

Part des TTF variables versionnés dans `assets/polices/` (dépôt google/fonts, commit épinglé dans
`assets/polices/SOURCES.md`) et écrit dans `packages/design/polices/` :

- les woff2 variables, tous axes gardés, pour le web (`produit.css`) ;
- les instances statiques en TTF, pour l'impression (`editorial.css`) et, plus tard, Flutter ;
- les licences OFL, que la redistribution impose de joindre ;
- `couverture.json`, les points de code de chaque police livrée, que la vérification n° 2 de
  `katalyx-doc` consomme (un caractère absent des trois polices bloque le rendu) ;
- `manifeste.json`, les empreintes des sources, de ce script et de chaque sortie : le test de dérive
  le vérifie sans relancer fontTools.

Aucun sous-ensemble : un sous-ensemble latin retirait « ≈ » et les flèches, présents dans les trois
polices complètes (note 08). On ne relance ce script que si une police source ou ce script change.
fontTools et brotli sont épinglés dans le script `polices` du `package.json` : leurs sorties ne sont
pas identiques d'une version à l'autre.
"""

import hashlib
import json
import shutil
import sys
from pathlib import Path

import brotli
import fontTools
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
        sorties.append(entree)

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
