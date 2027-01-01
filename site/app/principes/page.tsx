// Les Principes (récit 53) : la personnalité « concret, net, proche », les Signatures et le pourquoi
// des deux Déclinaisons, écrits pour une personne à partir des ADR 0001, 0003, 0004, 0005,
// 0021 et 0023.
import type { Metadata } from 'next'
import { GITHUB } from '../../lib/fiche.ts'
import { HautDePage, Rubrique } from '../composants/recit.tsx'

export const metadata: Metadata = { title: 'Principes' }

const adr = (fichier: string) => `${GITHUB}docs/adr/${fichier}.md`

export default function Principes() {
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <HautDePage titre="Principes">
          Ce que le design system cherche avant toute règle : une seule personnalité, cinq traits
          qui font reconnaître Katalyx, et deux façons de les appliquer selon qu’on lit ou qu’on
          travaille.
        </HautDePage>

        <Rubrique id="personnalite" titre="Une personnalité : concret, net, proche">
          <p>
            Katalyx tient en trois adjectifs, les mêmes pour un mémo, une page web et un écran de
            SaaS : concret, net, proche.
          </p>
          <ul>
            <li>
              <strong>Concret</strong> : des faits, des noms, des chiffres, ce que le client seul
              peut dire. L’IA se montre par ses résultats, jamais par une image de cerveau, de robot
              ou de néon.
            </li>
            <li>
              <strong>Net</strong> : une idée par phrase, une idée par page, des contrastes tranchés
              plutôt que des cadres, un seul signal orange.
            </li>
            <li>
              <strong>Proche</strong> : on parle au lecteur, sans jargon ni flatterie. Katalyx écrit
              « nous » et vouvoie.
            </li>
          </ul>
          <p>
            Deux interdits en découlent. Rien n’est inventé dans ce qui est publié ou remis à un
            client : ni chiffre, ni témoignage, ni photo de personne générée. Un fait qui manque
            s’écrit « [À compléter] », jamais une valeur plausible. Et aucune imagerie de l’IA : ni
            étincelle, ni circuit, ni dégradé violet.
          </p>
          <p>
            Ces choix sont consignés dans l’
            <a href={adr('0001-personnalite-et-signatures-du-socle')}>ADR 0001</a>.
          </p>
        </Rubrique>

        <Rubrique id="signatures" titre="Les Signatures">
          <p>
            Une Signature est un trait du Socle qui fait reconnaître Katalyx au premier coup d’œil,
            sur tout Support. En changer une demande une décision écrite, un ADR. Un document reste
            lisible en noir et blanc, sans l’orange.
          </p>
          <ol>
            <li>
              <strong>Le logo et ses règles</strong> : posé tel que livré, à sa taille minimale,
              avec sa zone de protection. Voir la <a href="/socle/logo/">Fondation Logo</a>.
            </li>
            <li>
              <strong>L’orange</strong> : un signal, qui marque l’action principale, la sélection ou
              le chiffre décisif, jamais un statut ni un texte sur fond clair. Dans un document, il
              prend une grande surface à trois endroits nommés, jamais ailleurs. Voir la{' '}
              <a href="/socle/couleur/">Fondation Couleur</a>.
            </li>
            <li>
              <strong>Le noir en aplats entiers</strong> : une surface pleine d’encre porte la
              hiérarchie, sans filet ni dégradé. Voir l’<a href="/editorial/aplat/">Aplat</a>.
            </li>
            <li>
              <strong>Un seul couple typographique</strong> : Bricolage Grotesque pour les titres,
              Schibsted Grotesk pour le texte, JetBrains Mono pour le code, sur tous les Supports.
              Voir la <a href="/socle/typographie/">Fondation Typographie</a>.
            </li>
            <li>
              <strong>Le X du symbole</strong> : ses diagonales, à leur pente, sur les pages d’un
              document qui montrent, comme une couverture ou une ouverture, et derrière la photo qui
              ouvre ou ferme une page web. Voir le <a href="/editorial/motif/">Motif</a>.
            </li>
          </ol>
          <p>
            Les tics interdits (dégradé, halo, capitales espacées, carte dans une carte) ne sont pas
            une Signature : ils sont listés, avec leur niveau et leur raison, dans les{' '}
            <a href={`${GITHUB}docs/design-system/socle/regles.md`}>règles du Socle</a>.
          </p>
        </Rubrique>

        <Rubrique id="declinaisons" titre="Pourquoi deux Déclinaisons">
          <p>
            Une même personnalité ne s’applique pas de la même façon à ce qu’on lit et à ce qu’on
            utilise. Le design system a donc un <a href="/socle/">Socle</a> commun (les couleurs,
            les polices, l’espacement, le logo, la rédaction, l’accessibilité) et deux Déclinaisons,
            qui choisissent parmi ses valeurs sans en créer.
          </p>
          <ul>
            <li>
              <a href="/editorial/">Éditorial</a> sert ce qu’on lit, imprime ou présente : le site
              katalyx.fr, les mémos d’analyse, les propositions, les programmes de formation, les
              présentations. La hiérarchie vient d’aplats noirs, sans aucun arrondi (
              <a href={adr('0004-editorial-structure-par-les-aplats')}>ADR 0004</a>) ; un gris,
              Pierre, et des plans superposés s’y ajoutent, pleinement dans les documents (
              <a href={adr('0021-la-direction-d-contraste-des-documents')}>ADR 0021</a>), avec plus
              de retenue sur un site (<a href={adr('0023-la-direction-d-sur-le-web')}>ADR 0023</a>).
            </li>
            <li>
              <a href="/produit/">Produit</a> sert ce qu’on utilise pour travailler : les outils
              internes comme kstart et parkour, et les apps. L’écran est dense, en clair comme en
              sombre, avec un arrondi de 4 px sur les contrôles ; un statut est un carré suivi d’un
              libellé, jamais orange (<a href={adr('0005-produit-registre-dense')}>ADR 0005</a>).
            </li>
          </ul>
          <p>
            Il y en a exactement deux : un nouveau Support entre dans l’une ou l’autre. Avant ce
            découpage, Katalyx avait quatre identités qui ne se reconnaissaient pas entre elles ;
            une personnalité par Déclinaison aurait reconduit cet éclatement (
            <a href={adr('0001-personnalite-et-signatures-du-socle')}>ADR 0001</a>,{' '}
            <a href={adr('0003-doc-decoupee-par-declinaison')}>ADR 0003</a>).
          </p>
        </Rubrique>
      </article>
    </main>
  )
}
