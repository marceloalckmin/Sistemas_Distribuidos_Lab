import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PlaylistBar from "../../../src/components/PlaylistBar";

const PLAYLISTS = [
  { id: 1, name: "Rock dos anos 70" },
  { id: 2, name: "Para estudar" },
];

test("renders the playlists in the selector", () => {
  render(<PlaylistBar playlists={PLAYLISTS} selectedId={1} />);
  expect(screen.getByDisplayValue("Rock dos anos 70")).toBeInTheDocument();
  expect(
    screen.getByRole("option", { name: "Para estudar" }),
  ).toBeInTheDocument();
});

test("changing the selection calls onSelect", async () => {
  const onSelect = vi.fn();
  render(
    <PlaylistBar playlists={PLAYLISTS} selectedId={1} onSelect={onSelect} />,
  );
  await userEvent.selectOptions(screen.getByRole("combobox"), "2");
  expect(onSelect).toHaveBeenCalledWith(2);
});

test("typing a name and clicking Criar calls onCreate", async () => {
  const onCreate = vi.fn();
  render(<PlaylistBar playlists={[]} onCreate={onCreate} />);
  await userEvent.type(
    screen.getByPlaceholderText("Nova playlist"),
    "Favoritas",
  );
  await userEvent.click(screen.getByRole("button", { name: "Criar" }));
  expect(onCreate).toHaveBeenCalledWith("Favoritas");
});
