// L'en-tête du skill `design-system` (récit 27, ADR 0006) : le skill vit au même tag que le paquet
// de son Support. Sa ligne `version:` est celle de `@katalyx/design`, que `pnpm release` aligne, et
// que `katalyx-design verifier` compare dans un Support.
import { type Doc, frontMatter, texte } from './doc.ts'
import { SKILL_DESIGN_SYSTEM } from './floor.ts'

const PAQUET = 'packages/design/package.json'

export function verifierSkill(doc: Doc): string[] {
  const contenu = doc.lire(SKILL_DESIGN_SYSTEM)
  if (contenu === undefined)
    return doc.fichiers.size === 0 ? [] : [`${SKILL_DESIGN_SYSTEM} : skill absent`]
  const champs = frontMatter(contenu)?.champs ?? {}
  const fautes: string[] = []
  const nom = texte(champs, 'name') ?? ''
  if (nom !== 'design-system')
    fautes.push(`${SKILL_DESIGN_SYSTEM} : name « ${nom} » au lieu de « design-system »`)
  if (!texte(champs, 'description')) fautes.push(`${SKILL_DESIGN_SYSTEM} : description absente`)
  const attendue = (JSON.parse(doc.lire(PAQUET) ?? '{}') as { version?: string }).version
  const version = texte(champs, 'version') ?? ''
  const raison = `celle de @katalyx/design (pnpm release les aligne)`
  if (version === '')
    fautes.push(
      `${SKILL_DESIGN_SYSTEM} : ligne version: absente, attendue « ${attendue} », ${raison}`,
    )
  else if (version !== attendue)
    fautes.push(
      `${SKILL_DESIGN_SYSTEM} : version « ${version} » au lieu de « ${attendue} », ${raison}`,
    )
  return fautes
}
