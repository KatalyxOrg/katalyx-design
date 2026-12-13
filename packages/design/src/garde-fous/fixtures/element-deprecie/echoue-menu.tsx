import { DropdownMenu, DropdownMenuItem } from '@/components/ui/dropdown-menu'

export const Actions = ({ ouvert, fermer }: { ouvert: boolean; fermer: () => void }) => (
  <DropdownMenu open={ouvert} onClose={fermer} trigger={null}>
    <DropdownMenuItem>Renommer</DropdownMenuItem>
  </DropdownMenu>
)
