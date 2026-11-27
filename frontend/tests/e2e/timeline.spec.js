import { expect, test } from "@playwright/test";

test("cria playlist, adiciona �lbum da timeline e persiste ap�s recarregar", async ({
  page,
}) => {
  const name = `E2E ${Date.now()}`;

  await page.goto("/");

  // cria a playlist (o app j� a seleciona automaticamente)
  await page.getByPlaceholder("Nova playlist").fill(name);
  await page.getByRole("button", { name: "Criar" }).click();

  // adiciona um �lbum clicando no card da timeline
  await page.getByTestId("album-1").click();
  await expect(page.getByRole("listitem")).toHaveCount(1);

  // recarrega: a playlist e seu conte�do persistem
  await page.reload();
  await page.getByLabel("Selecionar playlist").selectOption({ label: name });
  await expect(page.getByRole("listitem")).toHaveCount(1);
});
