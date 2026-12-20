// La page d'une adresse inconnue : GitHub Pages sert `404.html`.
export default function Introuvable() {
  return (
    <main id="contenu" className="px-5 py-8 md:px-6">
      <h1 className="m-0 font-titre text-titre-1 leading-serre font-grasse tracking-affiche">
        Cette page n’existe pas
      </h1>
      <p className="m-0 mt-4 text-chapo text-texte-secondaire">
        Elle a peut-être changé de nom. Toutes les Fiches sont rangées depuis{' '}
        <a href="/" className="text-accent-texte underline">
          l’accueil du design system
        </a>
        .
      </p>
    </main>
  )
}
