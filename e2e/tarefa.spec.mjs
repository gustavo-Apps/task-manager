// Cenário 2: criar uma tarefa pelo formulário e vê-la no Dashboard da semana.
import { expect, test } from "@playwright/test";
import { tituloUnico } from "./dados.mjs";

test.describe("Criação de tarefa", () => {
  test("cria uma tarefa pelo formulário e ela aparece no Dashboard", async ({ page }) => {
    const titulo = tituloUnico("Validar fluxo de login E2E");

    await page.goto("/");
    await page.getByRole("link", { name: "+ Nova tarefa" }).click();
    await expect(page).toHaveURL(/\/tasks\/new$/);

    // Os rótulos do formulário não estão ligados aos campos (sem htmlFor), por isso o seletor é pelo name
    await page.locator('input[name="title"]').fill(titulo);
    await page.locator('select[name="activity_type_id"]').selectOption({ label: "Teste" });
    await page.locator('select[name="task_status_id"]').selectOption({ label: "Concluido" });
    await page.locator('textarea[name="description"]').fill("Cenário criado pelo teste E2E com Playwright.");
    await page.getByRole("button", { name: "Criar tarefa" }).click();

    await expect(page.getByText("Tarefa criada.")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(titulo)).toBeVisible();
  });

  test("não deixa salvar sem título", async ({ page }) => {
    await page.goto("/tasks/new");
    await page.locator('select[name="activity_type_id"]').selectOption({ label: "Teste" });
    await page.locator('select[name="task_status_id"]').selectOption({ label: "Concluido" });
    await page.getByRole("button", { name: "Criar tarefa" }).click();

    // Validação nativa do navegador: o campo obrigatório impede o envio
    const valido = await page.locator('input[name="title"]').evaluate((el) => el.checkValidity());
    expect(valido).toBe(false);
    await expect(page).toHaveURL(/\/tasks\/new$/);
  });
});
