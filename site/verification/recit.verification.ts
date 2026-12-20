// Le récit du site (#122, récits 16, 17 et 49 à 55) : l'Accueil, Bien démarrer, les Principes,
// Contribuer et sa page des niveaux, les Nouveautés. Ce qu'une personne trouve en arrivant, sans
// connaître Katalyx.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { lireDoc } from '../../coherence/doc.ts'
import { inventaire } from '../lib/fiche.ts'
import { SORTIE } from './serveur.ts'

const { version: VERSION } = JSON.parse(
  readFileSync(join(SORTIE, '../../packages/design/package.json'), 'utf8'),
) as { version: string }

const TACHES = [
  'Coder un écran de SaaS',
  'Produire un document',
  'Intégrer Éditorial sur un site',
  'Faire travailler un agent dans un Support',
]

test.describe('l’Accueil', () => {
  test('s’ouvre sur ce qu’est le design system, en une phrase, et deux actions', async ({
    page,
  }) => {
    await page.goto('/')
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).toHaveCount(1)
    await expect(h1).toContainText('design system')
    const ouverture = page.locator('main > section').first()
    await expect(ouverture.getByRole('link')).toHaveCount(2)
    await expect(ouverture.getByRole('link', { name: 'Bien démarrer' })).toHaveAttribute(
      'href',
      '/bien-demarrer/',
    )
  })

  test('mène à chacune des quatre tâches, avec ses commandes', async ({ page }) => {
    await page.goto('/')
    const demarrer = page.getByRole('region', { name: 'Bien démarrer' })
    for (const tache of TACHES)
      await expect(demarrer.getByRole('link', { name: tache })).toBeVisible()
    await expect(demarrer.locator('code').first()).toBeVisible()
  })

  test('donne l’index complet des trois parties, chaque Fiche à un clic', async ({ page }) => {
    await page.goto('/')
    const index = page.getByRole('region', { name: 'Toutes les Fiches' })
    const entrees = inventaire(lireDoc(join(SORTIE, '../..'))).filter((e) => e.adresse)
    const liens = await index
      .getByRole('link')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    for (const e of entrees) expect(liens, e.nom).toContain(e.adresse)
    // Éditorial seul en Aplat.
    await expect(page.locator('#editorial')).toHaveClass(/bg-aplat/)
  })

  test('montre les dernières Nouveautés et mène à leur page', async ({ page }) => {
    await page.goto('/')
    const nouveautes = page.getByRole('region', { name: 'Nouveautés' })
    await expect(nouveautes.getByRole('link', { name: 'Toutes les Nouveautés' })).toHaveAttribute(
      'href',
      '/nouveautes/',
    )
  })
})

test.describe('Bien démarrer', () => {
  test('est dans la barre de tête', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Bien démarrer' }),
    ).toHaveAttribute('href', '/bien-demarrer/')
  })

  test('a une page par tâche, avec ses étapes et ses commandes à la version du site', async ({
    page,
  }) => {
    await page.goto('/bien-demarrer/')
    for (const tache of TACHES) {
      await page.goto('/bien-demarrer/')
      await page.getByRole('main').getByRole('link', { name: tache }).click()
      await expect(page.getByRole('heading', { level: 1, name: tache })).toBeVisible()
      await expect(page.getByRole('main').locator('ol > li').first()).toBeVisible()
      await expect(page.getByRole('main').locator('pre code').first()).toBeVisible()
    }
    await page.goto('/bien-demarrer/ecran-de-saas/')
    await expect(page.getByRole('main')).toContainText(`@katalyx/design@${VERSION}`)
    await page.goto('/bien-demarrer/agent/')
    await expect(page.getByRole('main')).toContainText(`KatalyxOrg/katalyx-design#v${VERSION}`)
  })
})

test.describe('les pages écrites à la main', () => {
  test('les Principes disent la personnalité, les Signatures et les deux Déclinaisons', async ({
    page,
  }) => {
    await page.goto('/principes/')
    await expect(page.getByRole('heading', { level: 1, name: 'Principes' })).toBeVisible()
    await expect(page.getByRole('main')).toContainText('concret, net, proche')
    await expect(page.getByRole('heading', { level: 2, name: 'Les Signatures' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: /deux Déclinaisons/ })).toBeVisible()
  })

  test('Contribuer dit la règle du deuxième Support, les statuts et mène aux niveaux', async ({
    page,
  }) => {
    await page.goto('/contribuer/')
    await expect(page.getByRole('heading', { level: 1, name: 'Contribuer' })).toBeVisible()
    await expect(page.getByRole('main')).toContainText('deuxième Support')
    for (const statut of ['Brouillon', 'Spécifiée', 'Prête', 'Dépréciée'])
      await expect(page.getByRole('main')).toContainText(statut)
    await expect(
      page.getByRole('main').getByRole('link', { name: 'niveaux de règle' }),
    ).toHaveAttribute('href', '/contribuer/niveaux/')
  })

  test('les pastilles de niveau mènent à leur définition sur la page des niveaux', async ({
    page,
  }) => {
    await page.goto('/produit/bouton/')
    const pastille = page.getByRole('link', { name: 'Floor', exact: true }).first()
    await expect(pastille).toHaveAttribute('href', '/contribuer/niveaux/#floor')
    await pastille.click()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Les niveaux de règle' }),
    ).toBeVisible()
    for (const niveau of ['Floor', 'Reflex', 'Finish'])
      await expect(page.getByRole('heading', { level: 2, name: niveau })).toBeVisible()
  })
})

test.describe('les Nouveautés', () => {
  test('ont leur page, à la version du site, et renvoient aux Releases', async ({ page }) => {
    await page.goto('/nouveautes/')
    await expect(page.getByRole('heading', { level: 1, name: 'Nouveautés' })).toBeVisible()
    await expect(page.getByRole('main')).toContainText(VERSION)
    await expect(
      page.getByRole('main').getByRole('link', { name: 'les Releases sur GitHub' }),
    ).toHaveAttribute('href', 'https://github.com/KatalyxOrg/katalyx-design/releases')
  })
})
