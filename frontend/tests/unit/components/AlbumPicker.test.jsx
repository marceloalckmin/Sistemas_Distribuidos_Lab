import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AlbumPicker from "../../../src/components/AlbumPicker";
import { searchAlbums } from "../../../src/services/albums";


vi.mock("../../../src/services/albums", () => ({
  listAlbums: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Led Zeppelin IV",
      artist: "Led Zeppelin",
      release_year: 1971,
    },
    { id: 2, title: "Nevermind", artist: "Nirvana", release_year: 1991, genre: "rock" },
  ]),
  searchAlbums: vi
    .fn()
    .mockResolvedValue([
      { id: 2, title: "Nevermind", artist: "Nirvana", release_year: 1991, genre: "rock" },
    ]),
}));

test("lists albums not in the playlist, each with Adicionar", async () => {
  const onAdd = vi.fn();
  render(<AlbumPicker excludeIds={[1]} onAdd={onAdd} />);
  expect(await screen.findByText("Nevermind")).toBeInTheDocument();
  expect(screen.queryByText("Led Zeppelin IV")).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ id: 2 }));
});

test("typing searches via the API endpoint", async () => {
  render(<AlbumPicker excludeIds={[]} />);
  await screen.findByText("Led Zeppelin IV");
  await userEvent.type(screen.getByPlaceholderText("Buscar álbum..."), "Never");
  await waitFor(() => expect(searchAlbums).toHaveBeenCalledWith("Never"));
  expect(await screen.findByText("Nevermind")).toBeInTheDocument();
});
