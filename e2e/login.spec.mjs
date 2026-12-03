// Cenário 1: login. Roda sem a sessão salva, como um visitante.
import { expect, test } from "@playwright/test";
import { ADMIN } from "./dados.mjs";

test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Login", () => {
  test("rota protegida sem sessão volta para o login", async ({ page }) => {
    await page.goto("/reports");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("senha errada mostra erro e não entra", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[type="email"]').fill(ADMIN.email);
    await page.locator('input[type="password"]').fill("senha-errada-123");
    await page.getByRole("button", { name: /entrar/i }).click();

    await expect(page.getByText("Email ou senha invalidos.")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("credenciais certas levam ao Dashboard e sair encerra a sessão", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[type="email"]').fill(ADMIN.email);
    await page.locator('input[type="password"]').fill(ADMIN.senha);
    await page.getByRole("button", { name: /entrar/i }).click();

    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    await page.getByRole("button", { name: /sair/i }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
  });
});
