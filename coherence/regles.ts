// Les trois `regles.md` (récit 22, ADR 0003) : `socle/regles.md`, `editorial/regles.md` et
// `produit/regles.md`. Chaque règle a un identifiant en français ASCII, unique dans tout le design
// system (une Levée désigne sa règle sans ambiguïté), un niveau et un ou plusieurs vérificateurs.
// Le Floor est regroupé en tête de chaque fichier, pour être recopié tel quel dans les skills.
// Copié des garde-fous de Kather (`regles.ts`), puis adapté aux trois fichiers et à `katalyx-doc`.
import {
  codes,
  type Doc,
  PARTIES,
  rubriques,
  tableaux,
  tableauxNommes,
  texteVisible,
} from './doc.ts'

export const FICHIERS_DE_REGLES = PARTIES.map((p) => `${p}/regles.md`)
export const ENTETE_REGLES = ['Identifiant', 'Niveau', 'Vérificateur', 'Énoncé', 'Source']
export const NIVEAUX = ['Floor', 'Reflex', 'Finish']
/**
 * `lint` : un plugin GritQL lancé par `katalyx-design verifier` dans un Support ; `test` : un test
 * Vitest du dépôt (chaîne des jetons, Composants, e-mails, doc) ; `katalyx-doc` : une des treize
 * vérifications de la commande ; `capture` : une Planche ; `relecture` : le relecteur, puis Victor.
 */
export const VERIFICATEURS = ['lint', 'test', 'katalyx-doc', 'capture', 'relecture']
/** Les vérificateurs automatiques : une règle qui en a un est citée par son identifiant. */
export const AUTOMATIQUES = ['lint', 'test', 'katalyx-doc']

export interface Regle {
  identifiant: string
  niveau: string
  verificateurs: string[]
  fichier: string
  section: string | undefined
  ligne: number
}

/** Les vérificateurs d'une cellule : `lint, katalyx-doc` → `['lint', 'katalyx-doc']`. */
export const verificateursDe = (cellule: string) =>
  cellule
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v !== '')

interface Section {
  /** Le titre `## ` de la section, ou `undefined` pour ce qui précède le premier titre. */
  titre: string | undefined
  contenu: string
  debut: number
}

/** Les sections d'un `regles.md`, précédées du texte écrit avant le premier titre `## `. */
function sections(contenu: string): Section[] {
  const titrees = rubriques(contenu)
  const avant = texteVisible(contenu)
    .split('\n')
    .slice(0, (titrees[0]?.ligne ?? Number.POSITIVE_INFINITY) - 1)
    .join('\n')
  return [{ titre: undefined, contenu: avant, debut: 1 }, ...titrees]
}

/** Les règles des trois `regles.md`, dans l'ordre Socle, Éditorial, Produit. */
export function reglesDe(doc: Doc): Regle[] {
  return FICHIERS_DE_REGLES.flatMap((fichier) => {
    const contenu = doc.fichiers.get(fichier)
    if (contenu === undefined) return []
    return sections(contenu).flatMap((section) =>
      tableauxNommes(section.contenu, ENTETE_REGLES, section.debut).lignes.map(
        ({ cellules, ligne }) => {
          const identifiant = cellules.Identifiant ?? ''
          return {
            identifiant: /^\s*`[^`]+`\s*$/.test(identifiant) ? (codes(identifiant)[0] ?? '') : '',
            niveau: cellules.Niveau ?? '',
            verificateurs: verificateursDe(cellules['Vérificateur'] ?? ''),
            fichier,
            section: section.titre,
            ligne,
          }
        },
      ),
    )
  })
}

/** Les tableaux mal placés (avant tout titre) ou qui ont perdu une colonne attendue. */
function tableauxFautifs(fichier: string, contenu: string): string[] {
  return sections(contenu).flatMap((section) => [
    ...(section.titre === undefined
      ? tableaux(section.contenu, section.debut)
          .filter((t) => ENTETE_REGLES.every((nom) => t.entete.includes(nom)))
          .map(
            (t) =>
              `${fichier}:${t.ligne} : tableau de règles hors de toute section : le ranger sous « ## Floor » ou une autre section`,
          )
      : []),
    ...tableauxNommes(section.contenu, ENTETE_REGLES, section.debut).illisibles.map(
      ({ ligne, absentes }) =>
        `${fichier}:${ligne} : tableau de règles illisible, colonnes absentes : ${absentes.join(', ')}`,
    ),
  ])
}

export function verifierRegles(doc: Doc): string[] {
  const fautes: string[] = [...doc.fichiers.keys()]
    .filter((c) => /(^|\/)regles\.md$/.test(c) && !FICHIERS_DE_REGLES.includes(c))
    .map((c) => `${c} : un fichier de règles vit dans socle/, editorial/ ou produit/`)
  for (const fichier of FICHIERS_DE_REGLES) {
    const contenu = doc.fichiers.get(fichier)
    if (contenu === undefined) continue
    fautes.push(...tableauxFautifs(fichier, contenu))
    const premiere = rubriques(contenu)[0]
    if (premiere && premiere.titre !== 'Floor')
      fautes.push(
        `${fichier} : la première section doit être « ## Floor », pas « ${premiere.titre} »`,
      )
  }

  const vus = new Map<string, string>()
  for (const r of reglesDe(doc)) {
    const ici = `${r.fichier}:${r.ligne}`
    if (r.identifiant === '') fautes.push(`${ici} : identifiant absent (entre accents graves)`)
    else if (vus.has(r.identifiant))
      fautes.push(
        `${ici} : identifiant « ${r.identifiant} » déjà employé (${vus.get(r.identifiant)})`,
      )
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.identifiant))
      fautes.push(
        `${ici} : identifiant « ${r.identifiant} » hors du français ASCII (minuscules, chiffres, tirets)`,
      )
    if (r.identifiant !== '' && !vus.has(r.identifiant)) vus.set(r.identifiant, ici)

    if (!NIVEAUX.includes(r.niveau))
      fautes.push(`${ici} : niveau « ${r.niveau} » inconnu (${NIVEAUX.join(', ')})`)
    const inconnus = r.verificateurs.filter((v) => !VERIFICATEURS.includes(v))
    if (r.verificateurs.length === 0 || inconnus.length > 0)
      fautes.push(
        `${ici} : vérificateur « ${inconnus.join(', ')} » inconnu (${VERIFICATEURS.join(', ')})`,
      )

    if (r.niveau === 'Floor' && r.section !== undefined && r.section !== 'Floor')
      fautes.push(`${ici} : règle Floor hors de la section « Floor »`)
    if (r.section === 'Floor' && NIVEAUX.includes(r.niveau) && r.niveau !== 'Floor')
      fautes.push(`${ici} : règle ${r.niveau} dans la section « Floor »`)
    if (r.niveau === 'Finish' && r.verificateurs.some((v) => AUTOMATIQUES.includes(v)))
      fautes.push(`${ici} : une règle Finish n’est jamais vérifiée par lint, test ni katalyx-doc`)
  }
  return fautes
}
