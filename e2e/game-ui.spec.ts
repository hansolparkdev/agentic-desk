/**
 * E2E tests for game UI mode toggle.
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

test('GPT 모드에서 채팅 화면이 표시된다', async ({ page }) => {
  await loginAdmin(page)
  await expect(page.locator('button[aria-label="GPT 모드"]')).toBeVisible()
  await expect(page.locator('input[placeholder="메시지를 입력하세요..."]')).toBeVisible()
})

test('게임 모드 버튼 클릭 시 게임 화면으로 전환된다', async ({ page }) => {
  await loginAdmin(page)

  await page.click('button[aria-label="게임 UI"]')
  await expect(page.locator('text=개발실')).toBeVisible({ timeout: 5000 })
  await expect(page.locator('text=설치실')).toBeVisible()
  await expect(page.locator('text=파일실')).toBeVisible()
  await expect(page.locator('text=DB실')).toBeVisible()
})

test('게임 모드에서 GPT 모드로 전환된다', async ({ page }) => {
  await loginAdmin(page)

  await page.click('button[aria-label="게임 UI"]')
  await page.waitForSelector('text=개발실', { timeout: 5000 })

  await page.click('button[aria-label="GPT 모드"]')
  await expect(page.locator('input[placeholder="메시지를 입력하세요..."]')).toBeVisible({ timeout: 5000 })
})

test('게임 모드에서 하단 상태바가 표시된다', async ({ page }) => {
  await loginAdmin(page)

  await page.click('button[aria-label="게임 UI"]')
  await page.waitForSelector('text=개발실', { timeout: 5000 })

  const statusBar = page.locator('footer')
  await expect(statusBar).toBeVisible()
})

test('게임 모드에서 채팅 패널이 표시된다', async ({ page }) => {
  await loginAdmin(page)

  await page.click('button[aria-label="게임 UI"]')
  await page.waitForSelector('text=개발실', { timeout: 5000 })

  await expect(page.locator('input[placeholder="메시지를 입력하세요..."]')).toBeVisible()
})
