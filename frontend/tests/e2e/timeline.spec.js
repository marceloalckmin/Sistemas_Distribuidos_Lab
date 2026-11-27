import { expect, test } from "@playwright/test";

test("cria playlist, adiciona álbum pelo acervo e persiste após recarregar", async ({
  page,
}) => {
  const name = `E2E ${Date.now()}`;

  await page.goto("/");

  // abre o modal e cria a playlist (o app já a seleciona ao criar)
  await page.getByRole("button", { name: "+ Nova playlist" }).first().click();
  await page.getByLabel("Nome").fill(name);
  await page.getByRole("button", { name: "Criar" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();

  // abre o acervo e adiciona um álbum à playlist
  await page
    .getByRole("button", { name: "Adicionar / remover álbuns" })
    .click();
  const drawer = page.getByRole("dialog", { name: "Álbuns da playlist" });
  await drawer.getByRole("button", { name: "Adicionar" }).first().click();

  // o álbum aparece na linha do tempo da playlist...
  await expect(page.getByTestId("album-1")).toHaveCount(1);
  // ...e o acervo passa a oferecer "Remover" para ele
  await expect(
    drawer.getByRole("button", { name: "Remover" }).first(),
  ).toBeVisible();
  await drawer.getByRole("button", { name: "Fechar" }).click();

  // recarrega: a playlist e seu conteúdo persistem
  await page.reload();
  await page.getByRole("button", { name }).click();
  await expect(page.getByTestId("album-1")).toHaveCount(1);
});
