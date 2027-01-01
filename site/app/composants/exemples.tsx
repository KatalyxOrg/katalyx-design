// Les exemples d'une page, lus au build (`site/lib/exemples.ts`) et rendus par les pièces client de
// `exemple.tsx` et `bac-a-sable.tsx` : un exemple fixe à la place de sa balise, dans le cadre de sa
// Déclinaison, et l'aperçu de tête d'un Composant Produit, qui devient son bac à sable quand il en a
// un.
import { JAMAIS } from '../../bacs/bac.ts'
import { pageDe } from '../../lib/donnees.ts'
import { bacDe, CADRE_EDITORIAL, CADRE_PRODUIT, exempleDe, fragmentDe } from '../../lib/exemples.ts'
import type { Bloc, PageDeFiche, Partie } from '../../lib/fiche.ts'
import { ILLUSTRATIONS, type Rendu, rendusDe } from '../../lib/fragments.ts'
import { BacASable } from './bac-a-sable.tsx'
import { Exemple, Illustration, type Reglage } from './exemple.tsx'

/** La largeur d'un grand écran, au-dessus de `lg` (64 rem) où l'Enveloppe pose sa Barre latérale. */
const LARGEUR_D_UN_MODELE = 1280

/** La valeur de chaque rendu dans l'adresse du cadre Éditorial, et son libellé. */
const RENDUS_DU_CADRE: Record<Rendu, [string, string]> = {
  écran: ['ecran', 'Écran'],
  A4: ['a4', 'A4'],
  diapo: ['diapo', 'Diapositive'],
  web: ['web', 'Écran large'],
}

/**
 * Un exemple web se montre à deux largeurs, de part et d'autre du seul seuil du rendu (48 rem), sur
 * la même page : la bascule ne change que la largeur du cadre.
 */
const LARGEURS_DU_WEB: Reglage = {
  parametre: 'rendu',
  libelle: 'Largeur de l’exemple',
  options: [
    ['web', 'Écran large'],
    ['web-etroit', 'Écran étroit'],
  ],
  cadres: {
    web: { chemin: 'web', largeur: LARGEUR_D_UN_MODELE },
    'web-etroit': { chemin: 'web', largeur: 375 },
  },
}

/**
 * Un exemple Éditorial (récits 45 à 47) : le fragment rendu avec la feuille de `katalyx-doc`, une
 * bascule entre les rendus que sa Fiche déclare, et son balisage `k-` à copier. Un Modèle s'ouvre en
 * pleine page, son balisage replié. Un fragment web se montre avec la feuille d'un Support Éditorial
 * web, sur écran large et sur écran étroit (#149). L'Accueil de ce site illustre l'Ouverture de page.
 */
function ExempleEditorial({ composant, scene }: { composant: string; scene: string }) {
  if (ILLUSTRATIONS[composant]?.includes(scene))
    return (
      <Illustration
        adresse="/"
        titre="L’Ouverture de page de l’Accueil de ce site"
        lien="Ouvrir l’Accueil"
      />
    )
  const fragment = fragmentDe(composant, scene)
  const fiche = pageDe('editorial', composant)
  const rendus = rendusDe(fiche?.rendus ?? [], fragment.rendus)
  return (
    <Exemple
      adresse={CADRE_EDITORIAL}
      composant={composant}
      scene={scene}
      titre={fragment.titre}
      code={fragment.code}
      pleinePage={fiche?.sorte === 'modele'}
      reglage={
        rendus.includes('web')
          ? LARGEURS_DU_WEB
          : {
              parametre: 'rendu',
              libelle: 'Rendu de l’exemple',
              options: rendus.map((r) => RENDUS_DU_CADRE[r]),
            }
      }
      libelleDuCode="Balisage"
    />
  )
}

/** L'exemple qu'une balise cite, à sa place dans la rubrique, dans le cadre de sa Déclinaison. */
export function ExempleFixe({
  composant,
  scene,
  partie,
}: {
  composant: string
  scene: string
  partie: Partie
}) {
  if (partie === 'editorial') return <ExempleEditorial composant={composant} scene={scene} />
  const lu = exempleDe(composant, scene)
  return (
    <Exemple
      adresse={CADRE_PRODUIT}
      composant={composant}
      scene={scene}
      titre={lu.titre ?? `${composant}, ${scene}`}
      code={lu.code}
      pleinePage={lu.modele}
      // Un Modèle assemblé se montre dans sa disposition de grand écran, réduit à la colonne.
      {...(lu.modele ? { largeurDePage: LARGEUR_D_UN_MODELE } : {})}
    />
  )
}

/** La balise de l'aperçu de tête d'une page : la première, sur une page de Composant Produit. */
export function baliseDeTete(page: PageDeFiche): Extract<Bloc, { type: 'exemple' }> | undefined {
  if (page.partie !== 'produit' || page.sorte !== 'composant') return undefined
  for (const r of page.rubriques) for (const b of r.blocs) if (b.type === 'exemple') return b
  return undefined
}

/** La balise que l'aperçu de tête montre, et que sa rubrique ne répète donc pas. */
export const baliseMontreeEnTete = (page: PageDeFiche) =>
  page.partie === 'produit' && bacDe(page.slug) ? undefined : baliseDeTete(page)

/**
 * L'aperçu de tête (récit 35) : le bac à sable du Composant s'il en a un ; sinon l'exemple de la
 * première balise, que la page ne répète pas dans sa rubrique.
 */
export function ApercuDeTete({ page }: { page: PageDeFiche }) {
  const bac = page.partie === 'produit' ? bacDe(page.slug) : undefined
  if (bac) {
    const ignorees = new Set([...JAMAIS, ...(bac.ignorer ?? [])])
    return (
      <BacASable
        adresse={CADRE_PRODUIT}
        composant={page.slug}
        titre={page.nom}
        nom={bac.composant}
        controles={page.controles.filter((c) => !ignorees.has(c.prop))}
        elements={Object.entries(bac.elements ?? {}).map(([prop, e]) => ({
          prop,
          libelle: e.libelle,
          code: e.code,
          module: e.module,
          noms: e.noms,
        }))}
        {...(bac.enfants !== undefined ? { enfants: bac.enfants } : {})}
        fixes={bac.fixes ?? {}}
        depart={bac.depart ?? {}}
      />
    )
  }
  const tete = baliseDeTete(page)
  return tete ? (
    <ExempleFixe composant={tete.composant} scene={tete.scene} partie={page.partie} />
  ) : null
}
