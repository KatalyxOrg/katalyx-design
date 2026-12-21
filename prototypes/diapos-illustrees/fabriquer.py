# PROTOTYPE jetable : trois variantes du diaporama S1 d'Enguerrand, pour choisir comment les
# diapositives portent des images (échelle, illustrations, motif). Ne pas faire entrer dans main.
# Usage : python3 prototypes/diapos-illustrees/fabriquer.py, puis rendre chaque variante-*.html
# avec `pnpm katalyx-doc <fichier> --sortie prototypes/diapos-illustrees/livrable`.
from pathlib import Path

ICI = Path(__file__).parent

# ---------------------------------------------------------------- illustrations (viewBox 200)
ILLU = {
    "conversation": """
<rect x="24" y="14" width="104" height="30"/><path d="M40 29h56"/>
<rect x="72" y="54" width="104" height="30"/><path d="M88 69h44"/><circle class="accent" cx="160" cy="69" r="7"/>
<rect x="24" y="94" width="104" height="30"/><path d="M40 109h64"/>
<rect x="64" y="128" width="104" height="30"/><path d="M80 143h40"/>
<rect x="30" y="160" width="104" height="30"/><path d="M46 175h50"/>
<path d="M8 6v188M192 6v188"/>""",
    "flou": """
<circle cx="100" cy="100" r="74"/><circle cx="100" cy="100" r="46"/><circle class="accent" cx="100" cy="100" r="12"/>
<path d="M18 24l26 26M44 50v-14M44 50h-14"/>
<path d="M186 150l-24-10M162 140l8-12M162 140l13 6"/>
<path d="M170 20l-22 30M148 50l1-15M148 50l14-5"/>""",
    "filet": """
<rect x="44" y="132" width="44" height="44"/><rect x="88" y="132" width="44" height="44"/>
<rect x="66" y="88" width="44" height="44"/>
<rect class="accent" x="122" y="30" width="40" height="40" transform="rotate(24 142 50)"/>
<path d="M14 194h172" stroke-dasharray="8 10"/>""",
    "branches": """
<path d="M12 134h176"/>
<path d="M76 134c0-34 16-52 40-52h20c22 0 34 18 34 52"/>
<circle cx="40" cy="134" r="10" class="plein"/><circle cx="76" cy="134" r="10" class="plein"/>
<circle cx="112" cy="82" r="10" class="plein"/><circle cx="142" cy="82" r="10" class="plein"/>
<circle class="accent" cx="170" cy="134" r="13"/>""",
    "trois": """
<rect x="14" y="20" width="76" height="46"/><path d="M28 66v16l16-16"/>
<rect x="62" y="80" width="76" height="46"/><path d="M76 126v16l16-16"/>
<rect x="110" y="140" width="76" height="46"/><rect class="accent" x="140" y="156" width="14" height="14"/>
<path d="M98 43h40v26M146 103h20v26"/>""",
    "tests": """
<rect x="46" y="16" width="108" height="168"/>
<rect x="62" y="40" width="18" height="18"/><path d="M66 49l5 5 9-12"/><path d="M92 49h46"/>
<rect x="62" y="80" width="18" height="18"/><path d="M66 89l5 5 9-12"/><path d="M92 89h38"/>
<rect class="accent" x="62" y="120" width="18" height="18"/><path d="M92 129h46"/>
<rect x="62" y="152" width="18" height="18"/><path d="M92 161h30"/>""",
    "glossaire": """
<path d="M100 44c-22-14-52-16-80-10v132c28-6 58-4 80 10 22-14 52-16 80-10V34c-28-6-58-4-80 10z"/>
<path d="M100 44v132"/><path d="M36 64h46M36 88h46M36 112h34M118 64h46M118 88h34"/>
<rect class="accent" x="140" y="26" width="14" height="40"/>""",
}


def illu(nom, classe="", label=None):
    aria = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return f'<svg class="illu {classe}" viewBox="0 0 200 200" {aria}>{ILLU[nom]}</svg>'


# ---------------------------------------------------------------- motifs
# M1, les diagonales du symbole (pente du X : 64 / 50) ; M2, les cercles de construction.
def motif_diagonales(classe=""):
    return f"""<svg class="motif {classe}" viewBox="0 0 600 540" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
<polygon class="motif__forme" points="330,-20 470,-20 120,560 -20,560"/>
<polygon class="motif__forme" points="560,-20 610,-20 290,560 240,560"/>
<polygon class="motif__trait" points="420,560 470,560 640,280 615,240"/>
<circle class="motif__disque" cx="500" cy="200" r="46"/>
</svg>"""


def motif_cercles(classe=""):
    return f"""<svg class="motif {classe}" viewBox="0 0 600 540" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
<circle class="motif__fil" cx="420" cy="270" r="110"/><circle class="motif__fil" cx="420" cy="270" r="200"/>
<circle class="motif__fil" cx="420" cy="270" r="290"/>
<path class="motif__fil" d="M0 270H600M420 0V540"/>
<circle class="motif__point" cx="200" cy="270" r="9"/><circle class="motif__point" cx="420" cy="70" r="9"/>
<circle class="motif__point" cx="420" cy="470" r="9"/>
<circle class="motif__disque" cx="420" cy="270" r="30"/>
</svg>"""


# ---------------------------------------------------------------- feuille commune
CSS = """
/* PROTOTYPE : l'échelle proposée (Q5) et les dispositions à l'essai. */
html[data-k-format="presentation"]:root {
  --k-taille-texte-diapo: 24px;
  --k-taille-legende-diapo: 20px;
  --k-taille-cellule-diapo: 20px;
  --k-taille-chapo-diapo: 28px;
}
.k-page { position: relative; overflow: hidden; }
.illu { display: block; width: 100%; height: 100%; color: var(--k-texte); }
.illu * { fill: none; stroke: currentColor; stroke-width: 4px; vector-effect: non-scaling-stroke;
  stroke-linecap: var(--bout, round); stroke-linejoin: var(--joint, round); }
.illu .accent { fill: var(--k-accent); stroke: none; }
.illu .plein { fill: currentColor; }
.carre { --bout: square; --joint: miter; }
.k-aplat .illu, .sur-aplat .illu { color: var(--k-sur-aplat); }
.motif { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
.motif__forme { fill: color-mix(in srgb, var(--k-texte) 7%, transparent); }
.k-aplat .motif__forme, .sur-aplat .motif__forme { fill: color-mix(in srgb, var(--k-sur-aplat) 9%, transparent); }
.motif__trait { fill: color-mix(in srgb, var(--k-texte) 12%, transparent); }
.k-aplat .motif__trait, .sur-aplat .motif__trait { fill: color-mix(in srgb, var(--k-sur-aplat) 16%, transparent); }
.motif__fil { fill: none; stroke: color-mix(in srgb, var(--k-texte) 18%, transparent); stroke-width: 1.5; }
.k-aplat .motif__fil, .sur-aplat .motif__fil { stroke: color-mix(in srgb, var(--k-sur-aplat) 22%, transparent); }
.motif__point { fill: color-mix(in srgb, var(--k-texte) 30%, transparent); }
.k-aplat .motif__point, .sur-aplat .motif__point { fill: color-mix(in srgb, var(--k-sur-aplat) 35%, transparent); }
.motif__disque { fill: var(--k-accent); }
.k-page > *:not(.motif):not(footer) { position: relative; z-index: 1; }

/* Dispositions communes */
.diapo-aplat { display: grid; grid-template-columns: 40% 1fr; }
.diapo-aplat > .k-aplat { display: flex; flex-direction: column; justify-content: space-between; margin: 0;
  padding: var(--k-espace-9) var(--k-espace-8); position: relative; overflow: hidden; }
.diapo-aplat__illu { width: 190px; height: 190px; }
.diapo-aplat__contenu { align-self: center; padding: var(--k-espace-9) var(--k-marge-page) var(--k-espace-9) var(--k-espace-8); }
.diapo-pleine { display: grid; grid-template-rows: auto 1fr; padding: var(--k-espace-9) var(--k-marge-page) calc(var(--k-espace-9) + var(--k-espace-6)); }
.diapo-pleine__contenu { align-self: center; }
.diapo-phrase { display: grid; align-content: center; padding: var(--k-espace-9) var(--k-marge-page); }
.diapo-phrase .k-phrase { max-width: 70%; }
.sur-aplat { background: var(--k-aplat); color: var(--k-sur-aplat); }
.sur-aplat h1, .sur-aplat h2, .sur-aplat h3, .sur-aplat p { color: var(--k-sur-aplat); }

/* Intercalaire */
.diapo-intercalaire { display: grid; grid-template-columns: auto 1fr; align-items: end; gap: var(--k-espace-8);
  padding: var(--k-espace-9) var(--k-marge-page) calc(var(--k-espace-9) + var(--k-espace-8)); }
.intercalaire__numero { font-family: var(--k-police-titre); font-weight: 800; font-size: 260px; line-height: .78;
  letter-spacing: -0.04em; }
.intercalaire__numero::after { content: ""; display: inline-block; width: 28px; height: 28px; background: var(--k-accent); margin-left: 8px; }
.diapo-intercalaire h2 { max-width: 12ch; }

/* Demi-cadre illustré */
.diapo-illustree { display: grid; grid-template-columns: 1fr 1fr; }
.diapo-illustree--droite { grid-template-columns: 1fr 1fr; }
.diapo-illustree__image { background: var(--k-fond-discret); display: grid; place-items: center; padding: var(--k-espace-9); }
.diapo-illustree__image.sur-aplat { background: var(--k-aplat); }
.diapo-illustree__image .illu { width: 300px; height: 300px; }
.diapo-illustree__contenu { align-self: center; padding: var(--k-espace-9) var(--k-marge-page) var(--k-espace-9) var(--k-espace-8); }
.diapo-illustree--droite .diapo-illustree__contenu { padding: var(--k-espace-9) var(--k-espace-8) var(--k-espace-9) var(--k-marge-page); }

/* Trio illustré */
.trio { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--k-espace-8); }
.trio .illu { width: 130px; height: 130px; margin-bottom: var(--k-espace-5); }
.trio h3 { margin: 0 0 var(--k-espace-3); }
.trio p { margin: 0; }

/* Deux colonnes, fond contre aplat */
.diapo-duel { display: grid; grid-template-columns: 1fr 1fr; }
.diapo-duel > div { padding: var(--k-espace-9) var(--k-espace-8) calc(var(--k-espace-9) + var(--k-espace-6)) var(--k-marge-page); }
.diapo-duel ul { margin-top: var(--k-espace-6); }
.diapo-duel .k-puces li { margin-bottom: var(--k-espace-4); }

/* Lexique */
.lexique { display: grid; grid-template-columns: max-content 1fr; column-gap: var(--k-espace-6); row-gap: var(--k-espace-3); margin: 0; }
.lexique dt { font-weight: 700; font-family: var(--k-police-titre); }
.lexique dd { margin: 0; }

/* Capture */
.capture { margin: 0; display: grid; grid-template-columns: 62% 1fr; gap: var(--k-espace-8); align-items: center; }
.capture__ecran { aspect-ratio: 16 / 9; background: var(--k-fond-discret); border: 1px solid var(--k-filet, #d9d3d1);
  display: grid; place-items: center; font-size: 20px; color: var(--k-texte-secondaire); }

/* Planche du trait */
.planche-trait { display: grid; grid-template-columns: repeat(7, 1fr); gap: var(--k-espace-5); align-items: center; }
.planche-trait .illu { width: 120px; height: 120px; }
.planche-trait .k-aplat { margin: 0; padding: var(--k-espace-5); }
"""

PIED_NOIR = '<footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer>'
PIED_BLANC = '<footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-blanc" alt="Katalyx"></footer>'


def doc(titre, diapos):
    return f"""<!doctype html>
<!-- PROTOTYPE jetable, généré par fabriquer.py : ne pas éditer, ne pas faire entrer dans main. -->
<html lang="fr" data-k-format="presentation">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title><style>{CSS}</style></head>
<body>
{"".join(diapos)}
</body></html>
"""


def page(modele, classe, contenu, pied=PIED_NOIR):
    return f'\n<section class="k-page {classe}" data-k-modele="{modele}">{contenu}{pied}</section>\n'


ETAPES_CAUSES = """<ol class="k-etapes">
<li><strong class="k-etapes__titre">Contexte saturé</strong> La conversation s'allonge : l'agent oublie ou confond.</li>
<li><strong class="k-etapes__titre">Besoin flou</strong> On précise en corrigeant : chaque correction est un pari.</li>
<li><strong class="k-etapes__titre">Aucun filet</strong> Ni versions, ni tests : la casse se voit trop tard.</li>
</ol>"""

LEXIQUE = """<dl class="lexique">
<dt>Repo</dt><dd>Le classeur, avec son historique.</dd>
<dt>Branche</dt><dd>Une copie de travail.</dd>
<dt>Commit</dt><dd>Une sauvegarde nommée.</dd>
<dt>Issue</dt><dd>Une fiche : demande, spec, ticket.</dd>
<dt>PR</dt><dd>« Voici ce que j'ai changé, on l'intègre ? »</dd>
<dt>Merge</dt><dd>L'intégration dans l'original.</dd>
</dl>"""

BILAN = """<ol class="k-etapes">
<li><strong class="k-etapes__titre">Votre outil sur GitHub</strong> Il démarre, sans envoi réel.</li>
<li><strong class="k-etapes__titre">L'ajout d'un jeu</strong> Seul, en parcours court.</li>
<li><strong class="k-etapes__titre">Le premier message de la séance 2</strong> Envoyé la veille.</li>
</ol>"""

SUR_TITRE = '<p class="k-surtitre">Développer avec l\'IA, avancé, séance 1</p>'

# ---------------------------------------------------------------- A : aplat illustré
A = [
    page("diapositive-d-ouverture", "diapo-aplat", f"""
<div class="k-aplat">{motif_diagonales()}<div>{SUR_TITRE}<h1>Du vibe coding au développement piloté</h1></div></div>
<div class="diapo-aplat__contenu"><p>Mercredi 23 décembre, 9 h 00 – 11 h 30. Vous tenez le clavier.</p>
<ul class="k-puces"><li>Comprendre pourquoi vos outils se fragilisent.</li><li>Lire un projet sur GitHub.</li>
<li>Livrer une première fonctionnalité, testée.</li></ul></div>"""),
    page("diapositive-intercalaire", "diapo-intercalaire sur-aplat", f"""{motif_diagonales()}
<p class="intercalaire__numero">1</p><div><p class="k-surtitre">Partie 1</p><h2>Le mur du vibe coding</h2></div>""", PIED_BLANC),
    page("diapositive-en-aplat", "diapo-aplat", f"""
<div class="k-aplat"><div><p class="k-surtitre">Le mur du vibe coding</p><h2>Trois causes fragilisent un projet qui grossit</h2></div>
<div class="diapo-aplat__illu">{illu("conversation")}</div></div>
<div class="diapo-aplat__contenu">{ETAPES_CAUSES}</div>"""),
    page("diapositive-en-deux-colonnes", "diapo-pleine", """
<div><p class="k-surtitre">Deux façons de travailler</p><h2>Vibe coding ou développement piloté</h2></div>
<div class="diapo-pleine__contenu"><div class="k-comparaison">
<div class="k-comparaison__option"><p class="k-comparaison__mention">Avant</p><h3 class="k-comparaison__titre">Vibe coding</h3>
<ul class="k-puces"><li>Une conversation pour tout</li><li>Le besoin se précise en corrigeant</li><li>La casse se voit à l'usage</li></ul></div>
<div class="k-comparaison__option k-comparaison__option--recommandee"><p class="k-comparaison__mention">Ce que vous apprenez</p><h3 class="k-comparaison__titre">Développement piloté</h3>
<ul class="k-puces"><li>Trois conversations, chacune son rôle</li><li>L'agent vous interroge avant de coder</li><li>Tests, relecture, votre recette</li></ul></div>
</div></div>"""),
    page("diapositive-en-aplat", "diapo-aplat", f"""
<div class="k-aplat"><div><p class="k-surtitre">GitHub, le tableau de bord</p><h2>Le classeur partagé du projet</h2></div>
<div class="diapo-aplat__illu">{illu("branches")}</div></div>
<div class="diapo-aplat__contenu">{LEXIQUE}</div>"""),
    page("diapositive-en-une-phrase", "diapo-phrase", f"""{motif_diagonales()}
<p class="k-surtitre">À retenir</p><div class="k-phrase k-phrase--affiche"><h2 class="k-phrase__texte">La robustesse vient d'abord de la méthode : un besoin écrit, des versions, une vérification.</h2></div>"""),
    page("diapositive-en-aplat", "diapo-aplat", f"""
<div class="k-aplat"><div><p class="k-surtitre">Bilan</p><h2>Qu'avez-vous fait autrement ?</h2></div>
<div class="diapo-aplat__illu">{illu("tests")}</div></div>
<div class="diapo-aplat__contenu"><p><strong>Pour samedi 26</strong> :</p>{BILAN}</div>"""),
]

# ---------------------------------------------------------------- B : demi-cadre illustré
B = [
    page("diapositive-d-ouverture", "diapo-illustree", f"""
<div class="diapo-illustree__contenu">{SUR_TITRE}<h1>Du vibe coding au développement piloté</h1>
<p>Mercredi 23 décembre, 9 h 00 – 11 h 30. Vous tenez le clavier.</p></div>
<div class="diapo-illustree__image sur-aplat">{illu("branches")}</div>"""),
    page("diapositive-intercalaire", "diapo-intercalaire sur-aplat", f"""{motif_cercles()}
<p class="intercalaire__numero">1</p><div><p class="k-surtitre">Partie 1</p><h2>Le mur du vibe coding</h2></div>""", PIED_BLANC),
    page("diapositive-pleine-largeur", "diapo-pleine", f"""
<div><p class="k-surtitre">Le mur du vibe coding</p><h2>Trois causes fragilisent un projet qui grossit</h2></div>
<div class="diapo-pleine__contenu trio">
<div>{illu("conversation")}<h3>Contexte saturé</h3><p>L'agent oublie ou confond.</p></div>
<div>{illu("flou")}<h3>Besoin flou</h3><p>Chaque correction est un pari.</p></div>
<div>{illu("filet")}<h3>Aucun filet</h3><p>La casse se voit trop tard.</p></div></div>"""),
    page("diapositive-en-deux-colonnes", "diapo-duel", """
<div><p class="k-surtitre">Avant</p><h2>Vibe coding</h2><ul class="k-puces"><li>Une conversation pour tout</li>
<li>Le besoin se précise en corrigeant</li><li>La casse se voit à l'usage</li></ul></div>
<div class="sur-aplat"><p class="k-surtitre">Ce que vous apprenez</p><h2>Développement piloté</h2><ul class="k-puces">
<li>Trois conversations, chacune son rôle</li><li>L'agent vous interroge avant de coder</li><li>Tests, relecture, votre recette</li></ul></div>""", PIED_BLANC),
    page("diapositive-illustree", "diapo-illustree", f"""
<div class="diapo-illustree__image">{illu("branches")}</div>
<div class="diapo-illustree__contenu"><p class="k-surtitre">GitHub, le tableau de bord</p><h2>Le classeur partagé</h2>{LEXIQUE}</div>"""),
    page("diapositive-en-une-phrase", "diapo-phrase sur-aplat", f"""{motif_cercles()}
<p class="k-surtitre">À retenir</p><div class="k-phrase k-phrase--affiche"><h2 class="k-phrase__texte">La robustesse vient d'abord de la méthode : un besoin écrit, des versions, une vérification.</h2></div>""", PIED_BLANC),
    page("diapositive-illustree", "diapo-illustree diapo-illustree--droite", f"""
<div class="diapo-illustree__contenu"><p class="k-surtitre">Bilan</p><h2>Pour samedi 26</h2>{BILAN}</div>
<div class="diapo-illustree__image">{illu("tests")}</div>"""),
]

# ---------------------------------------------------------------- C : affiche, une idée par diapositive
C = [
    page("diapositive-d-ouverture", "diapo-phrase sur-aplat", f"""{motif_diagonales()}
{SUR_TITRE}<h1 style="max-width:62%">Du vibe coding au développement piloté</h1>
<p style="max-width:55%">Mercredi 23 décembre, 9 h 00 – 11 h 30. Vous tenez le clavier.</p>""", PIED_BLANC),
    page("diapositive-intercalaire", "diapo-intercalaire", f"""{motif_cercles()}
<p class="intercalaire__numero">1</p><div><p class="k-surtitre">Partie 1</p><h2>Le mur du vibe coding</h2></div>"""),
    page("diapositive-illustree", "diapo-illustree", f"""
<div class="diapo-illustree__image">{illu("conversation")}</div>
<div class="diapo-illustree__contenu"><p class="k-surtitre">Cause 1 sur 3</p><h2>Le contexte sature</h2>
<p>La conversation s'allonge : l'agent oublie ce que vous avez dit au début, ou le confond.</p></div>"""),
    page("diapositive-en-deux-colonnes", "diapo-pleine", f"""
<div><p class="k-surtitre">Deux façons de travailler</p><h2>Vibe coding ou développement piloté</h2></div>
<div class="diapo-pleine__contenu trio" style="grid-template-columns:1fr 1fr">
<div>{illu("conversation")}<h3>Une conversation pour tout</h3><p>Le besoin se précise en corrigeant.</p></div>
<div>{illu("trois")}<h3>Trois conversations</h3><p>Chacune son rôle : cadrer, livrer, corriger.</p></div></div>"""),
    page("diapositive-capture", "diapo-pleine", """
<div><p class="k-surtitre">GitHub, le tableau de bord</p><h2>Une PR : « voici ce que j'ai changé »</h2></div>
<div class="diapo-pleine__contenu"><figure class="capture"><div class="capture__ecran">Capture : la PR #7 du dépôt de démonstration</div>
<figcaption><ul class="k-puces"><li>Le titre dit la fonctionnalité.</li><li>Les tests sont verts.</li><li>Vous relisez, puis vous mergez.</li></ul></figcaption></figure></div>"""),
    page("diapositive-en-une-phrase", "diapo-phrase", f"""{motif_cercles()}
<p class="k-surtitre">À retenir</p><div class="k-phrase k-phrase--affiche"><h2 class="k-phrase__texte">La robustesse vient d'abord de la méthode.</h2></div>"""),
    page("diapositive-pleine-largeur", "diapo-pleine", f"""
<div><p class="k-surtitre">Bilan</p><h2>Pour samedi 26</h2></div>
<div class="diapo-pleine__contenu trio">
<div>{illu("branches")}<h3>Votre outil sur GitHub</h3><p>Il démarre, sans envoi réel.</p></div>
<div>{illu("glossaire")}<h3>L'ajout d'un jeu</h3><p>Seul, en parcours court.</p></div>
<div>{illu("trois")}<h3>Le premier message</h3><p>Envoyé la veille.</p></div></div>"""),
]

# ---------------------------------------------------------------- planche du trait
NOMS = list(ILLU)
TRAIT = [
    page("diapositive-pleine-largeur", "diapo-pleine", f"""
<div><p class="k-surtitre">Planche du trait</p><h2>Arrondi (Lucide), en haut ; carré (Éditorial), en bas</h2></div>
<div class="diapo-pleine__contenu" style="display:grid;gap:24px">
<div class="planche-trait">{"".join(illu(n) for n in NOMS)}</div>
<div class="planche-trait carre">{"".join(illu(n) for n in NOMS)}</div></div>"""),
    page("diapositive-pleine-largeur", "diapo-pleine sur-aplat", f"""
<div><p class="k-surtitre">Planche du trait, sur l'aplat</p><h2>Arrondi en haut, carré en bas</h2></div>
<div class="diapo-pleine__contenu" style="display:grid;gap:24px">
<div class="planche-trait">{"".join(illu(n) for n in NOMS)}</div>
<div class="planche-trait carre">{"".join(illu(n) for n in NOMS)}</div></div>""", PIED_BLANC),
]

for nom, diapos, titre in [
    ("variante-a", A, "Prototype A, aplat illustré"),
    ("variante-b", B, "Prototype B, demi-cadre illustré"),
    ("variante-c", C, "Prototype C, une idée par diapositive"),
    ("trait", TRAIT, "Prototype, planche du trait"),
]:
    (ICI / f"{nom}.html").write_text(doc(titre, diapos), encoding="utf-8")
    print(nom)
