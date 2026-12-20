import { MoreHorizontal } from 'lucide-react'
import { Button, PageHeader } from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Une page de liste : le titre, une description, l’action principale à droite. */
export function PageDeListe() {
  return (
    <div className="w-full">
      <PageHeader
        title="Leads"
        description="1 284 leads dans la campagne de printemps."
        actions={
          <>
            <Button>Importer</Button>
            <Button variant="primary">Créer un lead</Button>
          </>
        }
      />
    </div>
  )
}

/** Une fiche sous sa liste : le fil d’Ariane, la page courante sans lien. */
export function FicheSousSaListe() {
  return (
    <div className="w-full">
      <PageHeader
        title="Cabinet comptable"
        description="Rendez-vous pris le 12 janvier."
        breadcrumb={[
          { label: 'Leads', href: '#leads' },
          { label: 'Campagne de printemps', href: '#campagne' },
          { label: 'Cabinet comptable' },
        ]}
        actions={
          <>
            <Button variant="primary">Appeler</Button>
            <Button variant="ghost" icon={<MoreHorizontal />} aria-label="Actions du lead" />
          </>
        }
      />
    </div>
  )
}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Une page de liste" note="titre, description et action principale">
        <PageDeListe />
      </Rangee>
      <Rangee titre="Une fiche sous sa liste" note="fil d’Ariane, la page courante sans lien">
        <FicheSousSaListe />
      </Rangee>
      <Rangee titre="Titre seul">
        <PageHeader title="Préférences" />
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'En-tête de page',
  fiche: 'produit/composants/en-tete-de-page.md',
  Rendu,
} satisfies Planche
