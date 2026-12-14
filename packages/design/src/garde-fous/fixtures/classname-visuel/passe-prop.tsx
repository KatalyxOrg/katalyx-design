// Le JSX passé en prop vise un élément de l'appelant, pas le Composant.
import { Dialog } from '@katalyx/design/react'

export const Detail = ({ ouvert }: { ouvert: boolean }) => (
  <Dialog
    open={ouvert}
    onOpenChange={() => {}}
    title="Détail"
    description={<span className="text-texte-secondaire">Rendez-vous</span>}
    footer={
      <div className="flex">
        <span className="text-legende">Mis à jour</span>
      </div>
    }
    className="mt-4"
  >
    Contenu
  </Dialog>
)
