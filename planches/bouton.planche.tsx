import { Download, Plus, Trash2 } from 'lucide-react'
import { Button, type ButtonVariant } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const VARIANTES: { variante: ButtonVariant; libelle: string }[] = [
  { variante: 'primary', libelle: 'Enregistrer' },
  { variante: 'secondary', libelle: 'Annuler' },
  { variante: 'ghost', libelle: 'Répondre' },
  { variante: 'danger', libelle: 'Supprimer' },
]

function Rendu() {
  return (
    <Rangees>
      {VARIANTES.map(({ variante, libelle }) => (
        <Rangee key={variante} titre={variante}>
          <Exemples>
            <Exemple nom="repos">
              <Button variant={variante}>{libelle}</Button>
            </Exemple>
            <Exemple nom="survol">
              <Button variant={variante} data-forcer="hover">
                {libelle}
              </Button>
            </Exemple>
            <Exemple nom="focus">
              <Button variant={variante} data-forcer="focus-visible">
                {libelle}
              </Button>
            </Exemple>
            <Exemple nom="pressé">
              <Button variant={variante} data-forcer="active">
                {libelle}
              </Button>
            </Exemple>
            <Exemple nom="désactivé">
              <Button variant={variante} disabled>
                {libelle}
              </Button>
            </Exemple>
            <Exemple nom="chargement">
              <Button variant={variante} loading>
                {libelle}
              </Button>
            </Exemple>
            <Exemple nom="avec icône">
              <Button variant={variante} icon={<Plus />}>
                Ajouter
              </Button>
            </Exemple>
            <Exemple nom="icône seule">
              <Button variant={variante} icon={<Trash2 />} aria-label="Supprimer le lead" />
            </Exemple>
          </Exemples>
        </Rangee>
      ))}
      <Rangee titre="Tailles" note="sm : 24 px (cible minimale) ; md : 32 px (hauteur de contrôle)">
        <Exemples>
          <Exemple nom="sm">
            <Button size="sm">Filtrer</Button>
          </Exemple>
          <Exemple nom="md">
            <Button>Filtrer</Button>
          </Exemple>
          <Exemple nom="sm, principal, icône">
            <Button size="sm" variant="primary" icon={<Plus />}>
              Ajouter
            </Button>
          </Exemple>
          <Exemple nom="sm, icône seule">
            <Button size="sm" variant="ghost" icon={<Trash2 />} aria-label="Supprimer" />
          </Exemple>
          <Exemple nom="md, icône seule">
            <Button icon={<Trash2 />} aria-label="Supprimer" />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee titre="Lien" note="render : l’élément du framework, au gabarit du Bouton">
        <Exemples>
          <Exemple nom="principal">
            <Button variant="primary" render={<a href="#leads" />}>
              Voir les leads
            </Button>
          </Exemple>
          <Exemple nom="secondaire, icône">
            <Button render={<a href="#export" />} icon={<Download />}>
              Télécharger l’export
            </Button>
          </Exemple>
          <Exemple nom="focus">
            <Button render={<a href="#leads" data-forcer="focus-visible" />}>Voir les leads</Button>
          </Exemple>
        </Exemples>
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Bouton', fiche: 'produit/composants/bouton.md', Rendu } satisfies Planche
