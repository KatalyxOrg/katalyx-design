// Bien démarrer (récits 50 et 51) : les quatre tâches pour lesquelles on vient, chacune avec ses
// étapes et ses commandes exactes, à la version du site. L'Accueil en montre les commandes, la page
// de chaque tâche les étapes entières. Les commandes viennent du README du paquet et des skills
// (`design-system`, `katalyx-doc`) : elles changent avec eux.
import paquet from '../../packages/design/package.json' with { type: 'json' }
import { VERSION } from './fiche.ts'

export interface Etape {
  /** Ce qu'on fait, en une phrase. Peut porter du code entre accents graves. */
  texte: string
  /** La commande ou le code à copier, s'il y en a un. */
  code?: string
}

export interface Tache {
  slug: string
  titre: string
  /** Pour qui, en une phrase. */
  pour: string
  etapes: Etape[]
  /** Les Fiches à lire ensuite : nom et adresse. */
  suite: [string, string][]
}

const SKILL = `npx skills add KatalyxOrg/katalyx-design#v${VERSION} --skill design-system`
/** Le Chromium que `katalyx-doc` attend : celui de la version de Playwright épinglée par le paquet. */
const PLAYWRIGHT = paquet.dependencies['playwright-core']
const PAQUET = `npm install --save-exact @katalyx/design@${VERSION}`

export const TACHES: Tache[] = [
  {
    slug: 'ecran-de-saas',
    titre: 'Coder un écran de SaaS',
    pour: 'Vous développez un outil interne en React, comme kstart ou parkour : c’est la Déclinaison Produit.',
    etapes: [
      {
        texte: 'Installer le paquet, à une version exacte, et ce que ses Composants demandent.',
        code: `${PAQUET}\nnpm install tailwindcss lucide-react sonner`,
      },
      {
        texte:
          'Importer une seule feuille dans la feuille globale de l’application : elle porte Tailwind, les couleurs, les polices et les classes des rôles (`bg-surface`, `text-texte-secondaire`).',
        code: '@import "@katalyx/design/tailwind.css";',
      },
      {
        texte:
          'Installer le skill `design-system` à la même version, puis les garde-fous de la Déclinaison Produit : le script `design:check`, les hooks de Claude Code et `katalyx-design.json`.',
        code: `${SKILL}\nnpx katalyx-design init --declinaison produit`,
      },
      {
        texte:
          'Prendre les Composants du paquet plutôt que d’en coder : leurs variantes passent par les props, et `className` ne sert qu’à la mise en page.',
        code: `import { Button } from '@katalyx/design/react'\n\n<Button variant="primary" type="submit">\n  Enregistrer\n</Button>`,
      },
      {
        texte:
          'Vérifier avant chaque PR : la commande refuse une couleur en dur, une police hors du design system ou un élément retiré.',
        code: 'npm run design:check',
      },
    ],
    suite: [
      ['Le Bouton', '/produit/bouton/'],
      ['L’Enveloppe', '/produit/enveloppe/'],
      ['Tous les Composants Produit', '/produit/'],
    ],
  },
  {
    slug: 'document',
    titre: 'Produire un document',
    pour: 'Vous rédigez un mémo d’analyse, une proposition, un programme de formation ou une présentation : c’est la Déclinaison Éditorial, rendue par la commande `katalyx-doc`.',
    etapes: [
      {
        texte:
          'Installer les deux skills dans le dossier où vous travaillez avec Claude Code : `katalyx-doc` rend le document, `design-system` porte les Fiches.',
        code: `npx skills add KatalyxOrg/katalyx-design#v${VERSION} --skill katalyx-doc --skill design-system`,
      },
      {
        texte:
          'Installer ce dont la commande a besoin pour imprimer et contrôler le PDF : poppler et le Chromium de Playwright.',
        code: `sudo apt install poppler-utils\nnpx playwright-core@${PLAYWRIGHT} install chromium-headless-shell`,
      },
      {
        texte:
          'Demander le document à Claude Code en nommant sa Forme et son sujet. Le skill écrit le HTML avec les Composants `k-` de la Forme.',
        code: '/katalyx-doc memo-d-analyse notes/audit-des-supports.md',
      },
      {
        texte:
          'Rendre le HTML et le PDF. La commande fait treize vérifications (polices, débordements, typographie française, mots creux…) et refuse de livrer tant qu’une échoue ; `--corriger` pose les espaces insécables qui manquent.',
        code: `npx --yes --package @katalyx/design@${VERSION} katalyx-doc document.html --corriger`,
      },
    ],
    suite: [
      ['La Première page', '/editorial/premiere-page/'],
      ['L’Aplat', '/editorial/aplat/'],
      ['Tous les Composants Éditoriaux', '/editorial/'],
    ],
  },
  {
    slug: 'editorial-sur-un-site',
    titre: 'Intégrer Éditorial sur un site',
    pour: 'Vous codez un site public, comme katalyx.fr ou ce site : c’est la Déclinaison Éditorial au rendu web. Elle n’a pas de Composants React : on les code depuis leurs Fiches.',
    etapes: [
      {
        texte: 'Installer le paquet et Tailwind.',
        code: `${PAQUET}\nnpm install tailwindcss`,
      },
      {
        texte:
          'Importer une seule feuille : elle porte Tailwind, les rôles d’Éditorial, les polices et les tailles fluides du web (`text-titre-1`, `text-chapo`).',
        code: '@import "@katalyx/design/tailwind-editorial.css";',
      },
      {
        texte: 'Installer le skill et les garde-fous de la Déclinaison Éditorial.',
        code: `${SKILL}\nnpx katalyx-design init --declinaison editorial`,
      },
      {
        texte:
          'Coder chaque Composant depuis sa Fiche au rendu web, avec les classes des rôles. L’espacement suit les crans du Socle (`p-5` vaut 24 px) ; sous 48 rem, suivre la rubrique « Écran étroit » de la Fiche.',
        code: `<section className="py-section">\n  <h1 className="font-titre text-titre-1 font-grasse tracking-affiche">\n    Titre de la page\n  </h1>\n  <p className="text-chapo text-texte-secondaire">Le chapo.</p>\n</section>`,
      },
      {
        texte: 'Vérifier avant chaque PR.',
        code: 'npm run design:check',
      },
    ],
    suite: [
      ['L’Ouverture de page', '/editorial/ouverture-de-page/'],
      ['La Typographie', '/socle/typographie/'],
      ['L’Espacement', '/socle/espacement/'],
    ],
  },
  {
    slug: 'agent',
    titre: 'Faire travailler un agent dans un Support',
    pour: 'Vous confiez un écran, une page ou un document à Claude Code : le skill `design-system` lui donne la doc de votre version et les garde-fous l’arrêtent avant une faute.',
    etapes: [
      {
        texte:
          'Installer le skill à la racine du Support, à la version du paquet qu’il emploie : l’agent lit la doc qui correspond à ses jetons.',
        code: SKILL,
      },
      {
        texte:
          'Écrire les garde-fous : `init` ajoute le script `design:check` et deux hooks, qui vérifient le Floor après chaque fichier modifié puis à la fin du tour.',
        code: 'npx katalyx-design init --declinaison <editorial|produit>',
      },
      {
        texte:
          'Confier la tâche. L’agent charge le Socle et la Déclinaison du Support, prend un Composant ou un rôle plutôt qu’une valeur, et boucle sur `design:check` jusqu’au vert.',
        code: 'npm run design:check',
      },
      {
        texte:
          'À chaque montée du paquet, monter le skill au même tag, relancer `init`, et absorber dans la même PR ce que les règles nouvelles trouvent dans l’existant.',
        code: `${SKILL}\nnpx katalyx-design init --declinaison <editorial|produit>\nnpx katalyx-design verifier --absorber=<règle>`,
      },
    ],
    suite: [
      ['Les niveaux de règle', '/contribuer/niveaux/'],
      ['La Rédaction', '/socle/redaction/'],
      ['L’Accessibilité', '/socle/accessibilite/'],
    ],
  },
]

export const tache = (slug: string) => TACHES.find((t) => t.slug === slug)
