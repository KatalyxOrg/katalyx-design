import { TextField } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Vide, rempli, avec une aide, en erreur, désactivé : le libellé toujours au-dessus. */
export function Etats() {
  return (
    <div className="flex w-[320px] flex-col gap-4">
      <TextField label="Société" placeholder="Nom de la société" />
      <TextField label="Société" defaultValue="Atelier de menuiserie" />
      <TextField label="Téléphone" type="tel" hint="Avec l’indicatif du pays." />
      <TextField
        label="Adresse e-mail"
        type="email"
        defaultValue="contact.exemple.fr"
        hint="Celle du décideur."
        error="Cette adresse n’a pas de @ : ajoutez-le."
      />
      <TextField label="Identifiant" defaultValue="LEAD-2041" disabled />
    </div>
  )
}

/** La recherche : une loupe décorative, le rôle searchbox, un libellé masqué mais présent. */
export function Recherche() {
  return (
    <div className="w-[320px]">
      <TextField type="search" label="Rechercher un lead" hideLabel placeholder="Rechercher" />
    </div>
  )
}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États">
        <Plateau>
          <Etats />
        </Plateau>
      </Rangee>
      <Rangee titre="Survol et focus">
        <Exemples>
          <Exemple nom="survol" large>
            <TextField label="Société" placeholder="Nom de la société" data-forcer="hover" />
          </Exemple>
          <Exemple nom="focus" large>
            <TextField
              label="Société"
              defaultValue="Atelier de menuiserie"
              data-forcer="focus-visible"
            />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee
        titre="Recherche"
        note="type search : loupe décorative, rôle searchbox, libellé masqué"
      >
        <Plateau>
          <Recherche />
        </Plateau>
        <Exemples>
          <Exemple nom="focus" large>
            <TextField
              type="search"
              label="Rechercher un lead"
              hideLabel
              defaultValue="atelier"
              data-forcer="focus-visible"
            />
          </Exemple>
        </Exemples>
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Champ', fiche: 'produit/composants/champ.md', Rendu } satisfies Planche
