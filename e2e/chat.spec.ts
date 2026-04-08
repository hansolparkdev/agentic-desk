/**
 * E2E tests for chat flow.
 * NOTE: These tests require a running backend server (FastAPI on port 8765)
 * and a valid LLM API key. They are skipped in CI without the server.
 */
import { test, expect } from '@playwright/test'

// Skip all tests if backend is not available
test.beforeEach(async ({ request }) => {
  try {
    await request.get('http://localhost:8765/docs', { timeout: 2000 })
  } catch {
    test.skip()
  }
})

test('user can login and see chat page', async ({ page }) => {
  await page.goto('/')
  await page.fill('input[name="username"]', 'admin')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')

  await expect(page.locator('text=팀장')).toBeVisible({ timeout: 5000 })
  await expect(page.locator('textarea')).toBeVisible()
})

test('user can send a message and see it in the list', async ({ page }) => {
  await page.goto('/')
  await page.fill('input[name="username"]', 'admin')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')

  await page.waitForSelector('textarea', { timeout: 5000 })
  await page.fill('textarea', '안녕하세요')
  await page.click('button:has-text("전송")')

  await expect(page.locator('text=안녕하세요')).toBeVisible({ timeout: 3000 })
})

test('target selector changes the chat target', async ({ page }) => {
  await page.goto('/')
  await page.fill('input[name="username"]', 'admin')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')

  await page.waitForSelector('select', { timeout: 5000 })
  await page.selectOption('select', 'installer')

  const header = page.locator('header')
  await expect(header.locator('text=설치 에이전트')).toBeVisible()
})
