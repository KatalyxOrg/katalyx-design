import { TextArea } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const NOTE = 'Rappeler après le salon : le devis de la formation est prêt.'

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États">
        <Exemples>
          <Exemple nom="repos" large>
            <TextArea label="Note" placeholder="Ce qu’il faut retenir de l’appel" />
          </Exemple>
          <Exemple nom="focus" large>
            <TextArea label="Note" defaultValue={NOTE} data-forcer="focus-visible" />
          </Exemple>
          <Exemple nom="avec aide" large>
            <TextArea label="Note" defaultValue={NOTE} hint="Visible par toute l’équipe." />
          </Exemple>
          <Exemple nom="erreur" large>
            <TextArea label="Motif" error="Le motif est vide : dites pourquoi le lead est perdu." />
          </Exemple>
          <Exemple nom="désactivé" large>
            <TextArea label="Note" defaultValue={NOTE} disabled />
          </Exemple>
        </Exemples>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Zone de texte',
  fiche: 'produit/composants/zone-de-texte.md',
  Rendu,
} satisfies Planche
