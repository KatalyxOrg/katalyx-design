// La recette de la Fiche Typographie (#109) : une police du paquet chargée par `next/font/local`,
// passée au rôle par `--k-police-titre-chargee`.
import localFont from 'next/font/local'

export const titre = localFont({
  src: '../node_modules/@katalyx/design/polices/bricolage-grotesque-latin.woff2',
  variable: '--k-police-titre-chargee',
  weight: '200 800',
  display: 'swap',
})
