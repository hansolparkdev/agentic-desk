import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test.describe('Login flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL)
  })

  test('shows login page when unauthenticated', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /agentic rpg/i })).toBeVisible()
    await expect(page.getByLabelText(/username/i)).toBeVisible()
    await expect(page.getByLabelText(/password/i)).toBeVisible()
  })

  test('logs in with valid credentials', async ({ page }) => {
    await page.getByLabel(/username/i).fill('admin')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByText('Main content area')).toBeVisible({ timeout: 5000 })
  })

  test('shows error with invalid credentials', async ({ page }) => {
    await page.getByLabel(/username/i).fill('admin')
    await page.getByLabel(/password/i).fill('wrong-password')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByRole('alert')).toBeVisible()
  })

  test('login page not accessible after authentication', async ({ page }) => {
    await page.getByLabel(/username/i).fill('admin')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByText('Main content area')).toBeVisible({ timeout: 5000 })
    await expect(page.getByRole('heading', { name: /agentic rpg/i })).not.toBeVisible()
  })
})
