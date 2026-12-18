// `@katalyx/design/react` (ADR 0008, 0013) : les Composants de Produit, écrits à la main à partir
// du natif, Base UI pour le Menu et l'Infobulle seulement. Publiés par rang d'inventaire
// (`docs/design-system/produit/inventaire.md`). Aucun `Badge`, `Sheet`, `FilterBar`, `InfoBlock`,
// `StatusMessage` ni `DropdownMenu` : leurs remplaçants sont ceux de l'ADR 0013.
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './Button.tsx'
export { Card, type CardProps } from './Card.tsx'
export { Checkbox, type CheckboxProps } from './Checkbox.tsx'
export {
  CheckboxGroup,
  type CheckboxGroupProps,
  type CheckboxOption,
} from './CheckboxGroup.tsx'
export { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog.tsx'
export { cn, focusRing } from './cn.ts'
export {
  type DefinitionItem,
  DefinitionList,
  type DefinitionListProps,
} from './DefinitionList.tsx'
export { Dialog, type DialogProps, type DialogSize } from './Dialog.tsx'
export { EmptyState, type EmptyStateProps } from './EmptyState.tsx'
export type { LinkProps, RenderLink } from './lien.ts'
export {
  Menu,
  type MenuActionItem,
  type MenuCheckboxItem,
  type MenuItem,
  type MenuProps,
  type MenuRadioGroupItem,
  type MenuSeparatorItem,
} from './Menu.tsx'
export { Notice, type NoticeProps, type NoticeTone } from './Notice.tsx'
export { type BreadcrumbItem, PageHeader, type PageHeaderProps } from './PageHeader.tsx'
export { Pagination, type PaginationProps } from './Pagination.tsx'
export { Panel, type PanelProps, type PanelSize } from './Panel.tsx'
export { ProgressBar, type ProgressBarProps } from './ProgressBar.tsx'
export { RadioGroup, type RadioGroupProps, type RadioOption } from './RadioGroup.tsx'
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedOption,
} from './SegmentedControl.tsx'
export { Select, type SelectOption, type SelectProps } from './Select.tsx'
export {
  Sidebar,
  type SidebarLink,
  type SidebarProps,
  type SidebarSection,
} from './Sidebar.tsx'
export { Skeleton, type SkeletonProps } from './Skeleton.tsx'
export { Status, type StatusProps, type StatusTone } from './Status.tsx'
export {
  type StatusCounter,
  StatusCounters,
  type StatusCountersProps,
} from './StatusCounters.tsx'
export {
  Table,
  type TableColumn,
  type TableProps,
  type TableSelection,
  type TableSort,
} from './Table.tsx'
export {
  type TabItem,
  type TabLink,
  TabLinks,
  type TabLinksProps,
  Tabs,
  type TabsProps,
} from './Tabs.tsx'
export { Tag, type TagProps } from './Tag.tsx'
export { TextArea, type TextAreaProps } from './TextArea.tsx'
export { TextField, type TextFieldProps, type TextFieldType } from './TextField.tsx'
export { ThemeChoice, type ThemeChoiceProps } from './ThemeChoice.tsx'
export { Toaster, type ToasterProps, toast } from './Toaster.tsx'
export { Tooltip, type TooltipProps } from './Tooltip.tsx'
export {
  applyTheme,
  THEME_COOKIE,
  THEME_SCRIPT,
  THEMES,
  type Theme,
  themeAttributes,
  themeFromCookies,
} from './theme.ts'
export { UserMenu, type UserMenuProps } from './UserMenu.tsx'
