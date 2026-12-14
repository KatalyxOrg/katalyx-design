// Dans un masque, seule la valeur d'un `fill` ou d'un `stroke` passe : un style reste jugé.
export const Logo = () => (
  <svg viewBox="0 0 10 10" role="img" aria-label="Logo">
    <mask id="forme">
      <rect width="10" height="10" fill="#fff" style={{ color: '#fff' }} />
    </mask>
  </svg>
)
