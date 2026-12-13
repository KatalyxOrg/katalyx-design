import { TextField } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États">
        <Exemples>
          <Exemple nom="repos" large>
            <TextField label="Société" placeholder="Nom de la société" />
          </Exemple>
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
          <Exemple nom="rempli" large>
            <TextField label="Société" defaultValue="Atelier de menuiserie" />
          </Exemple>
          <Exemple nom="avec aide" large>
            <TextField label="Téléphone" type="tel" hint="Avec l’indicatif du pays." />
          </Exemple>
          <Exemple nom="erreur" large>
            <TextField
              label="Adresse e-mail"
              type="email"
              defaultValue="contact.exemple.fr"
              hint="Celle du décideur."
              error="Cette adresse n’a pas de @ : ajoutez-le."
            />
          </Exemple>
          <Exemple nom="désactivé" large>
            <TextField label="Identifiant" defaultValue="LEAD-2041" disabled />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee
        titre="Recherche"
        note="type search : loupe décorative, rôle searchbox, libellé masqué"
      >
        <Exemples>
          <Exemple nom="repos" large>
            <TextField
              type="search"
              label="Rechercher un lead"
              hideLabel
              placeholder="Rechercher"
            />
          </Exemple>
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
