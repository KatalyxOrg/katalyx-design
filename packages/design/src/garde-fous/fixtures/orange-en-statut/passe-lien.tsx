// Un lien orange dans une fiche qui affiche un statut n'est pas un statut orange, et la condition
// englobante ne parle pas de statut.
interface Rdv {
  status: string
  telephone: string
}
export const Fiche = ({ rdv, isLoading }: { rdv: Rdv; isLoading: boolean }) =>
  isLoading ? (
    <p>Chargement</p>
  ) : (
    <div>
      <p>{rdv.status}</p>
      <a href={`tel:${rdv.telephone}`} className="text-accent-texte">
        Appeler
      </a>
    </div>
  )

export const lienDeLEtape = (step: number) => (step > 1 ? 'text-accent-texte' : 'text-texte')
