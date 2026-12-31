// Les visuels des Fondations (#121) : ce que le site tire des tableaux de jetons d'une Fiche et de la
// source DTCG pour les montrer. Les tests passent par des tableaux en mémoire, puis sur les vraies
// Fiches et la vraie source.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { fiches, lireDoc } from '../../coherence/doc.ts'
import { lireFiche, type PageDeFiche, type Tableau } from './fiche.ts'
import {
  couleursDe,
  courbe,
  hauteurSurLargeur,
  lignesDe,
  mesure,
  pairesDe,
  rolesDeTaille,
  verifierPaire,
  visuelDe,
  zoneDeProtection,
} from './fondations.ts'

const DEPOT = join(import.meta.dirname, '../..')

/** Un tableau de jetons tel que le module de lecture le donne, depuis ses cellules en texte. */
const tableau = (entetes: string[], brut: string[][]): Tableau => ({
  entetes,
  lignes: brut,
  brut,
})

const vraies: PageDeFiche[] = fiches(lireDoc(DEPOT)).map((f) => lireFiche(f.chemin, f.contenu))
const fondation = (slug: string) => {
  const page = vraies.find((p) => p.partie === 'socle' && p.slug === slug)
  if (!page) throw new Error(slug)
  return page
}
const familles = (page: PageDeFiche) =>
  page.rubriques.flatMap((r) => r.blocs.flatMap((b) => (b.type === 'jetons' ? [b.famille] : [])))

describe('le visuel d’une famille de jetons', () => {
  it('prend la place du tableau qu’il illustre, par sa famille', () => {
    expect(visuelDe('couleur-neutres')).toBe('nuancier')
    expect(visuelDe('couleur-selection')).toBe('nuancier')
    expect(visuelDe('contraste')).toBe('paires')
    expect(visuelDe('contraste-focus')).toBe('paires')
    expect(visuelDe('taille-texte')).toBe('echelle')
    expect(visuelDe('espace')).toBe('reglette')
    expect(visuelDe('intervalle')).toBe('reglette')
    expect(visuelDe('rayon')).toBe('rayons')
    expect(visuelDe('elevation')).toBe('elevation')
    expect(visuelDe('mouvement')).toBe('mouvement')
    expect(visuelDe('logo')).toBe('logo')
    expect(visuelDe('icone')).toBe('icones')
  })

  it('laisse le tableau quand aucun visuel n’éclaire la valeur', () => {
    expect(visuelDe('interligne')).toBeUndefined()
    expect(visuelDe('mise-en-page')).toBeUndefined()
    expect(visuelDe('e-mail')).toBeUndefined()
    expect(visuelDe('bouton')).toBeUndefined()
  })

  it('a un visuel pour chaque Fondation qui le demande, dans les vraies Fiches', () => {
    const avecVisuel = (slug: string) => familles(fondation(slug)).filter((f) => visuelDe(f))
    expect(avecVisuel('couleur')).toEqual([
      'couleur-neutres',
      'couleur-orange',
      'couleur-pierre',
      'couleur-etats',
      'couleur-selection',
      'contraste',
    ])
    expect(avecVisuel('typographie')).toEqual(['police', 'taille-texte', 'graisse'])
    expect(avecVisuel('espacement')).toEqual(['espace', 'intervalle'])
    for (const slug of ['rayon', 'elevation', 'mouvement', 'logo', 'icones'])
      expect(avecVisuel(slug), slug).toHaveLength(1)
  })
})

describe('les lignes d’un tableau de jetons', () => {
  it('lisent le jeton, la valeur et l’emploi par leur en-tête, quelle que soit leur place', () => {
    const t = tableau(
      ['Jeton', 'Valeur', 'Relevés', 'Emploi'],
      [['duree.rapide', '100 ms', '120 ms', 'le survol']],
    )
    expect(lignesDe(t)).toEqual([{ jeton: 'duree.rapide', valeur: '100 ms', emploi: 'le survol' }])
    const rayon = tableau(['Jeton', 'Valeur', 'Choisi par'], [['rayon', '0 px', 'Éditorial']])
    expect(lignesDe(rayon, 'Choisi par')).toEqual([
      { jeton: 'rayon', valeur: '0 px', emploi: 'Éditorial' },
    ])
    expect(lignesDe(tableau(['Jeton', 'Valeur'], [['espace-1', '4 px']]))).toEqual([
      { jeton: 'espace-1', valeur: '4 px' },
    ])
  })
})

describe('les mesures des jetons', () => {
  it('lit une dimension, une durée et une courbe telles que la Fiche les écrit', () => {
    expect(mesure('24 px')).toBe(24)
    expect(mesure('180 ms')).toBe(180)
    expect(mesure('0 px')).toBe(0)
    expect(courbe('cubic-bezier(0.2, 0, 0, 1)')).toEqual([0.2, 0, 0, 1])
  })

  it('refuse une valeur illisible plutôt que d’en dessiner une fausse', () => {
    expect(() => mesure('beaucoup')).toThrow(/beaucoup/)
    expect(() => courbe('ease-out')).toThrow(/ease-out/)
  })
})

describe('les couleurs', () => {
  it('rassemble les valeurs des nuanciers d’une Fiche, par jeton', () => {
    const page = fondation('couleur')
    const couleurs = couleursDe([page])
    expect(couleurs['couleur.neutre.950']).toBe('#161110')
    expect(couleurs['couleur.orange.aplat']).toBe('#e85431')
    expect(couleurs['couleur.selection.sombre']).toBe('#3a221b')
    expect(Object.keys(couleurs)).toHaveLength(12 + 3 + 2 + 8 + 2)
  })

  it('lit une paire de contraste : le texte, le fond, le seuil, le ratio et s’il tient', () => {
    const paires = pairesDe(
      tableau(
        ['Jeton', 'Sur', 'Seuil', 'Ratio', 'Tient', 'Emploi'],
        [
          ['couleur.neutre.950', 'couleur.neutre.0', '4,5:1', '18,28:1', 'oui', 'le texte'],
          ['couleur.orange.aplat', 'couleur.neutre.700', '3:1', '2,33:1', 'non', 'jamais'],
        ],
      ),
    )
    expect(paires).toEqual([
      {
        texte: 'couleur.neutre.950',
        fond: 'couleur.neutre.0',
        seuil: 4.5,
        ratio: 18.28,
        tient: true,
        emploi: 'le texte',
      },
      {
        texte: 'couleur.orange.aplat',
        fond: 'couleur.neutre.700',
        seuil: 3,
        ratio: 2.33,
        tient: false,
        emploi: 'jamais',
      },
    ])
  })

  it('chaque paire déclarée des vraies Fiches a ses deux couleurs dans le nuancier', () => {
    const couleurs = couleursDe(vraies)
    const paires = vraies.flatMap((p) =>
      p.rubriques.flatMap((r) =>
        r.blocs.flatMap((b) =>
          b.type === 'jetons' && visuelDe(b.famille) === 'paires' ? pairesDe(b.tableau) : [],
        ),
      ),
    )
    expect(paires.length).toBeGreaterThan(50)
    for (const p of paires) {
      expect(couleurs[p.texte], p.texte).toBeDefined()
      expect(couleurs[p.fond], p.fond).toBeDefined()
    }
  })
})

describe('le vérificateur de contraste', () => {
  const couleurs = { encre: '#161110', papier: '#fdfcfc', orange: '#e85431', gris: '#888280' }
  const paires = pairesDe(
    tableau(
      ['Jeton', 'Sur', 'Seuil', 'Ratio', 'Tient', 'Emploi'],
      [['encre', 'papier', '4,5:1', '18,28:1', 'oui', 'le texte sur le papier']],
    ),
  )

  it('calcule le ratio de deux jetons et dit qu’une paire déclarée l’est', () => {
    const v = verifierPaire('encre', 'papier', couleurs, paires)
    expect(v.ratio).toBeCloseTo(18.28, 2)
    expect(v.atteint).toBe('texte')
    expect(v.declaree?.emploi).toBe('le texte sur le papier')
  })

  it('dit qu’une paire n’est pas déclarée, même au-dessus d’un seuil', () => {
    const v = verifierPaire('orange', 'encre', couleurs, paires)
    expect(v.ratio).toBeCloseTo(5.12, 2)
    expect(v.atteint).toBe('texte')
    expect(v.declaree).toBeUndefined()
  })

  it('distingue le seuil non textuel et l’absence de seuil', () => {
    expect(verifierPaire('orange', 'papier', couleurs, paires).atteint).toBe('non-textuel')
    expect(verifierPaire('gris', 'gris', couleurs, paires)).toMatchObject({
      ratio: 1,
      atteint: 'aucun',
    })
  })
})

describe('les tailles de texte par rendu', () => {
  const role = (valeur: string, fluide?: string) => ({
    $type: 'dimension',
    $value: valeur,
    ...(fluide ? { $extensions: { 'fr.katalyx.design': { fluide } } } : {}),
  })

  it('donne le cran de chaque rôle dans chaque rendu, et le cran de départ d’un rôle fluide', () => {
    const roles = rolesDeTaille({
      editorial: {
        'taille-titre-1-a4': role('{dimension.taille-texte-11}'),
        'taille-titre-1-web': role('{dimension.taille-texte-12}', 'dimension.taille-texte-10'),
        'taille-texte-web': role('{dimension.taille-texte-6}'),
        'police-titre': { $type: 'fontFamily', $value: '{police.titre}' },
      },
      produit: { 'taille-corps': role('{dimension.taille-texte-4}') },
    })
    expect(roles).toEqual([
      { role: 'titre-1', rendu: 'a4', cran: 11 },
      { role: 'titre-1', rendu: 'web', cran: 12, depuis: 10, variable: '--k-taille-titre-1-web' },
      { role: 'texte', rendu: 'web', cran: 6, variable: '--k-taille-texte-web' },
      { role: 'corps', rendu: 'produit', cran: 4 },
    ])
  })

  it('couvre les cinq rendus de la vraie source, et la densité lecture de la diapositive', () => {
    const lire = (nom: string) =>
      JSON.parse(readFileSync(join(DEPOT, 'tokens', `${nom}.tokens.json`), 'utf8')) as unknown
    const roles = rolesDeTaille({ editorial: lire('editorial'), produit: lire('produit') })
    expect(new Set(roles.map((r) => r.rendu))).toEqual(
      new Set(['produit', 'a4', 'diapo', 'diapo-lecture', 'ecran', 'web']),
    )
    expect(roles).toContainEqual({
      role: 'titre-1',
      rendu: 'web',
      cran: 12,
      depuis: 10,
      variable: '--k-taille-titre-1-web',
    })
    expect(roles).toContainEqual({ role: 'titre-2', rendu: 'diapo', cran: 11 })
    expect(roles).toContainEqual({ role: 'affiche', rendu: 'diapo-lecture', cran: 13 })
  })
})

describe('le logo', () => {
  it('lit le rapport de la zone de protection dans la Fiche Logo', () => {
    expect(zoneDeProtection(fondation('logo'))).toBe(1.618)
  })

  it('lit les proportions d’un fichier du paquet', () => {
    expect(hauteurSurLargeur('<svg width="229" height="236" viewBox="0 0 229 236">')).toBeCloseTo(
      236 / 229,
    )
    const symbole = readFileSync(join(DEPOT, 'packages/design/logos/symbole-noir.svg'), 'utf8')
    expect(hauteurSurLargeur(symbole)).toBeGreaterThan(0)
  })
})

describe('aucune valeur n’est écrite à la main dans le site (récit 34)', () => {
  it('les visuels ne portent ni couleur, ni mesure, ni durée en dur', () => {
    const dossier = join(DEPOT, 'site/app/composants/fondations')
    const fichiers = readdirSync(dossier).filter((f) => /\.tsx?$/.test(f))
    expect(fichiers.length).toBeGreaterThan(0)
    for (const f of fichiers) {
      const source = readFileSync(join(dossier, f), 'utf8')
        // Les commentaires disent d'où viennent les valeurs ; ils n'en posent aucune.
        .replace(/\/\/.*$/gm, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
      expect(source, f).not.toMatch(/#[0-9a-f]{3,8}\b/i)
      expect(source, f).not.toMatch(/\brgba?\(/)
      expect(source, f).not.toMatch(/\d\s*(px|ms|s)\b/)
      expect(source, f).not.toMatch(/cubic-bezier\(\d/)
    }
  })
})
