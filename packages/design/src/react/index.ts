// `@katalyx/design/react` (ADR 0008, 0013) : les Composants de Produit, écrits à la main à partir
// du natif, Base UI pour le Menu et l'Infobulle seulement. Publiés par rang d'inventaire
// (`docs/design-system/produit/inventaire.md`). Aucun `Badge`, `Sheet`, `FilterBar`, `InfoBlock`,
// `StatusMessage` ni `DropdownMenu` : leurs remplaçants sont ceux de l'ADR 0013.
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './Button.tsx'
export { Checkbox, type CheckboxProps } from './Checkbox.tsx'
export { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog.tsx'
export { Dialog, type DialogProps, type DialogSize } from './Dialog.tsx'
export { Panel, type PanelProps } from './Panel.tsx'
export { Select, type SelectOption, type SelectProps } from './Select.tsx'
export { Status, type StatusProps, type StatusTone } from './Status.tsx'
export { Tag, type TagProps } from './Tag.tsx'
export { TextArea, type TextAreaProps } from './TextArea.tsx'
export { TextField, type TextFieldProps, type TextFieldType } from './TextField.tsx'
export {
  Menu,
  type MenuActionItem,
  type MenuCheckboxItem,
  type MenuItem,
  type MenuProps,
  type MenuRadioGroupItem,
  type MenuSeparatorItem,
} from './Menu.tsx'
export { Tooltip, type TooltipProps } from './Tooltip.tsx'
