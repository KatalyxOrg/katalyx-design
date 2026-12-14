// La frontière entre le Socle et les Déclinaisons, lue dans le chemin (ADR 0003, récit 24). Le
// Socle n'a ni Composant ni Modèle ; une valeur brute ne vit que dans le Socle (ADR 0002) ; Éditorial
// n'a que le clair ; les classes `k-` ne sont qu'à Éditorial ; et les liens ne franchissent pas la
// frontière : le Socle ne lie aucune Déclinaison, une Déclinaison ne lie pas l'autre. Un agent qui
// charge le Socle et sa Déclinaison n'a jamais besoin de l'autre.
import { estPrimitif } from '../chaine/lire.ts'
import {
  codes,
  DOSSIERS,
  type Doc,
  estExterne,
  liens,
  NOM_DE_PARTIE,
  partieDe,
  RACINE_DOC,
  resoudre,
  tableaux,
  texteVisible,
} from './doc.ts'

/** Les fichiers permis à la racine de la doc. */
const A_LA_RACINE = ['README.md']
/** Les fichiers permis à la racine d'une partie. */
const A_LA_RACINE_D_UNE_PARTIE = ['regles.md', 'inventaire.md', 'README.md']

function rangement(chemin: string): string | undefined {
  const partie = partieDe(chemin)
  if (!partie)
    return A_LA_RACINE.includes(chemin)
      ? undefined
      : 'hors de socle/, editorial/ et produit/ : la frontière se lit dans le chemin'
  const [, dossier = '', ...reste] = chemin.split('/')
  if (reste.length === 0)
    return partie === 'socle' && dossier === 'inventaire.md'
      ? 'le Socle n’a pas d’inventaire : chaque Déclinaison a le sien'
      : A_LA_RACINE_D_UNE_PARTIE.includes(dossier)
        ? undefined
        : `fichier inconnu à la racine de ${partie}/ (${A_LA_RACINE_D_UNE_PARTIE.join(', ')})`
  if (partie === 'socle' && (dossier === 'composants' || dossier === 'modeles'))
    return `le Socle n’a aucun ${dossier === 'composants' ? 'Composant' : 'Modèle'} : la Fiche va dans editorial/ ou produit/ (une Fiche par Déclinaison)`
  if (!(dossier in DOSSIERS) && dossier !== '_gabarits')
    return `dossier « ${dossier} » inconnu (${[...Object.keys(DOSSIERS), '_gabarits'].join(', ')})`
  return undefined
}

/** Les tableaux de jetons (entre balises) d'un fichier, avec leurs lignes. */
function tableauxDeJetons(contenu: string) {
  const sansCode = contenu.replace(/```[\s\S]*?```/g, (b) => b.replace(/[^\n]/g, ''))
  const blocs = [
    ...sansCode.matchAll(/<!--\s*jetons:debut\b[^>]*-->([\s\S]*?)<!--\s*jetons:fin\s*-->/g),
  ]
  return blocs.flatMap((bloc) => {
    const debut = sansCode.slice(0, bloc.index).split('\n').length
    return tableaux(bloc[1] ?? '', debut)
  })
}

export function verifierFrontiere(doc: Doc): string[] {
  const fautes: string[] = []
  for (const [chemin, contenu] of [...doc.fichiers].sort(([a], [b]) => a.localeCompare(b))) {
    const faute = rangement(chemin)
    if (faute) {
      fautes.push(`${chemin} : ${faute}`)
      continue
    }
    const partie = partieDe(chemin)
    if (!partie) continue

    for (const t of tableauxDeJetons(contenu)) {
      if (partie === 'editorial' && t.entete.includes('Sombre'))
        fautes.push(
          `${chemin}:${t.ligne} : colonne « Sombre » dans Éditorial, qui n’a que le clair (ADR 0002)`,
        )
      if (partie !== 'socle')
        for (const { cellules, ligne } of t.lignes) {
          const nom = codes(cellules[0] ?? '')[0] ?? ''
          if (estPrimitif(nom))
            fautes.push(
              `${chemin}:${ligne} : \`${nom}\` est une valeur brute : elle vit dans le Socle, une Déclinaison ne nomme que ses rôles`,
            )
        }
    }

    for (const { cible, ligne } of liens(contenu)) {
      if (estExterne(cible) || cible.startsWith('#')) continue
      const vers = resoudre(chemin, cible.split('#')[0] ?? '')
      if (!vers.startsWith(`${RACINE_DOC}/`)) continue
      const autre = partieDe(vers.slice(RACINE_DOC.length + 1))
      if (!autre || autre === partie || autre === 'socle') continue
      fautes.push(
        partie === 'socle'
          ? `${chemin}:${ligne} : lien vers ${autre}/ : le Socle ne lie aucune Déclinaison`
          : `${chemin}:${ligne} : lien vers ${autre}/ : ${NOM_DE_PARTIE[partie]} ne lie que le Socle et elle-même`,
      )
    }

    if (partie === 'produit')
      texteVisible(contenu)
        .split('\n')
        .forEach((ligne, i) => {
          for (const classe of codes(ligne).filter((c) => /^k-[a-z]/.test(c)))
            fautes.push(
              `${chemin}:${i + 1} : classe \`${classe}\` : les classes \`k-\` sont le balisage d’Éditorial`,
            )
        })
  }
  return fautes
}
