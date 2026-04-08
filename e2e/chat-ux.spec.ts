/**
 * E2E tests for chat UX improvements.
 * NOTE: These tests require a running backend server (FastAPI on port 8765)
 * and a valid LLM API key. They are skipped in CI without the server.
 */
import { test, expect } from '@playwright/test'

async function loginAsAdmin(page: import('@playwright/test').Page) {
  await page.goto('/')
  await page.fill('input[name="username"]', 'admin')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForSelector('textarea', { timeout: 5000 })
}

test.beforeEach(async ({ request }) => {
  try {
    await request.get('http://localhost:8765/docs', { timeout: 2000 })
  } catch {
    test.skip()
  }
})

test('TargetSelector dropdown is removed from chat input', async ({ page }) => {
  await loginAsAdmin(page)
  await expect(page.locator('select[aria-label="전송 대상 선택"]')).toHaveCount(0)
})

test('sidebar agent click changes chat target in header', async ({ page }) => {
  await loginAsAdmin(page)

  const agentItem = page.locator('[data-testid="agent-list-item"]').first()
  const hasAgents = await agentItem.count()

  if (!hasAgents) {
    test.skip()
    return
  }

  const agentName = await agentItem.textContent()
  await agentItem.click()

  const header = page.locator('header').first()
  await expect(header).toContainText(agentName?.trim() ?? '')
})

test('typing indicator appears while waiting for response', async ({ page }) => {
  await loginAsAdmin(page)

  await page.fill('textarea', '테스트 메시지')
  await page.click('button:has-text("전송")')

  const indicator = page.locator('.animate-bounce').first()
  await expect(indicator).toBeVisible({ timeout: 3000 })
})

test('chat header shows supervisor as default target', async ({ page }) => {
  await loginAsAdmin(page)

  const header = page.locator('header').first()
  await expect(header).toContainText('팀장')
})

test('message timestamp is displayed after sending', async ({ page }) => {
  await loginAsAdmin(page)

  await page.fill('textarea', '안녕하세요')
  await page.click('button:has-text("전송")')

  await expect(page.locator('text=안녕하세요')).toBeVisible({ timeout: 3000 })

  const timestamp = page.locator('.text-slate-500.text-xs').first()
  await expect(timestamp).toBeVisible({ timeout: 3000 })
})

test('message shows "방금" for recently sent messages', async ({ page }) => {
  await loginAsAdmin(page)

  await page.fill('textarea', '방금 보낸 메시지')
  await page.click('button:has-text("전송")')

  await expect(page.locator('text=방금 보낸 메시지')).toBeVisible({ timeout: 3000 })
  await expect(page.locator('text=방금').first()).toBeVisible({ timeout: 3000 })
})
