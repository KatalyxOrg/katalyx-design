// Le statut d'une Fiche (récit 10), comme le Statut d'Éditorial : un carré suivi d'un libellé,
// jamais la couleur seule (`sens-par-la-couleur-seule`), jamais l'orange (`orange-en-statut`).
const COULEURS: Record<string, string> = {
  Prête: 'bg-succes',
  Spécifiée: 'bg-info',
  Brouillon: 'bg-attention',
  Dépréciée: 'bg-erreur',
}

export function Statut({ statut }: { statut: string }) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span
        aria-hidden
        className={`inline-block size-[0.6em] shrink-0 ${COULEURS[statut] ?? 'bg-texte'}`}
      />
      {statut}
    </span>
  )
}
