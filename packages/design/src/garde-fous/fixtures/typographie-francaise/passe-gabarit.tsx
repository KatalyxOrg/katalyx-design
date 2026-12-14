// Seul le texte affiché compte : ni le code d'un gabarit littéral, ni une entité HTML.
const CLES = new Map<string, string>()
interface Membre {
  name?: string
}
export const Retirer = ({ membre, n }: { membre?: Membre; n: number }) => (
  <>
    <p title={`Retirer ${membre?.name ?? 'ce membre'} de l’organisation ?`}>Retirer</p>
    <p aria-label={`${n} email${n > 1 ? "s" : ""}`}>{n}</p>
    <span> &lt;{membre?.name}&gt;</span>
    <p title={`Retirer ${CLES.get(`a?b`)}`}>Clé technique dans un gabarit imbriqué</p>
    <p title={`Rappel à ${n}:${n}`}>Une heure entre deux interpolations</p>
  </>
)
export const annoncer = (toast: (m: string) => void, compte?: { count: number }) =>
  toast(`${compte?.count ?? 0} lead(s) archivé(s).`)
