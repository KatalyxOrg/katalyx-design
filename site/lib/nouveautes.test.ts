// Les Nouveautés (récit 17), lues au build dans les Releases publiées du dépôt. Les tests passent
// par des Releases en mémoire, de la forme que rend l'API de GitHub, et par un `recuperer` qui
// joue le réseau : hors ligne, sans jeton ou limité, le build ne casse pas (récit 62, repli).
import { describe, expect, it } from 'vitest'
import { chargerNouveautes, versionsDepuisReleases } from './nouveautes.ts'

const release = (
  tag: string,
  corps: string,
  autres: Partial<{ draft: boolean; prerelease: boolean; published_at: string }> = {},
) => ({
  tag_name: tag,
  name: tag,
  draft: false,
  prerelease: false,
  published_at: '2026-12-19T21:43:14Z',
  html_url: `https://github.com/KatalyxOrg/katalyx-design/releases/tag/${tag}`,
  body: corps,
  ...autres,
})

const NOTES_V15 =
  "## What's Changed\n* ✨ Retours de la migration de katalyx.fr (#111 à #115) by @Feldrise in https://github.com/KatalyxOrg/katalyx-design/pull/116\n\n\n**Full Changelog**: https://github.com/KatalyxOrg/katalyx-design/compare/v1.4.0...v1.5.0"

describe('les versions tirées des Releases', () => {
  it('garde les Releases publiées jusqu’à la version du site, la plus récente d’abord', () => {
    const versions = versionsDepuisReleases(
      [
        release('v1.4.0', ''),
        release('v1.7.0', ''),
        release('v1.6.0', ''),
        release('v1.6.1-rc.1', '', { prerelease: true }),
        release('v0.4.2', '', { prerelease: true }),
        release('v1.5.0', '', { draft: true }),
        release('v1.10.0', ''),
      ],
      '1.6.0',
    )
    expect(versions.map((v) => v.version)).toEqual(['1.6.0', '1.4.0'])
  })

  it('dit la date de publication, et chaque changement sans emoji, sans auteur et en français', () => {
    const [v] = versionsDepuisReleases(
      [release('v1.5.0', NOTES_V15, { published_at: '2026-12-19T19:53:57Z' })],
      '1.5.0',
    )
    expect(v).toEqual({
      version: '1.5.0',
      date: '2026-12-19',
      adresse: 'https://github.com/KatalyxOrg/katalyx-design/releases/tag/v1.5.0',
      changements: [
        {
          titre: 'Retours de la migration de katalyx.fr (#111 à #115)',
          adresse: 'https://github.com/KatalyxOrg/katalyx-design/pull/116',
        },
      ],
      comparaison: 'https://github.com/KatalyxOrg/katalyx-design/compare/v1.4.0...v1.5.0',
    })
  })

  it('n’a aucun changement quand les notes ne donnent que la comparaison', () => {
    const [v] = versionsDepuisReleases(
      [
        release(
          'v1.6.0',
          '**Full Changelog**: https://github.com/KatalyxOrg/katalyx-design/compare/v1.5.0...v1.6.0',
        ),
      ],
      '1.6.0',
    )
    expect(v?.changements).toEqual([])
    expect(v?.comparaison).toBe(
      'https://github.com/KatalyxOrg/katalyx-design/compare/v1.5.0...v1.6.0',
    )
  })
})

describe('le chargement au build', () => {
  const reponse = (statut: number, corps: unknown) =>
    new Response(JSON.stringify(corps), { status: statut })

  it('lit les Releases de l’API de GitHub, avec le jeton quand il y en a un', async () => {
    const appels: { adresse: string; entetes: Headers }[] = []
    const nouveautes = await chargerNouveautes({
      version: '1.5.0',
      jeton: 'jeton-de-ci',
      recuperer: async (adresse, init) => {
        appels.push({ adresse: String(adresse), entetes: new Headers(init?.headers) })
        return reponse(200, [release('v1.5.0', NOTES_V15)])
      },
    })
    expect(nouveautes.disponibles).toBe(true)
    expect(nouveautes.versions.map((v) => v.version)).toEqual(['1.5.0'])
    expect(appels[0]?.adresse).toMatch(
      /^https:\/\/api\.github\.com\/repos\/KatalyxOrg\/katalyx-design\/releases/,
    )
    expect(appels[0]?.entetes.get('authorization')).toBe('Bearer jeton-de-ci')
  })

  it('n’envoie aucun en-tête d’autorisation sans jeton', async () => {
    let entetes = new Headers()
    await chargerNouveautes({
      version: '1.5.0',
      recuperer: async (_, init) => {
        entetes = new Headers(init?.headers)
        return reponse(200, [])
      },
    })
    expect(entetes.has('authorization')).toBe(false)
  })

  it('se replie, sans faire échouer le build, hors ligne ou quand GitHub refuse', async () => {
    const horsLigne = await chargerNouveautes({
      version: '1.5.0',
      recuperer: async () => {
        throw new TypeError('fetch failed')
      },
    })
    expect(horsLigne).toEqual({ disponibles: false, versions: [] })
    const limite = await chargerNouveautes({
      version: '1.5.0',
      recuperer: async () => reponse(403, { message: 'API rate limit exceeded' }),
    })
    expect(limite).toEqual({ disponibles: false, versions: [] })
  })

  it('fait échouer le build quand les Nouveautés sont exigées, au déploiement', async () => {
    await expect(
      chargerNouveautes({
        version: '1.5.0',
        exigees: true,
        recuperer: async () => reponse(403, { message: 'API rate limit exceeded' }),
      }),
    ).rejects.toThrow(/Nouveautés/)
  })

  it('fait échouer le build exigé quand la Release de la version manque', async () => {
    await expect(
      chargerNouveautes({
        version: '1.6.0',
        exigees: true,
        recuperer: async () => reponse(200, [release('v1.5.0', NOTES_V15)]),
      }),
    ).rejects.toThrow(/1\.6\.0/)
  })
})
