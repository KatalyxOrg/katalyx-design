// Les liens de la doc et du skill (écart 09 § 25 de la spec #23). La doc est copiée octet pour octet
// dans `skills/design-system/doc/`, et le skill s'installe seul dans un Support : un lien relatif ne
// sort donc jamais de `docs/design-system/` (ni du dossier du skill), et un renvoi à un ADR, au
// glossaire ou à une issue s'écrit en URL absolue. Tout lien relatif mène à un fichier et à une
// ancre qui existent. Le skill `katalyx-doc` n'embarque pas la doc : ses liens restent dans les
// skills, et mènent à la doc du skill `design-system`, installé avec lui. Copié des garde-fous de Kather (`liens.ts`), puis restreint à la doc.
import { posix } from 'node:path'
import { ancresDe, type Doc, estExterne, liens, RACINE_DOC, resoudre } from './doc.ts'

export const DOSSIER_DU_SKILL = 'skills/design-system'
const FICHIERS_DU_SKILL = ['SKILL.md', 'relecteur.md']
const SKILLS = 'skills'
const DOSSIER_KATALYX_DOC = 'skills/katalyx-doc'

/** Juge un lien résolu en chemin depuis la racine du dépôt ; `undefined` s'il est bon. */
function verifierCible(
  doc: Doc,
  cheminDepot: string,
  ancre: string | undefined,
  nom: (chemin: string) => string,
): string | undefined {
  const dansLaDoc = cheminDepot.startsWith(`${RACINE_DOC}/`)
    ? doc.fichiers.get(cheminDepot.slice(RACINE_DOC.length + 1))
    : undefined
  const contenu = dansLaDoc ?? doc.lire(cheminDepot)
  if (contenu === undefined) return `fichier absent (${cheminDepot})`
  if (!ancre || !cheminDepot.endsWith('.md')) return undefined
  const voulue = decodeURIComponent(ancre).toLowerCase()
  return ancresDe(contenu).has(voulue)
    ? undefined
    : `ancre « ${voulue} » absente de ${nom(cheminDepot)}`
}

function verifierFichier(
  doc: Doc,
  cheminDepot: string,
  contenu: string,
  dossier: string,
  dehors: string,
): string[] {
  const nom = (c: string) => (c.startsWith(`${dossier}/`) ? c.slice(dossier.length + 1) : c)
  return liens(contenu).flatMap(({ cible, ligne }) => {
    if (estExterne(cible)) return []
    const [fichier = '', ancre] = cible.split('#')
    const vers =
      fichier === ''
        ? cheminDepot
        : posix.normalize(posix.join(posix.dirname(cheminDepot), decodeURIComponent(fichier)))
    const ici = `${nom(cheminDepot)}:${ligne} : lien « ${cible} »`
    if (!vers.startsWith(`${dossier}/`)) return [`${ici} : ${dehors}`]
    const faute = verifierCible(doc, vers, ancre, nom)
    return faute ? [`${ici} : ${faute}`] : []
  })
}

export function verifierLiens(doc: Doc): string[] {
  const dansLaDoc = [...doc.fichiers]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([chemin, contenu]) =>
      verifierFichier(
        doc,
        resoudre(chemin, posix.basename(chemin)),
        contenu,
        RACINE_DOC,
        `sort de ${RACINE_DOC}/ et casse dans la copie du skill : écrire une URL absolue`,
      ),
    )
  const dansLeSkill = FICHIERS_DU_SKILL.flatMap((f) => {
    const chemin = `${DOSSIER_DU_SKILL}/${f}`
    const contenu = doc.lire(chemin)
    return contenu === undefined
      ? []
      : verifierFichier(
          doc,
          chemin,
          contenu,
          DOSSIER_DU_SKILL,
          `sort de ${DOSSIER_DU_SKILL}/ et casse une fois le skill installé`,
        ).map((faute) => `${DOSSIER_DU_SKILL}/${faute}`)
  })
  const dansKatalyxDoc = [
    'SKILL.md',
    ...doc.lister(`${DOSSIER_KATALYX_DOC}/formes`).map((forme) => `formes/${forme}/forme.md`),
  ].flatMap((f) => {
    const chemin = `${DOSSIER_KATALYX_DOC}/${f}`
    const contenu = doc.lire(chemin)
    return contenu === undefined
      ? []
      : verifierFichier(
          doc,
          chemin,
          contenu,
          SKILLS,
          'sort des skills katalyx-doc et design-system, et casse une fois le skill installé',
        ).map((faute) => `${SKILLS}/${faute}`)
  })
  return [...dansLaDoc, ...dansLeSkill, ...dansKatalyxDoc]
}
