import { Download, Plus, Trash2 } from 'lucide-react'
import { Button, type ButtonVariant } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Les quatre variantes, au repos : une seule action principale par vue. */
export function Variantes() {
  return (
    <>
      <Button variant="primary">Enregistrer</Button>
      <Button>Annuler</Button>
      <Button variant="ghost">Répondre</Button>
      <Button variant="danger">Supprimer</Button>
    </>
  )
}

/** Les deux tailles, avec un libellé, une icône, ou une icône seule. */
export function Tailles() {
  return (
    <>
      <Button size="sm">Filtrer</Button>
      <Button size="sm" variant="primary" icon={<Plus />}>
        Ajouter
      </Button>
      <Button size="sm" variant="ghost" icon={<Trash2 />} aria-label="Supprimer le lead" />
      <Button>Filtrer</Button>
      <Button variant="primary" icon={<Plus />}>
        Ajouter
      </Button>
      <Button icon={<Trash2 />} aria-label="Supprimer le lead" />
    </>
  )
}

/** Désactivé, puis en chargement : le Bouton en chargement reste atteignable au clavier. */
export function Etats() {
  return (
    <>
      <Button variant="primary" disabled>
        Enregistrer
      </Button>
      <Button variant="primary" loading loadingLabel="Enregistrement de la fiche">
        Enregistrer
      </Button>
    </>
  )
}

/** Un lien à l’allure d’un Bouton, par `render` : l’élément du framework, au gabarit du Bouton. */
export function Lien() {
  return (
    <>
      <Button variant="primary" render={<a href="#leads" />}>
        Voir les leads
      </Button>
      <Button render={<a href="#export" />} icon={<Download />}>
        Télécharger l’export
      </Button>
    </>
  )
}

const VARIANTES: { variante: ButtonVariant; libelle: string }[] = [
  { variante: 'primary', libelle: 'Enregistrer' },
  { variante: 'secondary', libelle: 'Annuler' },
  { variante: 'ghost', libelle: 'Répondre' },
  { variante: 'danger', libelle: 'Supprimer' },
]

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Variantes">
        <Plateau>
          <Variantes />
        </Plateau>
      </Rangee>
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
        <Plateau>
          <Tailles />
        </Plateau>
      </Rangee>
      <Rangee titre="États">
        <Plateau>
          <Etats />
        </Plateau>
      </Rangee>
      <Rangee titre="Lien" note="render : l’élément du framework, au gabarit du Bouton">
        <Plateau>
          <Lien />
          <Button render={<a href="#leads" data-forcer="focus-visible" />}>Voir les leads</Button>
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Bouton', fiche: 'produit/composants/bouton.md', Rendu } satisfies Planche
