// La feuille que `katalyx-doc` injecte en tête du document, dans `<style data-katalyx>` : la feuille
// Éditoriale du paquet (variables et `@font-face` des instances statiques), la pile de repli des
// polices, le `@page` et le pied « titre · n / N » (ADR 0010), puis la feuille des Composants `k-`
// (ADR 0016), ses logos en data URI. Le JavaScript d'interactivité suit, dans `<script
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
  police: SourceDePolice
  /** La feuille des Composants : `doc/document.css`, puis `doc/composants/*.css`. */
  composants?: string
  /** La data URI d'un logo du paquet (`symbole-blanc.svg`), pour les `url()` de la feuille des Composants. */
  logo?: (fichier: string) => string | undefined
}

/** La police et la graisse du pied : elle est toujours embarquée, même si le texte ne l'emploie pas. */
export const POLICE_DU_PIED = 'schibsted-grotesk-400.ttf'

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
  couleur: string
  /** La marge latérale de la page A4, le rôle `marge-page` (68 px, arbitré en #26). */
  marge: string
}

/**
 * Une page fixe ne se fragmente pas : sans cela, une forme plus haute qu'elle (un Disque à fond perdu)
 * est coupée en deux par la pagination de Chrome, et rendue fausse (spec #140, récit 30).
 */
const D_UN_SEUL_BLOC = 'contain: size;'

const PAGES: Record<Format, (page: Page) => string> = {
  a4: ({ titre, couleur, marge }) => `@page {
  size: A4;
  margin: 16mm ${marge} 18mm;${
    titre === undefined
      ? ''
      : `
  @bottom-left {
    content: ${chaineCss(`${titre.trim()} · `)} counter(page) " / " counter(pages);
    font-family: "Schibsted Grotesk";
    font-size: 8pt;
    font-weight: 400;
    color: ${couleur};
    vertical-align: top;
  }`
  }
}
@page k-page {
  margin: 0;
  @bottom-left { content: none; }
}
.k-page {
  page: k-page;
  width: 210mm;
  height: 297mm;
}
@media print {
  .k-page { ${D_UN_SEUL_BLOC} }
}`,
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

/** Les `url("…/logos/<fichier>")` de la feuille des Composants, réécrites en data URI. */
function logosServis(css: string, logo: Options['logo']): string {
  return css.replace(/url\("(?:\.\.\/)*logos\/([a-z0-9-]+\.svg)"\)/g, (url, fichier: string) => {
    const source = logo?.(fichier)
    return source === undefined ? url : `url("${source}")`
  })
}

export function feuille({
  editorial,
  format,
  titre,
  diapositives,
  police,
  composants = '',
  logo,
}: Options): string {
  const couleur = /--k-texte-secondaire:\s*([^;]+);/.exec(editorial)?.[1] ?? 'currentColor'
  // `@page` ne lit pas les variables : la valeur du rôle est recopiée depuis la feuille Éditoriale.
  const marge = /--k-marge-page:\s*([^;]+);/.exec(editorial)?.[1]?.trim() ?? '18mm'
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
${PAGES[format]({ titre, diapositives, couleur: couleur.trim(), marge })}
.k-page {
  box-sizing: border-box;
  overflow: hidden;
  break-before: page;
  break-after: page;
  break-inside: avoid;
}
${composants === '' ? '' : `\n/* Les Composants Éditoriaux (ADR 0016). */\n${logosServis(composants, logo).trim()}\n`}`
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
