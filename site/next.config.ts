// Le site de documentation du design system (spec #117, ADR 0018) : un export statique, servi par
// GitHub Pages sur design.katalyx.fr. Il lit les Fiches, le Glossaire et le paquet du même commit
// au build : la racine de Turbopack est celle du dépôt.
import { join } from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'export',
  // `/socle/couleur/` s'écrit `socle/couleur/index.html` : GitHub Pages le sert sans réécriture.
  trailingSlash: true,
  turbopack: { root: join(import.meta.dirname, '..') },
  devIndicators: false,
}

export default config
