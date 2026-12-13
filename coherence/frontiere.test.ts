import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import { verifierFrontiere } from './frontiere.ts'

const tableau = (famille: string, entete: string, lignes: string[]) =>
  `<!-- jetons:debut ${famille} -->\n| ${entete} |\n|---|---|\n${lignes.join('\n')}\n<!-- jetons:fin -->\n`

describe('frontiere : le Socle et les Déclinaisons, lus dans le chemin', () => {
  it('accepte une doc bien rangée', () => {
    const doc = docDe({
      'README.md': '# Le design system\n\n[Règles du Socle](socle/regles.md)\n',
      'socle/regles.md': '# Règles\n',
      'socle/fondations/couleur.md': tableau('neutres', 'Jeton | Valeur', [
        '| `couleur.neutre.0` | x |',
      ]),
      'editorial/composants/encadre.md':
        '# Encadré\n\nVoir [Couleur](../../socle/fondations/couleur.md), classe `k-encadre`.\n',
      'produit/fondations/couleur.md': tableau('roles', 'Jeton | Clair | Sombre', [
        '| `fond` | x | y |',
      ]),
    })
    expect(verifierFrontiere(doc)).toEqual([])
  })

  it('le Socle n’a ni Composant, ni Modèle, ni inventaire', () => {
    const doc = docDe({
      'socle/composants/bouton.md': '# Bouton\n',
      'socle/modeles/liste.md': '# Liste\n',
      'socle/inventaire.md': '# Inventaire\n',
    })
    expect(verifierFrontiere(doc)).toEqual([
      'socle/composants/bouton.md : le Socle n’a aucun Composant : la Fiche va dans editorial/ ou produit/ (une Fiche par Déclinaison)',
      'socle/inventaire.md : le Socle n’a pas d’inventaire : chaque Déclinaison a le sien',
      'socle/modeles/liste.md : le Socle n’a aucun Modèle : la Fiche va dans editorial/ ou produit/ (une Fiche par Déclinaison)',
    ])
  })

  it('tout fichier vit dans socle/, editorial/ ou produit/, sauf le README', () => {
    const doc = docDe({
      'fondations/couleur.md': '# Couleur\n',
      'produit/divers/note.md': '# Note\n',
    })
    expect(verifierFrontiere(doc)).toEqual([
      'fondations/couleur.md : hors de socle/, editorial/ et produit/ : la frontière se lit dans le chemin',
      'produit/divers/note.md : dossier « divers » inconnu (fondations, composants, modeles, _gabarits)',
    ])
  })

  it('une valeur brute ne vit que dans le Socle ; Éditorial n’a pas de colonne Sombre', () => {
    const doc = docDe({
      'produit/fondations/couleur.md': tableau('roles', 'Jeton | Clair', [
        '| `couleur.orange.aplat` | x |',
      ]),
      'editorial/fondations/couleur.md': tableau('roles', 'Jeton | Clair | Sombre', [
        '| `fond` | x | y |',
      ]),
    })
    expect(verifierFrontiere(doc)).toEqual([
      'editorial/fondations/couleur.md:2 : colonne « Sombre » dans Éditorial, qui n’a que le clair (ADR 0002)',
      'produit/fondations/couleur.md:4 : `couleur.orange.aplat` est une valeur brute : elle vit dans le Socle, une Déclinaison ne nomme que ses rôles',
    ])
  })

  it('les liens ne franchissent pas la frontière : le Socle ne lie aucune Déclinaison, ni une Déclinaison l’autre', () => {
    const doc = docDe({
      'socle/fondations/couleur.md': '[Bouton](../../produit/composants/bouton.md)\n',
      'editorial/regles.md': 'Voir [Statut](../produit/composants/statut.md#usage).\n',
    })
    expect(verifierFrontiere(doc)).toEqual([
      'editorial/regles.md:1 : lien vers produit/ : Éditorial ne lie que le Socle et elle-même',
      'socle/fondations/couleur.md:1 : lien vers produit/ : le Socle ne lie aucune Déclinaison',
    ])
  })

  it('une classe `k-` de katalyx-doc ne se nomme pas dans Produit', () => {
    const doc = docDe({ 'produit/composants/carte.md': '# Carte\n\nComme `k-encadre`.\n' })
    expect(verifierFrontiere(doc)).toEqual([
      'produit/composants/carte.md:3 : classe `k-encadre` : les classes `k-` sont le balisage d’Éditorial',
    ])
  })
})
