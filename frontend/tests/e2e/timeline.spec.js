import { expect, test } from "@playwright/test";

test("cria playlist, adiciona álbum da timeline e persiste após recarregar", async ({
  page,
}) => {
  const name = `E2E ${Date.now()}`;

  await page.goto("/");

  // abre o modal e cria a playlist
  await page.getByRole("button", { name: "+ Nova playlist" }).click();
  await page.getByLabel("Nome").fill(name);
  await page.getByRole("button", { name: "Criar" }).click();

  // garante que a playlist foi criada e está selecionada antes de adicionar álbuns
  await page.getByLabel("Selecionar playlist").selectOption({ label: name });

  // adiciona um �lbum clicando no card da timeline
  await page.getByTestId("album-1").click();
  await expect(page.getByRole("listitem")).toHaveCount(1);

  // adiciona o álbum pelo acervo
  await page
    .getByRole("listitem")
    .filter({ hasText: "Led Zeppelin IV" })
    .getByRole("button", { name: "Adicionar" })
    .click();
  await expect(page.getByTestId("album-1")).toHaveCount(1);

  // recarrega: a playlist e seu conteúdo persistem
  await page.reload();
  await page.getByLabel("Selecionar playlist").selectOption({ label: name });
  await expect(page.getByTestId("album-1")).toHaveCount(1);
});
