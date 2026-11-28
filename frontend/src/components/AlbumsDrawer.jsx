import { useEffect, useState } from "react";
import { listAlbums, searchAlbums } from "../services/albums";

export default function AlbumsDrawer({
  memberIds = [],
  onAdd,
  onRemove,
  onClose,
  onCreateAlbum,
}) {
  const [query, setQuery] = useState("");
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const request = query.trim() ? searchAlbums(query.trim()) : listAlbums();
      request.then(setAlbums).catch(() => setAlbums([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink/40"
        onClick={() => onClose?.()}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Álbuns da playlist"
        className="absolute right-0 top-0 h-full w-96 overflow-y-auto border-l-2 border-ink bg-cream p-4 shadow-hard-lg"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Álbuns</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onCreateAlbum?.()}
              className="rounded border-2 border-ink px-2 py-1 text-xs font-medium hover:bg-paper"
            >
              + Novo álbum
            </button>
            <button
              type="button"
              onClick={() => onClose?.()}
              aria-label="Fechar"
              className="rounded border-2 border-ink px-2 py-1 text-xs font-medium hover:bg-paper"
            >
              ✕
            </button>
          </div>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar álbum..."
          aria-label="Buscar álbum"
          className="w-full rounded border-2 border-ink bg-cream px-2 py-1 text-sm"
        />

        <ul className="mt-2">
          {albums.map((album) => {
            const member = memberIds.includes(album.id);
            return (
              <li
                key={album.id}
                className="flex items-center gap-2 border-b border-gray-200 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {album.title}
                  </p>
                  <p className="truncate text-xs text-ink/60">
                    {album.artist} · {album.release_year}
                  </p>
                </div>
                {member ? (
                  <button
                    type="button"
                    onClick={() => onRemove?.(album)}
                    className="rounded border-2 border-ink px-3 py-1 text-xs text-accent-dark hover:bg-accent/10"
                  >
                    Remover
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAdd?.(album)}
                    className="rounded bg-ink px-3 py-1 text-xs font-medium text-paper hover:bg-accent"
                  >
                    Adicionar
                  </button>
                )}
              </li>
            );
          })}
          {albums.length === 0 && (
            <li className="py-4 text-center text-sm italic text-ink/60">
              Nenhum álbum encontrado
            </li>
          )}
        </ul>
      </aside>
    </div>
  );
}
