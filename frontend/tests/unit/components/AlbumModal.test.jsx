import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AlbumModal from "../../../src/components/AlbumModal";

const ALBUM = {
  id: 1,
  title: "Led Zeppelin IV",
  artist: "Led Zeppelin",
  release_year: 1971,
  genre: "Rock",
};

test("create mode shows the create title with empty fields", () => {
  render(<AlbumModal album={null} />);
  expect(
    screen.getByRole("heading", { name: "Criar álbum" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Título")).toHaveValue("");
});

test("edit mode pre-fills the fields", () => {
  render(<AlbumModal album={ALBUM} />);
  expect(
    screen.getByRole("heading", { name: "Editar álbum" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Título")).toHaveValue("Led Zeppelin IV");
  expect(screen.getByLabelText("Ano de lançamento")).toHaveValue(1971);
});

test("submitting an empty form shows Portuguese validation errors", async () => {
  render(<AlbumModal album={null} />);
  await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
  expect(screen.getByText("Título é obrigatório")).toBeInTheDocument();
  expect(
    screen.getByText("O ano deve estar entre 1900 e 2100"),
  ).toBeInTheDocument();
});

test("a valid submit calls onSave with the form data", async () => {
  const onSave = vi.fn();
  render(<AlbumModal album={null} onSave={onSave} />);
  await userEvent.type(screen.getByLabelText("Título"), "Nevermind");
  await userEvent.type(screen.getByLabelText("Artista"), "Nirvana");
  await userEvent.type(screen.getByLabelText("Ano de lançamento"), "1991");
  await userEvent.type(screen.getByLabelText("Gênero"), "Grunge");
  await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
  expect(onSave).toHaveBeenCalledWith({
    title: "Nevermind",
    artist: "Nirvana",
    release_year: 1991,
    genre: "Grunge",
  });
});

test("edit mode shows Excluir and calls onDelete; Cancelar calls onClose", async () => {
  const onDelete = vi.fn();
  const onClose = vi.fn();
  render(<AlbumModal album={ALBUM} onDelete={onDelete} onClose={onClose} />);
  await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
  expect(onDelete).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(onClose).toHaveBeenCalledTimes(1);
});
