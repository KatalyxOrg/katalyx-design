import { describe, expect, it } from 'vitest'
import { docDe, ficheDe } from './essai.ts'
import { verifierExemples } from './exemples.ts'

const composant = (statut: string, corps = 'Texte.') =>
  ficheDe(`nom: Bouton\nstatut: ${statut}\nresume: Un bouton.`, ['Usage', 'Variantes'], {
    Variantes: corps,
  })

const modele = (corps: string) =>
  ficheDe('nom: Enveloppe\nstatut: Prête\nresume: La coquille.', ['Exemple'], { Exemple: corps })

/** Une Planche qui exporte deux scènes, et une fonction qui n'en est pas une (elle a un paramètre). */
const PLANCHE = [
  "import { Button } from '../packages/design/src/react/index.ts'",
  '',
  'export function Variantes() {',
  '  return <Button variant="primary">Enregistrer</Button>',
  '}',
  '',
  'export function IconeSeule() {',
  '  return (',
  '    <Button aria-label="Supprimer le lead" />',
  '  )',
  '}',
  '',
  'export function Rangee({ titre }: { titre: string }) {',
  '  return <p>{titre}</p>',
  '}',
].join('\n')

const DEMONSTRATION = 'export function Assemblee() {\n  return <main />\n}\n'

const scenes = {
  'planches/bouton.planche.tsx': PLANCHE,
  'planches/demonstration/enveloppe.exemple.tsx': DEMONSTRATION,
}

describe('exemples : les balises d’exemple des Fiches de Produit', () => {
  it('accepte une balise qui cite une scène d’une Planche ou de la démonstration des Modèles', () => {
    const doc = docDe(
      {
        'produit/composants/bouton.md': composant(
          'Prête',
          '<!-- exemple bouton:variantes -->\n\n<!-- exemple bouton:icone-seule -->',
        ),
        'produit/modeles/enveloppe.md': modele('<!-- exemple enveloppe:assemblee -->'),
      },
      scenes,
    )
    expect(verifierExemples(doc)).toEqual([])
  })

  it('exige une balise dans une Fiche Prête de Composant ou de Modèle de Produit, et là seulement', () => {
    const doc = docDe(
      {
        'produit/composants/bouton.md': composant('Prête'),
        'produit/composants/carte.md': composant('Spécifiée'),
        'produit/modeles/enveloppe.md': modele('Texte.'),
        'socle/fondations/couleur.md': ficheDe('nom: Couleur\nstatut: Prête\nresume: R.', ['Rôle']),
      },
      scenes,
    )
    expect(verifierExemples(doc)).toEqual([
      'produit/composants/bouton.md : Fiche Prête sans balise d’exemple (<!-- exemple <composant>:<scène> -->)',
      'produit/modeles/enveloppe.md : Fiche Prête sans balise d’exemple (<!-- exemple <composant>:<scène> -->)',
    ])
  })

  it('refuse une balise mal formée et une balise qui cite une scène inexistante', () => {
    const doc = docDe(
      {
        'produit/composants/bouton.md': composant(
          'Prête',
          [
            '<!-- exemple bouton:variantes -->',
            '',
            '<!-- exemple bouton -->',
            '',
            '<!-- exemple Bouton:Variantes -->',
            '',
            '<!-- exemple bouton:rangee -->',
            '',
            '<!-- exemple table:simple -->',
            '',
            '```md',
            '<!-- exemple bouton:dans-le-code -->',
            '```',
          ].join('\n'),
        ),
      },
      scenes,
    )
    expect(verifierExemples(doc)).toEqual([
      'produit/composants/bouton.md:17 : balise d’exemple mal formée, attendu <!-- exemple <composant>:<scène> --> en minuscules : <!-- exemple bouton -->',
      'produit/composants/bouton.md:19 : balise d’exemple mal formée, attendu <!-- exemple <composant>:<scène> --> en minuscules : <!-- exemple Bouton:Variantes -->',
      'produit/composants/bouton.md:21 : la scène « rangee » n’existe pas pour « bouton » (scènes : variantes, icone-seule)',
      'produit/composants/bouton.md:23 : aucune scène pour « table » : ni planches/table.planche.tsx ni planches/demonstration/table.exemple.tsx',
    ])
  })
})

const editorial = (statut: string, corps = 'Texte.') =>
  ficheDe(
    `nom: Encadré\nstatut: ${statut}\nresume: Une remarque.\nrendus: [écran, A4]`,
    ['Usage', 'Variantes'],
    {
      Variantes: corps,
    },
  )

const FRAGMENTS = [
  '<!-- fragment simple : L’Encadré simple -->',
  '<aside class="k-encadre"><p>Texte.</p></aside>',
  '',
  '<!-- fragment attention : Sa variante « attention » -->',
  '<aside class="k-encadre k-encadre--attention"><p>Texte.</p></aside>',
].join('\n')

describe('exemples : les balises d’exemple des Fiches d’Éditorial', () => {
  const fragments = { 'site/fragments/encadre.html': FRAGMENTS }

  it('accepte une balise qui cite un fragment, et l’illustration de l’Ouverture de page', () => {
    const doc = docDe(
      {
        'editorial/composants/encadre.md': editorial(
          'Prête',
          '<!-- exemple encadre:simple -->\n\n<!-- exemple encadre:attention -->',
        ),
        'editorial/modeles/ouverture-de-page.md': ficheDe(
          'nom: Ouverture de page\nstatut: Prête\nresume: Le haut.\nrendus: [web]',
          ['Composition'],
          {
            Composition:
              '<!-- exemple ouverture-de-page:accueil -->\n\n<!-- exemple ouverture-de-page:offre -->',
          },
        ),
      },
      {
        ...fragments,
        // Une Fiche peut citer une illustration et des fragments (#149).
        'site/fragments/ouverture-de-page.html':
          '<!-- fragment offre [web] : Une page d’offre -->\n<section></section>',
      },
    )
    expect(verifierExemples(doc)).toEqual([])
  })

  it('exige une balise dans une Fiche Prête de Composant ou de Modèle d’Éditorial', () => {
    const doc = docDe(
      {
        'editorial/composants/encadre.md': editorial('Prête'),
        'editorial/modeles/premiere-page.md': ficheDe(
          'nom: Première page\nstatut: Prête\nresume: R.',
          ['Composition'],
        ),
        'editorial/composants/aplat.md': editorial('Brouillon'),
      },
      fragments,
    )
    expect(verifierExemples(doc)).toEqual([
      'editorial/composants/encadre.md : Fiche Prête sans balise d’exemple (<!-- exemple <composant>:<scène> -->)',
      'editorial/modeles/premiere-page.md : Fiche Prête sans balise d’exemple (<!-- exemple <composant>:<scène> -->)',
    ])
  })

  it('refuse une balise qui cite un fragment inexistant ou un composant sans fragments', () => {
    const doc = docDe(
      {
        'editorial/composants/encadre.md': editorial(
          'Prête',
          '<!-- exemple encadre:simple -->\n\n<!-- exemple encadre:repliable -->\n\n<!-- exemple aplat:simple -->',
        ),
      },
      fragments,
    )
    expect(verifierExemples(doc)).toEqual([
      'editorial/composants/encadre.md:18 : la scène « repliable » n’existe pas pour « encadre » (scènes : simple, attention)',
      'editorial/composants/encadre.md:20 : aucune scène pour « aplat » : ni site/fragments/aplat.html',
    ])
  })
})
