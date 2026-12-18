import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { violationsAxe } from './essai.tsx'
import { Checkbox, Select, TextArea, TextField } from './index.ts'

/** Le texte des éléments que nomme `aria-describedby`, dans l'ordre. */
const description = (el: HTMLElement) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent)

const OPTIONS = [
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'qualifie', label: 'Qualifié' },
  { value: 'perdu', label: 'Perdu', disabled: true },
]

describe('Champ', () => {
  it('relie son libellé, son aide et son erreur au champ', () => {
    render(
      <TextField
        label="Adresse e-mail"
        type="email"
        hint="Celle de votre travail."
        error="Cette adresse n’a pas de @ : ajoutez-le."
      />,
    )
    const champ = screen.getByLabelText('Adresse e-mail')
    expect(champ.tagName).toBe('INPUT')
    expect(champ.getAttribute('type')).toBe('email')
    expect(description(champ)).toEqual([
      'Celle de votre travail.',
      'Cette adresse n’a pas de @ : ajoutez-le.',
    ])
    expect(champ.getAttribute('aria-invalid')).toBe('true')
  })

  it('sans erreur, n’est pas invalide et ne décrit que son aide', () => {
    render(<TextField label="Nom" hint="Tel qu’il apparaît sur la facture." />)
    const champ = screen.getByLabelText('Nom')
    expect(champ.hasAttribute('aria-invalid')).toBe(false)
    expect(description(champ)).toEqual(['Tel qu’il apparaît sur la facture.'])
  })

  it('tire son id de useId, jamais du libellé : deux champs homonymes restent distincts', () => {
    render(
      <>
        <TextField label="Nom" />
        <TextField label="Nom" />
      </>,
    )
    const [a, b] = screen.getAllByLabelText('Nom')
    expect(a?.id).toBeTruthy()
    expect(a?.id).not.toBe(b?.id)
    expect(a?.id).not.toBe('nom')
  })

  it('se remplit au clavier', async () => {
    const saisie = vi.fn()
    render(<TextField label="Société" onChange={(e) => saisie(e.target.value)} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Société'))
    await userEvent.keyboard('Katalyx')
    expect(saisie).toHaveBeenLastCalledWith('Katalyx')
  })

  it('en recherche, est un champ de recherche avec une loupe décorative', () => {
    render(<TextField type="search" label="Rechercher un lead" hideLabel />)
    const champ = screen.getByRole('searchbox', { name: 'Rechercher un lead' })
    const loupe = champ.parentElement?.querySelector('svg')
    expect(loupe?.getAttribute('aria-hidden')).toBe('true')
  })

  it('n’a aucune violation axe', async () => {
    render(
      <form>
        <TextField label="Nom" />
        <TextField label="Téléphone" type="tel" hint="Avec l’indicatif." />
        <TextField label="E-mail" error="Cette adresse n’a pas de @ : ajoutez-le." />
        <TextField label="Rechercher" type="search" hideLabel />
        <TextField label="Code" disabled />
      </form>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Zone de texte', () => {
  it('a la même API que le Champ : libellé, aide et erreur reliés', () => {
    render(
      <TextArea
        label="Note"
        hint="Visible par toute l’équipe."
        error="La note dépasse 500 caractères : raccourcissez-la."
      />,
    )
    const zone = screen.getByLabelText('Note')
    expect(zone.tagName).toBe('TEXTAREA')
    expect(description(zone)).toEqual([
      'Visible par toute l’équipe.',
      'La note dépasse 500 caractères : raccourcissez-la.',
    ])
    expect(zone.getAttribute('aria-invalid')).toBe('true')
  })

  it('n’a aucune violation axe', async () => {
    render(<TextArea label="Note" hint="Visible par toute l’équipe." />)
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Liste de choix', () => {
  it('est un <select> natif, relié à son libellé, son aide et son erreur', () => {
    render(
      <Select
        label="Statut"
        options={OPTIONS}
        hint="Le statut du lead."
        error="Choisissez un statut."
      />,
    )
    const liste = screen.getByLabelText('Statut')
    expect(liste.tagName).toBe('SELECT')
    expect(description(liste)).toEqual(['Le statut du lead.', 'Choisissez un statut.'])
    expect(liste.getAttribute('aria-invalid')).toBe('true')
  })

  it('montre son invite comme une option vide qu’on ne peut pas choisir', () => {
    render(<Select label="Statut" options={OPTIONS} placeholder="Choisir un statut" />)
    const invite = screen.getByRole('option', { name: 'Choisir un statut' }) as HTMLOptionElement
    expect(invite.value).toBe('')
    expect(invite.disabled).toBe(true)
    expect((screen.getByRole('option', { name: 'Perdu' }) as HTMLOptionElement).disabled).toBe(true)
  })

  it('se choisit au clavier', async () => {
    const choix = vi.fn()
    render(<Select label="Statut" options={OPTIONS} onChange={(e) => choix(e.target.value)} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Statut'))
    await userEvent.selectOptions(screen.getByLabelText('Statut'), 'qualifie')
    expect(choix).toHaveBeenLastCalledWith('qualifie')
  })

  it('n’a aucune violation axe, libellé visible ou masqué', async () => {
    render(
      <>
        <Select label="Statut" options={OPTIONS} />
        <Select label="Filtrer par source" hideLabel options={OPTIONS} />
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Case à cocher', () => {
  it('relie son libellé, son aide et son erreur, et se coche à l’Espace', async () => {
    const coche = vi.fn()
    render(
      <Checkbox
        label="Recevoir le compte rendu"
        hint="Envoyé chaque lundi."
        error="Acceptez pour continuer."
        onChange={(e) => coche(e.target.checked)}
      />,
    )
    const caseACocher = screen.getByRole('checkbox', { name: 'Recevoir le compte rendu' })
    expect(description(caseACocher)).toEqual(['Envoyé chaque lundi.', 'Acceptez pour continuer.'])
    expect(caseACocher.getAttribute('aria-invalid')).toBe('true')
    await userEvent.tab()
    expect(document.activeElement).toBe(caseACocher)
    await userEvent.keyboard(' ')
    expect(coche).toHaveBeenLastCalledWith(true)
  })

  it('garde l’aide et l’erreur de la question qui la porte, passées par l’appelant (#105)', () => {
    render(
      <>
        <p id="question-aide">Plusieurs réponses possibles.</p>
        <p id="question-erreur">Aucun outil choisi.</p>
        <Checkbox
          label="Excel"
          hint="Les tableaux croisés compris."
          aria-describedby="question-aide question-erreur"
          aria-invalid
        />
        <Checkbox label="Word" aria-describedby="question-aide" />
      </>,
    )
    const excel = screen.getByRole('checkbox', { name: 'Excel' })
    expect(description(excel)).toEqual([
      'Plusieurs réponses possibles.',
      'Aucun outil choisi.',
      'Les tableaux croisés compris.',
    ])
    expect(excel.getAttribute('aria-invalid')).toBe('true')
    expect(excel.nextElementSibling?.className).toContain('border-erreur')
    const word = screen.getByRole('checkbox', { name: 'Word' })
    expect(description(word)).toEqual(['Plusieurs réponses possibles.'])
    expect(word.hasAttribute('aria-invalid')).toBe(false)
  })

  it('son erreur l’emporte sur un aria-invalid="false" de l’appelant', () => {
    render(<Checkbox label="Accepter" error="Acceptez pour continuer." aria-invalid={false} />)
    expect(screen.getByRole('checkbox').getAttribute('aria-invalid')).toBe('true')
  })

  it('porte l’état indéterminé d’une sélection partielle', () => {
    render(<Checkbox label="Tout sélectionner" indeterminate />)
    const caseACocher = screen.getByRole('checkbox') as HTMLInputElement
    expect(caseACocher.indeterminate).toBe(true)
  })

  it('a deux ids distincts pour deux cases homonymes', () => {
    render(
      <>
        <Checkbox label="Choisir" />
        <Checkbox label="Choisir" />
      </>,
    )
    const [a, b] = screen.getAllByRole('checkbox')
    expect(a?.id).not.toBe(b?.id)
  })

  it('n’a aucune violation axe', async () => {
    render(
      <>
        <Checkbox label="Recevoir le compte rendu" />
        <Checkbox label="Tout sélectionner" indeterminate />
        <Checkbox label="Archivé" defaultChecked disabled />
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
