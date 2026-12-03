// Testes E2E no navegador (Playwright): login, criação de tarefa e relatório semanal.
//
// Precisa de um MySQL vazio. O próprio Playwright builda o frontend, cria as tabelas, roda o seed
// e sobe o backend em modo produção (que serve o build do React), igual ao deploy.
//
//   docker run -d --name tm-e2e-mysql -e MYSQL_ALLOW_EMPTY_PASSWORD=yes \
//     -e MYSQL_DATABASE=weekly_reports_e2e -p 127.0.0.1:13306:3306 mysql:8.0
//   npx playwright install chromium
//   E2E_DB_PORT=13306 npm run test:e2e
//
// No CI o MySQL vem de um service container na porta 3306 (padrão abaixo).
import { defineConfig, devices } from "@playwright/test";

const PORTA = Number(process.env.E2E_PORT ?? 3100);
// E2E_CANAL=msedge usa o Edge instalado na máquina em vez do Chromium baixado pelo Playwright
const canal = process.env.E2E_CANAL ? { channel: process.env.E2E_CANAL } : {};
const BASE_URL = `http://localhost:${PORTA}`;

// Ambiente só do teste: banco descartável e segredo que não vale em lugar nenhum.
const ambiente = {
  NODE_ENV: "production",
  PORT: String(PORTA),
  DB_HOST: process.env.E2E_DB_HOST ?? "127.0.0.1",
  DB_PORT: process.env.E2E_DB_PORT ?? "3306",
  DB_NAME: process.env.E2E_DB_NAME ?? "weekly_reports_e2e",
  DB_USER: process.env.E2E_DB_USER ?? "root",
  DB_PASS: process.env.E2E_DB_PASS ?? "",
  JWT_SECRET: "e2e-somente-para-teste-local-nao-use-em-producao",
  JWT_EXPIRES_IN: "1h",
  REPORTS_DIR: "reports/e2e",
};

export default defineConfig({
  testDir: "./e2e",
  // Todos os cenários usam o mesmo usuário e o mesmo relatório da semana
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["junit", { outputFile: "relatorios/e2e.xml" }],
  ],
  use: {
    baseURL: BASE_URL,
    locale: "pt-BR",
    // Evidências só quando algo falha
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Vídeo precisa do ffmpeg do Playwright: sempre no CI, localmente só com E2E_VIDEO=1
    video: process.env.CI || process.env.E2E_VIDEO ? "retain-on-failure" : "off",
  },
  projects: [
    // Faz login uma vez e guarda a sessão (o /api/auth aceita só 20 tentativas a cada 15 min)
    { name: "login", testMatch: /auth\.setup\.mjs/, use: { ...canal } },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], ...canal, storageState: "e2e/.auth/admin.json" },
      dependencies: ["login"],
    },
  ],
  webServer: {
    command:
      "npm run build --prefix frontend" +
      " && node backend/src/scripts/syncDatabase.js" +
      " && node backend/src/scripts/seedDatabase.js" +
      " && node backend/server.js",
    url: `${BASE_URL}/health`,
    env: ambiente,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
