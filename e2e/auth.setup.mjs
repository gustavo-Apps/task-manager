// Faz login pela tela uma única vez e guarda a sessão para os outros cenários.
// O arquivo da sessão tem o token JWT: fica em e2e/.auth/, que está no .gitignore.
import { expect, test as setup } from "@playwright/test";
import { ADMIN, SESSAO } from "./dados.mjs";

setup("login do administrador", async ({ page }) => {
  await page.goto("/login");
  await page.locator('input[type="email"]').fill(ADMIN.email);
  await page.locator('input[type="password"]').fill(ADMIN.senha);
  await page.getByRole("button", { name: /entrar/i }).click();

  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.context().storageState({ path: SESSAO });
});
