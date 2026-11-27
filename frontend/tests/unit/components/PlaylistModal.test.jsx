import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PlaylistModal from "../../../src/components/PlaylistModal";

test("empty name shows a PT error and does not save", async () => {
  const onSave = vi.fn();
  render(<PlaylistModal onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "Criar" }));
  expect(
    screen.getByText("O nome da playlist � obrigat�rio"),
  ).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

test("creates without description (only the name is sent)", async () => {
  const onSave = vi.fn();
  render(<PlaylistModal onSave={onSave} />);
  await userEvent.type(screen.getByLabelText("Nome"), "Favoritas");
  await userEvent.click(screen.getByRole("button", { name: "Criar" }));
  expect(onSave).toHaveBeenCalledWith({ name: "Favoritas" });
});

test("creates with the optional description when filled", async () => {
  const onSave = vi.fn();
  render(<PlaylistModal onSave={onSave} />);
  await userEvent.type(screen.getByLabelText("Nome"), "Favoritas");
  await userEvent.type(
    screen.getByLabelText("Descri��o (opcional)"),
    "Os melhores �lbuns",
  );
  await userEvent.click(screen.getByRole("button", { name: "Criar" }));
  expect(onSave).toHaveBeenCalledWith({
    name: "Favoritas",
    description: "Os melhores �lbuns",
  });
});
