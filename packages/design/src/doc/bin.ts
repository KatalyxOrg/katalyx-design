#!/usr/bin/env node
// La commande `katalyx-doc` du paquet (récits 32 et 33, ADR 0010 et 0014) : un HTML autonome en
// entrée, le HTML livré et son PDF en sortie, après les treize vérifications Floor. Aucune option ne
// contourne une vérification. Code de sortie : 0 si le livrable est écrit, 1 si le rendu est
// refusé, 2 si la commande est mal appelée.
import { relative } from 'node:path'
import { parseArgs } from 'node:util'
import { rendre } from './rendre.ts'

const USAGE = `usage : katalyx-doc <document.html> [--sortie <dossier>] [--corriger]

Rend un document Éditorial : le HTML livré (feuille et polices du paquet embarquées) et son PDF,
écrits dans --sortie (par défaut livrable/, à côté du document) seulement si les treize
vérifications passent. Sinon, le livrable précédent est conservé, et un aperçu marqué « refusé »
est écrit dans son sous-dossier apercu-refuse/, à regarder et jamais à diffuser.

--corriger pose d'abord dans la source les espaces insécables qui manquent (avant « ; : ! ? », dans
les guillemets, dans les nombres et les unités de temps) et resserre les jalons (« J+30 ») : c'est la
seule option qui modifie la source.

Une présentation reçoit aussi des avertissements, qui ne bloquent pas le rendu : une diapositive
trop dense, trop de diapositives du même Modèle à la suite, trop de Tableaux en peu de diapositives,
ou plus d'un dessin (illustration ou Clavier) sur une diapositive.`

/** Au-delà, les fautes d'une vérification sont résumées. */
const FAUTES_MONTREES = 20

function lireLesArguments() {
  try {
    return parseArgs({
      options: {
        sortie: { type: 'string' },
        corriger: { type: 'boolean' },
        aide: { type: 'boolean', short: 'h' },
      },
      allowPositionals: true,
    })
  } catch (e) {
    console.error(`katalyx-doc : ${e instanceof Error ? e.message : String(e)}\n\n${USAGE}`)
    process.exit(2)
  }
}

const arguments_ = lireLesArguments()
if (arguments_.values.aide) {
  console.log(USAGE)
  process.exit(0)
}
const [source, ...reste] = arguments_.positionals
if (source === undefined || reste.length > 0) {
  console.error(USAGE)
  process.exit(2)
}

const rendu = await rendre(source, {
  sortie: arguments_.values.sortie,
  corriger: arguments_.values.corriger,
})
if (rendu.erreur) {
  console.error(`katalyx-doc : ${rendu.erreur}`)
  process.exit(1)
}

const lignes = [`katalyx-doc : ${source}`]
if (rendu.corrections !== undefined)
  lignes.push(
    rendu.corrections === 0
      ? '  aucune espace insécable à poser dans la source'
      : `  ${rendu.corrections} espace${rendu.corrections > 1 ? 's' : ''} insécable${rendu.corrections > 1 ? 's' : ''} posée${rendu.corrections > 1 ? 's' : ''} dans la source`,
  )
for (const v of rendu.verifications) {
  const signe = { ok: '✓', echec: '✗', 'non-lancee': '–' }[v.etat]
  lignes.push(
    `  ${signe} ${String(v.numero).padStart(2)}. ${v.nom}${v.etat === 'non-lancee' ? ' : non lancée' : ''}`,
  )
  for (const f of v.fautes.slice(0, FAUTES_MONTREES))
    lignes.push(`       [${f.regle}] ${f.message}`)
  if (v.fautes.length > FAUTES_MONTREES)
    lignes.push(`       … et ${v.fautes.length - FAUTES_MONTREES} autres`)
}
if (rendu.avertissements.length > 0) {
  const n = rendu.avertissements.length
  lignes.push(
    `  ${n} avertissement${n > 1 ? 's' : ''}, qui ne bloque${n > 1 ? 'nt' : ''} pas le rendu :`,
  )
  for (const a of rendu.avertissements) lignes.push(`       [${a.regle}] ${a.message}`)
}
if (rendu.ok) {
  lignes.push(`HTML : ${relative(process.cwd(), rendu.html ?? '')}`)
  lignes.push(
    `PDF  : ${relative(process.cwd(), rendu.pdf ?? '')} (${rendu.pages} page${rendu.pages === 1 ? '' : 's'})`,
  )
  console.log(lignes.join('\n'))
} else {
  const echecs = rendu.verifications.filter((v) => v.etat === 'echec').length
  lignes.push(
    `Rendu refusé : ${echecs} vérification${echecs > 1 ? 's' : ''} en échec. Le livrable précédent est conservé.`,
  )
  if (rendu.apercu)
    lignes.push(`Aperçu refusé, à ne pas diffuser : ${relative(process.cwd(), rendu.apercu.pdf)}`)
  if (rendu.verifications.some((v) => v.fautes.some((f) => f.message.startsWith('espace '))))
    lignes.push('Les espaces insécables se posent dans la source avec --corriger.')
  console.error(lignes.join('\n'))
  process.exit(1)
}
