import { Checkbox } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Non cochée, cochée, indéterminée, puis désactivée : la cible fait 24 px, la case visible 16 px. */
export function Etats() {
  return (
    <>
      <Checkbox label="Recevoir le compte rendu" />
      <Checkbox label="Recevoir le compte rendu" defaultChecked />
      <Checkbox label="Tout sélectionner" indeterminate />
      <Checkbox label="Archivé" disabled />
      <Checkbox label="Archivé" defaultChecked disabled />
    </>
  )
}

/** Une aide sous le libellé, et l’erreur qui dit quoi faire. */
export function AideEtErreur() {
  return (
    <div className="flex w-[320px] flex-col gap-4">
      <Checkbox label="Recevoir le compte rendu" hint="Envoyé chaque lundi matin." />
      <Checkbox
        label="J’accepte les conditions"
        error="Les conditions ne sont pas acceptées : cochez la case pour continuer."
      />
    </div>
  )
}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États" note="la cible fait 24 px, la case visible 16 px">
        <Plateau>
          <Etats />
        </Plateau>
      </Rangee>
      <Rangee titre="Focus">
        <Exemples>
          <Exemple nom="focus">
            <Checkbox label="Recevoir le compte rendu" data-forcer="focus-visible" />
          </Exemple>
          <Exemple nom="focus, cochée">
            <Checkbox label="Recevoir le compte rendu" defaultChecked data-forcer="focus-visible" />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee titre="Aide et erreur">
        <Plateau>
          <AideEtErreur />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Case à cocher',
  fiche: 'produit/composants/case-a-cocher.md',
  Rendu,
} satisfies Planche
