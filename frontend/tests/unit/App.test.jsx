import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../src/App";
import { removeAlbum } from "../../src/services/playlists";

vi.mock("../../src/services/albums", () => ({
  listAlbums: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Led Zeppelin IV",
      artist: "Led Zeppelin",
      release_year: 1971,
      genre: "Rock",
    },
  ]),
  createAlbum: vi.fn(),
  updateAlbum: vi.fn(),
  deleteAlbum: vi.fn(),
}));
vi.mock("../../src/services/playlists", () => ({
  listPlaylists: vi.fn().mockResolvedValue([{ id: 1, name: "Favoritas" }]),
  getPlaylist: vi.fn().mockResolvedValue({
    id: 1,
    name: "Favoritas",
    items: [
      {
        album: {
          id: 1,
          title: "Led Zeppelin IV",
          artist: "Led Zeppelin",
          release_year: 1971,
        },
      },
    ],
  }),
  createPlaylist: vi.fn(),
  renamePlaylist: vi.fn(),
  deletePlaylist: vi.fn(),
  addAlbum: vi.fn(),
  removeAlbum: vi.fn(),
  reorderAlbums: vi.fn(),
}));

test("loads albums and playlists, shows the sidebar and the timeline", async () => {
  render(<App />);
  await userEvent.click(
    await screen.findByRole("button", { name: "Favoritas" }),
  );
  const timeline = screen.getByLabelText("Linha do tempo de álbuns");
  expect(
    await within(timeline).findByText("Led Zeppelin IV"),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Linha do tempo de álbuns")).toBeInTheDocument();
});

test("clicking a timeline card opens the album editor", async () => {
  render(<App />);
  await screen.findByText("Favoritas");
  await userEvent.click(screen.getByRole("button", { name: "Favoritas" }));
  await userEvent.click(screen.getByTestId("album-1"));
  expect(await screen.findByRole("dialog")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
});

test("the albums drawer lists members with Remover and calls removeAlbum", async () => {
  removeAlbum.mockResolvedValue(undefined);
  render(<App />);
  await screen.findByText("Favoritas");
  await userEvent.click(screen.getByRole("button", { name: "Favoritas" }));
  await userEvent.click(
    screen.getByRole("button", { name: "Adicionar / remover álbuns" }),
  );
  const drawer = await screen.findByRole("dialog", {
    name: "Álbuns da playlist",
  });
  expect(
    await within(drawer).findByText("Led Zeppelin IV"),
  ).toBeInTheDocument();
  await userEvent.click(
    within(drawer).getByRole("button", { name: "Remover" }),
  );
  expect(removeAlbum).toHaveBeenCalledWith(1, 1);
});
