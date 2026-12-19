import { TextArea } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Vide, avec une aide, en erreur, désactivée. */
export function Etats() {
  return (
    <div className="flex w-[320px] flex-col gap-4">
      <TextArea label="Note" placeholder="Ce qu’il faut retenir de l’appel" />
      <TextArea
        label="Note"
        defaultValue="Rappeler après le salon : le devis de la formation est prêt."
        hint="Visible par toute l’équipe."
      />
      <TextArea label="Motif" error="Le motif est vide : dites pourquoi le lead est perdu." />
      <TextArea label="Note" defaultValue="Devis envoyé le 12 janvier." disabled />
    </div>
  )
}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="États">
        <Plateau>
          <Etats />
        </Plateau>
        <Exemples>
          <Exemple nom="focus" large>
            <TextArea
              label="Note"
              defaultValue="Rappeler après le salon : le devis de la formation est prêt."
              data-forcer="focus-visible"
            />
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
