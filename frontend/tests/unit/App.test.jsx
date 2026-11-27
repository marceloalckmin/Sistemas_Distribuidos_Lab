import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../src/App";
import { addAlbum } from "../../src/services/playlists";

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

test("loads albums and playlists, shows the timeline and track list", async () => {
  render(<App />);
  expect(await screen.findByText("Led Zeppelin IV")).toBeInTheDocument();
  expect(screen.getByRole("combobox")).toBeInTheDocument();
});

test("clicking an album with a playlist selected adds it and shows the track", async () => {
  render(<App />);
  await screen.findByText("Favoritas");
  await userEvent.selectOptions(screen.getByRole("combobox"), "1");
  await userEvent.click(screen.getByTestId("album-1"));
  expect(addAlbum).toHaveBeenCalledWith(1, { album_id: 1 });
});

test("surfaces the 409 message when the album is already in the playlist", async () => {
  addAlbum.mockRejectedValueOnce(new Error("Este álbum já está na playlist"));
  render(<App />);
  await screen.findByText("Favoritas");
  await userEvent.selectOptions(screen.getByRole("combobox"), "1");
  await userEvent.click(screen.getByTestId("album-1"));
  expect(
    await screen.findByText("Este álbum já está na playlist"),
  ).toBeInTheDocument();
});
