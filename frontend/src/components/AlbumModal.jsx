import { useState } from "react";
import { validateAlbum } from "../services/validation";

export default function AlbumModal({ album, onSave, onDelete, onClose }) {
  const [form, setForm] = useState({
    title: album?.title ?? "",
    artist: album?.artist ?? "",
    release_year: album?.release_year ?? "",
    genre: album?.genre ?? "",
  });
  const [errors, setErrors] = useState({});

  const setField = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSave = (e) => {
    e.preventDefault();
    const fieldErrors = validateAlbum(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    onSave?.({ ...form, release_year: Number(form.release_year) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        className="w-80 rounded-lg border-2 border-ink bg-cream p-4 shadow-hard-lg"
      >
        <h2 className="mb-3 text-lg font-bold">
          {album ? "Editar álbum" : "Criar álbum"}
        </h2>
        <form onSubmit={handleSave} className="flex flex-col gap-2">
          <div>
            <label htmlFor="title" className="text-xs font-medium">
              Título
            </label>
            <input
              id="title"
              value={form.title}
              onChange={setField("title")}
              className="w-full rounded border-2 border-ink bg-cream px-2 py-1 text-sm"
            />
            {errors.title && (
              <p className="text-xs text-red-500">{errors.title}</p>
            )}
          </div>
          <div>
            <label htmlFor="artist" className="text-xs font-medium">
              Artista
            </label>
            <input
              id="artist"
              value={form.artist}
              onChange={setField("artist")}
              className="w-full rounded border-2 border-ink bg-cream px-2 py-1 text-sm"
            />
            {errors.artist && (
              <p className="text-xs text-red-500">{errors.artist}</p>
            )}
          </div>
          <div>
            <label htmlFor="release_year" className="text-xs font-medium">
              Ano de lançamento
            </label>
            <input
              id="release_year"
              type="number"
              min={1900}
              max={2100}
              value={form.release_year}
              onChange={setField("release_year")}
              className="w-full rounded border-2 border-ink bg-cream px-2 py-1 text-sm"
            />
            {errors.release_year && (
              <p className="text-xs text-red-500">{errors.release_year}</p>
            )}
          </div>
          <div>
            <label htmlFor="genre" className="text-xs font-medium">
              Gênero
            </label>
            <input
              id="genre"
              value={form.genre}
              onChange={setField("genre")}
              className="w-full rounded border-2 border-ink bg-cream px-2 py-1 text-sm"
            />
            {errors.genre && (
              <p className="text-xs text-red-500">{errors.genre}</p>
            )}
          </div>
          <div className="mt-2 flex justify-between">
            <div className="flex gap-2">
              {album && (
                <button
                  type="button"
                  onClick={() => onDelete?.()}
                  className="rounded px-3 py-1 text-sm text-accent-dark hover:bg-accent/10"
                >
                  Excluir
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onClose?.()}
                className="rounded px-3 py-1 text-sm hover:bg-paper"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded bg-accent px-3 py-1 text-sm font-medium text-paper hover:bg-accent-dark"
              >
                Salvar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
