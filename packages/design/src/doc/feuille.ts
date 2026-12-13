// La feuille que `katalyx-doc` injecte en tête du document, dans `<style data-katalyx>` : la feuille
// Éditoriale du paquet (variables et `@font-face` des instances statiques), la pile de repli des
// polices, le `@page` et le pied « titre · n / N » (ADR 0010). Elle est réécrite à chaque rendu :
// rendre le HTML livré redonne le même HTML.
import type { Format } from './pdf.ts'

/** Où chaque fichier de police est servi : une adresse, une data URI, ou `null` pour l'omettre. */
export type SourceDePolice = (fichier: string) => string | null

export interface Options {
  /** Le contenu de `editorial.css`. */
  editorial: string
  format: Format
  /** Le titre du document, écrit dans le pied ; absent, aucun pied (premier passage). */
  titre?: string
  police: SourceDePolice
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

const PAGES: Record<Format, (titre: string | undefined, couleur: string) => string> = {
  a4: (titre, couleur) => `@page {
  size: A4;
  margin: 16mm 16mm 18mm;${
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
}`,
  presentation: () => `@page {
  size: 960pt 540pt;
  margin: 0;
}
.k-page {
  width: 960pt;
  height: 540pt;
}`,
}

export function feuille({ editorial, format, titre, police }: Options): string {
  const couleur = /--k-texte-secondaire:\s*([^;]+);/.exec(editorial)?.[1] ?? 'currentColor'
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
${PAGES[format](titre, couleur.trim())}
.k-page {
  box-sizing: border-box;
  overflow: hidden;
  break-before: page;
  break-after: page;
  break-inside: avoid;
}
`
}

/**
 * Le document avec la feuille injectée en tête de `<head>`, après la déclaration du jeu de
 * caractères. Une feuille déjà injectée est remplacée : le HTML livré se rend à l'identique.
 */
export function injecter(html: string, css: string): string | undefined {
  const sans = html.replace(/<style data-katalyx>[\s\S]*?<\/style>\n?/, '')
  const bloc = `<style data-katalyx>\n${css}</style>\n`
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
