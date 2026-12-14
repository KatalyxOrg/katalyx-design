'use client'
// Le Menu (Fiche `produit/composants/menu.md`), sur la primitive Menu de Base UI (ADR 0008) : une
// courte liste d'actions, ou de filtres, ouverte par un Bouton. Base UI tient le clavier (flèches,
// Début, Fin, saisie d'une lettre, Échap, Tab) et rend le focus au déclencheur. Il remplace
// `DropdownMenu`. Il flotte sur `surface-flottante`, avec son trait et l'ombre du flottant.
import { Menu as Base } from '@base-ui/react/menu'
import { Check } from 'lucide-react'
import { cloneElement, type ReactElement } from 'react'
import { cn } from './cn.ts'

export interface MenuActionItem {
  type?: 'action'
  /** Un verbe à l'infinitif : « Renommer ». */
  label: string
  onSelect: () => void
  /** Une icône Lucide, décorative. */
  icon?: ReactElement
  /** Une action destructrice : son icône prend la couleur de l'erreur. */
  danger?: boolean
  disabled?: boolean
  /** Un texte secondaire, aligné à droite : un compte (« 12 ») ou une condition courte. */
  detail?: string
}

export interface MenuCheckboxItem {
  type: 'checkbox'
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

export interface MenuRadioGroupItem {
  type: 'radio-group'
  /** Le nom du groupe, affiché au-dessus de ses lignes. */
  label: string
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string; disabled?: boolean }[]
}

export interface MenuSeparatorItem {
  type: 'separator'
}

export type MenuItem = MenuActionItem | MenuCheckboxItem | MenuRadioGroupItem | MenuSeparatorItem

export interface MenuProps {
  /** Le Bouton qui ouvre le Menu ; il reçoit `aria-haspopup` et `aria-expanded`. */
  trigger: ReactElement<Record<string, unknown>>
  items: MenuItem[]
  /** Le bord du déclencheur auquel le Menu s'aligne. */
  align?: 'start' | 'end'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

const LIGNE =
  'flex min-h-controle cursor-default select-none items-center gap-2 rounded-k px-2 font-texte text-corps leading-corps text-texte outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-selection [&_svg]:size-4 [&_svg]:shrink-0'

/** La place de l'icône ou de la coche, gardée vide pour aligner les libellés. */
const Repere = ({ children }: { children?: ReactElement | false }) => (
  <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center">
    {children}
  </span>
)

function Ligne({ item }: { item: MenuItem }) {
  switch (item.type) {
    case 'separator':
      return <Base.Separator className="mx-1 my-1 h-px bg-trait-flottant" />
    case 'checkbox':
      return (
        <Base.CheckboxItem
          className={LIGNE}
          checked={item.checked}
          onCheckedChange={(coche) => item.onCheckedChange(coche)}
          disabled={item.disabled}
        >
          <Repere>{item.checked && <Check />}</Repere>
          {item.label}
        </Base.CheckboxItem>
      )
    case 'radio-group':
      return (
        <Base.Group>
          <Base.GroupLabel className="px-2 py-1 font-texte text-legende leading-corps font-demi-grasse text-texte-secondaire">
            {item.label}
          </Base.GroupLabel>
          <Base.RadioGroup value={item.value} onValueChange={(v) => item.onValueChange(String(v))}>
            {item.options.map((o) => (
              <Base.RadioItem
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className={LIGNE}
                closeOnClick
              >
                <Repere>{item.value === o.value && <Check />}</Repere>
                {o.label}
              </Base.RadioItem>
            ))}
          </Base.RadioGroup>
        </Base.Group>
      )
    default:
      return (
        <Base.Item className={LIGNE} onClick={item.onSelect} disabled={item.disabled}>
          <Repere>
            {item.icon &&
              cloneElement(item.icon as ReactElement<{ className?: string }>, {
                className: item.danger ? 'text-erreur' : 'text-texte-secondaire',
              })}
          </Repere>
          {item.label}
          {item.detail && (
            <span
              className={cn(
                'ml-auto pl-4 text-legende leading-corps text-texte-secondaire',
                // Un compte s'aligne en chiffres tabulaires ; une phrase garde ses chiffres.
                /^[\d\s\u202f.,]+$/.test(item.detail) && 'tabular-nums',
              )}
            >
              {` ${item.detail}`}
            </span>
          )}
        </Base.Item>
      )
  }
}

export function Menu({
  trigger,
  items,
  align = 'start',
  open,
  defaultOpen,
  onOpenChange,
}: MenuProps) {
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(o) => onOpenChange?.(o)}>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner sideOffset={4} align={align} className="z-50 outline-none">
          <Base.Popup
            className={cn(
              'min-w-[180px] max-w-[320px] rounded-k border border-solid border-trait-flottant bg-surface-flottante p-1 shadow-flottant outline-none',
              'origin-(--transform-origin) transition-opacity duration-(--k-duree-moyenne) ease-entree data-ending-style:opacity-0 data-starting-style:opacity-0',
            )}
          >
            {items.map((item, i) => (
              <Ligne
                key={'label' in item ? `${item.type ?? 'action'}-${item.label}` : `sep-${i}`}
                item={item}
              />
            ))}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
