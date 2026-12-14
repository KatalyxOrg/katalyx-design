import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { Phone, Users } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { violationsAxe } from './essai.tsx'
import { Button, PageHeader, Sidebar, type SidebarSection, UserMenu } from './index.ts'

const SECTIONS: SidebarSection[] = [
  {
    links: [
      { label: 'Leads', href: '/leads', icon: <Users />, current: true },
      { label: 'Appels', href: '/appels', icon: <Phone /> },
    ],
  },
  { label: 'Réglages', links: [{ label: 'Équipe', href: '/equipe' }] },
]

function Barre({ pied }: { pied?: boolean }) {
  return (
    <Sidebar
      brand={<span>Outil</span>}
      sections={SECTIONS}
      footer={
        pied ? (
          <UserMenu
            name="Compte de démonstration"
            detail="Équipe commerciale"
            onSignOut={() => {}}
          />
        ) : undefined
      }
    />
  )
}

describe('Barre latérale', () => {
  it('un lien porte un compteur, en chiffres tabulaires, sans orange, lu avec le lien (#59)', () => {
    render(
      <Sidebar
        brand={<span>Outil</span>}
        sections={[
          {
            links: [
              { label: 'Rappels', href: '/rappels', count: 3 },
              { label: 'Leads', href: '/leads', count: 0 },
            ],
          },
        ]}
      />,
    )
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    const rappels = within(nav).getByRole('link', { name: 'Rappels 3' })
    const compteur = within(rappels).getByText('3')
    expect(compteur.className).toContain('tabular-nums')
    expect(compteur.className).not.toMatch(/accent|orange/)
    // Zéro : rien n'attend, aucun compteur.
    expect(within(nav).getByRole('link', { name: 'Leads' }).textContent).toBe('Leads')
  })

  it('est une navigation nommée, en aplat, qui marque la page courante par aria-current', () => {
    render(<Barre />)
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    const courant = within(nav).getByRole('link', { name: 'Leads' })
    expect(courant.getAttribute('aria-current')).toBe('page')
    expect(courant.getAttribute('href')).toBe('/leads')
    expect(courant.className).toContain('border-l-accent')
    expect(
      within(nav).getByRole('link', { name: 'Appels' }).getAttribute('aria-current'),
    ).toBeNull()
    expect(nav.closest('[data-k-barre]')?.className).toContain('bg-aplat')
  })

  it('nomme ses sections par un titre', () => {
    render(<Barre />)
    const reglages = screen.getByRole('list', { name: 'Réglages' })
    expect(within(reglages).getByRole('link', { name: 'Équipe' })).toBeTruthy()
  })

  it('rend ses liens par le lien du framework', () => {
    render(
      <Sidebar
        brand="Outil"
        sections={SECTIONS}
        renderLink={(props) => <a {...props} data-framework="" />}
      />,
    )
    expect(screen.getByRole('link', { name: 'Leads' }).hasAttribute('data-framework')).toBe(true)
  })

  it('sur mobile, s’ouvre en Panneau modal, se ferme par Échap et rend le focus', async () => {
    render(<Barre />)
    const ouvrir = screen.getByRole('button', { name: 'Ouvrir la navigation' })
    await userEvent.click(ouvrir)
    const panneau = await screen.findByRole('dialog', { name: 'Navigation principale' })
    expect(within(panneau).getByRole('link', { name: 'Leads' }).getAttribute('aria-current')).toBe(
      'page',
    )
    await waitFor(() => expect(panneau.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(ouvrir)
  })

  it('sur mobile, choisir un lien ferme le Panneau', async () => {
    render(<Barre />)
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir la navigation' }))
    const panneau = await screen.findByRole('dialog')
    await userEvent.click(within(panneau).getByRole('link', { name: 'Appels' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('n’a aucune violation axe, avec le Menu de l’utilisateur au pied', async () => {
    render(<Barre pied />)
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Menu de l’utilisateur', () => {
  const menu = (onSignOut = () => {}) => (
    <UserMenu name="Compte de démonstration" detail="Équipe commerciale" onSignOut={onSignOut}>
      <a href="/profil">Mon profil</a>
    </UserMenu>
  )

  it('fermé, son bouton dit qui est connecté et qu’il déplie un menu', () => {
    render(menu())
    const bouton = screen.getByRole('button', { name: /Compte de démonstration/ })
    expect(bouton.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('radiogroup')).toBeNull()
  })

  it('ouvert, il porte le Choix du thème, les liens de l’appelant et la déconnexion', async () => {
    const sortir = vi.fn()
    render(menu(sortir))
    const bouton = screen.getByRole('button', { name: /Compte de démonstration/ })
    await userEvent.click(bouton)
    expect(bouton.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('radiogroup', { name: 'Thème' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Mon profil' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }))
    expect(sortir).toHaveBeenCalled()
  })

  it('Échap le ferme et rend le focus à son bouton', async () => {
    render(menu())
    const bouton = screen.getByRole('button', { name: /Compte de démonstration/ })
    await userEvent.click(bouton)
    await userEvent.tab()
    expect(screen.getByRole('radiogroup').contains(document.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(document.activeElement).toBe(bouton)
  })

  it('un clic hors du menu le ferme', async () => {
    render(
      <>
        {menu()}
        <Button>Ailleurs</Button>
      </>,
    )
    await userEvent.click(screen.getByRole('button', { name: /Compte de démonstration/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Ailleurs' }))
    expect(screen.queryByRole('radiogroup')).toBeNull()
  })

  it('rouvert, il garde le thème choisi, pas celui lu par le serveur', async () => {
    render(<UserMenu name="Compte de démonstration" theme="systeme" onSignOut={() => {}} />)
    const bouton = screen.getByRole('button', { name: /Compte de démonstration/ })
    await userEvent.click(bouton)
    await userEvent.click(screen.getByRole('radio', { name: 'Sombre' }))
    await userEvent.click(bouton)
    await userEvent.click(bouton)
    expect(screen.getByRole('radio', { name: 'Sombre' }).getAttribute('aria-checked')).toBe('true')
    document.documentElement.removeAttribute('data-theme')
    document.cookie = 'katalyx-theme=; path=/; max-age=0'
  })

  it('n’a aucune violation axe, ouvert', async () => {
    render(menu())
    await userEvent.click(screen.getByRole('button', { name: /Compte de démonstration/ }))
    expect(await violationsAxe()).toEqual([])
  })
})

describe('En-tête de page', () => {
  it('porte le seul h1 de la page, sa description et ses actions', () => {
    render(
      <PageHeader
        title="Leads"
        description="1 284 leads dans la campagne de printemps."
        actions={<Button variant="primary">Créer un lead</Button>}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Leads' })).toBeTruthy()
    expect(screen.getByText('1 284 leads dans la campagne de printemps.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Créer un lead' })).toBeTruthy()
  })

  it('reçoit son fil d’Ariane en prop, la page courante marquée et non liée', () => {
    render(
      <PageHeader
        title="Cabinet comptable"
        breadcrumb={[{ label: 'Leads', href: '/leads' }, { label: 'Cabinet comptable' }]}
      />,
    )
    const fil = screen.getByRole('navigation', { name: 'Fil d’Ariane' })
    expect(within(fil).getByRole('link', { name: 'Leads' }).getAttribute('href')).toBe('/leads')
    const courant = within(fil).getByText('Cabinet comptable')
    expect(courant.getAttribute('aria-current')).toBe('page')
    expect(courant.closest('a')).toBeNull()
  })

  it('n’a aucune violation axe', async () => {
    render(
      <PageHeader
        title="Cabinet comptable"
        breadcrumb={[{ label: 'Leads', href: '/leads' }, { label: 'Cabinet comptable' }]}
        actions={<Button>Modifier</Button>}
      />,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
