import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Timeline from "../../../src/components/Timeline";

const ALBUMS = [
  {
    id: 1,
    title: "Led Zeppelin IV",
    artist: "Led Zeppelin",
    release_year: 1971,
    genre: "Rock",
  },
  {
    id: 2,
    title: "Clube da Esquina",
    artist: "Milton Nascimento",
    release_year: 1972,
    genre: "Samba",
  },
];

test("shows the empty state in Portuguese", () => {
  render(<Timeline albums={[]} />);
  expect(screen.getByText("Nenhum álbum cadastrado")).toBeInTheDocument();
});

test("renders every album with title, artist and year", () => {
  render(<Timeline albums={ALBUMS} />);
  expect(screen.getByText("Led Zeppelin IV")).toBeInTheDocument();
  expect(screen.getByText("Milton Nascimento")).toBeInTheDocument();
  expect(screen.getByText("1971")).toBeInTheDocument();
  expect(screen.getByText("1972")).toBeInTheDocument();
});

test("renders decade ticks on the axis", () => {
  render(<Timeline albums={ALBUMS} />);
  expect(screen.getByText("1970")).toBeInTheDocument();
  expect(screen.getByText("1980")).toBeInTheDocument();
});

test("clicking an album calls onAlbumClick with it", async () => {
  const onAlbumClick = vi.fn();
  render(<Timeline albums={ALBUMS} onAlbumClick={onAlbumClick} />);

  await userEvent.click(screen.getByText("Clube da Esquina"));

  expect(onAlbumClick).toHaveBeenCalledWith(ALBUMS[1]);
});

test("shows a custom empty text when provided", () => {
  render(<Timeline albums={[]} emptyText="Playlist vazia" />);
  expect(screen.getByText("Playlist vazia")).toBeInTheDocument();
});
