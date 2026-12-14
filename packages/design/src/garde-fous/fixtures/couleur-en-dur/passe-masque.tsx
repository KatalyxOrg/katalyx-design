// Dans un masque ou une découpe SVG, `fill` dit quelle partie du dessin est visible.
export const Logo = () => (
  <svg viewBox="0 0 10 10" role="img" aria-label="Logo">
    <mask id="forme">
      <rect width="10" height="10" fill="#fff" />
      <path d="M0 0h5v5z" fill="#000" />
    </mask>
    <clipPath id="cadre">
      <rect width="10" height="10" fill="white" />
    </clipPath>
    <rect width="10" height="10" className="fill-accent" mask="url(#forme)" />
  </svg>
)
