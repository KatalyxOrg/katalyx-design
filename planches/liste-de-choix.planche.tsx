import { Select } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Une invite, un choix fait, une aide, une erreur ; l’option désactivée reste lisible. */
export function Etats() {
  return (
    <div className="flex w-[320px] flex-col gap-4">
      <Select
        label="Statut"
        placeholder="Choisir un statut"
        options={[
          { value: 'nouveau', label: 'Nouveau' },
          { value: 'qualifie', label: 'Qualifié' },
          { value: 'perdu', label: 'Perdu', disabled: true },
        ]}
      />
      <Select
        label="Statut"
        defaultValue="qualifie"
        hint="Le statut dans la campagne en cours."
        options={[
          { value: 'nouveau', label: 'Nouveau' },
          { value: 'qualifie', label: 'Qualifié' },
        ]}
      />
      <Select
        label="Source"
        placeholder="Choisir une source"
        error="Aucune source choisie : choisissez-en une."
        options={[
          { value: 'salon', label: 'Salon' },
          { value: 'site', label: 'Site' },
        ]}
      />
    </div>
  )
}

/** Un filtre au libellé masqué, dans une barre d’outils. */
export function Filtre() {
  return (
    <Select
      label="Filtrer par statut"
      hideLabel
      defaultValue="nouveau"
      options={[
        { value: 'nouveau', label: 'Nouveau' },
        { value: 'qualifie', label: 'Qualifié' },
      ]}
    />
  )
}

const STATUTS = [
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'qualifie', label: 'Qualifié' },
  { value: 'rendez-vous', label: 'Rendez-vous pris' },
  { value: 'perdu', label: 'Perdu', disabled: true },
]

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États">
        <Exemples>
          <Exemple nom="invite" large>
            <Select label="Statut" options={STATUTS} placeholder="Choisir un statut" />
          </Exemple>
          <Exemple nom="choisi" large>
            <Select label="Statut" options={STATUTS} defaultValue="qualifie" />
          </Exemple>
          <Exemple nom="survol" large>
            <Select label="Statut" options={STATUTS} defaultValue="qualifie" data-forcer="hover" />
          </Exemple>
          <Exemple nom="focus" large>
            <Select
              label="Statut"
              options={STATUTS}
              defaultValue="qualifie"
              data-forcer="focus-visible"
            />
          </Exemple>
          <Exemple nom="avec aide" large>
            <Select
              label="Statut"
              options={STATUTS}
              defaultValue="nouveau"
              hint="Le statut dans la campagne en cours."
            />
          </Exemple>
          <Exemple nom="erreur" large>
            <Select
              label="Statut"
              options={STATUTS}
              placeholder="Choisir un statut"
              error="Aucun statut choisi : choisissez-en un."
            />
          </Exemple>
          <Exemple nom="désactivé" large>
            <Select label="Statut" options={STATUTS} defaultValue="nouveau" disabled />
          </Exemple>
          <Exemple nom="filtre, libellé masqué" large>
            <Select label="Filtrer par statut" hideLabel options={STATUTS} defaultValue="nouveau" />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <Etats />
          <Filtre />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Liste de choix',
  fiche: 'produit/composants/liste-de-choix.md',
  Rendu,
} satisfies Planche
