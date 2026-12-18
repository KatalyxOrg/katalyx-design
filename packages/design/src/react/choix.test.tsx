import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { descriptionDe, violationsAxe } from './essai.tsx'
import { type LinkProps, SegmentedControl, StatusCounters, TabLinks, Tabs } from './index.ts'

function OngletsDuLead() {
  const [onglet, setOnglet] = useState('infos')
  return (
    <Tabs
      label="Fiche du lead"
      value={onglet}
      onValueChange={setOnglet}
      items={[
        { value: 'infos', label: 'Informations', content: <p>Société et contact</p> },
        { value: 'appels', label: 'Appels', content: <p>Trois appels</p> },
        { value: 'notes', label: 'Notes', content: <p>Aucune note</p>, disabled: true },
        { value: 'fichiers', label: 'Fichiers', content: <p>Deux fichiers</p> },
      ]}
    />
  )
}

describe('Onglets', () => {
  it('dans un corps qui défile : la liste garde sa hauteur et ne défile qu’à l’horizontale (#64)', () => {
    render(<OngletsDuLead />)
    const liste = screen.getByRole('tablist')
    expect(liste.className).toContain('shrink-0')
    expect(liste.className).toContain('overflow-x-auto')
    expect(liste.className).toContain('overflow-y-hidden')
    // La racine prend la hauteur de son contenu : le corps du Panneau défile, pas elle.
    expect(liste.parentElement?.className).not.toContain('min-h-0')
    // Le trait de la liste est une ombre intérieure, sous le soulignement de l'onglet choisi : rien
    // ne déborde de la liste.
    expect(screen.getByRole('tab', { name: 'Informations' }).className).not.toContain('-mb-px')
  })

  it('lie chaque onglet à son panneau, et ne montre que le panneau choisi', () => {
    render(<OngletsDuLead />)
    expect(screen.getByRole('tablist', { name: 'Fiche du lead' })).toBeTruthy()
    const infos = screen.getByRole('tab', { name: 'Informations' })
    expect(infos.getAttribute('aria-selected')).toBe('true')
    const panneau = screen.getByRole('tabpanel')
    expect(panneau.getAttribute('aria-labelledby')).toBe(infos.id)
    expect(infos.getAttribute('aria-controls')).toBe(panneau.id)
    expect(panneau.textContent).toBe('Société et contact')
  })

  it('un seul onglet est dans l’ordre du Tab : celui qui est choisi', async () => {
    render(<OngletsDuLead />)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Informations' }))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('tabpanel'))
  })

  it('se parcourt aux flèches, Début et Fin, en sautant l’onglet désactivé, et choisit en passant', async () => {
    render(<OngletsDuLead />)
    screen.getByRole('tab', { name: 'Informations' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('Appels')
    expect(screen.getByRole('tabpanel').textContent).toBe('Trois appels')
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('Fichiers')
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('Informations')
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement?.textContent).toBe('Fichiers')
    await userEvent.keyboard('{Home}')
    expect(document.activeElement?.textContent).toBe('Informations')
    await userEvent.keyboard('{End}')
    expect(document.activeElement?.textContent).toBe('Fichiers')
    expect(screen.getByRole('tab', { name: 'Fichiers' }).getAttribute('aria-selected')).toBe('true')
  })

  it('souligne l’onglet choisi à l’encre, jamais à l’orange', () => {
    const { container } = render(<OngletsDuLead />)
    expect(container.innerHTML).not.toMatch(/accent|selection/)
  })

  it('n’a aucune violation axe', async () => {
    render(<OngletsDuLead />)
    expect(await violationsAxe()).toEqual([])
  })
})

const VUES = [
  { label: 'Informations', href: '/sessions/12?tab=infos' },
  { label: 'Séances', href: '/sessions/12?tab=seances', current: true },
  { label: 'Stagiaires', href: '/sessions/12?tab=stagiaires' },
]

describe('Onglets à adresses', () => {
  it('sont des liens dans une navigation nommée, sans tablist ni panneau (#99)', () => {
    render(<TabLinks label="Vues de la session" links={VUES} />)
    const navigation = screen.getByRole('navigation', { name: 'Vues de la session' })
    const liens = screen.getAllByRole('link')
    expect(liens.map((l) => l.textContent)).toEqual(['Informations', 'Séances', 'Stagiaires'])
    expect(liens.every((l) => navigation.contains(l))).toBe(true)
    expect(liens[0]?.getAttribute('href')).toBe('/sessions/12?tab=infos')
    expect(screen.queryByRole('tablist')).toBeNull()
    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.queryByRole('tabpanel')).toBeNull()
  })

  it('marque la vue courante aria-current="page", soulignée à l’encre et en demi-grasse', () => {
    render(<TabLinks label="Vues de la session" links={VUES} />)
    const courant = screen.getByRole('link', { name: 'Séances' })
    expect(courant.getAttribute('aria-current')).toBe('page')
    expect(courant.className).toContain('border-b-texte')
    expect(courant.className).toContain('font-demi-grasse')
    const autre = screen.getByRole('link', { name: 'Stagiaires' })
    expect(autre.hasAttribute('aria-current')).toBe(false)
    expect(autre.className).toContain('text-texte-secondaire')
    expect(courant.className).not.toMatch(/accent/)
  })

  it('a le dessin des Onglets : même rangée, même onglet', () => {
    render(
      <>
        <OngletsDuLead />
        <TabLinks label="Vues de la session" links={VUES} />
      </>,
    )
    const liste = screen.getByRole('tablist')
    const rangee = screen.getByRole('navigation').querySelector('ul')
    expect(rangee?.className).toBe(liste.className)
    const choisi = screen.getByRole('tab', { selected: true })
    expect(choisi.className).toContain(screen.getByRole('link', { name: 'Séances' }).className)
  })

  it('chaque vue est un arrêt de Tab, sans flèches', async () => {
    render(<TabLinks label="Vues de la session" links={VUES} />)
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Informations')
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('Informations')
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Séances')
  })

  it('rend chaque lien par le lien du framework', () => {
    const lienDuRouteur = vi.fn((props: LinkProps) => <a data-routeur="" {...props} />)
    render(<TabLinks label="Vues de la session" links={VUES} renderLink={lienDuRouteur} />)
    expect(lienDuRouteur).toHaveBeenCalledTimes(3)
    expect(screen.getAllByRole('link').every((l) => l.hasAttribute('data-routeur'))).toBe(true)
  })

  it('n’a aucune violation axe', async () => {
    render(<TabLinks label="Vues de la session" links={VUES} />)
    expect(await violationsAxe()).toEqual([])
  })
})

function Vue({ changer = () => {} }: { changer?: (v: string) => void }) {
  const [vue, setVue] = useState('liste')
  return (
    <SegmentedControl
      label="Vue"
      value={vue}
      onValueChange={(v) => {
        setVue(v)
        changer(v)
      }}
      options={[
        { value: 'liste', label: 'Liste' },
        { value: 'tableau', label: 'Tableau' },
        { value: 'carte', label: 'Carte', disabled: true },
        { value: 'agenda', label: 'Agenda' },
      ]}
    />
  )
}

describe('Choix segmenté', () => {
  it('est un groupe de boutons radio nommé, dont un seul est coché', () => {
    render(<Vue />)
    const groupe = screen.getByRole('radiogroup', { name: 'Vue' })
    const radios = screen.getAllByRole('radio')
    expect(groupe.contains(radios[0] as Node)).toBe(true)
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ])
  })

  it('les flèches déplacent le choix et le focus, en sautant un segment désactivé', async () => {
    const changer = vi.fn()
    render(<Vue changer={changer} />)
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Liste')
    await userEvent.keyboard('{ArrowRight}')
    expect(changer).toHaveBeenLastCalledWith('tableau')
    await userEvent.keyboard('{ArrowDown}')
    expect(changer).toHaveBeenLastCalledWith('agenda')
    expect(document.activeElement?.getAttribute('aria-checked')).toBe('true')
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('Liste')
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement?.textContent).toBe('Agenda')
  })

  it('n’a qu’un arrêt de Tab, le segment coché', async () => {
    render(
      <>
        <Vue />
        <button type="button">Après</button>
      </>,
    )
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Après')
  })

  it('le clic coche le segment', async () => {
    const changer = vi.fn()
    render(<Vue changer={changer} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Tableau' }))
    expect(changer).toHaveBeenCalledWith('tableau')
    expect(screen.getByRole('radio', { name: 'Tableau' }).getAttribute('aria-checked')).toBe('true')
  })

  it('marque le segment coché de la sélection', () => {
    render(<Vue />)
    expect(screen.getByRole('radio', { name: 'Liste' }).className).toContain('bg-selection')
  })

  it('n’a aucune violation axe', async () => {
    render(<Vue />)
    expect(await violationsAxe()).toEqual([])
  })
})

function Compteurs({ changer = () => {} }: { changer?: (v: string | null) => void }) {
  const [statut, setStatut] = useState<string | null>(null)
  return (
    <StatusCounters
      label="Filtrer par statut"
      value={statut}
      onValueChange={(v) => {
        setStatut(v)
        changer(v)
      }}
      items={[
        { value: 'a-rappeler', label: 'À rappeler', count: 1284, tone: 'strong' },
        { value: 'rendez-vous', label: 'Rendez-vous pris', count: 37, tone: 'info' },
        { value: 'signe', label: 'Signé', count: 12, tone: 'success' },
      ]}
    />
  )
}

describe('Compteurs de statut', () => {
  it('une aide par compteur : en Infobulle, et en description du bouton (#60)', async () => {
    render(
      <StatusCounters
        label="Filtrer par statut"
        value={null}
        onValueChange={() => {}}
        items={[
          {
            value: 'ne-plus-appeler',
            label: 'Ne plus appeler',
            count: 4,
            tone: 'error',
            hint: 'Le lead a demandé à ne plus être appelé.',
          },
          { value: 'signe', label: 'Signé', count: 12, tone: 'success' },
        ]}
      />,
    )
    const compteur = screen.getByRole('button', { name: /Ne plus appeler/ })
    expect(descriptionDe(compteur)).toBe('Le lead a demandé à ne plus être appelé.')
    expect(screen.getByRole('button', { name: /Signé/ }).hasAttribute('aria-describedby')).toBe(
      false,
    )
    await userEvent.hover(compteur)
    // La description cachée, puis l'Infobulle ouverte.
    await waitFor(() =>
      expect(screen.getAllByText('Le lead a demandé à ne plus être appelé.')).toHaveLength(2),
    )
    expect(await violationsAxe()).toEqual([])
  })

  it('chaque compteur dit son statut et son nombre, écrit à la française', () => {
    render(<Compteurs />)
    expect(screen.getByRole('group', { name: 'Filtrer par statut' })).toBeTruthy()
    const compteur = screen.getByRole('button', { name: /À rappeler/ })
    expect(compteur.textContent).toContain('1 284')
    expect(compteur.getAttribute('aria-pressed')).toBe('false')
  })

  it('un compteur filtre : pressé, il le dit ; pressé de nouveau, il retire le filtre', async () => {
    const changer = vi.fn()
    render(<Compteurs changer={changer} />)
    const signe = screen.getByRole('button', { name: /Signé/ })
    await userEvent.click(signe)
    expect(changer).toHaveBeenLastCalledWith('signe')
    expect(signe.getAttribute('aria-pressed')).toBe('true')
    expect(signe.className).toContain('after:bg-accent')
    await userEvent.keyboard('{Enter}')
    expect(changer).toHaveBeenLastCalledWith(null)
    expect(signe.getAttribute('aria-pressed')).toBe('false')
  })

  it('porte le carré du Statut, jamais orange', () => {
    render(<Compteurs />)
    const carre = screen.getByRole('button', { name: /Signé/ }).querySelector('[aria-hidden]')
    expect(carre?.getAttribute('class')).toContain('bg-succes')
  })

  it('n’a aucune violation axe', async () => {
    render(<Compteurs />)
    expect(await violationsAxe()).toEqual([])
  })
})
