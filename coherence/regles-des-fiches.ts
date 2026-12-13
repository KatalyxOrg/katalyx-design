// Les règles écrites dans les Fiches : chacune tient sur une ligne et porte son niveau et ses
// vérificateurs ; une règle automatique cite son identifiant, défini dans l'un des trois
// `regles.md`, au même niveau et avec les mêmes vérificateurs. Forme :
// « - **À éviter** · Floor · lint `bouton-icone-sans-nom` : un Bouton sans nom accessible… »
// Copié des garde-fous de Kather (`regles-des-fiches.ts`).
import {
  type Doc,
  fiches,
  frontMatter,
  rubriques,
  STATUTS_FINIS,
  type TypeFiche,
  texte,
} from './doc.ts'
import {
  AUTOMATIQUES,
  NIVEAUX,
  type Regle,
  reglesDe,
  VERIFICATEURS,
  verificateursDe,
} from './regles.ts'

/** Les rubriques dont chaque puce est une règle. */
const RUBRIQUES_DE_REGLES: Record<TypeFiche, string[]> = {
  composant: ['Rédaction', 'À faire / À éviter'],
  modele: ['À faire / À éviter'],
  fondation: ['Règles', 'À faire / À éviter'],
}

const FORME =
  /^[-*] \*\*(À faire|À éviter|Règle)\*\* · (\S+) · ([a-z-]+(?:, [a-z-]+)*)(?: `([^`]+)`)? : \S/
const ETIQUETTE = /^[-*] \*\*(À faire|À éviter|Règle)\*\*/

function verifierLigne(
  ligne: string,
  ici: string,
  regles: Map<string, Regle>,
  fautes: string[],
): string | undefined {
  const forme = FORME.exec(ligne)
  if (!forme) {
    fautes.push(
      `${ici} : règle mal formée (forme : « - **Règle** · Niveau · vérificateur \`identifiant\` : énoncé »)`,
    )
    return undefined
  }
  const [, etiquette = '', niveau = '', cellule = '', identifiant] = forme
  const verificateurs = verificateursDe(cellule)
  if (!NIVEAUX.includes(niveau))
    fautes.push(`${ici} : niveau « ${niveau} » inconnu (${NIVEAUX.join(', ')})`)
  for (const v of verificateurs.filter((v) => !VERIFICATEURS.includes(v)))
    fautes.push(`${ici} : vérificateur « ${v} » inconnu (${VERIFICATEURS.join(', ')})`)
  if (identifiant === undefined) {
    const automatique = verificateurs.find((v) => AUTOMATIQUES.includes(v))
    if (automatique)
      fautes.push(
        `${ici} : une règle vérifiée par ${automatique} cite son identifiant de regles.md`,
      )
    return etiquette
  }
  const regle = regles.get(identifiant)
  if (!regle) fautes.push(`${ici} : identifiant « ${identifiant} » absent des regles.md`)
  else if (regle.niveau !== niveau)
    fautes.push(
      `${ici} : « ${identifiant} » est ${regle.niveau} dans ${regle.fichier}, pas ${niveau}`,
    )
  else if (regle.verificateurs.join(', ') !== verificateurs.join(', '))
    fautes.push(
      `${ici} : « ${identifiant} » est vérifiée par ${regle.verificateurs.join(', ')} dans ${regle.fichier}, pas ${verificateurs.join(', ')}`,
    )
  return etiquette
}

export function verifierReglesDesFiches(doc: Doc): string[] {
  const regles = new Map(reglesDe(doc).map((r) => [r.identifiant, r]))
  return fiches(doc).flatMap(({ chemin, type, contenu }) => {
    const enTete = frontMatter(contenu)
    if (!enTete) return []
    const fautes: string[] = []
    const compte = { 'À faire': 0, 'À éviter': 0 }
    for (const rubrique of rubriques(enTete.corps)) {
      const deRegles = RUBRIQUES_DE_REGLES[type].includes(rubrique.titre)
      rubrique.contenu.split('\n').forEach((ligne, i) => {
        if (!/^[-*] /.test(ligne) || !(deRegles || ETIQUETTE.test(ligne))) return
        const etiquette = verifierLigne(ligne, `${chemin}:${rubrique.debut + i}`, regles, fautes)
        if (
          rubrique.titre === 'À faire / À éviter' &&
          (etiquette === 'À faire' || etiquette === 'À éviter')
        )
          compte[etiquette]++
      })
    }
    const statut = texte(enTete.champs, 'statut') ?? ''
    if (STATUTS_FINIS.includes(statut) && (compte['À faire'] < 2 || compte['À éviter'] < 2))
      fautes.push(
        `${chemin} : ${compte['À faire']} « À faire » et ${compte['À éviter']} « À éviter » : une Fiche ${statut} en a au moins deux de chaque`,
      )
    return fautes
  })
}
