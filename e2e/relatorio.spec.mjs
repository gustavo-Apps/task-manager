// Cenário 3: a tarefa da semana entra no relatório semanal e o .md baixado contém a tarefa.
// A tarefa é criada pela API, para este cenário não depender do cenário de criação pela tela.
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { api, hoje, tituloUnico } from "./dados.mjs";

test.describe("Relatório semanal", () => {
  test("a tarefa aparece no relatório da semana e no .md gerado", async ({ page }) => {
    await page.goto("/");
    const { activityTypes: tipos } = await api(page, "GET", "/lookups/activity-types");
    const titulo = tituloUnico("Testar API de relatórios");
    await api(page, "POST", "/tasks", {
      title: titulo,
      activity_type_id: tipos.find((t) => t.name === "Teste").id,
      task_date: hoje(),
    });

    await page.goto("/reports");
    await expect(page.getByRole("heading", { name: "Historico de Relatorios" })).toBeVisible();
    const semana = page.getByText(/^Semana \d+\/\d{4}$/).first();
    const rotulo = await semana.textContent();
    await page.getByRole("link", { name: "Ver" }).first().click();

    await expect(page).toHaveURL(/\/reports\/\d+$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(rotulo.replace("Semana ", ""));
    await expect(page.getByText(titulo)).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Gerar .md" }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^relatorio-semana\d+-\d{4}\.md$/);
    const conteudo = await readFile(await download.path(), "utf8");
    expect(conteudo).toContain(titulo);
    await expect(page.getByText("Relatorio gerado com sucesso.")).toBeVisible();
  });
});
