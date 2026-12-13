import { Checkbox } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États" note="la cible fait 24 px, la case visible 16 px">
        <Exemples>
          <Exemple nom="non cochée">
            <Checkbox label="Recevoir le compte rendu" />
          </Exemple>
          <Exemple nom="cochée">
            <Checkbox label="Recevoir le compte rendu" defaultChecked />
          </Exemple>
          <Exemple nom="indéterminée">
            <Checkbox label="Tout sélectionner" indeterminate />
          </Exemple>
          <Exemple nom="focus">
            <Checkbox label="Recevoir le compte rendu" data-forcer="focus-visible" />
          </Exemple>
          <Exemple nom="focus, cochée">
            <Checkbox label="Recevoir le compte rendu" defaultChecked data-forcer="focus-visible" />
          </Exemple>
          <Exemple nom="désactivée">
            <Checkbox label="Archivé" disabled />
          </Exemple>
          <Exemple nom="désactivée, cochée">
            <Checkbox label="Archivé" defaultChecked disabled />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee titre="Aide et erreur">
        <Exemples>
          <Exemple nom="avec aide" large>
            <Checkbox label="Recevoir le compte rendu" hint="Envoyé chaque lundi matin." />
          </Exemple>
          <Exemple nom="erreur" large>
            <Checkbox
              label="J’accepte les conditions"
              error="Les conditions ne sont pas acceptées : cochez la case pour continuer."
            />
          </Exemple>
        </Exemples>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Case à cocher',
  fiche: 'produit/composants/case-a-cocher.md',
  Rendu,
} satisfies Planche
