import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import { verifierFormes } from './formes.ts'

const INVENTAIRE = [
  '| Couche | Nom | Identifiant | Rendus | Priorité | Orange | Remplace |',
  '|---|---|---|---|---|---|---|',
  '| Composant | Billet | `k-billet` | écran, A4 | P1 | chiffre | `.prix` |',
  '| Forme | Rapport | `rapport` | écran, A4 | P1 | — | l’ancien rapport |',
  '| Forme | Atelier | `atelier` | écran, A4 | P2 | — | l’ancien atelier |',
  '| Forme | Spec | `spec` | écran, A4 | P2 | — | rendu d’un skill interne |',
].join('\n')

const forme = (registre: string) => `# Forme\n\n| | |\n|---|---|\n| Registre | ${registre} |\n`
const SKILL = '---\nname: katalyx-doc\n---\n\n| `rapport` | … |\n| `atelier` | … |\n'

const complet = {
  'skills/katalyx-doc/SKILL.md': SKILL,
  'skills/katalyx-doc/formes/rapport/forme.md': forme('vouvoiement, « nous » pour Katalyx'),
  'skills/katalyx-doc/formes/rapport/exemple.html': '<!doctype html>',
  'skills/katalyx-doc/formes/atelier/forme.md': forme('tutoiement : document interne'),
  'skills/katalyx-doc/formes/atelier/exemple.html': '<!doctype html>',
}

describe('formes : les Formes de l’inventaire Éditorial dans le skill katalyx-doc', () => {
  it('accepte une Forme P1 et une P2 complètes, et laisse les rendus des skills internes dehors', () => {
    expect(verifierFormes(docDe({ 'editorial/inventaire.md': INVENTAIRE }, complet))).toEqual([])
  })

  it('exige forme.md et exemple.html, et que le skill nomme la Forme', () => {
    const { 'skills/katalyx-doc/formes/atelier/exemple.html': _, ...sansExemple } = complet
    const doc = docDe(
      { 'editorial/inventaire.md': INVENTAIRE },
      { ...sansExemple, 'skills/katalyx-doc/SKILL.md': '| `rapport` |' },
    )
    expect(verifierFormes(doc)).toEqual([
      'editorial/inventaire.md:5 : la Forme « Atelier » n’a pas d’exemple skills/katalyx-doc/formes/atelier/exemple.html',
      'skills/katalyx-doc/SKILL.md : la Forme « atelier » n’y est pas nommée',
    ])
  })

  it('refuse une Forme hors de l’inventaire, et un rendu de skill interne livré', () => {
    const doc = docDe(
      { 'editorial/inventaire.md': INVENTAIRE },
      {
        ...complet,
        'skills/katalyx-doc/formes/plaquette/forme.md': forme('vouvoiement'),
        'skills/katalyx-doc/formes/spec/forme.md': forme('tutoiement'),
      },
    )
    expect(verifierFormes(doc)).toEqual([
      'skills/katalyx-doc/formes/plaquette : « plaquette » n’est pas une Forme de editorial/inventaire.md',
      'skills/katalyx-doc/formes/spec : « spec » est un rendu de skill interne, hors de la spec #23',
    ])
  })

  it('ne permet le tutoiement que dans les Formes internes, atelier et préparation (règle registre)', () => {
    const doc = docDe(
      { 'editorial/inventaire.md': INVENTAIRE },
      {
        ...complet,
        'skills/katalyx-doc/formes/rapport/forme.md': forme('tutoiement'),
        'skills/katalyx-doc/formes/atelier/forme.md': '# Forme\n',
      },
    )
    expect(verifierFormes(doc)).toEqual([
      'skills/katalyx-doc/formes/atelier/forme.md : ligne « Registre » absente',
      'skills/katalyx-doc/formes/rapport/forme.md : tutoiement hors des Formes internes (atelier, preparation) : règle registre',
    ])
  })
})
