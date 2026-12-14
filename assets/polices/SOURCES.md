# Sources des polices

Les TTF variables de ce dossier viennent du dépôt [google/fonts](https://github.com/google/fonts), au commit épinglé `97b86ff6f36da243cc5de16185f9e82eebec2970` (11/12/2026). Elles sont sous SIL Open Font License 1.1 (fichiers `OFL-*.txt`). Le script `pnpm polices` en tire les sorties de `packages/design/polices/`.

| Fichier ici | Fichier d'origine (`ofl/…`) | Axes | SHA-256 |
|---|---|---|---|
| `bricolage-grotesque.ttf` | `bricolagegrotesque/BricolageGrotesque[opsz,wdth,wght].ttf` | `opsz` 12–96, `wdth` 75–100, `wght` 200–800 | `413e7357809ddd12fd80a96a8a396de0e401638d4acd3cb3e37532f0472ac682` |
| `schibsted-grotesk.ttf` | `schibstedgrotesk/SchibstedGrotesk[wght].ttf` | `wght` 400–900 | `6ceeadf6be8e1fd7687011c7fa38ed0edd1abe967a0b73d97caec183552e823d` |
| `schibsted-grotesk-italique.ttf` | `schibstedgrotesk/SchibstedGrotesk-Italic[wght].ttf` | `wght` 400–900 | `b49fedb6f3a2ff9b43e13351888641505dc8e5f300941e597eecbc3f52ba357b` |
| `jetbrains-mono.ttf` | `jetbrainsmono/JetBrainsMono[wght].ttf` | `wght` 100–800 | `48715a42ec242c21e9f02692891e147d022299a52e48d5e413e1a942193ffeda` |
| `OFL-bricolage-grotesque.txt` | `bricolagegrotesque/OFL.txt` | | `4b5a7d8f37f5602621c8a8d7358a6a2e71317e6c231c661e15aef0275d3e07ba` |
| `OFL-schibsted-grotesk.txt` | `schibstedgrotesk/OFL.txt` | | `3b4f3063b6ac7c1e403e2c4a5e8ef3a58190ff83ed7b15af66511858699139ce` |
| `OFL-jetbrains-mono.txt` | `jetbrainsmono/OFL.txt` | | `b2fe5e8987594e9ffd1d2ca52a2f5d73eb8335243893c5d6254b5ad69269591d` |

Adresse de téléchargement : `https://raw.githubusercontent.com/google/fonts/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/<fichier d'origine>` (les crochets s'écrivent `%5B` et `%5D`).

L'italique de JetBrains Mono n'est pas repris : aucun Support n'écrit de code en italique. Pour changer de version, remplacer le fichier, mettre à jour ce tableau, puis lancer `pnpm polices` et `pnpm design:tokens`.
