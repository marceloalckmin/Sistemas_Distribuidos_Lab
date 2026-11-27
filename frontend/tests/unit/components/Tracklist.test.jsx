import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TrackList from "../../../src/components/TrackList";

const ITEMS = [
  {
    album: {
      id: 1,
      title: "Led Zeppelin IV",
      artist: "Led Zeppelin",
      release_year: 1971,
    },
  },
  {
    album: { id: 2, title: "Nevermind", artist: "Nirvana", release_year: 1991 },
  },
];

test("renders the tracks in order with their position number", () => {
  render(<TrackList items={ITEMS} />);
  const tracks = screen.getAllByRole("listitem");
  expect(tracks).toHaveLength(2);
  expect(tracks[0]).toHaveTextContent("Led Zeppelin IV");
  expect(tracks[1]).toHaveTextContent("Nevermind");
});

test("first track's move up is disabled, second's is not", () => {
  render(<TrackList items={ITEMS} />);
  const [upFirst, upSecond] = screen.getAllByTitle("Mover para cima");
  expect(upFirst).toBeDisabled();
  expect(upSecond).toBeEnabled();
});

test("clicking arrows and remove calls back with the index", async () => {
  const onMoveUp = vi.fn();
  const onMoveDown = vi.fn();
  const onRemove = vi.fn();
  render(
    <TrackList
      items={ITEMS}
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      onRemove={onRemove}
    />,
  );

  await userEvent.click(screen.getAllByTitle("Mover para cima")[1]);
  expect(onMoveUp).toHaveBeenCalledWith(1);

  await userEvent.click(screen.getAllByTitle("Mover para baixo")[0]);
  expect(onMoveDown).toHaveBeenCalledWith(0);

  await userEvent.click(screen.getAllByTitle("Remover da playlist")[0]);
  expect(onRemove).toHaveBeenCalledWith(0);
});
