// Seam 2 de la spec #23 : les tests de la doc, sur la doc du dépôt. Chaque vérification est jugée
// sur des docs d'essai dans son propre fichier de test ; ici, la vraie doc doit les passer toutes.
import { describe, expect, it } from 'vitest'
import { EXEMPLES_A_VENIR, FICHES_A_VENIR, REGLES_LINT_A_VENIR } from './a-venir.ts'
import { verifierComposantsEditoriaux } from './composants-editoriaux.ts'
import { lireDoc } from './doc.ts'
import { verifierExemples } from './exemples.ts'
import { verifierFloorRecopie } from './floor.ts'
import { verifierFormes } from './formes.ts'
import { verifierFrontiere } from './frontiere.ts'
import { verifierInventaires } from './inventaires.ts'
import { verifierLiens } from './liens.ts'
import { motsCreux, verifierMotsCreux } from './mots-creux.ts'
import { verifierParite } from './parite.ts'
import { verifierRegles } from './regles.ts'
import { verifierReglesDesFiches } from './regles-des-fiches.ts'
import { verifierRubriques } from './rubriques.ts'
import { verifierSkill } from './skill.ts'
import { verifierValeurs } from './valeurs.ts'

const doc = lireDoc()

describe('la doc du dépôt', () => {
  it('existe, rangée en socle/, editorial/ et produit/', () => {
    for (const partie of ['socle', 'editorial', 'produit'])
      expect(doc.fichiers.has(`${partie}/regles.md`), `${partie}/regles.md`).toBe(true)
  })
  it('identifiants uniques dans les trois regles.md, niveaux et vérificateurs connus', () => {
    expect(verifierRegles(doc)).toEqual([])
  })
  it('Fiches et gabarits : rubriques et statuts', () => {
    expect(verifierRubriques(doc, { gabaritsExiges: true })).toEqual([])
  })
  it('règles des Fiches : une ligne, un niveau, la règle citée', () => {
    expect(verifierReglesDesFiches(doc)).toEqual([])
  })
  it('frontière Socle / Déclinaison, lue dans le chemin', () => {
    expect(verifierFrontiere(doc)).toEqual([])
  })
  it('inventaires et Fiches d’accord', () => {
    expect(verifierInventaires(doc, FICHES_A_VENIR)).toEqual([])
  })
  it('Composants Éditoriaux : feuilles du paquet, Fiches et exemples des Formes d’accord', () => {
    expect(doc.fichiers.has('editorial/inventaire.md'), 'editorial/inventaire.md').toBe(true)
    expect(verifierComposantsEditoriaux(doc, EXEMPLES_A_VENIR)).toEqual([])
  })
  it('Formes d’Éditorial : chacune dans le skill katalyx-doc, avec sa description et son exemple', () => {
    expect(verifierFormes(doc)).toEqual([])
  })
  it('balises d’exemple : une par Fiche Prête de Composant ou de Modèle au moins, chacune cite une scène ou un fragment', () => {
    expect(verifierExemples(doc)).toEqual([])
  })
  it('valeurs de jetons entre balises seulement', () => {
    expect(verifierValeurs(doc)).toEqual([])
  })
  it('liens vrais, dans la doc comme dans la copie du skill', () => {
    expect(verifierLiens(doc)).toEqual([])
  })
  it('skills design-system et katalyx-doc : en-tête et commande à la version du paquet', () => {
    expect(verifierSkill(doc)).toEqual([])
  })
  it('skills design-system et katalyx-doc : Floor recopié à l’identique', () => {
    expect(verifierFloorRecopie(doc)).toEqual([])
  })
  it('mots creux : une liste dans la Fiche Rédaction, suivie par ses copies', () => {
    expect(motsCreux(doc)).not.toEqual([])
    expect(verifierMotsCreux(doc)).toEqual([])
  })
  it('parité lint / GritQL', () => {
    expect(verifierParite(doc, REGLES_LINT_A_VENIR)).toEqual([])
  })
})
