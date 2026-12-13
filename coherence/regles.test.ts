import { describe, expect, it } from 'vitest'
import { docDe, reglesMd } from './essai.ts'
import { reglesDe, verifierRegles } from './regles.ts'

describe('regles : les trois regles.md', () => {
  it('lit les règles du Socle et des deux Déclinaisons, avec leur fichier', () => {
    const doc = docDe({
      'socle/regles.md': reglesMd({ Floor: [['couleur-en-dur', 'Floor', 'lint']] }),
      'editorial/regles.md': reglesMd({ Floor: [['glyphe-absent', 'Floor', 'katalyx-doc']] }),
      'produit/regles.md': reglesMd({
        Floor: [['classname-orange', 'Floor', 'lint']],
        Reflex: [['classname-visuel', 'Reflex', 'lint']],
      }),
    })
    expect(verifierRegles(doc)).toEqual([])
    expect(reglesDe(doc).map((r) => [r.identifiant, r.fichier])).toEqual([
      ['couleur-en-dur', 'socle/regles.md'],
      ['glyphe-absent', 'editorial/regles.md'],
      ['classname-orange', 'produit/regles.md'],
      ['classname-visuel', 'produit/regles.md'],
    ])
  })

  it('refuse un identifiant déjà employé dans un autre regles.md', () => {
    const doc = docDe({
      'socle/regles.md': reglesMd({ Floor: [['couleur-en-dur', 'Floor', 'lint']] }),
      'produit/regles.md': reglesMd({ Floor: [['couleur-en-dur', 'Floor', 'lint']] }),
    })
    expect(verifierRegles(doc)).toEqual([
      'produit/regles.md:5 : identifiant « couleur-en-dur » déjà employé (socle/regles.md:5)',
    ])
  })

  it('accepte plusieurs vérificateurs, et refuse un vérificateur ou un niveau inconnu', () => {
    const doc = docDe({
      'socle/regles.md': reglesMd({
        Floor: [
          ['typographie-francaise', 'Floor', 'lint, katalyx-doc'],
          ['rien-d-invente', 'Floor', 'intuition'],
          ['x', 'Bloquant', 'relecture'],
        ],
      }),
    })
    expect(verifierRegles(doc)).toEqual([
      'socle/regles.md:6 : vérificateur « intuition » inconnu (lint, test, katalyx-doc, capture, relecture)',
      'socle/regles.md:7 : niveau « Bloquant » inconnu (Floor, Reflex, Finish)',
    ])
  })

  it('exige le Floor en tête, seul dans sa section, et un Finish jamais vérifié par un automate', () => {
    const doc = docDe({
      'socle/regles.md': reglesMd({
        Reflex: [['registre', 'Reflex', 'relecture']],
        Floor: [
          ['exclamation', 'Reflex', 'lint'],
          ['veuve', 'Finish', 'katalyx-doc'],
        ],
      }),
    })
    expect(verifierRegles(doc)).toEqual([
      'socle/regles.md : la première section doit être « ## Floor », pas « Reflex »',
      'socle/regles.md:11 : règle Reflex dans la section « Floor »',
      'socle/regles.md:12 : règle Finish dans la section « Floor »',
      'socle/regles.md:12 : une règle Finish n’est jamais vérifiée par lint, test ni katalyx-doc',
    ])
  })

  it('refuse un identifiant hors du français ASCII, ou absent', () => {
    const doc = docDe({
      'socle/regles.md': `## Floor\n\n| Identifiant | Niveau | Vérificateur | Énoncé | Source |\n|---|---|---|---|---|\n| \`Couleur_En_Dur\` | Floor | lint | É. | S |\n| rien | Floor | lint | É. | S |\n`,
    })
    expect(verifierRegles(doc)).toEqual([
      'socle/regles.md:5 : identifiant « Couleur_En_Dur » hors du français ASCII (minuscules, chiffres, tirets)',
      'socle/regles.md:6 : identifiant absent (entre accents graves)',
    ])
  })

  it('refuse un regles.md hors des trois dossiers', () => {
    const doc = docDe({ 'regles.md': reglesMd({ Floor: [['x', 'Floor', 'lint']] }) })
    expect(verifierRegles(doc)).toEqual([
      'regles.md : un fichier de règles vit dans socle/, editorial/ ou produit/',
    ])
  })
})
