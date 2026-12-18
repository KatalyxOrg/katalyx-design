// Le Chromium du paquet (#102) : celui de la version de `playwright-core` qu'il épingle, lancé de la
// même façon pour `katalyx-doc`, `rendreDocument` et un Support qui imprime d'autres PDF (une
// feuille d'émargement, une attestation au texte imposé) sans déclarer Playwright lui-même.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { type Browser, chromium } from 'playwright-core'

/** Chromium n'est pas installé : le message donne la commande qui l'installe. */
export class NavigateurIntrouvable extends Error {
  override name = 'NavigateurIntrouvable'
}

/** La version de `playwright-core` dont dépend le paquet, et donc celle de son Chromium. */
function versionDePlaywright(): string {
  const manifeste = fileURLToPath(import.meta.resolve('playwright-core/package.json'))
  return (JSON.parse(readFileSync(manifeste, 'utf8')) as { version: string }).version
}

/**
 * Lance le Chromium du paquet, sans fenêtre. L'appelant le ferme (`await navigateur.close()`).
 * Lève `NavigateurIntrouvable` s'il n'est pas installé.
 */
export async function lancerNavigateur(): Promise<Browser> {
  try {
    return await chromium.launch()
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    if (!/Executable doesn't exist/i.test(message)) throw e
    throw new NavigateurIntrouvable(
      `le Chromium de Playwright est introuvable : le paquet imprime avec la version qu'il épingle. Installez-le : \`npx playwright-core@${versionDePlaywright()} install chromium-headless-shell\`.`,
    )
  }
}
