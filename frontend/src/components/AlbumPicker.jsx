import { useEffect, useState } from "react";
import { listAlbums, searchAlbums } from "../services/albums";

export default function AlbumPicker({ excludeIds = [], onAdd }) {
  const [query, setQuery] = useState("");
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const request = query.trim() ? searchAlbums(query.trim()) : listAlbums();
      request.then(setAlbums).catch(() => setAlbums([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const available = albums.filter((album) => !excludeIds.includes(album.id));

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar álbum..."
        aria-label="Buscar álbum"
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
      />
      <ul className="mt-2 max-h-72 divide-y divide-gray-100 overflow-y-auto">
        {available.map((album) => (
          <li key={album.id} className="flex items-center gap-2 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{album.title}</p>
              <p className="truncate text-xs text-gray-500">
                {album.artist} � {album.release_year}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAdd?.(album)}
              className="rounded bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700"
            >
              Adicionar
            </button>
          </li>
        ))}
        {available.length === 0 && (
          <li className="py-4 text-center text-sm text-gray-500">
            Nenhum álbum encontrado
          </li>
        )}
      </ul>
    </div>
  );
}
