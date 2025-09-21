import { test, expect } from '@playwright/test'

test.describe('Landing Page', () => {
  test('should display hero section', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByRole('heading', { name: 'Impulsa tu Liquidez con Micro-Préstamos Descentralizados' })).toBeVisible()
    await expect(page.getByText('Accede a préstamos en USDT usando tu historial on-chain como garantía')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Launch App' })).toBeVisible()
  })

  test('should display features section', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByText('Préstamos Instantáneos')).toBeVisible()
    await expect(page.getByText('Score Crediticio Dinámico')).toBeVisible()
    await expect(page.getByText('Colateral Mínimo')).toBeVisible()
  })

  test('should display stats section', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByText('400 USDT')).toBeVisible()
    await expect(page.getByText('20%')).toBeVisible()
    await expect(page.getByText('15 días')).toBeVisible()
  })

  test('should navigate to app when Launch App is clicked', async ({ page }) => {
    await page.goto('/')
    
    const launchAppLink = page.getByRole('link', { name: 'Launch App' })
    await expect(launchAppLink).toHaveAttribute('href', '/app')
  })

  test('should display navigation menu', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByRole('link', { name: 'About' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'For Partners' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'API Docs' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Contact' })).toBeVisible()
  })
})

test.describe('Navigation', () => {
  test('should navigate to about page', async ({ page }) => {
    await page.goto('/')
    
    await page.getByRole('link', { name: 'About' }).click()
    await expect(page).toHaveURL('/about')
    await expect(page.getByRole('heading', { name: 'About Sprout Protocol' })).toBeVisible()
  })

  test('should navigate to partners page', async ({ page }) => {
    await page.goto('/')
    
    await page.getByRole('link', { name: 'For Partners' }).click()
    await expect(page).toHaveURL('/for-partners')
    await expect(page.getByRole('heading', { name: 'For Integration Partners' })).toBeVisible()
  })

  test('should navigate to API docs page', async ({ page }) => {
    await page.goto('/')
    
    await page.getByRole('link', { name: 'API Docs' }).click()
    await expect(page).toHaveURL('/api-docs')
    await expect(page.getByRole('heading', { name: 'API Documentation' })).toBeVisible()
  })

  test('should navigate to contact page', async ({ page }) => {
    await page.goto('/')
    
    await page.getByRole('link', { name: 'Contact' }).click()
    await expect(page).toHaveURL('/contact')
    await expect(page.getByRole('heading', { name: 'Contact Us' })).toBeVisible()
  })
})


