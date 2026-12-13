import { describe, expect, it } from 'vitest'
import { RUBRIQUES } from './doc.ts'
import { docDe, ficheDe, reglesMd } from './essai.ts'
import { verifierReglesDesFiches } from './regles-des-fiches.ts'

const FONDATION = RUBRIQUES.socle.fondation ?? []
const REGLES = {
  'socle/regles.md': reglesMd({
    Floor: [
      ['typographie-francaise', 'Floor', 'lint, katalyx-doc'],
      ['rien-d-invente', 'Floor', 'relecture'],
    ],
    Reflex: [['rayon-en-dur', 'Reflex', 'lint']],
  }),
  'produit/regles.md': reglesMd({ Floor: [['classname-orange', 'Floor', 'lint']] }),
}

const fondation = (regles: string, statut = 'Brouillon') =>
  ficheDe(`nom: Rédaction\nstatut: ${statut}`, FONDATION, { Règles: regles })

describe('regles-des-fiches : une règle de Fiche cite sa règle', () => {
  it('accepte une règle qui cite un identifiant de n’importe quel regles.md, au même niveau', () => {
    const doc = docDe({
      ...REGLES,
      'socle/fondations/redaction.md': fondation(
        [
          '- **Règle** · Floor · lint, katalyx-doc `typographie-francaise` : espace insécable avant « ; : ! ? ».',
          '- **Règle** · Reflex · relecture : on vouvoie.',
          '- **À éviter** · Floor · lint `classname-orange` : un `className` qui touche à l’orange.',
        ].join('\n'),
      ),
    })
    expect(verifierReglesDesFiches(doc)).toEqual([])
  })

  it('refuse une règle mal formée, un identifiant inconnu, un autre niveau ou d’autres vérificateurs', () => {
    const doc = docDe({
      ...REGLES,
      'socle/fondations/redaction.md': fondation(
        [
          '- Une règle sans étiquette.',
          '- **Règle** · Floor · lint `inconnue` : texte.',
          '- **Règle** · Reflex · relecture `rien-d-invente` : texte.',
          '- **Règle** · Floor · katalyx-doc `typographie-francaise` : texte.',
          '- **Règle** · Reflex · lint : texte.',
        ].join('\n'),
      ),
    })
    const ici = (n: number) => `socle/fondations/redaction.md:${n}`
    expect(verifierReglesDesFiches(doc)).toEqual([
      `${ici(14)} : règle mal formée (forme : « - **Règle** · Niveau · vérificateur \`identifiant\` : énoncé »)`,
      `${ici(15)} : identifiant « inconnue » absent des regles.md`,
      `${ici(16)} : « rien-d-invente » est Floor dans socle/regles.md, pas Reflex`,
      `${ici(17)} : « typographie-francaise » est vérifiée par lint, katalyx-doc dans socle/regles.md, pas katalyx-doc`,
      `${ici(18)} : une règle vérifiée par lint cite son identifiant de regles.md`,
    ])
  })

  it('une Fiche Spécifiée a au moins deux paires À faire / À éviter', () => {
    const doc = docDe({
      ...REGLES,
      'socle/fondations/redaction.md': ficheDe('nom: R\nstatut: Spécifiée', FONDATION, {
        'À faire / À éviter': '- **À faire** · Reflex · relecture : écrire « nous ».',
      }),
    })
    expect(verifierReglesDesFiches(doc)).toEqual([
      'socle/fondations/redaction.md : 1 « À faire » et 0 « À éviter » : une Fiche Spécifiée en a au moins deux de chaque',
    ])
  })
})
