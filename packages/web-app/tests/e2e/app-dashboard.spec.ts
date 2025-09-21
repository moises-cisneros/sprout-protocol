import { test, expect } from '@playwright/test'

test.describe('App Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/app')
  })

  test('should show wallet connect when not connected', async ({ page }) => {
    await expect(page.getByText('Connect Your Wallet')).toBeVisible()
    await expect(page.getByText('Connect your MetaMask wallet to access Sprout Protocol')).toBeVisible()
  })

  test('should display dashboard when wallet is connected', async ({ page }) => {
    // Mock wallet connection
    await page.addInitScript(() => {
      window.ethereum = {
        request: async () => ['0x1234567890abcdef1234567890abcdef12345678'],
        on: () => {},
        removeListener: () => {},
      }
    })

    // Mock API responses
    await page.route('**/api/users/*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          address: '0x1234567890abcdef1234567890abcdef12345678',
          creditScore: 750,
          maxLoanAmount: 400,
          totalBorrowed: 0,
          totalRepaid: 0,
          activeLoans: 0,
          reputation: 85,
        }),
      })
    })

    await page.reload()
    
    // Wait for wallet connection
    await expect(page.getByText('Connected')).toBeVisible()
    
    // Check dashboard elements
    await expect(page.getByText('Dashboard')).toBeVisible()
    await expect(page.getByText('Max Loan Amount')).toBeVisible()
    await expect(page.getByText('Credit Score')).toBeVisible()
    await expect(page.getByText('Active Loans')).toBeVisible()
    await expect(page.getByText('Reputation')).toBeVisible()
  })

  test('should display tabs for different sections', async ({ page }) => {
    // Mock wallet connection and user data
    await page.addInitScript(() => {
      window.ethereum = {
        request: async () => ['0x1234567890abcdef1234567890abcdef12345678'],
        on: () => {},
        removeListener: () => {},
      }
    })

    await page.route('**/api/users/*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          address: '0x1234567890abcdef1234567890abcdef12345678',
          creditScore: 750,
          maxLoanAmount: 400,
          totalBorrowed: 0,
          totalRepaid: 0,
          activeLoans: 0,
          reputation: 85,
        }),
      })
    })

    await page.reload()
    await expect(page.getByText('Connected')).toBeVisible()
    
    // Check tabs
    await expect(page.getByRole('tab', { name: 'Overview' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Loans' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Lend' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'History' })).toBeVisible()
  })

  test('should switch between tabs', async ({ page }) => {
    // Mock wallet connection and user data
    await page.addInitScript(() => {
      window.ethereum = {
        request: async () => ['0x1234567890abcdef1234567890abcdef12345678'],
        on: () => {},
        removeListener: () => {},
      }
    })

    await page.route('**/api/users/*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          address: '0x1234567890abcdef1234567890abcdef12345678',
          creditScore: 750,
          maxLoanAmount: 400,
          totalBorrowed: 0,
          totalRepaid: 0,
          activeLoans: 0,
          reputation: 85,
        }),
      })
    })

    await page.reload()
    await expect(page.getByText('Connected')).toBeVisible()
    
    // Switch to Loans tab
    await page.getByRole('tab', { name: 'Loans' }).click()
    await expect(page.getByText('My Loans')).toBeVisible()
    
    // Switch to Lend tab
    await page.getByRole('tab', { name: 'Lend' }).click()
    await expect(page.getByText('Lending Pool')).toBeVisible()
    
    // Switch to History tab
    await page.getByRole('tab', { name: 'History' }).click()
    await expect(page.getByText('Transaction History')).toBeVisible()
  })
})

test.describe('Responsive Design', () => {
  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/app')
    
    // Check that mobile layout is applied
    await expect(page.getByText('Connect Your Wallet')).toBeVisible()
  })

  test('should be responsive on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/app')
    
    // Check that tablet layout is applied
    await expect(page.getByText('Connect Your Wallet')).toBeVisible()
  })
})


