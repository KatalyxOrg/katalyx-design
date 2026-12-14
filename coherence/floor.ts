// Le Floor recopié dans le skill `design-system` (récit 29, ADR 0003) : chaque section « ## Floor »
// des trois `regles.md` y est recopiée telle quelle, sous « ## Floor du Socle », « ## Floor de la
// Déclinaison Éditorial » et « ## Floor de la Déclinaison Produit ». Les liens relatifs d'un
// `regles.md` sont comparés une fois écrits depuis le skill, qui embarque la doc dans `doc/` : un
// agent les suit depuis le dossier du skill. Copié des garde-fous de Kather (`floor.ts`), puis
// étendu aux trois Floor. Le skill `katalyx-doc` recopie le Floor du Socle et d'Éditorial (récit 31) :
// il n'embarque pas la doc, et lie celle du skill `design-system`, installé à côté de lui au même tag.
import { posix } from 'node:path'
import { type Doc, estExterne, type Partie, rubriques } from './doc.ts'

export const SKILL_DESIGN_SYSTEM = 'skills/design-system/SKILL.md'
export const SKILL_KATALYX_DOC = 'skills/katalyx-doc/SKILL.md'

/** Le titre, dans un skill, de la copie du Floor de chaque partie. */
export const TITRES_DU_FLOOR: Record<Partie, string> = {
  socle: 'Floor du Socle',
  editorial: 'Floor de la Déclinaison Éditorial',
  produit: 'Floor de la Déclinaison Produit',
}

interface Copie {
  skill: string
  parties: Partie[]
  /** Un chemin de la doc (`socle/fondations/logo.md`) tel que le skill l'écrit. */
  lien: (cheminDoc: string) => string
}

export const COPIES: Copie[] = [
  {
    skill: SKILL_DESIGN_SYSTEM,
    parties: ['socle', 'editorial', 'produit'],
    lien: (cheminDoc) => `doc/${cheminDoc}`,
  },
  {
    skill: SKILL_KATALYX_DOC,
    parties: ['socle', 'editorial'],
    lien: (cheminDoc) => `../design-system/doc/${cheminDoc}`,
  },
]

interface LigneFloor {
  texte: string
  ligne: number
}

/** Le contenu d'une section, chaque lien relatif récrit par `reecrire`, sans lignes vides autour. */
function section(
  contenu: string | undefined,
  titre: string,
  reecrire: (cible: string) => string,
): LigneFloor[] | undefined {
  const trouvee =
    contenu === undefined ? undefined : rubriques(contenu).find((r) => r.titre === titre)
  if (!trouvee) return undefined
  const lignes = trouvee.contenu.split('\n').map((texte, i) => ({
    texte: texte
      .trimEnd()
      .replace(/\]\(([^)\s]+)\)/g, (lien, cible: string) =>
        estExterne(cible) ? lien : `](${reecrire(cible)})`,
      ),
    ligne: trouvee.debut + i,
  }))
  while (lignes[0]?.texte === '') lignes.shift()
  while (lignes.at(-1)?.texte === '') lignes.pop()
  return lignes
}

export function verifierFloorRecopie(doc: Doc): string[] {
  return COPIES.flatMap(({ skill, parties, lien }) => {
    const texteDuSkill = doc.lire(skill)
    if (texteDuSkill === undefined) return []
    return parties.flatMap((partie) => {
      const titre = TITRES_DU_FLOOR[partie]
      const regles = `${partie}/regles.md`
      const source =
        section(doc.fichiers.get(regles), 'Floor', (cible) =>
          lien(
            cible.startsWith('#')
              ? `${regles}${cible}`
              : posix.normalize(posix.join(partie, cible)),
          ),
        ) ?? []
      const copie = section(texteDuSkill, titre, (cible) => cible)
      if (!copie) return [`${skill} : section « ## ${titre} » absente`]
      for (const [i, attendue] of source.entries()) {
        const trouvee = copie[i]
        if (!trouvee)
          return [`${skill} : le ${titre} s’arrête avant la ligne ${regles}:${attendue.ligne}`]
        if (trouvee.texte !== attendue.texte)
          return [
            `${skill}:${trouvee.ligne} : le ${titre} diffère de ${regles}:${attendue.ligne} : « ${trouvee.texte} » au lieu de « ${attendue.texte} »`,
          ]
      }
      const enTrop = copie[source.length]
      return enTrop ? [`${skill}:${enTrop.ligne} : ligne en trop dans le ${titre}`] : []
    })
  })
}
