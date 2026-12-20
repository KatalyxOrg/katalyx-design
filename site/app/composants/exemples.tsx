// Les exemples d'une page, lus au build (`site/lib/exemples.ts`) et rendus par les pièces client de
// `exemple.tsx` et `bac-a-sable.tsx` : un exemple fixe à la place de sa balise, et l'aperçu de tête
// d'un Composant Produit, qui devient son bac à sable quand il en a un.
import { JAMAIS } from '../../bacs/bac.ts'
import { bacDe, CADRE_PRODUIT, exempleDe } from '../../lib/exemples.ts'
import type { Bloc, PageDeFiche } from '../../lib/fiche.ts'
import { BacASable } from './bac-a-sable.tsx'
import { Exemple } from './exemple.tsx'

/** L'exemple qu'une balise cite, à sa place dans la rubrique. */
export function ExempleFixe({ composant, scene }: { composant: string; scene: string }) {
  const lu = exempleDe(composant, scene)
  return (
    <Exemple
      adresse={CADRE_PRODUIT}
      composant={composant}
      scene={scene}
      titre={lu.titre ?? `${composant}, ${scene}`}
      code={lu.code}
      pleinePage={lu.modele}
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
  return tete ? <ExempleFixe composant={tete.composant} scene={tete.scene} /> : null
}
