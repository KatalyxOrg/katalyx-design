// L'exemple du Modèle Enveloppe (Fiche `produit/modeles/enveloppe.md`) : la coquille d'un Support,
// assemblée comme dans un Support avec les seuls Composants de `@katalyx/design/react`. Aucun code
// de Modèle n'est livré par le paquet (ADR 0013) : ce fichier se recopie et s'adapte.

import {
  Button,
  Card,
  DefinitionList,
  Notice,
  PageHeader,
  Sidebar,
  Tabs,
  ThemeChoice,
  Toaster,
  UserMenu,
} from '@katalyx/design/react'
import { CalendarDays, Phone, Settings, Users, UsersRound } from 'lucide-react'
import type { ReactNode } from 'react'

const PAGES = {
  leads: { label: 'Leads', href: '#leads', icon: <Users /> },
  appels: { label: 'Appels', href: '#appels', icon: <Phone /> },
  rendezVous: { label: 'Rendez-vous', href: '#rendez-vous', icon: <CalendarDays /> },
  equipe: { label: 'Équipe', href: '#equipe', icon: <UsersRound /> },
  preferences: { label: 'Préférences', href: '#preferences', icon: <Settings /> },
}

export type Page = keyof typeof PAGES

/**
 * La coquille : un lien d'évitement, la Barre latérale (avec le Menu de l'utilisateur à son pied),
 * puis la zone principale. Le Toaster est posé une fois, ici.
 */
export function Enveloppe({ courante, children }: { courante: Page; children: ReactNode }) {
  const lien = (page: Page) => ({ ...PAGES[page], current: page === courante })
  return (
    <div className="min-h-dvh bg-fond text-texte lg:grid lg:grid-cols-[240px_1fr]">
      <a
        href="#contenu"
        className="sr-only rounded-k bg-surface px-3 py-2 text-texte focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
      >
        Aller au contenu
      </a>
      <Sidebar
        brand="Prospection"
        sections={[
          { links: [lien('leads'), lien('appels'), lien('rendezVous')] },
          { label: 'Réglages', links: [lien('equipe'), lien('preferences')] },
        ]}
        footer={
          <UserMenu
            name="Compte de démonstration"
            detail="Équipe commerciale"
            onSignOut={() => {}}
          />
        }
      />
      <main
        id="contenu"
        tabIndex={-1}
        className="flex min-w-0 flex-col gap-5 px-6 py-5 outline-none"
      >
        {children}
      </main>
      <Toaster />
    </div>
  )
}

/** La page Préférences dans l’Enveloppe : Barre latérale, En-tête de page, Onglets et Choix du thème. */
export function Preferences() {
  return (
    <Enveloppe courante="preferences">
      <PageHeader
        title="Préférences"
        description="Elles valent pour cet appareil."
        breadcrumb={[{ label: 'Réglages', href: '#reglages' }, { label: 'Préférences' }]}
      />
      <Tabs
        label="Préférences"
        className="max-w-[720px]"
        items={[
          {
            value: 'affichage',
            label: 'Affichage',
            content: (
              <div className="flex flex-col gap-4">
                <Card as="section" aria-labelledby="titre-theme">
                  <h2
                    id="titre-theme"
                    className="m-0 font-titre text-titre-3 leading-sous-titre font-demi-grasse"
                  >
                    Thème
                  </h2>
                  <p className="m-0 text-texte-secondaire">
                    Système suit le réglage de l’appareil.
                  </p>
                  <div className="max-w-[320px]">
                    <ThemeChoice />
                  </div>
                </Card>
                <Notice tone="info" title="Le choix reste sur cet appareil.">
                  Un autre ordinateur ou un téléphone garde son propre thème.
                </Notice>
              </div>
            ),
          },
          {
            value: 'compte',
            label: 'Compte',
            content: (
              <Card>
                <DefinitionList
                  items={[
                    { term: 'Nom', description: 'Compte de démonstration' },
                    { term: 'Équipe', description: 'Équipe commerciale' },
                  ]}
                />
                <div>
                  <Button>Modifier</Button>
                </div>
              </Card>
            ),
          },
        ]}
      />
    </Enveloppe>
  )
}
