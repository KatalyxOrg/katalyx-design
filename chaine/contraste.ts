// Le contraste WCAG 2 entre deux couleurs de jetons (`#rrggbb` ou `rgba(r, g, b, a)`), un calque
// translucide composé sur son fond.

export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

export function lireCouleur(valeur: string): Rgba {
  const h = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(valeur.trim())
  if (h)
    return {
      r: Number.parseInt(h[1] ?? '0', 16),
      g: Number.parseInt(h[2] ?? '0', 16),
      b: Number.parseInt(h[3] ?? '0', 16),
      a: h[4] ? Number.parseInt(h[4], 16) / 255 : 1,
    }
  const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(
    valeur.trim(),
  )
  if (!m) throw new Error(`couleur illisible : « ${valeur} »`)
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] === undefined ? 1 : Number(m[4]),
  }
}

/** `dessus` posé sur `dessous` (opaque), en alpha simple. */
export function composer(dessous: Rgba, dessus: Rgba): Rgba {
  const m = (a: number, b: number) => b * dessus.a + a * (1 - dessus.a)
  return { r: m(dessous.r, dessus.r), g: m(dessous.g, dessus.g), b: m(dessous.b, dessus.b), a: 1 }
}

function luminance({ r, g, b }: Rgba): number {
  const c = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)
}

/** Le rapport de contraste WCAG 2 ; chaque couche translucide est composée sur la précédente. */
export function contraste(avantPlan: string | string[], fond: string | string[]): number {
  const empiler = (couches: string | string[]) =>
    (Array.isArray(couches) ? couches : [couches])
      .map(lireCouleur)
      .reduce((dessous, dessus) => composer(dessous, dessus))
  const fondOpaque = empiler(fond)
  const devant = composer(fondOpaque, empiler(avantPlan))
  const [l1, l2] = [luminance(devant), luminance(fondOpaque)].sort((a, b) => b - a) as [
    number,
    number,
  ]
  return (l1 + 0.05) / (l2 + 0.05)
}
