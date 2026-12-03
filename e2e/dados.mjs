// Usuário criado pelo seed (backend/src/scripts/seedDatabase.js). Só existe no banco descartável do teste.
export const ADMIN = { email: "admin@weeklyreports.local", senha: "Admin@12345" };

export const SESSAO = "e2e/.auth/admin.json";

/** Título único por execução, para achar a tarefa certa no meio das outras. */
export const tituloUnico = (prefixo) => `${prefixo} ${Date.now()}`;

/** Data de hoje como o formulário preenche (AAAA-MM-DD em UTC, igual ao TaskFormPage). */
export const hoje = () => new Date().toISOString().slice(0, 10);

/** Chamada à API com o token da sessão salva pelo login (localStorage "wr_token"). */
export async function api(page, metodo, caminho, dados) {
  const token = await page.evaluate(() => localStorage.getItem("wr_token"));
  const resposta = await page.request.fetch(`/api${caminho}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}` },
    data: dados,
  });
  if (!resposta.ok()) throw new Error(`${metodo} ${caminho}: ${resposta.status()} ${await resposta.text()}`);
  return (await resposta.json()).data;
}
