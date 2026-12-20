// La page de démonstration (récits 68 à 70, 90) : les exemples des trois Modèles, montés comme dans
// un Support, avec `@katalyx/design/react` compilé (`dist/`) et une feuille qui n'importe que
// Tailwind, `produit.css` et `tailwind.css`. L'URL choisit l'exemple :
// `/demonstration.html?modele=liste-et-sa-fiche&variante=modale[&theme=sombre]`. Sans `theme`, le
// thème est celui que le script de tête a lu dans le cookie.
import { createRoot } from 'react-dom/client'
import { Connexion, ConnexionRefusee } from './ecran-d-acces.exemple.tsx'
import { Preferences } from './enveloppe.exemple.tsx'
import { Modale, ToujoursOuverte } from './liste-et-sa-fiche.exemple.tsx'

const parametres = new URLSearchParams(location.search)
const theme = parametres.get('theme')
if (theme === 'clair' || theme === 'sombre') document.documentElement.dataset.theme = theme
const variante = parametres.get('variante')

// Les scènes des exemples (`planches/scenes.ts`), que le site de documentation monte aussi.
const EXEMPLES: Record<string, () => React.JSX.Element> = {
  enveloppe: Preferences,
  'liste-et-sa-fiche': variante === 'modale' ? Modale : ToujoursOuverte,
  'ecran-d-acces': variante === 'erreur' ? ConnexionRefusee : Connexion,
}

const racine = document.getElementById('demonstration')
const Exemple = EXEMPLES[parametres.get('modele') ?? '']
if (racine && Exemple) {
  racine.dataset.modele = parametres.get('modele') ?? ''
  createRoot(racine).render(<Exemple />)
}
