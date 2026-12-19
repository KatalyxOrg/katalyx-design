// L'en-tête des skills du dépôt (récits 27 et 31, ADR 0006) : un skill vit au même tag que le paquet
// de son Support. Sa ligne `version:` est celle de `@katalyx/design`, que `pnpm release` aligne, et
// que `katalyx-design verifier` compare dans un Support. Le skill `katalyx-doc` appelle en plus la
// commande du paquet à cette version, et ne garde que ses instructions, ses Formes et leurs exemples :
// aucun asset ni aucune chaîne de rendu n'y est recopié (les anciennes chaînes Python disparaissent).
import { parse } from 'yaml'
import { type Doc, frontMatter, texte } from './doc.ts'
import { SKILL_DESIGN_SYSTEM, SKILL_KATALYX_DOC } from './floor.ts'

const PAQUET = 'packages/design/package.json'
const DOSSIER_KATALYX_DOC = 'skills/katalyx-doc'
const FICHIERS_D_UNE_FORME = ['exemple.html', 'forme.md']

/** Le nom, la description et la version d'un skill ; sa version, si elle est lisible. */
function verifierEntete(doc: Doc, chemin: string, nomAttendu: string, attendue?: string) {
  const contenu = doc.lire(chemin) ?? ''
  const champs = frontMatter(contenu)?.champs ?? {}
  const fautes: string[] = []
  // L'outil d'installation (`npx skills`) lit l'en-tête en YAML et ignore un skill illisible.
  const entete = /^---\n([\s\S]*?)\n---\n/.exec(contenu)?.[1]
  if (entete !== undefined)
    try {
      parse(entete)
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message.split('\n')[0] : String(erreur)
      return [`${chemin} : en-tête YAML illisible (${message}) : npx skills ignorerait le skill`]
    }
  const nom = texte(champs, 'name') ?? ''
  if (nom !== nomAttendu) fautes.push(`${chemin} : name « ${nom} » au lieu de « ${nomAttendu} »`)
  if (!texte(champs, 'description')) fautes.push(`${chemin} : description absente`)
  const version = texte(champs, 'version') ?? ''
  const raison = `celle de @katalyx/design (pnpm release les aligne)`
  if (version === '')
    fautes.push(`${chemin} : ligne version: absente, attendue « ${attendue} », ${raison}`)
  else if (version !== attendue)
    fautes.push(`${chemin} : version « ${version} » au lieu de « ${attendue} », ${raison}`)
  return fautes
}

function verifierKatalyxDoc(doc: Doc, attendue?: string): string[] {
  const contenu = doc.lire(SKILL_KATALYX_DOC)
  const formes = doc.lister(`${DOSSIER_KATALYX_DOC}/formes`)
  if (contenu === undefined)
    return formes.length === 0 ? [] : [`${SKILL_KATALYX_DOC} : skill absent`]
  const fautes = verifierEntete(doc, SKILL_KATALYX_DOC, 'katalyx-doc', attendue)

  // La commande du paquet, appelée à la version du skill.
  const voulue = `@katalyx/design@${attendue}`
  const appels = [...contenu.matchAll(/@katalyx\/design@([0-9A-Za-z.-]+)/g)].map((m) => m[0])
  if (appels.length === 0)
    fautes.push(
      `${SKILL_KATALYX_DOC} : la commande du paquet n’est jamais appelée à sa version (« ${voulue} »)`,
    )
  for (const appel of new Set(appels.filter((a) => a !== voulue)))
    fautes.push(
      `${SKILL_KATALYX_DOC} : commande à « ${appel} » au lieu de « ${voulue} », la version du skill (pnpm release les aligne)`,
    )

  // L'installation du skill, épinglée au tag de sa version.
  const tagVoulu = `#v${attendue}`
  const tags = [
    ...contenu.matchAll(/KatalyxOrg\/katalyx-design(#v\d+\.\d+\.\d+(?:-rc\.\d+)?)/g),
  ].map((m) => m[1])
  for (const tag of new Set(tags.filter((t) => t !== tagVoulu)))
    fautes.push(
      `${SKILL_KATALYX_DOC} : installation à « ${tag} » au lieu de « ${tagVoulu} », la version du skill (pnpm release les aligne)`,
    )

  // Aucun asset : les instructions, et pour chaque Forme sa description et son exemple.
  for (const entree of doc
    .lister(DOSSIER_KATALYX_DOC)
    .filter((e) => !['SKILL.md', 'formes'].includes(e)))
    fautes.push(
      `${DOSSIER_KATALYX_DOC}/${entree} : ni SKILL.md ni formes/ : le skill ne recopie aucun asset ni aucune chaîne (récit 31)`,
    )
  for (const forme of formes)
    for (const fichier of doc.lister(`${DOSSIER_KATALYX_DOC}/formes/${forme}`))
      if (!FICHIERS_D_UNE_FORME.includes(fichier))
        fautes.push(
          `${DOSSIER_KATALYX_DOC}/formes/${forme}/${fichier} : une Forme n’a que forme.md et exemple.html : le skill ne recopie aucun asset (récit 31)`,
        )
  return fautes
}

export function verifierSkill(doc: Doc): string[] {
  const attendue = (JSON.parse(doc.lire(PAQUET) ?? '{}') as { version?: string }).version
  const designSystem =
    doc.lire(SKILL_DESIGN_SYSTEM) === undefined
      ? doc.fichiers.size === 0
        ? []
        : [`${SKILL_DESIGN_SYSTEM} : skill absent`]
      : verifierEntete(doc, SKILL_DESIGN_SYSTEM, 'design-system', attendue)
  return [...designSystem, ...verifierKatalyxDoc(doc, attendue)]
}
