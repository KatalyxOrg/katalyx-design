import { describe, expect, it } from 'vitest'
import { RUBRIQUES } from './doc.ts'
import { docDe, ficheDe } from './essai.ts'
import { verifierRubriques } from './rubriques.ts'

const FONDATION = RUBRIQUES.socle.fondation ?? []
const COMPOSANT_EDITORIAL = RUBRIQUES.editorial.composant ?? []
const COMPOSANT_PRODUIT = RUBRIQUES.produit.composant ?? []

describe('rubriques : la forme des Fiches et des gabarits', () => {
  it('accepte une Fiche de chaque sorte, avec les rubriques de sa Déclinaison', () => {
    const doc = docDe({
      'socle/fondations/rayon.md': ficheDe('nom: Rayon\nstatut: Brouillon', FONDATION),
      'editorial/composants/encadre.md': ficheDe(
        'nom: Encadré\nstatut: Brouillon',
        COMPOSANT_EDITORIAL,
      ),
      'produit/composants/bouton.md': ficheDe('nom: Bouton\nstatut: Spécifiée', COMPOSANT_PRODUIT),
      'socle/_gabarits/fiche-fondation.md': ficheDe('nom: Nom\nstatut: Brouillon', FONDATION, {
        Rôle: '',
      }),
    })
    expect(verifierRubriques(doc)).toEqual([])
  })

  it('refuse une rubrique d’une autre Déclinaison : « Impression » n’est pas dans une Fiche de Produit', () => {
    const doc = docDe({
      'produit/composants/bouton.md': ficheDe(
        'nom: Bouton\nstatut: Brouillon',
        COMPOSANT_EDITORIAL,
      ),
    })
    expect(verifierRubriques(doc)).toEqual([
      'produit/composants/bouton.md : rubrique n° 4 « Comportement » au lieu de « États »',
    ])
  })

  it('refuse un statut inconnu, une rubrique absente ou en trop', () => {
    const doc = docDe({
      'socle/fondations/a.md': ficheDe('nom: A\nstatut: Validée', FONDATION),
      'socle/fondations/b.md': ficheDe('nom: B\nstatut: Brouillon', FONDATION.slice(0, 5)),
      'socle/fondations/c.md': ficheDe('nom: C\nstatut: Brouillon', [...FONDATION, 'Notes']),
      'socle/fondations/d.md': '# Sans en-tête\n',
    })
    expect(verifierRubriques(doc)).toEqual([
      'socle/fondations/a.md : statut « Validée » inconnu (Brouillon, Spécifiée, Prête ou Dépréciée)',
      'socle/fondations/b.md : rubrique « Jetons » absente',
      'socle/fondations/c.md : rubrique « Notes » en trop après « Jetons »',
      'socle/fondations/d.md : front-matter absent',
    ])
  })

  it('une Fiche Spécifiée ou Prête a toutes ses rubriques remplies, pas une Brouillon', () => {
    const doc = docDe({
      'socle/fondations/a.md': ficheDe('nom: A\nstatut: Brouillon', FONDATION, { Jetons: '' }),
      'socle/fondations/b.md': ficheDe('nom: B\nstatut: Spécifiée', FONDATION, {
        Jetons: '<!-- rien -->',
      }),
    })
    expect(verifierRubriques(doc)).toEqual([
      'socle/fondations/b.md : rubrique « Jetons » vide alors que la Fiche est Spécifiée',
    ])
  })

  it('exige les gabarits de la doc dès qu’une partie a des Fiches de leur sorte', () => {
    const doc = docDe({
      'socle/fondations/rayon.md': ficheDe('nom: Rayon\nstatut: Brouillon', FONDATION),
    })
    expect(verifierRubriques(doc, { gabaritsExiges: true })).toEqual([
      'socle/_gabarits/fiche-fondation.md : gabarit absent',
      'editorial/_gabarits/fiche-composant.md : gabarit absent',
      'editorial/_gabarits/fiche-modele.md : gabarit absent',
      'produit/_gabarits/fiche-composant.md : gabarit absent',
      'produit/_gabarits/fiche-modele.md : gabarit absent',
    ])
  })
})
