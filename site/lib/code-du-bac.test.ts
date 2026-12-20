import { describe, expect, it } from 'vitest'
import { type BacDuCode, codeDuBac } from './code-du-bac.ts'

const bouton: BacDuCode = {
  nom: 'Button',
  controles: [
    { prop: 'variant', sorte: 'choix', valeurs: ['primary', 'secondary'], defaut: 'secondary' },
    { prop: 'loading', sorte: 'case', defaut: false },
    { prop: 'title', sorte: 'champ' },
  ],
  elements: [],
  fixes: {},
}

/** Le JSX du code, sans ses imports. */
const jsx = (code: string) => code.split('\n\n')[1]

describe('le code du bac à sable', () => {
  it('écrit un libellé ordinaire tel quel, entre les balises', () => {
    expect(codeDuBac(bouton, { loading: false, children: 'Enregistrer' })).toBe(
      "import { Button } from '@katalyx/design/react'\n\n<Button>Enregistrer</Button>",
    )
  })

  it('écrit en chaîne un libellé que JSX lirait autrement', () => {
    expect(jsx(codeDuBac(bouton, { loading: false, children: 'Supprimer {nom}' }))).toBe(
      "<Button>{'Supprimer {nom}'}</Button>",
    )
    expect(jsx(codeDuBac(bouton, { loading: false, children: 'a &lt; b' }))).toBe(
      "<Button>{'a &lt; b'}</Button>",
    )
    expect(jsx(codeDuBac(bouton, { loading: false, children: 'a < b' }))).toBe(
      "<Button>{'a < b'}</Button>",
    )
    expect(jsx(codeDuBac(bouton, { loading: false, children: "l’équipe d'Ana" }))).toBe(
      "<Button>l’équipe d'Ana</Button>",
    )
  })

  it('écrit en chaîne une prop texte que JSX lirait autrement', () => {
    expect(jsx(codeDuBac(bouton, { loading: false, title: 'Société' }))).toBe(
      '<Button title="Société" />',
    )
    expect(jsx(codeDuBac(bouton, { loading: false, title: 'Dire "oui"' }))).toBe(
      '<Button title={\'Dire "oui"\'} />',
    )
    expect(jsx(codeDuBac(bouton, { loading: false, title: 'R&amp;D' }))).toBe(
      "<Button title={'R&amp;D'} />",
    )
  })

  it('écrit une prop fixe faite d’objets en littéral, une prop par ligne', () => {
    const choix: BacDuCode = {
      nom: 'SegmentedControl',
      controles: [{ prop: 'label', sorte: 'champ' }],
      elements: [],
      fixes: {
        options: [
          { value: 'liste', label: 'Liste' },
          { value: 'tableau', label: 'Tableau' },
        ],
      },
    }
    expect(jsx(codeDuBac(choix, { label: 'Vue' }))).toBe(
      [
        '<SegmentedControl',
        '  label="Vue"',
        '  options={[',
        "    { value: 'liste', label: 'Liste' },",
        "    { value: 'tableau', label: 'Tableau' },",
        '  ]}',
        '/>',
      ].join('\n'),
    )
  })
})
