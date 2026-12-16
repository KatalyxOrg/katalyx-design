// `pnpm parcours` (récit 93) : construit et sert la page du parcours au lecteur d'écran, les
// Composants interactifs de Produit en état de marche, puis attend Ctrl+C.

import demarrer, { PORT } from '../planches/captures/serveur.ts'
import { construire } from '../planches/construire.ts'

await construire()
await demarrer()
console.log(`parcours : http://127.0.0.1:${PORT}/parcours.html (Ctrl+C pour arrêter)`)
