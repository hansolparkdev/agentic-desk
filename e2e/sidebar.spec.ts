/**
 * E2E tests for sidebar and agent market.
 * Requires a running backend on port 8765.
 */
import { test, expect } from '@playwright/test'

test.beforeEach(async ({ request }) => {
  try {
    await request.get('http://localhost:8765/docs', { timeout: 2000 })
  } catch {
    test.skip()
  }
})

async function loginAdmin(page: Parameters<typeof test>[1]['page']) {
  await page.goto('/')
  await page.fill('input[name="username"]', 'admin')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')
  await page.waitForSelector('[data-testid="sidebar"]', { timeout: 5000 })
}

test('사이드바가 로그인 후 표시된다', async ({ page }) => {
  await loginAdmin(page)
  await expect(page.locator('[data-testid="sidebar"]')).toBeVisible()
})

test('사이드바 접기/펼치기 버튼이 동작한다', async ({ page }) => {
  await loginAdmin(page)

  const sidebar = page.locator('[data-testid="sidebar"]')
  await expect(sidebar).toBeVisible()

  await page.click('button[aria-label="사이드바 접기"]')
  await expect(page.locator('button[aria-label="사이드바 펼치기"]')).toBeVisible()

  await page.click('button[aria-label="사이드바 펼치기"]')
  await expect(page.locator('button[aria-label="사이드바 접기"]')).toBeVisible()
})

test('마켓 탭 클릭 시 에이전트 카탈로그가 표시된다', async ({ page }) => {
  await loginAdmin(page)

  await page.click('button[aria-label="마켓"]')
  await expect(page.locator('text=에이전트 마켓')).toBeVisible({ timeout: 5000 })
  await expect(page.locator('text=팀장')).toBeVisible()
})

test('마켓에서 에이전트 고용 후 에이전트 탭에 표시된다', async ({ page }) => {
  await loginAdmin(page)

  await page.click('button[aria-label="마켓"]')
  await page.waitForSelector('text=고용하기', { timeout: 5000 })

  page.once('dialog', (dialog) => dialog.accept())
  await page.click('button:has-text("고용하기") >> nth=0')

  await page.click('button[aria-label="에이전트"]')
  await expect(page.locator('text=팀장')).toBeVisible({ timeout: 5000 })
})
