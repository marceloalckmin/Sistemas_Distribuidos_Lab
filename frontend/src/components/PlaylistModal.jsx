import { useState } from "react";

export default function PlaylistModal({ onSave, onClose }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("O nome da playlist � obrigat�rio");
      return;
    }
    const data = { name: name.trim() };
    if (description.trim()) data.description = description.trim();
    onSave?.(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        className="w-80 rounded-lg bg-white p-4 shadow-lg"
      >
        <h2 className="mb-3 text-lg font-bold">Nova playlist</h2>
        <form onSubmit={handleSave} className="flex flex-col gap-2">
          <div>
            <label htmlFor="playlist-name" className="text-xs font-medium">
              Nome
            </label>
            <input
              id="playlist-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>
          <div>
            <label
              htmlFor="playlist-description"
              className="text-xs font-medium"
            >
              Descri��o (opcional)
            </label>
            <textarea
              id="playlist-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
            />
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onClose?.()}
              className="rounded px-3 py-1 text-sm hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Criar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
