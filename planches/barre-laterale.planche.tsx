import { CalendarDays, Phone, Settings, Users, UsersRound } from 'lucide-react'
import { Sidebar, UserMenu } from '../packages/design/src/react/index.ts'
import type { Planche } from './planche.ts'

/**
 * La Barre latérale d’un Support : la marque, les sections de liens, la page courante marquée, un
 * compteur, et le Menu de l’utilisateur à son pied.
 */
export function Navigation() {
  return (
    <div className="flex h-[560px] w-full">
      <Sidebar
        brand="Prospection"
        sections={[
          {
            links: [
              { label: 'Leads', href: '#leads', icon: <Users />, current: true },
              { label: 'Appels', href: '#appels', icon: <Phone /> },
              { label: 'Rendez-vous', href: '#rendez-vous', icon: <CalendarDays />, count: 3 },
            ],
          },
          {
            label: 'Réglages',
            links: [
              { label: 'Équipe', href: '#equipe', icon: <UsersRound /> },
              { label: 'Préférences', href: '#preferences', icon: <Settings /> },
            ],
          },
        ]}
        footer={
          <UserMenu
            name="Compte de démonstration"
            detail="Équipe commerciale"
            onSignOut={() => {}}
          />
        }
      />
      <main className="flex-1 p-6">
        <p className="m-0 font-titre text-titre-1 leading-titre font-grasse tracking-titre">
          Leads
        </p>
      </main>
    </div>
  )
}

/** Une Barre latérale à côté d'un contenu vide, à la hauteur de l'écran. */
function Rendu() {
  return (
    <div className="flex min-h-[800px]">
      <Navigation />
    </div>
  )
}

export default {
  titre: 'Barre latérale',
  fiche: 'produit/composants/barre-laterale.md',
  Rendu,
} satisfies Planche
