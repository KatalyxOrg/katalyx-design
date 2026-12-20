// Le module de lecture de Fiche (seam 2 de la spec #117) : une Fiche en Markdown entre, un modèle
// de page sort. Les tests passent par Fiches en mémoire, bâties comme celles de `coherence/`, puis
// sur toutes les vraies Fiches de la doc.
import { describe, expect, it } from 'vitest'
import { fiches, lireDoc } from '../../coherence/doc.ts'
import { docDe, ficheDe } from '../../coherence/essai.ts'
import {
  type Bloc,
  introductionDuGlossaire,
  inventaire,
  lireFiche,
  lireGlossaire,
  type PageDeFiche,
} from './fiche.ts'

const GITHUB = 'https://github.com/KatalyxOrg/katalyx-design/blob/v9.9.9/'
const lire = (chemin: string, source: string) => lireFiche(chemin, source, { github: GITHUB })

const BOUTON = 'nom: Bouton\nstatut: Prête\nresume: Déclenche une action.\nplateformes: [react]'

/** Une Fiche de Bouton dont une seule rubrique porte `corps`. */
const bouton = (rubrique: string, corps: string) =>
  lire('produit/composants/bouton.md', ficheDe(BOUTON, [rubrique], { [rubrique]: corps }))

const blocs = (page: PageDeFiche, rubrique = 0): Bloc[] => page.rubriques[rubrique]?.blocs ?? []

describe('l’en-tête de la Fiche', () => {
  it('est lu malgré les deux-points du résumé, avec ses listes', () => {
    const page = lire(
      'produit/composants/bouton.md',
      ficheDe(
        'nom: Bouton\nidentifiant: [Button]\nstatut: Prête\nresume: Déclenche une action : enregistrer, créer.\nplateformes: [react]\nlies: [ConfirmDialog, Menu]',
        ['Usage'],
      ),
    )
    expect(page).toMatchObject({
      partie: 'produit',
      sorte: 'composant',
      slug: 'bouton',
      adresse: '/produit/bouton/',
      source: `${GITHUB}docs/design-system/produit/composants/bouton.md`,
      nom: 'Bouton',
      statut: 'Prête',
      resume: 'Déclenche une action : enregistrer, créer.',
      plateformes: ['react'],
      lies: ['ConfirmDialog', 'Menu'],
    })
  })

  it('donne les rendus d’une Fiche Éditoriale et la sorte d’une Fondation', () => {
    const aplat = lire(
      'editorial/composants/aplat.md',
      ficheDe('nom: Aplat\nstatut: Brouillon\nresume: Un fond.\nrendus: [écran, A4, web]', [
        'Usage',
      ]),
    )
    expect(aplat).toMatchObject({ sorte: 'composant', statut: 'Brouillon' })
    expect(aplat.rendus).toEqual(['écran', 'A4', 'web'])
    const couleur = lire(
      'socle/fondations/couleur.md',
      ficheDe('nom: Couleur\nstatut: Prête\nresume: Les couleurs.', ['Rôle']),
    )
    expect(couleur).toMatchObject({
      partie: 'socle',
      sorte: 'fondation',
      adresse: '/socle/couleur/',
    })
  })
})

describe('les rubriques', () => {
  it('suivent l’ordre de la Fiche, numérotées, avec une ancre à la GitHub', () => {
    const page = lire(
      'produit/composants/bouton.md',
      ficheDe(BOUTON, ['Usage', 'À faire / À éviter', "Contrat d'API"]),
    )
    expect(page.rubriques.map((r) => [r.numero, r.titre, r.ancre])).toEqual([
      ['01', 'Usage', 'usage'],
      ['02', 'À faire / À éviter', 'à-faire--à-éviter'],
      ['03', "Contrat d'API", 'contrat-dapi'],
    ])
  })

  it('découpent leur contenu en blocs : texte, sous-titre, tableau, code', () => {
    const page = bouton(
      'Usage',
      'Un paragraphe.\n\n### Un sous-titre\n\n| A | B |\n|---|---|\n| `a` | b |\n\n```tsx\n<Button />\n```\n',
    )
    expect(blocs(page)).toEqual([
      { type: 'html', html: '<p>Un paragraphe.</p>\n' },
      { type: 'sous-titre', titre: 'Un sous-titre', ancre: 'un-sous-titre' },
      {
        type: 'tableau',
        tableau: { entetes: ['A', 'B'], lignes: [['<code>a</code>', 'b']], brut: [['a', 'b']] },
      },
      { type: 'code', langue: 'tsx', code: '<Button />' },
    ])
  })
})

describe('les règles', () => {
  it('sont extraites en données : sorte, niveau, vérificateurs, identifiant, énoncé capitalisé', () => {
    const page = bouton(
      'À faire / À éviter',
      [
        '- **À faire** · Floor · test `texte-sur-orange` : poser le libellé à l’encre, `sur-accent`.',
        '- **À éviter** · Reflex · lint, katalyx-doc `point-median` : un point médian.',
        '- **Règle** · Finish · relecture : une seule action principale.',
      ].join('\n'),
    )
    expect(blocs(page)).toEqual([
      {
        type: 'regles',
        regles: [
          {
            sorte: 'À faire',
            niveau: 'Floor',
            verificateurs: 'test',
            identifiant: 'texte-sur-orange',
            html: 'Poser le libellé à l’encre, <code>sur-accent</code>.',
          },
          {
            sorte: 'À éviter',
            niveau: 'Reflex',
            verificateurs: 'lint, katalyx-doc',
            identifiant: 'point-median',
            html: 'Un point médian.',
          },
          {
            sorte: 'Règle',
            niveau: 'Finish',
            verificateurs: 'relecture',
            html: 'Une seule action principale.',
          },
        ],
      },
    ])
  })

  it('une liste mêlant règles et puces ordinaires se découpe sans rien perdre, dans l’ordre', () => {
    const page = bouton(
      'Usage',
      [
        '- Une puce avant.',
        '- **Règle** · Reflex · relecture : une règle.',
        '- Une puce après.',
      ].join('\n'),
    )
    expect(blocs(page).map((b) => b.type)).toEqual(['html', 'regles', 'html'])
    expect(JSON.stringify(blocs(page))).toContain('Une puce avant.')
    expect(JSON.stringify(blocs(page))).toContain('Une règle.')
    expect(JSON.stringify(blocs(page))).toContain('Une puce après.')
  })

  it('les Floor de la Fiche sont résumés en À faire et À éviter', () => {
    const page = lire(
      'produit/composants/bouton.md',
      ficheDe(BOUTON, ['Rédaction', 'À faire / À éviter'], {
        Rédaction:
          '- **Règle** · Floor · relecture : une règle.\n- **Règle** · Reflex · relecture : un défaut.',
        'À faire / À éviter':
          '- **À faire** · Floor · relecture : faire.\n- **À éviter** · Floor · lint `x` : éviter.\n- **À éviter** · Finish · relecture : soigner.',
      }),
    )
    expect(page.floor.aFaire.map((r) => r.html)).toEqual(['Une règle.', 'Faire.'])
    expect(page.floor.aEviter.map((r) => r.html)).toEqual(['Éviter.'])
  })
})

describe('les jetons', () => {
  it('un tableau entre balises devient un bloc de jetons avec sa famille et ses valeurs brutes', () => {
    const page = bouton(
      'Jetons consommés',
      [
        '<!-- jetons:debut bouton -->',
        '| Jeton | Clair | Sombre |',
        '|---|---|---|',
        '| `accent` | `#e85431` | `#e85431` |',
        '<!-- jetons:fin -->',
        '',
        '| Autre | Tableau |',
        '|---|---|',
        '| a | b |',
      ].join('\n'),
    )
    expect(blocs(page)).toEqual([
      {
        type: 'jetons',
        famille: 'bouton',
        tableau: {
          entetes: ['Jeton', 'Clair', 'Sombre'],
          lignes: [['<code>accent</code>', '<code>#e85431</code>', '<code>#e85431</code>']],
          brut: [['accent', '#e85431', '#e85431']],
        },
      },
      {
        type: 'tableau',
        tableau: { entetes: ['Autre', 'Tableau'], lignes: [['a', 'b']], brut: [['a', 'b']] },
      },
    ])
  })
})

describe('les balises d’exemple', () => {
  it('deviennent des blocs d’exemple, à leur place dans la rubrique', () => {
    const page = bouton(
      'Variantes',
      'Quatre variantes.\n\n<!-- exemple bouton:variantes -->\n\nDeux tailles.\n\n<!--   exemple bouton:tailles   -->',
    )
    expect(blocs(page)).toEqual([
      { type: 'html', html: '<p>Quatre variantes.</p>\n' },
      { type: 'exemple', composant: 'bouton', scene: 'variantes' },
      { type: 'html', html: '<p>Deux tailles.</p>\n' },
      { type: 'exemple', composant: 'bouton', scene: 'tailles' },
    ])
  })

  it('une balise mal formée ne donne rien au lecteur ; le contrôle de cohérence la refuse', () => {
    const page = bouton('Variantes', 'Texte.\n\n<!-- exemple bouton -->')
    expect(blocs(page)).toEqual([{ type: 'html', html: '<p>Texte.</p>\n' }])
  })
})

describe('le Contrat d’API', () => {
  it('donne les contrôles du bac à sable : un choix pour une union, une case pour un booléen, un champ pour un texte', () => {
    const page = bouton(
      "Contrat d'API",
      [
        '```tsx',
        '<Button variant="primary">Enregistrer</Button>',
        '```',
        '',
        '| Prop | Type | Défaut | Rôle |',
        '|---|---|---|---|',
        "| `variant` | `'primary' \\| 'secondary' \\| 'ghost'` | `'secondary'` | la variante |",
        '| `icon` | `ReactElement` | — | une icône Lucide |',
        '| `loading` | `boolean` | `false` | l’action est en cours |',
        '| `loadingLabel` | `string` | « Chargement en cours » | ce que la zone d’annonce dit |',
        '| `value`, `onChange` | `string`, `(value) => void` | — | la valeur contrôlée |',
        '| `max` | `number` | — | la limite |',
      ].join('\n'),
    )
    expect(page.controles).toEqual([
      {
        prop: 'variant',
        sorte: 'choix',
        valeurs: ['primary', 'secondary', 'ghost'],
        defaut: 'secondary',
      },
      { prop: 'loading', sorte: 'case', defaut: false },
      { prop: 'loadingLabel', sorte: 'champ' },
    ])
  })

  it('une Fiche sans Contrat d’API n’a aucun contrôle', () => {
    expect(bouton('Usage', 'Texte.').controles).toEqual([])
  })
})

describe('ce qui est masqué au lecteur', () => {
  it('« Tranché » et « Ce qui a été écarté », jusqu’au titre suivant', () => {
    const page = bouton(
      'Échelle ou valeurs',
      'Gardé.\n\n### Tranché\n\nHistoire.\n\n### L’échelle\n\nGardé aussi.\n\n### Ce qui a été comparé et écarté\n\nHistoire encore.',
    )
    const texte = JSON.stringify(blocs(page))
    expect(texte).not.toContain('Histoire')
    expect(texte).not.toContain('Tranché')
    expect(texte).toContain('Gardé aussi.')
  })

  it('les colonnes « Écartée », « Provenance » et « Autre option », et la provenance dans le texte', () => {
    const page = bouton(
      'Échelle ou valeurs',
      [
        'La marge vient du prototype (ED:l.73, 417), et la taille aussi (le nom du Support y suffit, PR:l.92 à 93).',
        '',
        '| Jeton | Valeur | Écartée | Provenance | Autre option |',
        '|---|---|---|---|---|',
        '| `espace-1` | 4 px | — | PR:l.109 | 2 px |',
      ].join('\n'),
    )
    expect(blocs(page)).toEqual([
      {
        type: 'html',
        html: '<p>La marge vient du prototype, et la taille aussi (le nom du Support y suffit).</p>\n',
      },
      {
        type: 'tableau',
        tableau: {
          entetes: ['Jeton', 'Valeur'],
          lignes: [['<code>espace-1</code>', '4 px']],
          brut: [['espace-1', '4 px']],
        },
      },
    ])
  })
  it('une colonne masquée l’est aussi avec une précision entre parenthèses', () => {
    const page = bouton(
      'Échelle ou valeurs',
      [
        '| Jeton | Valeur | Écartée (hallmark) | Relevés repris (px) | Emploi |',
        '|---|---|---|---|---|',
        '| `duree.rapide` | 100 ms | 120 ms | 12 | survol |',
      ].join('\n'),
    )
    expect(blocs(page)).toEqual([
      {
        type: 'tableau',
        tableau: {
          entetes: ['Jeton', 'Valeur', 'Emploi'],
          lignes: [['<code>duree.rapide</code>', '100 ms', 'survol']],
          brut: [['duree.rapide', '100 ms', 'survol']],
        },
      },
    ])
  })
})

describe('les liens', () => {
  it('une Fiche mène à sa page du site, ancre comprise ; le reste mène à GitHub', () => {
    const page = bouton(
      'Usage',
      [
        '[Confirmation](confirmation.md), [Couleur](../../socle/fondations/couleur.md#accessibilité),',
        '[ADR](../../../adr/0013-inventaire-produit.md), [inventaire](../inventaire.md),',
        '[ticket](https://github.com/KatalyxOrg/katalyx-design/issues/26), [plus bas](#usage).',
      ].join('\n'),
    )
    const html = blocs(page)[0]?.type === 'html' ? (blocs(page)[0] as { html: string }).html : ''
    expect(html).toContain('href="/produit/confirmation/"')
    // marked encode l'ancre ; le navigateur la décode pour trouver l'id `accessibilité`.
    expect(html).toContain('href="/socle/couleur/#accessibilit%C3%A9"')
    expect(html).toContain(`href="${GITHUB}docs/adr/0013-inventaire-produit.md"`)
    expect(html).toContain(`href="${GITHUB}docs/design-system/produit/inventaire.md"`)
    expect(html).toContain('href="https://github.com/KatalyxOrg/katalyx-design/issues/26"')
    expect(html).toContain('href="#usage"')
  })

  it('les liens des règles et des tableaux sont réécrits de même', () => {
    const page = bouton(
      'Usage',
      '- **Règle** · Reflex · relecture : voir le [Menu](menu.md).\n\n| A |\n|---|\n| [Menu](menu.md) |',
    )
    expect(JSON.stringify(blocs(page))).not.toContain('menu.md')
    expect(JSON.stringify(blocs(page))).toContain('/produit/menu/')
  })
})

describe('l’inventaire des Fiches', () => {
  const PRODUIT = [
    '| Couche | Nom | Identifiant | Plateformes | Priorité | Orange | Remplace |',
    '|---|---|---|---|---|---|---|',
    '| Composant | Bouton | `Button` | react | P1 | action | — |',
    '| Composant | Lien | `Link` | react | P2 | focus | — |',
    '| Composant | Rêve | `Dream` | react | P3 | — | — |',
  ].join('\n')

  it('range les Fiches et ajoute les P2 sans Fiche, « À venir »', () => {
    const doc = docDe({
      'produit/inventaire.md': PRODUIT,
      'produit/composants/bouton.md': ficheDe(`${BOUTON}\nidentifiant: [Button]`, ['Usage']),
      'socle/fondations/couleur.md': ficheDe('nom: Couleur\nstatut: Prête\nresume: Les couleurs.', [
        'Rôle',
      ]),
    })
    expect(inventaire(doc)).toEqual([
      {
        partie: 'socle',
        sorte: 'fondation',
        slug: 'couleur',
        nom: 'Couleur',
        statut: 'Prête',
        resume: 'Les couleurs.',
        identifiants: [],
        adresse: '/socle/couleur/',
      },
      {
        partie: 'produit',
        sorte: 'composant',
        slug: 'bouton',
        nom: 'Bouton',
        statut: 'Prête',
        resume: 'Déclenche une action.',
        identifiants: ['Button'],
        adresse: '/produit/bouton/',
      },
      {
        partie: 'produit',
        sorte: 'composant',
        slug: 'lien',
        nom: 'Lien',
        statut: 'À venir',
        resume: '',
        identifiants: ['Link'],
      },
    ])
  })
})

describe('le Glossaire', () => {
  it('lit chaque terme avec sa définition, son « à éviter » et sa section', () => {
    const termes = lireGlossaire(
      '# Titre\n\n## Structure\n\n**Socle**:\nCe qui vaut pour tout Support.\n_Avoid_: base, noyau\n\n## La doc\n\n**Floor**:\nLe niveau des règles qui bloquent.\n_Avoid_: règle critique\n',
    )
    expect(termes).toEqual([
      {
        section: 'Structure',
        terme: 'Socle',
        ancre: 'socle',
        definition: 'Ce qui vaut pour tout Support.',
        enClair: 'Ce qui vaut pour tout Support.',
        aEviter: 'base, noyau',
      },
      {
        section: 'La doc',
        terme: 'Floor',
        ancre: 'floor',
        definition: 'Le niveau des règles qui bloquent.',
        enClair: 'Le niveau des règles qui bloquent.',
        aEviter: 'règle critique',
      },
    ])
  })
})

describe('l’introduction du Glossaire', () => {
  it('est son premier paragraphe, sous le titre', () => {
    expect(
      introductionDuGlossaire(
        '# katalyx-design\n\nLe design system de Katalyx : ce qui fait.\n\n## Structure\n',
      ),
    ).toBe('Le design system de Katalyx : ce qui fait.')
  })
})

describe('les vraies Fiches de la doc', () => {
  const doc = lireDoc()
  const toutes = fiches(doc)

  it('se lisent toutes, chacune avec ses rubriques', () => {
    expect(toutes.length).toBeGreaterThan(60)
    for (const f of toutes) {
      const page = lire(f.chemin, f.contenu)
      expect(page.nom, f.chemin).not.toBe('')
      expect(page.rubriques.length, f.chemin).toBeGreaterThan(0)
    }
  })

  it('n’ont plus aucune règle en texte brut, ni « Tranché », ni provenance, ni lien `.md` relatif', () => {
    for (const f of toutes) {
      const texte = JSON.stringify(lire(f.chemin, f.contenu).rubriques)
      expect(texte, f.chemin).not.toMatch(/<strong>(Règle|À faire|À éviter)<\/strong> ·/)
      expect(texte, f.chemin).not.toMatch(/Tranché|(ED|PR):l\./)
      expect(texte, f.chemin).not.toMatch(/href=\\"(?![a-z]+:|\/|#)/)
    }
  })

  it('l’inventaire a une entrée par Fiche, plus les P2 à venir', () => {
    const entrees = inventaire(doc)
    expect(entrees.filter((e) => e.statut !== 'À venir')).toHaveLength(toutes.length)
    expect(entrees.some((e) => e.statut === 'À venir' && e.partie === 'produit')).toBe(true)
  })
})
