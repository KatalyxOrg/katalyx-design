---
nom: Écran d'accès
orange: —
statut: Prête
resume: Connexion, inscription, invitation et consentement, centrés sur le fond, hors de l'Enveloppe.
---

# Écran d'accès

## Problème et usage

Avant d'entrer dans un Support, on se connecte, on s'inscrit, on accepte une invitation, on autorise une application (consentement OAuth). Chaque Support recodait ces écrans. Ce Modèle fixe leur forme commune (ADR 0013) : une seule tâche, un formulaire court, sans navigation.

Il vit hors de l'[Enveloppe](enveloppe.md) : la personne n'est pas encore connectée. Le paquet ne livre aucun code de Modèle.

## Composition

- Le nom ou le logo du Support, au-dessus (le logo Katalyx suit la Fondation Logo : ses deux versions posées avec `si-clair` et `si-sombre`, pour suivre le Choix du thème).
- Une [Carte](../composants/carte.md) `section`, nommée par son titre `h1`.
- Des [Champs](../composants/champ.md), au plus trois ou quatre, chacun avec son libellé et son `autocomplete`.
- Un [Bouton](../composants/bouton.md) principal, sur toute la largeur de la Carte, qui reprend le titre (« Se connecter »).
- Un [Avis](../composants/avis.md) d'erreur au-dessus du formulaire quand l'accès échoue.
- Les liens secondaires (« Mot de passe oublié ») sous le formulaire.

## Disposition

- La Carte (400 px au plus) est centrée sur `fond`, avec un retrait `espace-6` ; sur mobile, elle prend la largeur moins le retrait.
- De haut en bas : le titre et sa phrase, l'Avis éventuel, les Champs, le Bouton, puis les liens secondaires.
- Le consentement OAuth ajoute la liste de ce qui est demandé (une [Liste de définitions](../composants/liste-de-definitions.md)) et deux Boutons : « Autoriser » (principal) et « Refuser ».

## Comportement

- Le Bouton passe en `loading` pendant l'envoi ; l'Avis d'erreur n'apparaît qu'après la réponse du serveur.
- Une erreur dit ce qui s'est passé, puis quoi faire, sans dire lequel de l'adresse ou du mot de passe est faux.
- L'erreur d'un champ (une adresse mal formée) s'écrit sous le Champ, reliée à lui.
- Après l'accès, la personne arrive sur la page qu'elle demandait.

## Accessibilité

- Repère : `<main>` ; un seul `h1`, le titre de la Carte.
- Chaque Champ a son libellé visible et son `autocomplete` (`email`, `current-password`, `new-password`) : le gestionnaire de mots de passe le remplit (WCAG 3.3.8).
- L'Avis d'erreur est une alerte (`role="alert"`), lue dès qu'il arrive ; le focus reste dans le formulaire.
- Les liens secondaires font la cible minimale.

## Exemple

L'exemple assemblé est `planches/demonstration/ecran-d-acces.exemple.tsx` (la connexion), monté par la page de démonstration avec et sans l'Avis d'erreur (`?variante=erreur`), capturé en clair et en sombre.

<!-- exemple ecran-d-acces:connexion -->

<!-- exemple ecran-d-acces:connexion-refusee -->

```tsx
<main className="grid min-h-dvh place-items-center bg-fond px-4 py-8">
  <Card as="section" aria-labelledby="titre" className="w-full max-w-[400px] gap-5 p-6">
    <h1 id="titre">Se connecter</h1>
    {erreur && <Notice tone="error" title="L’adresse ou le mot de passe ne correspond pas.">…</Notice>}
    <form className="flex flex-col gap-4">
      <TextField label="Adresse e-mail" type="email" autoComplete="email" />
      <TextField label="Mot de passe" type="password" autoComplete="current-password" />
      <Button variant="primary" type="submit" loading={envoi}>Se connecter</Button>
    </form>
  </Card>
</main>
```

## À faire / À éviter

- **À faire** · Reflex · relecture : un `autocomplete` sur chaque Champ d'accès.
- **À éviter** · Floor · relecture `envoi-simule` : un message de succès avant la réponse du serveur.
- **À faire** · Reflex · relecture : un Bouton principal qui reprend le titre de l'écran.
- **À éviter** · Floor · relecture `imagerie-ia` : une illustration à côté du formulaire.
- **À éviter** · Floor · lint `degrade-ou-halo` : un fond en dégradé derrière la Carte.
