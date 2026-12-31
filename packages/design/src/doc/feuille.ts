// La feuille que `katalyx-doc` injecte en tête du document, dans `<style data-katalyx>` : la feuille
// Éditoriale du paquet (variables et `@font-face` des instances statiques), la pile de repli des
// polices, le `@page` et le pied « titre · n / N » (ADR 0010), puis la feuille des Composants `k-`
// (ADR 0016). Le JavaScript d'interactivité suit, dans `<script
// data-katalyx>`. Les deux sont réécrits à chaque rendu : rendre le HTML livré redonne le même HTML.
import type { Format } from './pdf.ts'

/** Où chaque fichier de police est servi : une adresse, une data URI, ou `null` pour l'omettre. */
export type SourceDePolice = (fichier: string) => string | null

export interface Options {
  /** Le contenu de `editorial.css`. */
  editorial: string
  format: Format
  /** Le titre du document, écrit dans le pied ; absent, aucun pied (premier passage). */
  titre?: string
  /**
   * Le nombre de diapositives d'une présentation, écrit dans le pied de chacune (« n / N », #88) ;
   * absent, aucun numéro (premier passage).
   */
  diapositives?: number
  /** Vrai si un A4 s'ouvre par une Couverture en bandeau : elle part du bord haut de la page 1. */
  bandeau?: boolean
  police: SourceDePolice
  /** La feuille des Composants : `doc/document.css`, puis `doc/composants/*.css`. */
  composants?: string
}

/**
 * Les polices du pied : le titre, et en A4 le numéro, dans la marge. Elles sont toujours embarquées,
 * même si le texte ne les emploie pas.
 */
export const POLICES_DU_PIED = ['schibsted-grotesk-400.ttf', 'bricolage-grotesque-800.ttf']

const chaineCss = (texte: string) =>
  `"${texte.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ')}"`

/** Les `@font-face` de la feuille Éditoriale, avec leurs sources réécrites ou retirées. */
function policesServies(editorial: string, police: SourceDePolice): string {
  return editorial.replace(/@font-face \{[^}]*\}\n*/g, (bloc) => {
    const fichier = /url\("\.\/polices\/([^"]+)"\)/.exec(bloc)?.[1]
    const source = fichier === undefined ? null : police(fichier)
    return source === null ? '' : bloc.replace(/url\("[^"]+"\)/, `url("${source}")`)
  })
}

interface Page {
  titre: string | undefined
  diapositives: number | undefined
  bandeau: boolean
  /** La valeur d'une variable de la feuille : `@page` ne lit pas les variables. */
  valeur: (variable: string) => string
}

/**
 * Une page fixe ne se fragmente pas : sans cela, une forme plus haute qu'elle (un Disque à fond perdu)
 * est coupée en deux par la pagination de Chrome, et rendue fausse (spec #140, récit 30).
 */
const D_UN_SEUL_BLOC = 'contain: size;'

const PAGES: Record<Format, (page: Page) => string> = {
  // Les marges latérales sont nulles : la marge Pierre va jusqu'au bord. Entre les marges haute et
  // basse, c'est un élément fixe, que Chrome répète (`body::before` de `document.css`) ; dans
  // celles-ci, ce sont les boîtes de marge de gauche (ADR 0021).
  a4: ({ titre, bandeau, valeur }) => {
    const pierre = `width: ${valeur('marge-pierre')};
    background: ${valeur('fond-pierre')};`
    return `@page {
  size: A4;
  margin: 16mm 0 18mm;
  background: ${valeur('fond')};
  @top-left {
    content: "";
    ${pierre}
  }
  @top-right { content: ""; }
  @bottom-left {
    content: ${titre === undefined ? '""' : 'counter(page) " / " counter(pages)'};
    ${pierre}
    margin-top: -1px;
    font-family: "Bricolage Grotesque";
    font-size: 11pt;
    font-weight: 800;
    color: ${valeur('texte')};
    text-align: center;
    vertical-align: middle;
  }
  @bottom-right {
    content: ${titre === undefined ? '""' : chaineCss(titre.trim())};
    padding: 0 ${valeur('page-droite')} 0 calc(${valeur('page-gauche')} - ${valeur('marge-pierre')});
    font-family: "Schibsted Grotesk";
    font-size: 8pt;
    font-weight: 400;
    color: ${valeur('texte-secondaire')};
    text-align: left;
    vertical-align: middle;
  }
}${
      bandeau
        ? `
@page :first {
  margin-top: 0;
}`
        : ''
    }
@page k-page {
  margin: 0;
  @top-left { content: none; }
  @top-right { content: none; }
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}
.k-page {
  page: k-page;
  width: 210mm;
  height: 297mm;
}
@media print {
  .k-page { ${D_UN_SEUL_BLOC} }
}`
  },
  presentation: ({ diapositives }) => `@page {
  size: 960pt 540pt;
  margin: 0;
}
.k-page {
  width: 960pt;
  height: 540pt;
  ${D_UN_SEUL_BLOC}
}${
    diapositives === undefined
      ? ''
      : `
/*
 * Le numéro « n / N » de chaque diapositive, sauf la première (#88). Une diapositive est un enfant
 * direct de <body> ; N est le nombre de celles qui s'affichent, compté par katalyx-doc, comme le
 * compteur, qui saute une page masquée.
 */
body { counter-reset: k-diapositive; }
body > .k-page { counter-increment: k-diapositive; }
body > .k-page ~ .k-page .k-pied--diapo::before {
  content: counter(k-diapositive) ${chaineCss(` / ${diapositives}`)};
  font-variant-numeric: tabular-nums;
}`
  }`,
}

export function feuille({
  editorial,
  format,
  titre,
  diapositives,
  bandeau = false,
  police,
  composants = '',
}: Options): string {
  const valeur = (variable: string) =>
    new RegExp(`--k-${variable}:\\s*([^;]+);`).exec(`${editorial}\n${composants}`)?.[1]?.trim() ??
    '0'
  return `/* Injectée par katalyx-doc (ADR 0010) : réécrite à chaque rendu, ne pas modifier. */
${policesServies(editorial, police).trim()}

/* La pile de repli : Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono, sans police système. */
:root {
  --k-police-titre: "Bricolage Grotesque", "Schibsted Grotesk", "JetBrains Mono";
  --k-police-texte: "Schibsted Grotesk", "Bricolage Grotesque", "JetBrains Mono";
  --k-police-code: "JetBrains Mono", "Bricolage Grotesque", "Schibsted Grotesk";
}
html { font-family: var(--k-police-texte); }
body { margin: 0; }
h1, h2, h3, h4, h5, h6 { font-family: var(--k-police-titre); }
code, pre, kbd, samp { font-family: var(--k-police-code); }
button, input, select, textarea { font: inherit; }

/* Les pages (ADR 0010) ; .k-page est une page de taille fixe : diapositive, couverture. */
${PAGES[format]({ titre, diapositives, bandeau, valeur })}
.k-page {
  box-sizing: border-box;
  overflow: hidden;
  break-before: page;
  break-after: page;
  break-inside: avoid;
}
${composants === '' ? '' : `\n/* Les Composants Éditoriaux (ADR 0016). */\n${composants.trim()}\n`}`
}

/**
 * Le document avec la feuille injectée en tête de `<head>`, après la déclaration du jeu de
 * caractères, et le JavaScript des Composants juste après. Une feuille ou un script déjà injectés
 * sont remplacés : le HTML livré se rend à l'identique.
 */
export function injecter(html: string, css: string, js = ''): string | undefined {
  const sans = html
    .replace(/<style data-katalyx>[\s\S]*?<\/style>\n?/, '')
    .replace(/<script data-katalyx>[\s\S]*?<\/script>\n?/, '')
  const script = js === '' ? '' : `<script data-katalyx>\n${js}</script>\n`
  const bloc = `<style data-katalyx>\n${css}</style>\n${script}`
  const charset = /<meta\s+charset=["']?[\w-]+["']?\s*\/?>\n?/i.exec(sans)
  if (charset)
    return sans.replace(
      charset[0],
      () => `${charset[0]}${charset[0].endsWith('\n') ? '' : '\n'}${bloc}`,
    )
  const tete = /<head(\s[^>]*)?>\n?/i.exec(sans)
  if (!tete) return undefined
  return sans.replace(
    tete[0],
    () => `${tete[0]}${tete[0].endsWith('\n') ? '' : '\n'}<meta charset="utf-8">\n${bloc}`,
  )
}
