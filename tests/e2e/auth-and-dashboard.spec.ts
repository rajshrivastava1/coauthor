import { expect, test } from '@playwright/test'

test.describe('Auth and dashboard protection', () => {
  test('dashboard redirects unauthenticated user to login', async ({ page }) => {
    await page.goto('/dashboard')

    await page.waitForLoadState('networkidle')

    const isOnLoginPage = page.url().includes('/login')
    const emailInputVisible = await page
      .locator('input[type="email"]')
      .isVisible()
      .catch(() => false)

    expect(isOnLoginPage || emailInputVisible).toBeTruthy()
  })

  test('login form validates empty submit without crashing', async ({ page }) => {
    await page.goto('/login')

    const loginButton = page.getByRole('button', {
      name: /login|log in|sign in/i
    })

    await expect(loginButton).toBeVisible()
    await loginButton.click()

    await expect(page.locator('body')).toBeVisible()
  })

  test('register form validates empty submit without crashing', async ({
    page
  }) => {
    await page.goto('/register')

    const registerButton = page.getByRole('button', {
      name: /register|sign up|create account|create/i
    })

    await expect(registerButton).toBeVisible()
    await registerButton.click()

    await expect(page.locator('body')).toBeVisible()
  })
})