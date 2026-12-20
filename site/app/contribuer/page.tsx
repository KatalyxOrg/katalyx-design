// Contribuer (récit 54) : la règle du deuxième Support, les statuts et le cycle d'une Fiche, et le
// renvoi à la page des niveaux de règle. Écrit pour une personne à partir de l'ADR 0003 et du
// README de la doc.
import type { Metadata } from 'next'
import { DEPOT_GITHUB, GITHUB } from '../../lib/fiche.ts'
import { HautDePage, Rubrique } from '../composants/recit.tsx'
import { Statut } from '../composants/statut.tsx'

export const metadata: Metadata = { title: 'Contribuer' }

const STATUTS: [string, string][] = [
  [
    'Brouillon',
    'La Fiche est proposée : des rubriques manquent, ou des valeurs restent à trancher. Ses valeurs peuvent changer.',
  ],
  [
    'Spécifiée',
    'La Fiche est complète sur le papier : toutes ses rubriques sont remplies, ses valeurs arrêtées, ses paires de contraste calculées. Le code peut encore manquer.',
  ],
  [
    'Prête',
    'La preuve est faite : le Composant est rendu dans tous ses états, en clair et en sombre pour Produit, ou employé dans un document d’exemple vérifié pour Éditorial. On peut l’employer tel quel.',
  ],
  ['Dépréciée', 'La Fiche nomme son remplaçant ; tout nouvel emploi est refusé.'],
]

export default function Contribuer() {
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <HautDePage titre="Contribuer">
          Le design system grandit à partir des besoins réels des Supports. Voici quand proposer un
          Composant, comment une Fiche avance jusqu’à être prête, et ce que les règles bloquent.
        </HautDePage>

        <Rubrique id="deuxieme-support" titre="La règle du deuxième Support">
          <p>
            Un besoin que le design system ne couvre pas se code d’abord dans le Support qui l’a,
            avec les rôles et les Composants existants. Il ne devient un Composant qu’au deuxième
            Support de la même Déclinaison qui en a besoin, pas au deuxième écran du même Support.
            On le propose alors par une PR sur le dépôt, avec une Fiche au statut Brouillon.
          </p>
          <p>
            Une Forme de document compte comme un Support : un élément présent dans deux Formes
            remplit la règle. Un Modèle suit la même règle qu’un Composant, et l’implémentation d’un
            Composant sur une plateforme (React, Flutter) naît au deuxième Support de cette
            plateforme.
          </p>
        </Rubrique>

        <Rubrique id="statuts" titre="Les statuts d’une Fiche">
          <table>
            <thead>
              <tr>
                <th scope="col">Statut</th>
                <th scope="col">Ce qu’il veut dire</th>
              </tr>
            </thead>
            <tbody>
              {STATUTS.map(([statut, sens]) => (
                <tr key={statut}>
                  <td className="whitespace-nowrap">
                    <Statut statut={statut} />
                  </td>
                  <td>{sens}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Rubrique>

        <Rubrique id="cycle" titre="Le cycle d’une Fiche">
          <ol>
            <li>
              Ouvrir une issue sur <a href={`${DEPOT_GITHUB}/issues`}>le dépôt katalyx-design</a>,
              qui dit le besoin et les deux Supports qui l’ont.
            </li>
            <li>
              Écrire la Fiche depuis le gabarit de sa Déclinaison, au statut Brouillon, dans une PR.
              Une valeur qui manque s’écrit « [À compléter] ».
            </li>
            <li>
              Trancher les valeurs et remplir chaque rubrique : la Fiche passe Spécifiée, et son
              code peut commencer.
            </li>
            <li>
              Faire la preuve : Planche et captures pour Produit, document d’exemple rendu en CI
              pour Éditorial, et pour un Composant interactif, un passage au lecteur d’écran. La
              Fiche passe Prête.
            </li>
            <li>
              Quand un élément est remplacé, sa Fiche passe Dépréciée et nomme son remplaçant ; les
              garde-fous refusent alors tout nouvel emploi.
            </li>
          </ol>
          <p>
            Une Fiche et son code changent dans la même PR, et la PR n’est fusionnée que si les
            vérifications du dépôt passent. Changer une Signature demande en plus un ADR. Le détail
            est dans le <a href={`${GITHUB}docs/design-system/README.md`}>README de la doc</a>.
          </p>
        </Rubrique>

        <Rubrique id="niveaux" titre="Ce que les règles bloquent">
          <p>
            Chaque règle d’une Fiche porte un niveau, Floor, Reflex ou Finish, qui dit si elle
            bloque toujours, sauf exception écrite, ou jamais. Ils sont expliqués un par un sur la
            page des <a href="/contribuer/niveaux/">niveaux de règle</a>.
          </p>
        </Rubrique>
      </article>
    </main>
  )
}
