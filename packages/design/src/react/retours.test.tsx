import { act, render, screen } from '@testing-library/react'
import { Users } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { violationsAxe } from './essai.tsx'
import {
  Button,
  Card,
  EmptyState,
  Notice,
  type NoticeTone,
  ProgressBar,
  Skeleton,
  Toaster,
  toast,
} from './index.ts'

describe('Annonce', () => {
  it('annonce un message dans une zone vivante, stylée par les rôles', async () => {
    render(<Toaster />)
    act(() => {
      toast.success('Le lead est créé.')
    })
    const message = await screen.findByText('Le lead est créé.')
    const annonce = message.closest('li') as HTMLElement
    expect(annonce.className).toContain('bg-surface-flottante')
    expect(annonce.className).toContain('shadow-flottant')
    expect(annonce.innerHTML).toContain('bg-succes')
    expect(annonce.innerHTML).not.toMatch(/accent/)
    expect(document.querySelector('[aria-live]')).not.toBeNull()
  })

  it('une erreur dit quoi faire, et porte le carré de l’erreur', async () => {
    render(<Toaster />)
    act(() => {
      toast.error('L’appel n’a pas abouti.', { description: 'Vérifiez le numéro puis rappelez.' })
    })
    const message = await screen.findByText('L’appel n’a pas abouti.')
    expect(screen.getByText('Vérifiez le numéro puis rappelez.')).toBeTruthy()
    expect((message.closest('li') as HTMLElement).innerHTML).toContain('bg-erreur')
  })

  it('n’a aucune violation axe, une annonce affichée', async () => {
    render(<Toaster />)
    act(() => {
      toast('Trois leads sont archivés.')
    })
    await screen.findByText('Trois leads sont archivés.')
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Avis', () => {
  it('une erreur est une alerte ; les autres tons, un statut', () => {
    render(
      <>
        <Notice tone="error" title="Le fichier n’est pas importé.">
          La colonne Téléphone manque : ajoutez-la puis réessayez.
        </Notice>
        <Notice tone="info" title="Import en cours.">
          Les leads apparaîtront dans quelques minutes.
        </Notice>
      </>,
    )
    expect(screen.getByRole('alert').textContent).toContain('Le fichier n’est pas importé.')
    expect(screen.getByRole('status').textContent).toContain('Import en cours.')
  })

  it('est un carré et un titre du ton sur la surface, sans fond d’état ni orange', () => {
    const tons: NoticeTone[] = ['info', 'success', 'warning', 'error']
    const { container } = render(
      <>
        {tons.map((t) => (
          <Notice key={t} tone={t} title={t}>
            Texte
          </Notice>
        ))}
      </>,
    )
    const avis = container.firstElementChild as HTMLElement
    expect(avis.className).toContain('bg-surface')
    expect(avis.querySelector('[aria-hidden="true"]')?.innerHTML).toContain('bg-info')
    expect(container.innerHTML).not.toMatch(/accent|bg-(info|succes|attention|erreur)\/|selection/)
  })

  it('n’a aucune violation axe', async () => {
    render(
      <Notice tone="warning" title="La relance est en retard." action={<Button>Relancer</Button>}>
        Le rendez-vous était prévu hier.
      </Notice>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('État vide', () => {
  it('dit pourquoi c’est vide et ce qu’on peut faire, sans icône sur pastille', () => {
    render(
      <EmptyState
        icon={<Users />}
        title="Aucun lead pour l’instant"
        description="Importez un fichier ou créez votre premier lead."
        action={<Button variant="primary">Importer des leads</Button>}
      />,
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'Aucun lead pour l’instant' }),
    ).toBeTruthy()
    const icone = document.querySelector('svg')
    expect(icone?.getAttribute('aria-hidden')).toBe('true')
    expect(icone?.parentElement?.className ?? '').not.toMatch(/bg-|rounded-full/)
  })

  it('prend le niveau de titre de l’appelant', () => {
    render(<EmptyState title="Aucun appel" headingLevel={3} />)
    expect(screen.getByRole('heading', { level: 3, name: 'Aucun appel' })).toBeTruthy()
  })

  it('n’a aucune violation axe', async () => {
    render(<EmptyState title="Aucun résultat" description="Retirez un filtre." />)
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Squelette', () => {
  it('est masqué au lecteur d’écran, et immobile', () => {
    const { container } = render(<Skeleton className="h-4 w-[120px]" />)
    const bloc = container.firstElementChild as HTMLElement
    expect(bloc.getAttribute('aria-hidden')).toBe('true')
    expect(bloc.className).toContain('bg-surface-relevee')
    expect(bloc.className).not.toMatch(/animate/)
  })

  it('n’a aucune violation axe dans une zone occupée', async () => {
    render(
      <div aria-busy="true" aria-label="Leads en cours de chargement" role="region">
        <Skeleton className="h-4 w-[120px]" />
        <Skeleton className="h-4 w-[80px]" />
      </div>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Barre de progression', () => {
  it('est une progressbar nommée par son libellé visible, qui dit sa valeur', () => {
    render(<ProgressBar label="Import des leads" value={42} />)
    const barre = screen.getByRole('progressbar', { name: 'Import des leads' })
    expect(barre.getAttribute('aria-valuenow')).toBe('42')
    expect(barre.getAttribute('aria-valuemin')).toBe('0')
    expect(barre.getAttribute('aria-valuemax')).toBe('100')
    expect(screen.getByText('42 %')).toBeTruthy()
  })

  it('ramène la valeur dans ses bornes, et dit le texte de l’appelant', () => {
    render(<ProgressBar label="Appels du jour" value={45} max={40} valueText="45 appels sur 40" />)
    const barre = screen.getByRole('progressbar')
    expect(barre.getAttribute('aria-valuenow')).toBe('40')
    expect(barre.getAttribute('aria-valuetext')).toBe('45 appels sur 40')
    const remplissage = barre.firstElementChild as HTMLElement
    expect(remplissage.style.transform).toBe('scaleX(1)')
    expect(remplissage.className).not.toMatch(/accent/)
  })

  it('n’a aucune violation axe', async () => {
    render(<ProgressBar label="Import des leads" value={42} />)
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Carte', () => {
  it('est un conteneur seul : un bord, le rayon, un retrait, sans ombre ni en-tête imposé', () => {
    render(
      <Card>
        <h2>Prochain rendez-vous</h2>
      </Card>,
    )
    const carte = screen.getByRole('heading').parentElement as HTMLElement
    expect(carte.className).toContain('border-trait')
    expect(carte.className).toContain('rounded-k')
    expect(carte.className).not.toMatch(/shadow/)
  })

  it('prend l’élément de l’appelant', () => {
    render(
      <ul>
        <Card as="li">Une carte</Card>
      </ul>,
    )
    expect(screen.getByRole('listitem').textContent).toBe('Une carte')
  })
})
