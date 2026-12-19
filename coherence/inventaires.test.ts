import { describe, expect, it } from 'vitest'
import { RUBRIQUES } from './doc.ts'
import { docDe, ficheDe } from './essai.ts'
import { verifierInventaires } from './inventaires.ts'

const PRODUIT = [
  '| Couche | Nom | Identifiant | Plateformes | Priorité | Orange | Remplace |',
  '|---|---|---|---|---|---|---|',
  '| Composant | Bouton | `Button` | react | P1 | action | `Button` du starter |',
  '| Composant | Zone de texte | `TextArea` | react | P1 | focus | `Textarea` |',
  '| Composant | Chiffre clé | `KeyFigure` | react | P2 | — | — |',
  '| Modèle | Enveloppe | — | react | P1 | — | les layouts |',
].join('\n')

const EDITORIAL = [
  '| Couche | Nom | Identifiant | Rendus | Priorité | Orange | Remplace |',
  '|---|---|---|---|---|---|---|',
  '| Composant | Billet | `k-billet` | écran, A4 | P1 | chiffre | `.prix` |',
  '| Forme | Mémo d’analyse | — | écran, A4 | P1 | — | la feuille des mémos |',
].join('\n')

const bouton = (enTete = 'identifiant: [Button]\nplateformes: [react]\norange: action') =>
  ficheDe(`nom: Bouton\nstatut: Brouillon\n${enTete}`, RUBRIQUES.produit.composant ?? [])

const vide = { editorial: [], produit: [] }

describe('inventaires : chaque Fiche suit sa ligne d’inventaire', () => {
  it('passe sans inventaire ni Fiche : la doc est prête à les recevoir', () => {
    expect(verifierInventaires(docDe({}), vide)).toEqual([])
  })

  it('accepte des Fiches qui suivent l’inventaire, et les P1 à venir', () => {
    const doc = docDe({
      'produit/inventaire.md': PRODUIT,
      'produit/composants/bouton.md': bouton(),
      'editorial/inventaire.md': EDITORIAL,
      'editorial/composants/billet.md': ficheDe(
        'nom: Billet\nstatut: Brouillon\nidentifiant: [k-billet]\nrendus: [écran, A4]\norange: chiffre',
        RUBRIQUES.editorial.composant ?? [],
      ),
    })
    expect(
      verifierInventaires(doc, { editorial: [], produit: ['Zone de texte', 'Enveloppe'] }),
    ).toEqual([])
  })

  it('une P1 sans Fiche ni place dans FICHES_A_VENIR, et une entrée à venir déjà écrite', () => {
    const doc = docDe({
      'produit/inventaire.md': PRODUIT,
      'produit/composants/bouton.md': bouton(),
    })
    expect(verifierInventaires(doc, { editorial: [], produit: ['Bouton'] })).toEqual([
      'produit/inventaire.md:4 : « Zone de texte » est P1 mais produit/composants/zone-de-texte.md n’existe pas',
      'produit/inventaire.md:6 : « Enveloppe » est P1 mais produit/modeles/enveloppe.md n’existe pas',
      'produit/composants/bouton.md : la Fiche existe, retirer « Bouton » de FICHES_A_VENIR.produit (coherence/a-venir.ts)',
    ])
  })

  it('un en-tête qui ne suit pas sa ligne, une Fiche hors inventaire ou d’une P2', () => {
    const doc = docDe({
      'produit/inventaire.md': PRODUIT,
      'produit/composants/bouton.md': bouton(
        'identifiant: [Btn]\nplateformes: [react, flutter]\norange: sélection',
      ),
      'produit/composants/chiffre-cle.md': ficheDe(
        'nom: Chiffre clé\nstatut: Brouillon',
        RUBRIQUES.produit.composant ?? [],
      ),
      'produit/composants/onglets.md': ficheDe('nom: Onglets\nstatut: Brouillon', []),
    })
    expect(
      verifierInventaires(doc, { editorial: [], produit: ['Zone de texte', 'Enveloppe'] }),
    ).toEqual([
      'produit/composants/bouton.md : identifiant « Btn » au lieu de « Button » (produit/inventaire.md:3)',
      'produit/composants/bouton.md : plateformes « react, flutter » au lieu de « react » (produit/inventaire.md:3)',
      'produit/composants/bouton.md : orange « sélection » au lieu de « action » (produit/inventaire.md:3)',
      'produit/composants/chiffre-cle.md : « Chiffre clé » est P2 dans produit/inventaire.md (ligne 5) : pas de Fiche pour une P2 ou une P3',
      'produit/composants/onglets.md : « Onglets » absent de produit/inventaire.md',
    ])
  })

  it('refuse une valeur hors des listes de sa Déclinaison', () => {
    const doc = docDe({
      'editorial/inventaire.md': EDITORIAL.replace(
        'écran, A4 | P1 | chiffre',
        'écran, A5 | P1 | action',
      ),
    })
    expect(verifierInventaires(doc, vide)).toEqual([
      'editorial/inventaire.md:3 : rendu « A5 » inconnu (écran, A4, diapo, web)',
      'editorial/inventaire.md:3 : orange « action » inconnu (chiffre, repère, —)',
      'editorial/inventaire.md:3 : « Billet » est P1 mais editorial/composants/billet.md n’existe pas',
    ])
  })
})
