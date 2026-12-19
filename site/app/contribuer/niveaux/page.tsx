// Les niveaux de règle (récits 22 et 54) : Floor, Reflex et Finish, la page où mènent les pastilles
// des Fiches. Chaque niveau a son ancre (`#floor`), sa définition tirée du Glossaire, ce qu'il veut
// dire en pratique et une règle réelle pour exemple ; puis la Levée, le Cliquet et les vérificateurs.
import type { Metadata } from 'next'
import { terme } from '../../../lib/donnees.ts'
import type { Niveau } from '../../../lib/fiche.ts'
import { AvecCode, HautDePage, Rubrique } from '../../composants/recit.tsx'

export const metadata: Metadata = { title: 'Les niveaux de règle' }

const NIVEAUX: { niveau: Niveau; pratique: string; exemple: string }[] = [
  {
    niveau: 'Floor',
    pratique:
      'Une règle Floor protège l’accessibilité, l’honnêteté et les Signatures. Quand elle échoue, le travail s’arrête : aucun commentaire, aucun détour ne la fait passer. Si aucun Composant ni aucun rôle ne permet de la tenir, on le signale et la décision remonte au design system.',
    exemple:
      'Aucune couleur hors des jetons de rôle : ni hexadécimal, ni `bg-[#…]`, ni la palette par défaut d’un framework (`couleur-en-dur`).',
  },
  {
    niveau: 'Reflex',
    pratique:
      'Une règle Reflex est le bon défaut. Elle bloque aussi, mais une exception réelle s’écrit à côté du code qu’elle excepte, avec sa raison : c’est une Levée.',
    exemple: 'Pas de point d’exclamation dans un texte d’interface (`exclamation`).',
  },
  {
    niveau: 'Finish',
    pratique:
      'Une règle Finish est un soin. Aucun automate ne la vérifie et elle ne bloque jamais : elle se juge à la relecture.',
    exemple:
      'Deux boutons pleins ne se côtoient pas : une seule action principale par vue (`deux-boutons-pleins`).',
  },
]

const Definition = ({ nom }: { nom: string }) => (
  <p dangerouslySetInnerHTML={{ __html: terme(nom)?.definition ?? '' }} />
)

export default function Niveaux() {
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <HautDePage surtitre="Contribuer" titre="Les niveaux de règle">
          Chaque règle d’une Fiche porte un niveau, affiché en pastille : il dit ce qui se passe
          quand elle n’est pas tenue.
        </HautDePage>

        {NIVEAUX.map(({ niveau, pratique, exemple }) => (
          <section key={niveau} aria-labelledby={niveau.toLowerCase()} className="mt-8">
            <h2
              id={niveau.toLowerCase()}
              className="m-0 mb-4 scroll-mt-4 font-titre text-titre-2 font-grasse"
            >
              {niveau}
            </h2>
            <div className="prose-fiche">
              <Definition nom={niveau} />
              <p>{pratique}</p>
              <p>
                <strong>Par exemple</strong> : <AvecCode texte={exemple} />
              </p>
            </div>
          </section>
        ))}

        <Rubrique id="levee" titre="La Levée">
          <Definition nom="Levée" />
          <p>
            Pour une règle vérifiée par le lint, elle s’écrit en commentaire au-dessus de la ligne,
            avec une raison d’au moins 24 caractères propre à cet endroit :
          </p>
          <pre className="overflow-x-auto bg-fond-discret p-4 text-cellule" tabIndex={0}>
            <code className="font-code">
              {'// biome-ignore lint/plugin/exclamation: le nom du jeu porte son point'}
            </code>
          </pre>
        </Rubrique>

        <Rubrique id="cliquet" titre="Le Cliquet">
          <Definition nom="Cliquet" />
          <p>
            Il permet à un Support existant d’adopter les garde-fous sans tout corriger d’un coup :
            les infractions déjà là sont comptées, et la vérification échoue dès qu’une nouvelle
            apparaît.
          </p>
        </Rubrique>

        <Rubrique id="verifie-par" titre="Qui vérifie une règle">
          <p>
            Sous chaque règle d’une Fiche, le détail « Vérifié par » nomme ce qui la juge, et son
            identifiant quand un automate la cite :
          </p>
          <ul>
            <li>
              <strong>lint</strong> : <AvecCode texte={'la commande `design:check` du Support'} />{' '}
              la vérifie dans le code ;
            </li>
            <li>
              <strong>test</strong> : un test du dépôt du design system la tient, sur les jetons ou
              le paquet ;
            </li>
            <li>
              <strong>katalyx-doc</strong> : la commande qui rend les documents refuse de livrer ;
            </li>
            <li>
              <strong>relecture</strong> : une personne, ou un agent relecteur, la juge avant la PR.
            </li>
          </ul>
        </Rubrique>
      </article>
    </main>
  )
}
