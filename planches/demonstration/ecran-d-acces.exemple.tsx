// L'exemple du Modèle Écran d'accès (Fiche `produit/modeles/ecran-d-acces.md`) : la connexion,
// hors de l'Enveloppe, centrée sur le fond. L'inscription, l'invitation et le consentement OAuth
// prennent la même disposition. Rien de ce fichier n'est livré par le paquet.
import { Button, Card, Notice, TextField } from '@katalyx/design/react'

function ExempleEcranDAcces({ erreur = false }: { erreur?: boolean }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-fond px-4 py-8 text-texte">
      <div className="flex w-full max-w-[400px] flex-col gap-5">
        <p className="m-0 text-center font-titre text-titre-3 leading-titre font-grasse">
          Prospection
        </p>
        <Card as="section" aria-labelledby="titre-acces" className="gap-5 p-6">
          <div className="flex flex-col gap-1">
            <h1
              id="titre-acces"
              className="m-0 font-titre text-titre-2 leading-titre font-grasse tracking-titre"
            >
              Se connecter
            </h1>
            <p className="m-0 text-texte-secondaire">Avec l’adresse de votre équipe.</p>
          </div>
          {erreur && (
            <Notice tone="error" title="L’adresse ou le mot de passe ne correspond pas.">
              Vérifiez-les, ou demandez un nouveau mot de passe.
            </Notice>
          )}
          <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <TextField
              label="Adresse e-mail"
              type="email"
              autoComplete="email"
              defaultValue={erreur ? 'equipe@exemple.fr' : undefined}
              required
            />
            <TextField
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              required
            />
            <Button variant="primary" type="submit" className="w-full">
              Se connecter
            </Button>
          </form>
          <a
            href="#mot-de-passe"
            className="inline-flex min-h-cible items-center self-start rounded-k text-corps text-texte underline underline-offset-2"
          >
            Mot de passe oublié
          </a>
        </Card>
      </div>
    </main>
  )
}

/** La connexion, centrée sur le fond, hors de l’Enveloppe. */
export function Connexion() {
  return <ExempleEcranDAcces />
}

/** La connexion refusée : l’Avis d’erreur dit quoi faire, l’adresse saisie reste. */
export function ConnexionRefusee() {
  return <ExempleEcranDAcces erreur />
}
