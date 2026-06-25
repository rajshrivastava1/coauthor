import { expect, test } from "@playwright/test";

test.describe("Public pages", () => {
  test("landing page loads", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/CoAuthor/i);
    await expect(page.locator("body")).toContainText(/CoAuthor/i);
  });

  test("login page loads", async ({ page }) => {
    await page.goto("/login");

    await expect(page.locator('input[type="email"]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();

    const loginButton = page.getByRole("button", {
      name: /login|log in|sign in/i,
    });

    await expect(loginButton.first()).toBeVisible();
  });

  test("register page loads", async ({ page }) => {
    await page.goto("/register");

    const emailInput = page.locator('input[type="email"]').first();
    const passwordInputs = page.locator('input[type="password"]');

    await expect(emailInput).toBeVisible();
    await expect(passwordInputs.first()).toBeVisible();

    const passwordCount = await passwordInputs.count();
    expect(passwordCount).toBeGreaterThanOrEqual(1);

    const registerButton = page.getByRole("button", {
      name: /register|sign up|create account|create/i,
    });

    await expect(registerButton.first()).toBeVisible();
  });
});
