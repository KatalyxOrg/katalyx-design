import { describe, expect, it } from 'vitest'
import {
  COMPOSANTS_DU_PAQUET,
  FORMES,
  verifierComposantsEditoriaux,
} from './composants-editoriaux.ts'
import { RUBRIQUES } from './doc.ts'
import { docDe, ficheDe } from './essai.ts'

const INVENTAIRE = [
  '| Couche | Nom | Identifiant | Rendus | Priorité | Orange | Remplace |',
  '|---|---|---|---|---|---|---|',
  '| Composant | Section | `k-section` | écran, A4 | P1 | — | `.bloc` |',
  '| Composant | Billet | `k-billet` | écran, A4 | P1 | chiffre | `.prix` |',
  '| Composant | Citation | `k-citation` | écran, A4 | P2 | — | — |',
  '| Modèle | Première page | — | écran, A4 | P1 | — | — |',
  '| Forme | Mémo d’analyse | — | écran, A4 | P1 | — | la feuille des mémos |',
].join('\n')

const balisage = (html: string) => ({ Balisage: `\`\`\`html\n${html}\n\`\`\`` })
const fiche = (nom: string, id: string, html: string) =>
  ficheDe(
    `nom: ${nom}\nstatut: Spécifiée\nidentifiant: [${id}]`,
    RUBRIQUES.editorial.composant ?? [],
    balisage(html),
  )

const SECTION_CSS = '.k-section { margin: 0; }\n.k-section__numero { background: var(--k-aplat); }'
const BILLET_CSS = '.k-billet { background: var(--k-accent); }\n.k-billet__prix { margin: 0; }'
const EXEMPLE = `<html><body><div data-k-modele="premiere-page"><section class="k-section"><div class="k-billet"></div></section></div></body></html>`

const juste = (remplacer: Record<string, string | undefined> = {}) => {
  const horsDoc: Record<string, string> = {
    [`${COMPOSANTS_DU_PAQUET}/k-section.css`]: SECTION_CSS,
    [`${COMPOSANTS_DU_PAQUET}/k-billet.css`]: BILLET_CSS,
    [`${FORMES}/memo-d-analyse/exemple.html`]: EXEMPLE,
  }
  for (const [chemin, contenu] of Object.entries(remplacer))
    if (contenu === undefined) delete horsDoc[chemin]
    else horsDoc[chemin] = contenu
  return horsDoc
}

const doc = (horsDoc: Record<string, string>, fiches: Record<string, string> = {}) =>
  docDe(
    {
      'editorial/inventaire.md': INVENTAIRE,
      'editorial/composants/section.md': fiche(
        'Section',
        'k-section',
        '<section class="k-section"><h2><span class="k-section__numero">01</span></h2></section>',
      ),
      'editorial/composants/billet.md': fiche(
        'Billet',
        'k-billet',
        '<div class="k-billet"><p class="k-billet__prix">1 750 €</p></div>',
      ),
      ...fiches,
    },
    horsDoc,
  )

describe('Composants Éditoriaux : le code du paquet, les Fiches et les exemples d’accord', () => {
  it('passe sans inventaire : la doc est prête à en recevoir un', () => {
    expect(verifierComposantsEditoriaux(docDe({}))).toEqual([])
  })

  it('accepte un CSS par Composant P1, des Fiches qui citent ses classes, des exemples qui les emploient', () => {
    expect(verifierComposantsEditoriaux(doc(juste()))).toEqual([])
  })

  it('refuse un Composant P1 sans feuille, et une feuille hors des P1', () => {
    const fautes = verifierComposantsEditoriaux(
      doc(
        juste({
          [`${COMPOSANTS_DU_PAQUET}/k-billet.css`]: undefined,
          [`${COMPOSANTS_DU_PAQUET}/k-citation.css`]: '.k-citation { margin: 0; }',
        }),
      ),
    )
    expect(fautes).toEqual([
      'editorial/inventaire.md:4 : le Composant P1 « Billet » n’a pas de feuille packages/design/doc/composants/k-billet.css',
      'packages/design/doc/composants/k-citation.css : « k-citation » n’est pas un Composant P1 de editorial/inventaire.md : le paquet ne livre que des P1',
    ])
  })

  it('refuse une classe `k-` qu’aucun Composant n’annonce, et une classe de Fiche absente du paquet', () => {
    const fautes = verifierComposantsEditoriaux(
      doc(
        juste({
          [`${COMPOSANTS_DU_PAQUET}/k-section.css`]: `${SECTION_CSS}\n.k-carte { border: 0; }`,
        }),
        {
          'editorial/composants/billet.md': fiche(
            'Billet',
            'k-billet',
            '<div class="k-billet k-billet--rond"><p class="k-billet__prix">1 750 €</p></div>',
          ),
        },
      ),
    )
    expect(fautes).toEqual([
      'packages/design/doc/composants/k-section.css : classe « k-carte » : ni k-section ni un autre Composant P1',
      'editorial/composants/billet.md : le Balisage emploie « k-billet--rond », que la feuille du paquet ne définit pas',
    ])
  })

  it('refuse un Composant ou un Modèle P1 qu’aucun exemple de Forme ne montre', () => {
    const fautes = verifierComposantsEditoriaux(
      doc(
        juste({
          [`${FORMES}/memo-d-analyse/exemple.html`]:
            '<html><body><section class="k-section"></section></body></html>',
        }),
      ),
    )
    expect(fautes).toEqual([
      'editorial/inventaire.md:4 : « Billet » (k-billet) ne figure dans aucun exemple de skills/katalyx-doc/formes/',
      'editorial/inventaire.md:6 : le Modèle « Première page » ne figure dans aucun exemple (data-k-modele="premiere-page")',
    ])
  })

  it('compte comme montré un Composant injecté par son marqueur (data-k-illustration, data-k-motif)', () => {
    const inventaire = `${INVENTAIRE}\n| Composant | Illustration | \`k-illustration\` | diapo | P1 | — | — |`
    const fautes = verifierComposantsEditoriaux(
      doc(
        juste({
          [`${COMPOSANTS_DU_PAQUET}/k-illustration.css`]: '.k-illustration { display: block; }',
          [`${FORMES}/memo-d-analyse/exemple.html`]: `${EXEMPLE}<div data-k-illustration="branches"></div>`,
        }),
        {
          'editorial/inventaire.md': inventaire,
          'editorial/composants/illustration.md': fiche(
            'Illustration',
            'k-illustration',
            '<div data-k-illustration="branches"></div>',
          ),
        },
      ),
    )
    expect(fautes).toEqual([])
  })

  it('tolère un Composant dont l’exemple est à venir, et refuse une entrée à venir déjà montrée', () => {
    const inventaire = `${INVENTAIRE}\n| Composant | Motif | \`k-motif\` | diapo | P1 | — | — |`
    const avecMotif = (exemple: string) =>
      doc(
        juste({
          [`${COMPOSANTS_DU_PAQUET}/k-motif.css`]: '.k-motif { position: absolute; }',
          [`${FORMES}/memo-d-analyse/exemple.html`]: exemple,
        }),
        {
          'editorial/inventaire.md': inventaire,
          'editorial/composants/motif.md': fiche('Motif', 'k-motif', '<div data-k-motif></div>'),
        },
      )
    expect(verifierComposantsEditoriaux(avecMotif(EXEMPLE), ['k-motif'])).toEqual([])
    expect(
      verifierComposantsEditoriaux(avecMotif(`${EXEMPLE}<div data-k-motif="coin"></div>`), [
        'k-motif',
      ]),
    ).toEqual([
      'editorial/inventaire.md:8 : « Motif » (k-motif) figure dans un exemple : le retirer de EXEMPLES_A_VENIR (coherence/a-venir.ts)',
    ])
  })

  it('dispense d’exemple un Modèle du seul web : aucune Forme de katalyx-doc ne le rend (#109)', () => {
    const inventaire = `${INVENTAIRE}\n| Modèle | Ouverture de page | — | web | P1 | — | — |\n| Modèle | Bandeau | — | écran, web | P1 | — | — |`
    expect(
      verifierComposantsEditoriaux(doc(juste(), { 'editorial/inventaire.md': inventaire })),
    ).toEqual([
      'editorial/inventaire.md:9 : le Modèle « Bandeau » ne figure dans aucun exemple (data-k-modele="bandeau")',
    ])
  })

  it('tolère un Modèle dont l’exemple est à venir, et refuse une entrée à venir déjà montrée', () => {
    const inventaire = `${INVENTAIRE}\n| Modèle | Bandeau | — | diapo | P1 | — | — |`
    const avec = (exemple: string) =>
      doc(juste({ [`${FORMES}/memo-d-analyse/exemple.html`]: exemple }), {
        'editorial/inventaire.md': inventaire,
      })
    expect(verifierComposantsEditoriaux(avec(EXEMPLE), ['bandeau'])).toEqual([])
    expect(
      verifierComposantsEditoriaux(
        avec(`${EXEMPLE}<section class="k-page" data-k-modele="bandeau"></section>`),
        ['bandeau'],
      ),
    ).toEqual([
      'editorial/inventaire.md:8 : le Modèle « Bandeau » figure dans un exemple : le retirer de EXEMPLES_A_VENIR (coherence/a-venir.ts)',
    ])
  })

  it('refuse, dans un exemple de Forme, une classe `k-` que le paquet ne définit pas : les seuls Composants P1', () => {
    const fautes = verifierComposantsEditoriaux(
      doc(
        juste({
          [`${FORMES}/atelier/exemple.html`]:
            '<section class="k-section k-page"><p class="k-a-dire">Dire.</p><a class="k-billet__lien">x</a></section>',
        }),
      ),
    )
    expect(fautes).toEqual([
      `${FORMES}/atelier/exemple.html : « k-a-dire » n’est pas une classe des Composants du paquet`,
      `${FORMES}/atelier/exemple.html : « k-billet__lien » n’est pas une classe des Composants du paquet`,
    ])
  })
})

describe('Composants Éditoriaux : la feuille du paquet tient les règles d’Éditorial', () => {
  const feuille = (css: string) =>
    doc(juste({ [`${COMPOSANTS_DU_PAQUET}/k-section.css`]: `${SECTION_CSS}\n${css}` }))

  it('accepte des filets, le rayon de la Déclinaison et l’orange du chiffre décisif', () => {
    const css = `.k-section { border-left: var(--k-epaisseur-trait) solid var(--k-trait); border-radius: var(--k-rayon); box-shadow: none; }`
    expect(verifierComposantsEditoriaux(feuille(css))).toEqual([])
    expect(
      verifierComposantsEditoriaux(
        doc(juste({ [`${COMPOSANTS_DU_PAQUET}/k-billet.css`]: BILLET_CSS })),
      ),
    ).toEqual([])
  })

  it('accepte l’ombre, le rond et l’orange de la direction D sur les seuls Composants nommés (ADR 0021)', () => {
    const inventaire = `${INVENTAIRE}\n| Composant | Feuilles | \`k-feuilles\` | diapo | P1 | repère | — |`
    const avec = (composant: string, css: string) =>
      verifierComposantsEditoriaux(
        doc(
          juste({
            [`${COMPOSANTS_DU_PAQUET}/k-feuilles.css`]: '.k-feuilles { margin: 0; }',
            [`${FORMES}/memo-d-analyse/exemple.html`]: `${EXEMPLE}<ol class="k-feuilles"></ol>`,
            [`${COMPOSANTS_DU_PAQUET}/${composant}.css`]: css,
          }),
          {
            'editorial/inventaire.md': inventaire,
            'editorial/composants/feuilles.md': fiche(
              'Feuilles',
              'k-feuilles',
              '<ol class="k-feuilles"></ol>',
            ),
          },
        ),
      )
    const formes = (c: string) =>
      `.${c} { box-shadow: var(--k-ombre-recouvrement); border-radius: 50%; background: var(--k-accent); }`
    expect(avec('k-feuilles', formes('k-feuilles'))).toEqual([])
    // Le même CSS sur un Composant hors de la liste, et une autre ombre ou un coin arrondi sur elle.
    expect(avec('k-billet', formes('k-billet'))).toEqual([
      expect.stringMatching(/k-billet.css : ombre-editorial : /),
      expect.stringMatching(/k-billet.css : rayon-editorial : /),
      'editorial/composants/billet.md : le Balisage emploie « k-billet__prix », que la feuille du paquet ne définit pas',
    ])
    expect(
      avec('k-feuilles', '.k-feuilles { box-shadow: 0 2px 8px black; border-radius: 8px; }'),
    ).toEqual([
      expect.stringMatching(/k-feuilles.css : ombre-editorial : /),
      expect.stringMatching(/k-feuilles.css : rayon-editorial : /),
    ])
  })

  it('refuse une ombre, un rayon, une puce ronde et un filet gauche coloré', () => {
    const css = [
      '.k-section { box-shadow: 0 2px 8px var(--k-aplat); }',
      '.k-section__numero { border-radius: 4px; list-style: disc; }',
      '.k-section { border-left: var(--k-epaisseur-indicateur) solid var(--k-accent); }',
    ].join('\n')
    expect(verifierComposantsEditoriaux(feuille(css))).toEqual([
      'packages/design/doc/composants/k-section.css : ombre-editorial : « box-shadow: 0 2px 8px var(--k-aplat) »',
      'packages/design/doc/composants/k-section.css : rayon-editorial : « border-radius: 4px »',
      'packages/design/doc/composants/k-section.css : puces-rondes : « list-style: disc »',
      'packages/design/doc/composants/k-section.css : filet-gauche-pastel : « border-left: var(--k-epaisseur-indicateur) solid var(--k-accent) »',
    ])
  })

  it('refuse un fond orange hors des emplois nommés, dont l’Encadré', () => {
    const encadre = doc(
      juste({
        [`${COMPOSANTS_DU_PAQUET}/k-encadre.css`]: '.k-encadre { background: var(--k-accent); }',
      }),
      {
        'editorial/inventaire.md': `${INVENTAIRE}\n| Composant | Encadré | \`k-encadre\` | A4 | P1 | — | — |`,
      },
    )
    expect(verifierComposantsEditoriaux(encadre, ['k-encadre'])).toEqual([
      'packages/design/doc/composants/k-encadre.css : aplat-orange-diapo : « background: var(--k-accent) » hors des emplois que nomme editorial/regles.md',
    ])
  })
})
