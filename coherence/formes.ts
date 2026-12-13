// Les Formes d'Éditorial dans le skill `katalyx-doc` (récits 31, 43, 44 et 48, ADR 0016). Chaque
// Forme P1 et P2 de `editorial/inventaire.md` a son dossier `skills/katalyx-doc/formes/<identifiant>/`,
// avec sa description (`forme.md`) et son document d'exemple (`exemple.html`, rendu en CI par
// `pnpm exemples`), et le skill la nomme ; aucun dossier n'existe pour une Forme hors de
// l'inventaire. Les six rendus des skills internes restent hors de la spec #23 (décision du
// 13/12/2026) : inventoriés en P2, ils n'ont pas de dossier. Chaque `forme.md` dit son registre, et
// seul un document interne tutoie (règle `registre` du Socle).

import { FORMES } from './composants-editoriaux.ts'
import type { Doc } from './doc.ts'
import { SKILL_KATALYX_DOC } from './floor.ts'
import { lireInventaire } from './inventaires.ts'

/** Les rendus des skills internes : P2 de l'inventaire, hors de la spec #23. */
export const RENDUS_DES_SKILLS_INTERNES = [
  'note-de-recherche',
  'revue-architecture',
  'spec',
  'diagnostic',
  'carte-de-route',
  'revue-de-code',
]

/** Les Formes internes, les seules où le tutoiement est permis (règle `registre`). */
export const FORMES_INTERNES = ['atelier', 'preparation']

export function verifierFormes(doc: Doc): string[] {
  const inventaire = 'editorial/inventaire.md'
  const { contenu, entrees } = lireInventaire(doc, 'editorial')
  if (contenu === undefined) return []
  const formes = entrees.filter((e) => e.couche === 'Forme')
  const attendues = formes.filter(
    (e) =>
      (e.priorite === 'P1' || e.priorite === 'P2') &&
      !e.identifiants.some((id) => RENDUS_DES_SKILLS_INTERNES.includes(id)),
  )
  const fautes: string[] = []

  for (const e of attendues)
    for (const id of e.identifiants)
      for (const [fichier, quoi] of [
        ['forme.md', 'de description'],
        ['exemple.html', 'd’exemple'],
      ] as const)
        if (doc.lire(`${FORMES}/${id}/${fichier}`) === undefined)
          fautes.push(
            `${inventaire}:${e.ligne} : la Forme « ${e.nom} » n’a pas ${quoi} ${FORMES}/${id}/${fichier}`,
          )

  const skill = doc.lire(SKILL_KATALYX_DOC)
  if (skill !== undefined)
    for (const id of attendues.flatMap((e) => e.identifiants))
      if (!skill.includes(`\`${id}\``))
        fautes.push(`${SKILL_KATALYX_DOC} : la Forme « ${id} » n’y est pas nommée`)

  const inventoriees = new Set(formes.flatMap((e) => e.identifiants))
  for (const dossier of doc.lister(FORMES)) {
    if (!inventoriees.has(dossier)) {
      fautes.push(`${FORMES}/${dossier} : « ${dossier} » n’est pas une Forme de ${inventaire}`)
      continue
    }
    if (RENDUS_DES_SKILLS_INTERNES.includes(dossier)) {
      fautes.push(
        `${FORMES}/${dossier} : « ${dossier} » est un rendu de skill interne, hors de la spec #23`,
      )
      continue
    }
    const description = doc.lire(`${FORMES}/${dossier}/forme.md`)
    if (description === undefined) continue
    const registre = /^\|\s*Registre\s*\|\s*([^|]*)\|/m.exec(description)?.[1]?.trim()
    if (registre === undefined)
      fautes.push(`${FORMES}/${dossier}/forme.md : ligne « Registre » absente`)
    else if (/^tutoiement/i.test(registre) && !FORMES_INTERNES.includes(dossier))
      fautes.push(
        `${FORMES}/${dossier}/forme.md : tutoiement hors des Formes internes (${FORMES_INTERNES.join(', ')}) : règle registre`,
      )
  }
  return fautes
}
