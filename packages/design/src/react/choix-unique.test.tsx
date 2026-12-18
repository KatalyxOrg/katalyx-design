import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { descriptionDe, violationsAxe } from './essai.tsx'
import { RadioGroup } from './index.ts'

const NIVEAUX = [
  { value: 'decouverte', label: 'Découverte', hint: 'Je n’ai jamais pratiqué.' },
  { value: 'pratique', label: 'Pratique' },
  { value: 'maitrise', label: 'Maîtrise', disabled: true },
  { value: 'expertise', label: 'Expertise' },
]

const coche = () =>
  (screen.getAllByRole('radio') as HTMLInputElement[]).find((r) => r.checked)?.value

describe('Choix unique', () => {
  it('est un groupe nommé par sa légende, fait de boutons radio natifs', () => {
    render(<RadioGroup label="Votre niveau en Python" options={NIVEAUX} />)
    const groupe = screen.getByRole('group', { name: 'Votre niveau en Python' })
    expect(groupe.tagName).toBe('FIELDSET')
    expect(groupe.querySelector('legend')?.textContent).toBe('Votre niveau en Python')
    const radios = screen.getAllByRole('radio') as HTMLInputElement[]
    expect(radios).toHaveLength(4)
    expect(radios.every((r) => r.type === 'radio' && groupe.contains(r))).toBe(true)
    expect(screen.getByRole('radio', { name: 'Découverte' })).toBeTruthy()
    // Un seul nom pour tout le groupe : c'est lui qui rend les radios exclusifs et parcourus aux
    // flèches par le navigateur.
    expect(new Set(radios.map((r) => r.name)).size).toBe(1)
    expect(radios[0]?.name).toBeTruthy()
  })

  it('relie l’aide et l’erreur du groupe au fieldset, et l’aide d’une option à son radio', () => {
    render(
      <RadioGroup
        label="Votre niveau en Python"
        hint="Une seule réponse."
        error="Aucun niveau choisi : choisissez celui qui vous décrit le mieux."
        options={NIVEAUX}
      />,
    )
    const groupe = screen.getByRole('group', { name: 'Votre niveau en Python' })
    expect(descriptionDe(groupe)).toBe(
      'Une seule réponse. Aucun niveau choisi : choisissez celui qui vous décrit le mieux.',
    )
    const decouverte = screen.getByRole('radio', { name: 'Découverte' })
    expect(descriptionDe(decouverte)).toBe('Je n’ai jamais pratiqué.')
    expect(decouverte.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByRole('radio', { name: 'Pratique' }).hasAttribute('aria-describedby')).toBe(
      false,
    )
  })

  it('sans erreur, aucun radio n’est invalide', () => {
    render(<RadioGroup label="Niveau" options={NIVEAUX} />)
    for (const r of screen.getAllByRole('radio')) expect(r.hasAttribute('aria-invalid')).toBe(false)
    expect(screen.getByRole('group').hasAttribute('aria-describedby')).toBe(false)
  })

  it('ligne d’une grille : relie à chaque radio l’aide et l’erreur de la question (#105)', () => {
    render(
      <fieldset aria-describedby="grille-erreur">
        <legend>Évaluez chaque compétence</legend>
        <p id="grille-erreur">Deux compétences sans réponse : choisissez un niveau.</p>
        <RadioGroup label="Python" options={NIVEAUX} aria-describedby="grille-erreur" invalid />
      </fieldset>,
    )
    const decouverte = screen.getByRole('radio', { name: 'Découverte' })
    expect(descriptionDe(decouverte)).toBe(
      'Deux compétences sans réponse : choisissez un niveau. Je n’ai jamais pratiqué.',
    )
    expect(descriptionDe(screen.getByRole('radio', { name: 'Pratique' }))).toBe(
      'Deux compétences sans réponse : choisissez un niveau.',
    )
    for (const r of screen.getAllByRole('radio'))
      expect(r.getAttribute('aria-invalid')).toBe('true')
    // Invalide sans message : rien de neuf n’est écrit dans la ligne.
    const groupe = screen.getByRole('group', { name: 'Python' })
    expect(groupe.hasAttribute('aria-describedby')).toBe(false)
    expect(groupe.querySelectorAll('p')).toHaveLength(1)
  })

  it('tire ses ids et son nom de useId : deux groupes homonymes restent distincts', () => {
    render(
      <>
        <RadioGroup label="Niveau" options={NIVEAUX} />
        <RadioGroup label="Niveau" options={NIVEAUX} />
      </>,
    )
    const [a, b] = screen.getAllByRole('radio', { name: 'Découverte' })
    expect(a?.id).not.toBe(b?.id)
    expect((a as HTMLInputElement).name).not.toBe((b as HTMLInputElement).name)
  })

  it('non contrôlé : part de defaultValue, et un clic sur le libellé coche l’option', async () => {
    const changer = vi.fn()
    render(
      <RadioGroup
        label="Niveau"
        options={NIVEAUX}
        defaultValue="pratique"
        onValueChange={changer}
      />,
    )
    expect(coche()).toBe('pratique')
    await userEvent.click(screen.getByText('Expertise'))
    expect(coche()).toBe('expertise')
    expect(changer).toHaveBeenLastCalledWith('expertise')
  })

  it('les flèches déplacent la sélection, en sautant l’option désactivée', async () => {
    const changer = vi.fn()
    render(
      <RadioGroup
        label="Niveau"
        options={NIVEAUX}
        defaultValue="pratique"
        onValueChange={changer}
      />,
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Pratique' }))
    await userEvent.keyboard('{ArrowDown}')
    expect(coche()).toBe('expertise')
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Expertise' }))
    expect(changer).toHaveBeenLastCalledWith('expertise')
    await userEvent.keyboard('{ArrowUp}')
    expect(coche()).toBe('pratique')
  })

  it('n’a qu’un arrêt de Tab, l’option cochée', async () => {
    render(
      <>
        <RadioGroup label="Niveau" options={NIVEAUX} defaultValue="pratique" />
        <button type="button">Suivant</button>
      </>,
    )
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Suivant')
  })

  it('contrôlé : suit value, et rend le choix par onValueChange', async () => {
    const changer = vi.fn()
    function Controle() {
      const [niveau, setNiveau] = useState('decouverte')
      return (
        <RadioGroup
          label="Niveau"
          options={NIVEAUX}
          value={niveau}
          onValueChange={(v) => {
            setNiveau(v)
            changer(v)
          }}
        />
      )
    }
    render(<Controle />)
    expect(coche()).toBe('decouverte')
    await userEvent.click(screen.getByRole('radio', { name: 'Pratique' }))
    expect(changer).toHaveBeenLastCalledWith('pratique')
    expect(coche()).toBe('pratique')
  })

  it('contrôlé sans mise à jour : la valeur ne bouge pas', async () => {
    render(
      <RadioGroup label="Niveau" options={NIVEAUX} value="decouverte" onValueChange={() => {}} />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Pratique' }))
    expect(coche()).toBe('decouverte')
  })

  it('participe au formulaire par son name', async () => {
    let envoye: string | null = null
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault()
          envoye = new FormData(e.currentTarget).get('python') as string | null
        }}
      >
        <RadioGroup label="Niveau" name="python" options={NIVEAUX} />
        <button type="submit">Envoyer</button>
      </form>,
    )
    expect(
      screen.getAllByRole('radio').every((r) => (r as HTMLInputElement).name === 'python'),
    ).toBe(true)
    await userEvent.click(screen.getByRole('radio', { name: 'Expertise' }))
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    expect(envoye).toBe('expertise')
  })

  it('désactivé : chaque radio l’est, par le fieldset', () => {
    render(<RadioGroup label="Niveau" options={NIVEAUX} disabled />)
    expect(screen.getByRole('group').hasAttribute('disabled')).toBe(true)
    for (const r of screen.getAllByRole('radio') as HTMLInputElement[])
      expect(r.matches(':disabled')).toBe(true)
  })

  it('obligatoire : chaque radio porte required', () => {
    render(<RadioGroup label="Niveau" options={NIVEAUX} required />)
    for (const r of screen.getAllByRole('radio') as HTMLInputElement[])
      expect(r.required).toBe(true)
  })

  it('la ligne d’une option est la cible : un libellé d’au moins 24 px de haut, toute largeur', () => {
    render(<RadioGroup label="Niveau" options={NIVEAUX} />)
    const ligne = screen.getByText('Pratique').closest('label')
    expect(ligne?.getAttribute('for')).toBe(screen.getByRole('radio', { name: 'Pratique' }).id)
    expect(ligne?.className).toContain('min-h-cible')
    expect(screen.getByRole('radio', { name: 'Pratique' }).className).toContain('size-full')
  })

  it('marque l’option cochée de l’orange de la sélection', () => {
    const { container } = render(<RadioGroup label="Niveau" options={NIVEAUX} />)
    expect(container.innerHTML).toContain('peer-checked:bg-accent')
  })

  it('horizontal : passe à la ligne, et revient en colonne dans un conteneur étroit', () => {
    render(<RadioGroup label="Niveau" options={NIVEAUX} orientation="horizontal" />)
    const liste = screen.getByRole('radio', { name: 'Pratique' }).closest('[data-orientation]')
    expect(liste?.getAttribute('data-orientation')).toBe('horizontal')
    expect(liste?.className).toContain('flex-col')
    expect(liste?.className).toContain('@sm:flex-row')
    expect(liste?.className).toContain('@sm:flex-wrap')
    expect(liste?.parentElement?.className).toContain('@container')
  })

  it('n’a aucune violation axe, avec aide, erreur et option désactivée', async () => {
    render(
      <>
        <RadioGroup label="Niveau" options={NIVEAUX} defaultValue="pratique" hint="Une réponse." />
        <RadioGroup
          label="Langue"
          orientation="horizontal"
          error="Aucune langue choisie : choisissez-en une."
          options={[
            { value: 'fr', label: 'Français' },
            { value: 'en', label: 'Anglais' },
          ]}
        />
        <RadioGroup label="Format" disabled options={NIVEAUX} />
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
