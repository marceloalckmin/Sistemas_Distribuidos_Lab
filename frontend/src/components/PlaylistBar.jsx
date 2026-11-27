import { useState } from "react";

export default function PlaylistBar({
  playlists,
  selectedId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}) {
  const [newName, setNewName] = useState("");

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await onCreate?.(newName.trim());
    setNewName("");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Selecionar playlist"
        value={selectedId ?? ""}
        onChange={(e) => onSelect?.(Number(e.target.value))}
        className="rounded border border-gray-300 px-2 py-1 text-sm"
      >
        {!playlists?.length && <option value="">Nenhuma playlist</option>}
        {playlists?.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <input
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        placeholder="Nova playlist"
        className="rounded border border-gray-300 px-2 py-1 text-sm"
      />
      <button
        type="button"
        onClick={handleCreate}
        className="rounded bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Criar
      </button>
      {selectedId && (
        <>
          <button
            type="button"
            onClick={() => onRename?.()}
            className="rounded border px-3 py-1 text-sm hover:bg-gray-100"
          >
            Renomear
          </button>
          <button
            type="button"
            onClick={() => onDelete?.()}
            className="rounded border px-3 py-1 text-sm text-red-500 hover:bg-red-50"
          >
            Excluir
          </button>
        </>
      )}
    </div>
  );
}
