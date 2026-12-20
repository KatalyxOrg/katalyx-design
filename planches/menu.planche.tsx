import { Archive, Pencil, Trash2 } from 'lucide-react'
import { Button, Menu } from '../packages/design/src/react/index.ts'
import { Ecran, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}

/** Les actions d’une ligne : un Bouton ouvre le Menu, les flèches le parcourent, Échap le ferme. */
export function Actions() {
  return (
    <Menu
      trigger={<Button>Actions</Button>}
      items={[
        { label: 'Renommer', icon: <Pencil />, onSelect: () => {} },
        { label: 'Archiver', icon: <Archive />, onSelect: () => {}, disabled: true },
        { type: 'separator' },
        { label: 'Supprimer', icon: <Trash2 />, danger: true, onSelect: () => {} },
      ]}
    />
  )
}

/** Les Scènes, fermées : ouvert, ce qui flotte se capture dans les `flottants` ci-dessous. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <Actions />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

function ActionsOuvertes() {
  return (
    <Ecran>
      <Menu
        defaultOpen
        trigger={<Button>Actions</Button>}
        items={[
          { label: 'Renommer', icon: <Pencil />, onSelect: rien },
          { label: 'Archiver', icon: <Archive />, onSelect: rien, disabled: true },
          { type: 'checkbox', label: 'Montrer les archivés', checked: true, onCheckedChange: rien },
          { type: 'separator' },
          { label: 'Supprimer', icon: <Trash2 />, danger: true, onSelect: rien },
        ]}
      />
    </Ecran>
  )
}

function Filtre() {
  return (
    <Ecran>
      <Menu
        defaultOpen
        trigger={<Button size="sm">Source : salon</Button>}
        items={[
          {
            type: 'radio-group',
            label: 'Source',
            value: 'salon',
            onValueChange: rien,
            options: [
              { value: 'toutes', label: 'Toutes' },
              { value: 'salon', label: 'Salon' },
              { value: 'site', label: 'Site' },
            ],
          },
        ]}
      />
    </Ecran>
  )
}

export default {
  titre: 'Menu',
  fiche: 'produit/composants/menu.md',
  Rendu,
  flottants: [
    { nom: 'actions', Rendu: ActionsOuvertes },
    { nom: 'filtre', Rendu: Filtre },
  ],
} satisfies Planche
