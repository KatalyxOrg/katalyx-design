// Les Fiches et leurs gabarits (récit 17) : chaque Fiche, et chaque gabarit, a les rubriques de sa
// sorte et de sa partie, dans l'ordre, et un statut valide. Une Fiche Spécifiée ou Prête les a
// toutes remplies (définition du fini). Copié des garde-fous de Kather (`rubriques.ts`).
import {
  type Doc,
  fiches,
  frontMatter,
  GABARITS,
  liste,
  type Partie,
  rubriques,
  rubriquesAttendues,
  STATUTS,
  STATUTS_FINIS,
  type TypeFiche,
  texte,
} from './doc.ts'

export function verifierRubriques(doc: Doc, { gabaritsExiges = false } = {}): string[] {
  const absents = Object.keys(GABARITS)
    .filter((chemin) => gabaritsExiges && !doc.fichiers.has(chemin))
    .map((chemin) => `${chemin} : gabarit absent`)
  const gabarits = Object.entries(GABARITS).flatMap(([chemin, sorte]) => {
    const contenu = doc.fichiers.get(chemin)
    return contenu === undefined ? [] : [{ chemin, ...sorte, contenu }]
  })
  return [...[...fiches(doc), ...gabarits].flatMap(verifierFiche), ...absents]
}

function verifierFiche({
  chemin,
  partie,
  type,
  contenu,
}: {
  chemin: string
  partie: Partie
  type: TypeFiche
  contenu: string
}): string[] {
  const enTete = frontMatter(contenu)
  if (!enTete) return [`${chemin} : front-matter absent`]
  const statut = texte(enTete.champs, 'statut') ?? ''
  if (!(STATUTS as readonly string[]).includes(statut))
    return [`${chemin} : statut « ${statut} » inconnu (Brouillon, Spécifiée, Prête ou Dépréciée)`]

  // Une sorte de Fiche absente de sa partie (un Composant du Socle) relève de la frontière.
  const attendues = rubriquesAttendues(partie, type, liste(enTete.champs, 'rendus'))
  if (!attendues) return []
  const trouvees = rubriques(enTete.corps)
  for (const [i, attendue] of attendues.entries()) {
    const trouvee = trouvees[i]
    if (trouvee === undefined) return [`${chemin} : rubrique « ${attendue} » absente`]
    if (trouvee.titre !== attendue)
      return [`${chemin} : rubrique n° ${i + 1} « ${trouvee.titre} » au lieu de « ${attendue} »`]
  }
  const enTrop = trouvees[attendues.length]
  if (enTrop)
    return [`${chemin} : rubrique « ${enTrop.titre} » en trop après « ${attendues.at(-1)} »`]

  if (!STATUTS_FINIS.includes(statut)) return []
  return trouvees
    .filter((r) => r.contenu.trim() === '')
    .map((r) => `${chemin} : rubrique « ${r.titre} » vide alors que la Fiche est ${statut}`)
}
