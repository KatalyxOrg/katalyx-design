import { UserMenu } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}

/** Au pied d’une Barre latérale, sur l’aplat : le panneau s’ouvre au-dessus du bouton. */
export function AuPiedDeLaBarre() {
  return (
    <div className="flex h-[420px] w-[240px] flex-col justify-end bg-aplat p-2">
      <UserMenu name="Compte de démonstration" detail="Équipe commerciale" onSignOut={() => {}} />
    </div>
  )
}

/** Dans une page claire, sur la surface. */
export function SurLaSurface() {
  return (
    <div className="flex h-[420px] w-[240px] flex-col justify-end">
      <UserMenu
        name="Compte de démonstration"
        detail="demonstration@exemple.fr"
        appearance="surface"
        onSignOut={() => {}}
      />
    </div>
  )
}

/** Les Scènes, fermées : ouvert, ce qui flotte se capture dans les `flottants` ci-dessous. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <AuPiedDeLaBarre />
          <SurLaSurface />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

/** Au pied d'une Barre latérale : le panneau s'ouvre au-dessus du bouton. */
function SurAplat() {
  return (
    <div className="flex min-h-[800px]">
      <div className="flex w-[240px] flex-col justify-end bg-aplat p-2">
        <UserMenu
          name="Compte de démonstration"
          detail="Équipe commerciale"
          defaultOpen
          onSignOut={rien}
        >
          <a href="#profil" className="flex min-h-controle items-center rounded-k px-2 text-texte">
            Mon profil
          </a>
        </UserMenu>
      </div>
    </div>
  )
}

/** Dans une page claire, fermé et ouvert. */
function SurSurface() {
  return (
    <div className="flex min-h-[800px] items-end gap-9 p-6">
      <UserMenu
        name="Compte de démonstration"
        detail="demonstration@exemple.fr"
        appearance="surface"
        onSignOut={rien}
        className="w-[240px]"
      />
      <UserMenu
        name="Compte de démonstration"
        detail="demonstration@exemple.fr"
        appearance="surface"
        theme="sombre"
        defaultOpen
        onSignOut={rien}
        className="w-[240px]"
      />
    </div>
  )
}

export default {
  titre: "Menu de l'utilisateur",
  fiche: 'produit/composants/menu-de-l-utilisateur.md',
  Rendu,
  flottants: [
    { nom: 'aplat', Rendu: SurAplat },
    { nom: 'surface', Rendu: SurSurface },
  ],
} satisfies Planche
